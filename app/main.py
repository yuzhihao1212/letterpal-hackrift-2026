"""Letter-to-Action API and web front end."""

import asyncio
import base64
import hashlib
import json
import logging
import os
import re
import threading
import time
import weakref
from datetime import datetime, timedelta
from collections import OrderedDict
from typing import Callable
from functools import lru_cache
from pathlib import Path
from typing import Literal, NamedTuple
from urllib.parse import urlencode

import anyio
from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, Request, Response, UploadFile
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from starlette.concurrency import run_in_threadpool
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, StrictBool, model_validator

from app import demo_cache, logs, ocr, photos, push
from app.calendar import task_ics
from app.history import related
from app.checks import is_share_task
from app.config import Settings, get_settings
from app.gemini import LLM, STREAM_RATE, LLMError, make_client, make_tts_client, pcm_to_wav, wav_to_pcm
from app.gemini import busy as gemini_busy
from app import household as ask_all_letters, scam_signals, translate
from app.pipeline import LANGUAGES, apply_ocr, ask_letter, plan_letter, read_letter, with_code_signals
from app.store import MEMBER_PREFIX, Store, make_store, utcnow

logs.setup()
log = logging.getLogger("letter.api")

WEB_DIR = Path(__file__).resolve().parent.parent / "web"
SAMPLES_DIR = Path(__file__).resolve().parent.parent / "samples"
SAMPLE_LETTERS = {
    "hdb": "letter-1-hdb-arrears.png",
    "hospital": "letter-2-hospital-bill.png",
    "scam": "letter-3-mas-scam-sms.png",
    "hdb_nov": "letter-9-hdb-arrears-nov.png",  # same HDB reference as "hdb", a month earlier
}
TRY_AGAIN = "Couldn't read this letter right now. Try again, or ask a family member."
ASK_AUDIO_MAX_MB = 3  # about 90 s of 16 kHz mono WAV
ASK_AUDIO_TYPES = {"audio/wav", "audio/x-wav", "audio/wave"}

# FAKE_GEMINI is for local UI work. Cloud Run sets K_SERVICE: refuse to start there, so a
# deploy that carried it over fails loudly instead of serving saved answers to real letters.
if get_settings().fake_gemini and os.environ.get("K_SERVICE"):
    raise RuntimeError("FAKE_GEMINI is on, and it's for local work only. Unset it to deploy.")
if get_settings().fake_gemini:
    log.warning("FAKE_GEMINI is on: no Gemini calls; every step answers from the demo cache")

def _public(x):
    if isinstance(x, dict):
        return {k: _public(v) for k, v in x.items() if k != "household_id"}
    if isinstance(x, list):
        return [_public(v) for v in x]
    return x


class PublicJSON(JSONResponse):
    """Every JSON answer leaves out `household_id`. It is the owner's own key, and a helper's link
    must never lead to it (a letter, task or answer would otherwise hand it over)."""

    def render(self, content) -> bytes:
        return super().render(_public(content))


_cfg = get_settings()
# No /docs, /redoc or /openapi.json unless API_DOCS is on (local work only): the routes all need a
# key, but a public map of them helps nobody except someone probing the app.
def docs_options(cfg: Settings) -> dict:
    return {} if cfg.api_docs else {"docs_url": None, "redoc_url": None, "openapi_url": None}


app = FastAPI(title="Letterpal (Letter-to-Action)", default_response_class=PublicJSON, **docs_options(_cfg))
_store: Store = make_store(_cfg.store, project=_cfg.project, database=_cfg.firestore_database,
                           retention_days=_cfg.store_retention_days)
AUDIO_KEEP = 60  # about 2 MB per explanation; the instance has 512 MB


class AudioStore:
    """Recordings by letter or answer id, in memory only. Keeps the newest `keep`; one that's
    dropped is simply made again the next time someone taps Listen."""

    def __init__(self, keep: int = AUDIO_KEEP):
        self.keep = keep
        self._items: OrderedDict[str, tuple[bytes, str]] = OrderedDict()
        self._lock = threading.Lock()

    def get(self, key: str) -> tuple[bytes, str] | None:
        with self._lock:
            hit = self._items.get(key)
            if hit:
                self._items.move_to_end(key)
            return hit

    def put(self, key: str, value: tuple[bytes, str]) -> tuple[bytes, str]:
        with self._lock:
            self._items[key] = value
            self._items.move_to_end(key)
            while len(self._items) > self.keep:
                self._items.popitem(last=False)
        return value

    def discard(self, keys) -> None:
        with self._lock:
            for k in keys:
                self._items.pop(k, None)

    def __contains__(self, key: str) -> bool:
        with self._lock:
            return key in self._items

    def __len__(self) -> int:
        return len(self._items)

    def clear(self) -> None:
        with self._lock:
            self._items.clear()


_audio = AudioStore()

SECURITY_HEADERS = {
    "Content-Security-Policy": (
        "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; "
        "media-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; "
        "frame-ancestors 'none'; form-action 'self'"
    ),
    # The household ID is in the page URL; never send it to the scheme sites we link to.
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    # Camera for the live view on the senior's home screen, and microphone for the
    # "ask a question" button; both on our own page only.
    "Permissions-Policy": "camera=(self), microphone=(self), geolocation=()",
}


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.update(SECURITY_HEADERS)
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    else:
        # The page and its scripts: ask the server each time (a quick "not changed" reply), so a
        # phone never runs an old app.js against a newly deployed page.
        response.headers.setdefault("Cache-Control", "no-cache")
    return response


@lru_cache
def _llm() -> LLM:
    s = get_settings()
    return LLM(make_client(s), s, tts_client=make_tts_client(s))


# FAKE_SLOW: how long a live step took (one live read on 7 Dec 2026), so a fake answer waits as long.
FAKE_WAIT_S = {"read": 5.8, "plan": 4.7}
_sleep = asyncio.sleep  # tests swap this, not asyncio's own


async def _fake_wait(s: Settings, step: str) -> None:
    """Under FAKE_GEMINI with FAKE_SLOW, hold a fake answer back as long as the live step takes."""
    if s.fake_gemini and s.fake_slow:
        await _sleep(FAKE_WAIT_S[step])


def get_llm() -> LLM:
    # FAKE_GEMINI: fail every live call on purpose; each step then answers from the demo cache.
    if get_settings().fake_gemini:
        raise LLMError("FAKE_GEMINI is on")
    try:
        return _llm()
    except RuntimeError as e:  # missing key or project
        log.error("gemini not configured: %s", e)
        raise HTTPException(503, "The service isn't set up yet.")


def get_store() -> Store:
    return _store


# ---- Who is asking: the one place access is decided ----
# There are no accounts. A link is the key: the household ID is the owner's (the senior's) key,
# and each helper has their own member code. Household routes take the key from the path; letter,
# task and answer routes take it from the X-Letterpal-Key header and only touch that household.
class Access(NamedTuple):
    hid: str
    role: Literal["owner", "member"]
    member: dict | None


_KEY = re.compile(r"^(?:m\.)?[A-Za-z0-9_-]{1,64}$")


# "Delete all" cuts every link off at once, but the senior can undo it for UNDO_S. That's longer
# than 20 hours, so it isn't a time limit under WCAG 2.2.1. Then the household is purged: the next
# time anyone's link is used, or by the Firestore TTL on `expire_at`, whichever comes first.
UNDO_S = 24 * 3600


def _forget_audio(hid: str, store: Store) -> None:
    lids = [l["id"] for l in store.list_letters(hid)]
    _audio.discard(lids + [a["id"] for lid in lids for a in store.list_answers(lid)])


def _deleted_until(hid: str, store: Store) -> str | None:
    """When the undo ends, for a household waiting out its undo. One past its time is purged here."""
    until = (store.get_household(hid) or {}).get("deleted_until")
    if until and datetime.fromisoformat(until) <= utcnow():
        _forget_audio(hid, store)
        store.delete_household(hid)
    return until


def _resolve(key: str, store: Store, deleted_ok: bool = False) -> Access | None:
    if not key or not _KEY.match(key):  # a header can hold anything; a "/" would break the doc path
        return None
    if key.startswith(MEMBER_PREFIX):
        found = store.find_member(key)
        if not found:
            return None
        hid, member = found
        if _deleted_until(hid, store):  # a helper's link just stops, as if removed
            return None
        if not member.get("opened_at"):  # once: lets the owner see the link reached them
            store.mark_member_opened(hid, member["id"])
        return Access(hid, "member", member)
    if store.get_household(key) is None:
        return None
    until = _deleted_until(key, store)
    if until and store.get_household(key) is None:  # its undo had ended: purged just now
        return None
    if until and not deleted_ok:
        # The senior's own link: say what happened, so the page can offer Undo.
        raise HTTPException(410, {"message": "You deleted everything.", "undo_until": until})
    return Access(key, "owner", None)


def household_access(hid: str, store: Store = Depends(get_store)) -> Access:
    access = _resolve(hid, store)
    if not access:
        raise HTTPException(404, "Household not found.")
    return access


def owner_access(access: Access = Depends(household_access)) -> Access:
    if access.role != "owner":
        raise HTTPException(403, "Only the person these letters belong to can do this.")
    return access


def key_access(x_letterpal_key: str = Header(""), store: Store = Depends(get_store)) -> Access:
    access = _resolve(x_letterpal_key, store)
    if not access:
        raise HTTPException(404, "Not found.")
    return access


def _own(item: dict | None, access: Access, what: str) -> dict:
    """The item, if it belongs to the caller's household; otherwise it doesn't exist for them."""
    if not item or item.get("household_id") != access.hid:
        raise HTTPException(404, f"{what} not found.")
    return item


def _letter(lid: str, store: Store) -> dict:
    letter = store.get_letter(lid)
    if not letter:
        raise HTTPException(404, "Letter not found.")
    return letter


@app.get("/health")
def health() -> dict:
    s = get_settings()
    return {
        "status": "ok",
        "api_key_set": bool(s.gemini_api_key),
        "fake_gemini": s.fake_gemini,
        "backend": f"vertex:{s.vertex_location}" if s.use_vertex else "gemini-api",
        "models": {"extract": s.extract_model or None, "plan": s.plan_model, "tts": s.tts_model,
                   "fallback": s.fallback_model or None},
        "region": s.region,
        "store": type(_store).__name__,
        "ocr": "cache" if s.fake_gemini and s.ocr != "off" else s.ocr,
    }


class NewHousehold(BaseModel):
    caregiver_name: str = Field("", max_length=40)


class HouseholdNames(BaseModel):
    """Either name, or both. A field left out is left as it is."""
    caregiver_name: str | None = Field(None, max_length=40)
    senior_name: str | None = Field(None, max_length=40)


@app.post("/api/households", status_code=201)
def create_household(request: Request, body: NewHousehold | None = None,
                     store: Store = Depends(get_store)) -> dict:
    if not _new_households.allow(_caller(request)):
        raise HTTPException(429, TOO_MANY_TODAY)
    return {"id": store.create_household((body.caregiver_name if body else "").strip())}


def _household_view(access: Access, store: Store) -> dict:
    h = store.get_household(access.hid) or {}

    def member_view(m: dict) -> dict:
        view = {k: m.get(k) for k in ("id", "name", "created_at", "opened_at")}
        view["photo"] = f"data:image/jpeg;base64,{m['photo']}" if m.get("photo") else None
        if access.role == "owner":
            view["code"] = m["code"]  # so the owner can send someone their link again
        return view

    out = {"role": access.role, "me": access.member["id"] if access.member else None,
           "caregiver_name": h.get("caregiver_name", ""), "created_at": h.get("created_at"),
           "senior_name": h.get("senior_name") or "",  # what the family calls the senior, for helpers' screens
           "senior_photo": f"data:image/jpeg;base64,{h['senior_photo']}" if h.get("senior_photo") else None,
           "members": [member_view(m) for m in store.list_members(access.hid)]}
    if access.role == "owner":
        out["id"] = access.hid
        out["join_requests"] = store.list_join_requests(access.hid)  # people waiting for a yes
    return out


@app.patch("/api/households/{hid}")
def name_helper(body: HouseholdNames, access: Access = Depends(owner_access), store: Store = Depends(get_store)) -> dict:
    """The senior's own name (what the family calls them, asked when they add someone), and the
    one helper name from before members (shown, never a key), kept for older households."""
    if body.caregiver_name is not None:
        store.set_caregiver_name(access.hid, body.caregiver_name.strip())
    if body.senior_name is not None:
        store.set_senior_name(access.hid, body.senior_name.strip())
    return _household_view(access, store)


@app.get("/api/households/{hid}")
def get_household(access: Access = Depends(household_access), store: Store = Depends(get_store)) -> dict:
    return _household_view(access, store)


class NewMember(BaseModel):
    name: str = Field(..., min_length=1, max_length=40)


@app.post("/api/households/{hid}/members", status_code=201)
def add_member(body: NewMember, access: Access = Depends(owner_access), store: Store = Depends(get_store)) -> dict:
    """A helper gets their own link, so they can later be removed on their own."""
    name = body.name.strip()
    if not name:
        raise HTTPException(422, "Type their name.")
    try:
        m = store.add_member(access.hid, name)
    except KeyError:
        raise HTTPException(404, "Household not found.")
    return {k: m.get(k) for k in ("id", "name", "code", "created_at", "opened_at")}


# ---- Joining by code ----
# The senior's phone shows a 4-digit code; family type it at /join with their own name, and the
# senior allows them or says no. A code only lets someone ask: a guessed code reaches the
# senior's Allow screen, never the letters. Tries are also capped per caller, in this process.
class TryLimit:
    """At most `n` tries per `window_s` seconds per caller. Per instance, so a caller spread over
    several instances gets a few more; the senior's yes is the real guard."""

    def __init__(self, n: int, window_s: float, keep: int = 5000):
        self.n, self.window_s, self.keep = n, window_s, keep
        self._lock = threading.Lock()
        self._hits: OrderedDict[str, list[float]] = OrderedDict()

    def allow(self, who: str) -> bool:
        now = time.monotonic()
        with self._lock:
            hits = [t for t in self._hits.pop(who, []) if now - t < self.window_s]
            ok = len(hits) < self.n
            if ok:
                hits.append(now)
            self._hits[who] = hits
            while len(self._hits) > self.keep:
                self._hits.popitem(last=False)
            return ok

    def full(self, who: str) -> bool:
        """Whether the next try would be refused, without counting one."""
        now = time.monotonic()
        with self._lock:
            return sum(now - t < self.window_s for t in self._hits.get(who, [])) >= self.n


JOIN_TRIES = 10
_join_tries = TryLimit(JOIN_TRIES, 600)
_JOIN_TOKEN = re.compile(r"^j\.[A-Za-z0-9_-]{10,40}$")


def _caller(request: Request) -> str:
    # Cloud Run's front end adds the caller's address at the end of X-Forwarded-For; anything
    # before it came from the caller and could be made up.
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[-1].strip()
    return request.client.host if request.client else ""


# ---- Spending caps ----
# Every read, question and new recording is a paid Gemini (and Vision) call, and the link is public.
# These cap what one household, one address and the whole service can spend in a day. Per caller
# address is generous because a venue or a home shares one address. Per instance, like TryLimit:
# fine while Cloud Run runs one (deploy.sh sets --max-instances 1). Fake mode spends nothing, so it
# isn't capped. The daily total stops at about US$10 of reads (about 2 US cents each, expected).
DAY = 86400
TOO_MANY_TODAY = "Letterpal has done a lot today. Try again tomorrow, or ask a family member."
_new_households = TryLimit(20, 3600)
_spend_lock = threading.Lock()  # check-then-count as one step
_caps = {
    "read": {"household": TryLimit(30, DAY), "caller": TryLimit(100, DAY), "all": TryLimit(500, DAY)},
    "ask": {"household": TryLimit(60, DAY), "caller": TryLimit(200, DAY), "all": TryLimit(1000, DAY)},
    "speech": {"household": TryLimit(80, DAY), "caller": TryLimit(250, DAY), "all": TryLimit(1200, DAY)},
    # One per letter per language at most (the copy is saved), so these are generous.
    "translate": {"household": TryLimit(60, DAY), "caller": TryLimit(200, DAY), "all": TryLimit(1000, DAY)},
}


def spend(kind: str, hid: str, request: Request, s: Settings) -> None:
    """Count one paid call, or answer 429 when a cap is reached. Every cap is checked before any is
    counted, so a caller stopped by their own cap doesn't use up the household's or the day's."""
    if s.fake_gemini:
        return
    caps = _caps[kind]
    checks = [(caps["household"], hid), (caps["caller"], _caller(request)), (caps["all"], "all")]
    with _spend_lock:
        for (limit, who), scope in zip(checks, ("household", "caller", "all")):
            if limit.full(who):
                log.warning("cap reached step=%s scope=%s", kind, scope)
                raise HTTPException(429, TOO_MANY_TODAY)
        for limit, who in checks:
            limit.allow(who)


def reset_caps() -> None:
    """Tests start each case with fresh counters."""
    for limit in [_new_households, *(c for caps in _caps.values() for c in caps.values())]:
        with limit._lock:
            limit._hits.clear()


@app.post("/api/households/{hid}/join-code", status_code=201)
def new_join_code(access: Access = Depends(owner_access), store: Store = Depends(get_store)) -> dict:
    """A code for the senior to show or read out. Works once, for 10 minutes; the one before stops."""
    try:
        return store.new_join_code(access.hid)
    except KeyError:
        raise HTTPException(404, "Household not found.")


class JoinRequest(BaseModel):
    code: str = Field(..., max_length=20)
    name: str = Field(..., min_length=1, max_length=40)


@app.post("/api/join", status_code=201)
def request_join(body: JoinRequest, request: Request, store: Store = Depends(get_store)) -> dict:
    """Someone typed a code and their name. They get a token to wait with, not a key."""
    name = body.name.strip()
    if not name:
        raise HTTPException(422, "Type your name.")
    if not _join_tries.allow(_caller(request)):
        raise HTTPException(429, "Too many tries. Wait 10 minutes, then try again.")
    code = re.sub(r"\D", "", body.code)
    token = store.request_join(code, name) if len(code) == 4 else None
    if not token:
        raise HTTPException(404, "That code didn't work. Check the numbers, or ask for a new code.")
    return {"token": token}


@app.get("/api/join/{token}")
def join_status(token: str, store: Store = Depends(get_store)) -> dict:
    """pending, allowed (with the person's own key), declined or expired."""
    status = store.join_status(token) if _JOIN_TOKEN.match(token) else None
    if not status:
        raise HTTPException(404, "This request has ended. Ask for a new code.")
    return status


class JoinAnswer(BaseModel):
    allow: bool


@app.post("/api/households/{hid}/join-requests/{rid}")
def answer_join(rid: str, body: JoinAnswer, access: Access = Depends(owner_access),
                store: Store = Depends(get_store)) -> dict:
    out = store.answer_join(access.hid, rid, body.allow)
    if not out:
        raise HTTPException(404, "This request has ended.")
    m = out["member"]
    return {"status": out["status"],
            "member": {k: m.get(k) for k in ("id", "name", "code", "created_at", "opened_at")} if m else None}


@app.delete("/api/households/{hid}/members/{mid}", status_code=204)
def remove_member(mid: str, access: Access = Depends(owner_access), store: Store = Depends(get_store)) -> Response:
    """Their link stops working at once; nobody else's changes."""
    if not store.remove_member(access.hid, mid):
        raise HTTPException(404, "Not in this family.")
    return Response(status_code=204)


def _photo_access(mid: str, access: Access = Depends(household_access)) -> Access:
    """The senior can set anyone's photo; a helper only their own."""
    if access.role != "owner" and access.member["id"] != mid:
        raise HTTPException(403, "You can change only your own photo.")
    return access


@app.put("/api/households/{hid}/members/{mid}/photo", status_code=204)
async def set_member_photo(mid: str, file: UploadFile = File(...), access: Access = Depends(_photo_access),
                           store: Store = Depends(get_store)) -> Response:
    """A small face photo beside the name, so a senior can tell people apart at a glance."""
    if not store.set_member_photo(access.hid, mid, await _clean_face(file)):
        raise HTTPException(404, "Not in this family.")
    return Response(status_code=204)


async def _clean_face(file: UploadFile) -> str:
    """The uploaded face as stored: a JPEG with its hidden details (place, time) removed, base64."""
    data = await file.read(photos.MAX_BYTES + 1)
    if len(data) > photos.MAX_BYTES:
        raise HTTPException(413, "Photo is too large.")
    clean = photos.clean_jpeg(data)
    if clean is None:
        raise HTTPException(415, "Send the photo as a JPEG.")
    return base64.b64encode(clean).decode()


@app.put("/api/households/{hid}/photo", status_code=204)
async def set_senior_photo(file: UploadFile = File(...), access: Access = Depends(owner_access),
                           store: Store = Depends(get_store)) -> Response:
    """The senior's own face, set from her Settings; only her own link can change it."""
    store.set_senior_photo(access.hid, await _clean_face(file))
    return Response(status_code=204)


@app.delete("/api/households/{hid}/photo", status_code=204)
def remove_senior_photo(access: Access = Depends(owner_access), store: Store = Depends(get_store)) -> Response:
    store.set_senior_photo(access.hid, None)
    return Response(status_code=204)


@app.delete("/api/households/{hid}/members/{mid}/photo", status_code=204)
def remove_member_photo(mid: str, access: Access = Depends(_photo_access), store: Store = Depends(get_store)) -> Response:
    if not store.set_member_photo(access.hid, mid, None):
        raise HTTPException(404, "Not in this family.")
    return Response(status_code=204)


@app.get("/api/households/{hid}/letters")
def list_letters(access: Access = Depends(household_access), store: Store = Depends(get_store)) -> dict:
    letters = [{**{k: v for k, v in l.items() if k != "image_key"}, "answers": store.list_answers(l["id"])}
               for l in store.list_letters(access.hid)]
    return {"letters": letters}


@app.delete("/api/households/{hid}")
def delete_household(access: Access = Depends(owner_access), store: Store = Depends(get_store)) -> dict:
    """Every link stops now; the letters go for good when the undo ends."""
    until = (utcnow() + timedelta(seconds=UNDO_S)).isoformat()
    _forget_audio(access.hid, store)  # rebuilt from the letter if the senior undoes it
    if not store.mark_deleted(access.hid, until):
        raise HTTPException(404, "Household not found.")
    return {"undo_until": until}


@app.post("/api/households/{hid}/restore")
def restore_household(hid: str, store: Store = Depends(get_store)) -> dict:
    """Undo "Delete all". Only the senior's own link, and only before the undo ends."""
    access = _resolve(hid, store, deleted_ok=True)
    if not access or access.role != "owner":
        raise HTTPException(404, "Household not found.")
    store.restore_household(access.hid)
    return _household_view(access, store)


@app.delete("/api/households/{hid}/letters")
def clear_letters(access: Access = Depends(owner_access), store: Store = Depends(get_store)) -> dict:
    """Settings → Clear letters: every letter goes, with its to-dos and answers. The family stays
    linked, so a helper's link keeps working. No undo; "Delete all family data" is the one with undo."""
    removed = 0
    for letter in store.list_letters(access.hid):
        gone = store.delete_letter(letter["id"])
        if gone:
            removed += 1
            _audio.discard(gone)
    return {"removed": removed}


@app.delete("/api/households/{hid}/letters/{lid}", status_code=204)
def delete_letter(lid: str, access: Access = Depends(household_access), store: Store = Depends(get_store)) -> Response:
    """Cancel on the reading screen: the reader gave up on this letter, so it leaves Family too.
    Deleting one that's already gone is fine (Cancel can race the end of the read)."""
    letter = store.get_letter(lid)
    if letter and letter["household_id"] == access.hid:
        if access.member and letter.get("added_by") != access.member["id"]:
            raise HTTPException(403, "Only the person who scanned this letter can remove it.")
        _audio.discard(store.delete_letter(lid))
    return Response(status_code=204)


@app.get("/api/households/{hid}/tasks")
def list_tasks(access: Access = Depends(household_access), store: Store = Depends(get_store)) -> dict:
    return {"tasks": store.list_tasks(access.hid)}


@app.post("/api/households/{hid}/letters", status_code=201)
async def upload_letter(
    request: Request,
    access: Access = Depends(household_access),
    file: UploadFile = File(...),
    language: str = Form("zh"),
    fingerprint: str = Form(""),
    store: Store = Depends(get_store),
    s: Settings = Depends(get_settings),
) -> dict:
    hid = access.hid
    if language not in LANGUAGES:
        raise HTTPException(422, f"Language must be one of {', '.join(LANGUAGES)}.")
    mime = (file.content_type or "").lower()
    if not mime.startswith("image/"):
        raise HTTPException(415, "Upload a photo or screenshot.")
    image = await file.read()
    if len(image) > s.max_upload_mb * 1024 * 1024:
        raise HTTPException(413, f"Photo is too large (max {s.max_upload_mb:g} MB).")
    spend("read", hid, request, s)
    key = await run_in_threadpool(demo_cache.match, image, fingerprint)

    demo = await run_in_threadpool(demo_cache.load_key, key)
    if s.fake_gemini and not (demo and "read" in demo):
        key = demo_cache.FAKE_KEY  # any other photo reads as the stand-in letter
        demo = await run_in_threadpool(demo_cache.load_key, key)
    cached = False
    # Vision reads the photo while Gemini does, so the cross-check adds little or no wait.
    ocr_task = asyncio.create_task(_ocr_step(s, demo, image))
    try:
        # Off the event loop: a blocking Gemini call here would stall every other request.
        result = await _gemini_step(s, bool(demo and "read" in demo), read_letter, get_llm(), s, image, mime)
    except (LLMError, HTTPException) as e:
        if not demo or "read" not in demo:
            ocr_task.cancel()
            log.warning("read failed, no demo cache: %s", e)
            raise HTTPException(503, TRY_AGAIN)
        result, cached = demo["read"], True
        await _fake_wait(s, "read")
    else:
        if s.demo_record:
            demo_cache.record(key, "read", result)  # Gemini's own reading; OCR is applied on top below
            if demo_cache.parse_fingerprint(fingerprint):
                demo_cache.record(key, "fingerprint", fingerprint)
    words, ocr_live = await ocr_task
    if ocr_live and s.demo_record:
        demo_cache.record(key, "ocr", words)
    result = apply_ocr(result, words, s)
    # Scam signs code can check, from Vision's text when there is one (not from Gemini's view).
    result["scam_signals"] = scam_signals.find(scam_signals.letter_text(result.get("extraction"), words))
    # The image itself is never stored; only its demo-cache key (a hash, or a matched demo letter).
    try:
        lid = store.add_letter(hid, {"language": language, "image_key": key, "read": result, "cached": cached,
                                     "added_by": access.member["id"] if access.member else None})
    except KeyError:  # "Delete all" was tapped while this letter was being read: keep nothing
        raise HTTPException(404, "Household not found.")
    # A reminder about a letter already scanned shows what changed (stored masked, like the letter).
    history = related(store.get_letter(lid), store.list_letters(hid))
    if history:
        store.update_letter(lid, history=history)
    return {"letter_id": lid, "cached": cached, **result, "history": history}


async def _ocr_step(s: Settings, demo: dict | None, image: bytes) -> tuple[dict | None, bool]:
    """Vision's reading of the photo, and whether it came from a live call. Never raises: without
    it the letter reads as before, from Gemini alone. FAKE_GEMINI never calls Vision."""
    saved = (demo or {}).get("ocr")
    if s.ocr == "off":
        return None, False
    if s.fake_gemini:
        return saved, False
    try:
        with anyio.fail_after(s.ocr_timeout_s + 2):
            return await anyio.to_thread.run_sync(ocr.read_text, image, s, abandon_on_cancel=True), True
    except (ocr.OCRError, TimeoutError) as e:
        log.warning("ocr unavailable: %s", e)
        return saved, False


async def _gemini_step(s: Settings, demo_ready: bool, fn: Callable, *args):
    """Run a blocking Gemini step off the event loop. When a recorded demo answer is ready to
    fall back on, stop waiting after demo_fallback_s, so one slow call can't stall the demo."""
    if not demo_ready:
        return await anyio.to_thread.run_sync(fn, *args)
    try:
        with anyio.fail_after(s.demo_fallback_s):
            # abandon_on_cancel: give up on the thread; its late result is dropped, never recorded.
            return await anyio.to_thread.run_sync(fn, *args, abandon_on_cancel=True)
    except TimeoutError:
        raise LLMError(f"no answer within {s.demo_fallback_s:g} s; using the demo cache")


# One plan step per letter at a time, so a double tap or a retry can't add the tasks twice.
# Per process: enough while Cloud Run runs one instance (deploy.sh sets --max-instances 1).
_plan_locks: "weakref.WeakValueDictionary[str, asyncio.Lock]" = weakref.WeakValueDictionary()


@app.post("/api/letters/{lid}/plan")
async def make_plan(lid: str, access: Access = Depends(key_access), store: Store = Depends(get_store),
                    s: Settings = Depends(get_settings)) -> dict:
    _own(store.get_letter(lid), access, "Letter")  # 404 before queueing
    lock = _plan_locks.get(lid)
    if lock is None:
        lock = _plan_locks[lid] = asyncio.Lock()
    async with lock:
        return await _make_plan(lid, store, s)


async def _make_plan(lid: str, store: Store, s: Settings) -> dict:
    letter = _letter(lid, store)
    if letter.get("plan"):  # idempotent: don't add tasks twice
        return {**letter["plan"], "tasks": [t for t in store.list_tasks(letter["household_id"]) if t["letter_id"] == lid]}

    demo = await run_in_threadpool(demo_cache.load_key, letter.get("image_key", ""))
    cached = False
    saved = demo_cache.plan_for(demo, letter["language"])
    signals = letter["read"].get("scam_signals") or []
    try:
        result = await _gemini_step(s, bool(saved), plan_letter,
                                    get_llm(), s, letter["read"]["extraction"], letter["language"], signals)
    except (LLMError, HTTPException) as e:
        if not saved:
            log.warning("plan failed, no demo cache: %s", e)
            raise HTTPException(503, "Couldn't explain this letter right now. The details above are still correct to check.")
        # Saved plans from before the share-task check (5 Dec) may still hold one; serve them the same rules.
        tasks = saved["plan"]["tasks"]
        result = {**saved, "plan": {**saved["plan"], "tasks": [t for t in tasks if not is_share_task(t["title"])]}}
        result = with_code_signals(result, signals, letter["language"])
        cached = True
        await _fake_wait(s, "plan")
    else:
        if s.demo_record:
            demo_cache.record(letter["image_key"], "plans", result, letter["language"])

    result = {**result, "cached": cached}
    # Plan and tasks are saved together, and only if the letter is still there.
    tasks = store.save_plan(lid, result, result["plan"]["tasks"])
    if tasks is None:  # cancelled while it was being explained: don't bring it back
        raise HTTPException(404, "Letter not found.")
    return {**result, "tasks": tasks}


class TranslateBody(BaseModel):
    language: str


# One translation per letter and language at a time: two phones opening the card together
# make one call, and the second gets the saved copy.
_translate_locks: "weakref.WeakValueDictionary[str, asyncio.Lock]" = weakref.WeakValueDictionary()


@app.post("/api/letters/{lid}/translate")
async def translate_letter(lid: str, body: TranslateBody, request: Request, access: Access = Depends(key_access),
                           store: Store = Depends(get_store), s: Settings = Depends(get_settings)) -> dict:
    """The letter's steps in this phone's language, keyed by task id (app/translate.py).
    Saved on the letter after a live call; a demo letter's come from its recorded plans."""
    letter = _own(store.get_letter(lid), access, "Letter")
    target = body.language
    if target not in LANGUAGES:
        raise HTTPException(422, f"Language must be one of {', '.join(LANGUAGES)}.")
    if not letter.get("plan"):
        raise HTTPException(409, "This letter isn't explained yet.")
    source = letter.get("language", "en")
    key = f"{lid}:{target}"
    lock = _translate_locks.get(key)
    if lock is None:
        lock = _translate_locks[key] = asyncio.Lock()
    async with lock:
        letter = _letter(lid, store)
        tasks = sorted((t for t in store.list_tasks(letter["household_id"]) if t["letter_id"] == lid),
                       key=lambda t: t.get("order", 99))
        done = {"language": target, "from": source}
        if target == source:
            return {**done, "titles": {t["id"]: t["title"] for t in tasks}, "cached": True}
        saved = (letter.get("translations") or {}).get(target) or {}
        if tasks and all(t["id"] in saved for t in tasks):
            return {**done, "titles": {t["id"]: saved[t["id"]] for t in tasks}, "cached": True}
        titles = [t["title"] for t in tasks]
        demo = await run_in_threadpool(demo_cache.load_key, letter.get("image_key", ""))
        out = translate.from_demo(demo, source, target, titles)
        if out is None and s.fake_gemini:
            out = translate.fake(titles, target)
        if out is not None:
            return {**done, "titles": {t["id"]: o for t, o in zip(tasks, out)}, "cached": True}
        spend("translate", letter["household_id"], request, s)
        try:
            out = await _gemini_step(s, False, translate.translate_steps, get_llm(), s, titles, source, target)
        except (LLMError, HTTPException) as e:
            log.warning("translate failed: %s", e)
            raise HTTPException(503, "Couldn't translate the steps right now.")
        titled = {t["id"]: o for t, o in zip(tasks, out)}
        try:
            store.update_letter(lid, translations={**(letter.get("translations") or {}), target: titled})
        except KeyError:  # removed while it was being translated: keep nothing
            raise HTTPException(404, "Letter not found.")
        return {**done, "titles": titled, "cached": False}


@app.post("/api/letters/{lid}/speech")
def speak(lid: str, request: Request, access: Access = Depends(key_access), store: Store = Depends(get_store),
          s: Settings = Depends(get_settings)) -> Response:
    letter = _own(store.get_letter(lid), access, "Letter")
    plan = letter.get("plan")
    if not plan:
        raise HTTPException(409, "Make the explanation first.")
    hit = _audio.get(lid)
    if not hit:
        spend("speech", letter["household_id"], request, s)
        try:
            hit = _audio.put(lid, get_llm().speech(plan["plan"]["explanation"]))
            if s.demo_record and not plan.get("cached"):
                demo_cache.record(letter["image_key"], "speech", base64.b64encode(hit[0]).decode(), letter["language"])
        except (LLMError, HTTPException):
            demo = demo_cache.load_key(letter.get("image_key", ""))
            b64 = demo_cache.speech_for(demo, letter["language"], any_language=s.fake_gemini)
            if not b64:
                raise HTTPException(503, "Couldn't make the audio right now. The text explanation is above.")
            hit = _audio.put(lid, (base64.b64decode(b64), "audio/wav"))
    audio, mime = hit
    return Response(content=audio, media_type=mime)


@app.post("/api/letters/{lid}/ask", status_code=201)
async def ask(
    lid: str,
    request: Request,
    question: str = Form(""),
    audio: UploadFile | None = File(None),
    access: Access = Depends(key_access),
    store: Store = Depends(get_store),
    s: Settings = Depends(get_settings),
) -> dict:
    letter = _own(store.get_letter(lid), access, "Letter")
    if not letter.get("plan"):
        raise HTTPException(409, "Make the explanation first.")
    question = " ".join(question.split())[:300]
    data, mime = None, ""
    if audio is not None:
        mime = (audio.content_type or "").split(";")[0].strip().lower()
        if mime not in ASK_AUDIO_TYPES:
            raise HTTPException(415, "Send the question as a WAV recording.")
        data = await audio.read()
        if len(data) > ASK_AUDIO_MAX_MB * 1024 * 1024:
            raise HTTPException(413, "That recording is too long. Ask a shorter question.")
    if not data and not question:
        raise HTTPException(422, "Ask a question, or tap one of the suggestions.")
    spend("ask", letter["household_id"], request, s)

    cache_sub = f"{letter['language']}:{question}"
    cached = False
    try:
        result = await run_in_threadpool(
            ask_letter, get_llm(), s, letter, question="" if data else question, audio=data, audio_mime=mime)
    except (LLMError, HTTPException) as e:
        demo = demo_cache.load_key(letter.get("image_key", "")) or {}
        result = None if data else demo.get("ask", {}).get(cache_sub)
        if not result and s.fake_gemini:
            result = demo_cache.fake_answer(letter["plan"]["plan"]["explanation"], question, bool(data))
        if not result:
            log.warning("ask failed, no demo cache: %s", e)
            raise HTTPException(503, "Couldn't answer right now. Try again, or ask a family member.")
        cached = True
    else:
        if s.demo_record and not data:
            demo_cache.record(letter["image_key"], "ask", result, cache_sub)
    finally:
        data = None  # the recording is never stored or logged
    rec = store.add_answer(letter["household_id"], lid, {**result, "cached": cached})
    return rec


@app.post("/api/households/{hid}/ask", status_code=201)
async def ask_all(
    request: Request,
    question: str = Form(""),
    language: str = Form("en"),
    audio: UploadFile | None = File(None),
    access: Access = Depends(household_access),
    store: Store = Depends(get_store),
    s: Settings = Depends(get_settings),
) -> dict:
    """One question about all of her letters. Code sets the order and checks what is cited
    (app/household.py); the answer is kept like a letter's, without a letter, so it can be heard."""
    if language not in LANGUAGES:
        raise HTTPException(422, f"Language must be one of {', '.join(LANGUAGES)}.")
    letters = store.list_letters(access.hid)
    if not any((l.get("plan") or {}).get("plan") for l in letters):
        raise HTTPException(409, "Scan a letter first.")
    question = " ".join(question.split())[:300]
    data, mime = None, ""
    if audio is not None:
        mime = (audio.content_type or "").split(";")[0].strip().lower()
        if mime not in ASK_AUDIO_TYPES:
            raise HTTPException(415, "Send the question as a WAV recording.")
        data = await audio.read()
        if len(data) > ASK_AUDIO_MAX_MB * 1024 * 1024:
            raise HTTPException(413, "That recording is too long. Ask a shorter question.")
    if not data and not question:
        raise HTTPException(422, "Ask a question, or tap one of the suggestions.")
    spend("ask", access.hid, request, s)
    tasks = store.list_tasks(access.hid)
    cached = False
    try:
        result = await run_in_threadpool(
            ask_all_letters.ask_household, get_llm(), s, letters, tasks, language,
            question="" if data else question, audio=data, audio_mime=mime)
    except (LLMError, HTTPException) as e:
        if not s.fake_gemini:
            log.warning("ask_all failed: %s", e)
            raise HTTPException(503, "Couldn't answer right now. Try again, or ask a family member.")
        result, cached = ask_all_letters.fake_answer(letters, tasks, language, question, bool(data)), True
    finally:
        data = None  # the recording is never stored or logged
    return store.add_answer(access.hid, "", {**result, "language": language, "cached": cached})


def _answer_letter(ans: dict, store: Store) -> dict:
    """The letter an answer is about. An answer about all her letters has none: its language
    is its own, and there's no demo cache to play from."""
    if ans.get("letter_id"):
        return _letter(ans["letter_id"], store)
    return {"language": ans.get("language", "en"), "image_key": "", "household_id": ans["household_id"]}


@app.post("/api/answers/{aid}/speech")
def speak_answer(aid: str, request: Request, access: Access = Depends(key_access), store: Store = Depends(get_store),
                 s: Settings = Depends(get_settings)) -> Response:
    ans = _own(store.get_answer(aid), access, "Answer")
    letter = _answer_letter(ans, store)
    cache_sub = f"{letter['language']}:{ans['question']}"
    hit = _audio.get(aid)
    if not hit:
        spend("speech", letter["household_id"], request, s)
        try:
            hit = _audio.put(aid, get_llm().speech(ans["answer"]))
            if s.demo_record and letter["image_key"] and not ans.get("spoken") and not ans.get("cached"):
                demo_cache.record(letter["image_key"], "ask_speech", base64.b64encode(hit[0]).decode(), cache_sub)
        except (LLMError, HTTPException):
            demo = demo_cache.load_key(letter.get("image_key", "")) or {}
            b64 = None if ans.get("spoken") else demo.get("ask_speech", {}).get(cache_sub)
            if not b64 and s.fake_gemini:  # a fake answer is the explanation: play its speech
                b64 = demo_cache.speech_for(demo, letter["language"], any_language=True)
            if not b64:
                raise HTTPException(503, "Couldn't make the audio right now. The answer is on screen.")
            hit = _audio.put(aid, (base64.b64decode(b64), "audio/wav"))
    audio, mime = hit
    return Response(content=audio, media_type=mime)


def _as_pcm(wav: bytes | None) -> tuple[bytes, int] | None:
    try:
        return wav_to_pcm(wav) if wav else None
    except Exception:  # not a plain WAV (another container, or broken)
        return None


def _pcm_response(chunks, rate: int) -> StreamingResponse:
    return StreamingResponse(chunks, media_type=f"audio/L16;rate={rate};channels=1",
                             headers={"X-Sample-Rate": str(rate)})


def _stream_speech(key: str, text: str, on_done: Callable[[bytes], None],
                   cached_wav: Callable[[], bytes | None], unavailable: str,
                   charge: Callable[[], None]) -> StreamingResponse:
    """Stream speech as raw PCM so the phone can start playing in a few seconds.

    Already made: replay it. Live: pull the first piece before answering, so a failed call can
    still fall back to the demo cache with a proper status code. When the stream ends, the whole
    recording is kept in memory (and recorded in the demo cache when recording)."""
    hit = _audio.get(key)
    made = _as_pcm(hit[0]) if hit else None
    if made:
        return _pcm_response(iter([made[0]]), made[1])
    charge()  # only a new recording costs anything
    t0 = time.perf_counter()
    try:
        try:
            chunks = get_llm().speech_stream(text)
            first = next(chunks)
        except Exception as e:
            if not gemini_busy(e):
                raise
            log.warning("step=speech_stream busy=%s; asking once more", type(e).__name__)
            time.sleep(get_settings().retry_wait_s)
            chunks = get_llm().speech_stream(text)
            first = next(chunks)
    except Exception as e:  # SDK errors, LLMError, StopIteration (no audio at all)
        log.warning("step=speech_stream failed=%s", type(e).__name__)
        wav = cached_wav()
        cached = _as_pcm(wav)
        if not cached:
            raise HTTPException(503, unavailable)
        _audio.put(key, (wav, "audio/wav"))
        return _pcm_response(iter([cached[0]]), cached[1])
    log.info("step=speech_stream first_ms=%d", round((time.perf_counter() - t0) * 1000))

    def gen():
        parts = [first]
        yield first
        try:
            for c in chunks:
                parts.append(c)
                yield c
        except Exception as e:  # cut short: the phone keeps what it got and can fall back
            log.warning("step=speech_stream cut_short=%s", type(e).__name__)
            return
        wav = pcm_to_wav(b"".join(parts), rate=STREAM_RATE)
        _audio.put(key, (wav, "audio/wav"))
        log.info("step=speech_stream done_ms=%d", round((time.perf_counter() - t0) * 1000))
        on_done(wav)

    return _pcm_response(gen(), STREAM_RATE)


@app.post("/api/letters/{lid}/speech/stream")
def speak_stream(lid: str, request: Request, access: Access = Depends(key_access), store: Store = Depends(get_store),
                 s: Settings = Depends(get_settings)) -> StreamingResponse:
    letter = _own(store.get_letter(lid), access, "Letter")
    plan = letter.get("plan")
    if not plan:
        raise HTTPException(409, "Make the explanation first.")

    def done(wav: bytes) -> None:
        if s.demo_record and not plan.get("cached"):
            demo_cache.record(letter["image_key"], "speech", base64.b64encode(wav).decode(), letter["language"])

    def cached() -> bytes | None:
        b64 = demo_cache.speech_for(demo_cache.load_key(letter.get("image_key", "")), letter["language"],
                                    any_language=s.fake_gemini)
        return base64.b64decode(b64) if b64 else None

    return _stream_speech(lid, plan["plan"]["explanation"], done, cached,
                          "Couldn't make the audio right now. The text explanation is above.",
                          lambda: spend("speech", letter["household_id"], request, s))


@app.post("/api/answers/{aid}/speech/stream")
def speak_answer_stream(aid: str, request: Request, access: Access = Depends(key_access), store: Store = Depends(get_store),
                        s: Settings = Depends(get_settings)) -> StreamingResponse:
    ans = _own(store.get_answer(aid), access, "Answer")
    letter = _answer_letter(ans, store)
    cache_sub = f"{letter['language']}:{ans['question']}"

    def done(wav: bytes) -> None:
        if s.demo_record and letter["image_key"] and not ans.get("spoken") and not ans.get("cached"):
            demo_cache.record(letter["image_key"], "ask_speech", base64.b64encode(wav).decode(), cache_sub)

    def cached() -> bytes | None:
        demo = demo_cache.load_key(letter.get("image_key", "")) or {}
        b64 = None if ans.get("spoken") else demo.get("ask_speech", {}).get(cache_sub)
        if not b64 and s.fake_gemini:  # a fake answer is the explanation: play its speech
            b64 = demo_cache.speech_for(demo, letter["language"], any_language=True)
        return base64.b64decode(b64) if b64 else None

    return _stream_speech(aid, ans["answer"], done, cached, "Couldn't make the audio right now. The answer is on screen.",
                          lambda: spend("speech", letter["household_id"], request, s))


class TaskUpdate(BaseModel):
    """One change at a time: tick or untick, take the step on ("I'll do it") or give it back,
    or remind the senior about it."""
    status: Literal["todo", "done"] | None = None
    claim: StrictBool | None = None
    remind: Literal[True] | None = None

    @model_validator(mode="after")
    def _one(self) -> "TaskUpdate":
        if sum(v is not None for v in (self.status, self.claim, self.remind)) != 1:
            raise ValueError("Send one of status, claim or remind.")
        return self


@app.patch("/api/tasks/{tid}")
def update_task(tid: str, body: TaskUpdate, request: Request, access: Access = Depends(key_access),
                store: Store = Depends(get_store), s: Settings = Depends(get_settings)) -> dict:
    current = next((t for t in store.list_tasks(access.hid) if t["id"] == tid), None)
    if not current:
        raise HTTPException(404, "Task not found.")
    current = dict(current)  # as it was: the memory store changes its own dict in place
    me = access.member["id"] if access.member else "owner"
    if body.status is not None:
        # Who ticked it, so the others see "Priya · 3:20 pm" and nobody wonders whether it was paid.
        task = store.set_task_status(tid, body.status, me)
    elif current["status"] == "done":
        raise HTTPException(409, "This step is already done.")
    elif body.claim:
        task = store.set_task_marks(tid, {"claimed_by": me, "claimed_at": utcnow().isoformat()})
    elif body.claim is False:
        # Only the person who took it on gives it back; someone else takes it over with claim.
        if current.get("claimed_by") != me:
            raise HTTPException(403, "Only the person doing this step can give it back.")
        task = store.set_task_marks(tid, {"claimed_by": None, "claimed_at": None})
    else:
        # A helper reminds the senior; the senior sees "Priya reminded you" on the step, and her
        # phones that asked for reminders get a notification (see remind_phones).
        if not access.member:
            raise HTTPException(403, "Only family can send a reminder.")
        task = store.set_task_marks(tid, {"reminded_by": me, "reminded_at": utcnow().isoformat()})
        if task:
            return {**task, "push": remind_phones(access, current, store, s, request)}
    if not task:
        raise HTTPException(404, "Task not found.")
    return task


# What her lock screen says, in the language she reads her letters in: who reminded her, nothing
# from the letter (anyone can see a lock screen).
REMIND_PUSH = {
    "en": "{name} reminded you about a letter",
    "zh": "{name}提醒您看一封信",
    "ms": "{name} mengingatkan anda tentang sepucuk surat",
    "ta": "{name} ஒரு கடிதம் பற்றி நினைவூட்டினார்",
}
# Sent once when a phone turns reminders on, so she sees what one looks like straight away.
TEST_PUSH = {
    "en": "Reminders are working. Your family circle can now remind you about a letter.",
    "zh": "提醒已开启。家庭圈现在可以提醒您看信了。",
    "ms": "Peringatan berfungsi. Kumpulan keluarga kini boleh mengingatkan anda tentang surat.",
    "ta": "நினைவூட்டல்கள் வேலை செய்கின்றன. இனி குடும்ப வட்டத்தினர் கடிதம் பற்றி உங்களுக்கு நினைவூட்டலாம்.",
}
REMIND_AGAIN_S = 10 * 60  # one notification per step per 10 minutes, however often Remind is tapped


def remind_phones(access: Access, before: dict, store: Store, s: Settings, request: Request) -> str:
    """Notify the senior's phones. "sent" (at least one got it), "recent" (one went out for this
    step under 10 minutes ago), "off" (no phone asked, or reminders aren't set up here), or
    "failed" (none could be reached). Phones whose push service says they're gone are forgotten."""
    subs = store.list_push(access.hid)
    if not s.vapid_private_key or not subs:
        return "off"
    last = before.get("reminded_at")
    if last and (utcnow() - datetime.fromisoformat(last)).total_seconds() < REMIND_AGAIN_S:
        return "recent"
    letter = store.get_letter(before["letter_id"]) or {}
    words = REMIND_PUSH.get(letter.get("language"), REMIND_PUSH["en"])
    message = {"title": "Letterpal", "body": words.format(name=access.member["name"]),
               "url": f"/?h={access.hid}&v=family", "tag": f"remind-{before['id']}"}
    subject = f"https://{request.url.hostname}"
    sent = False
    for pid, sub in subs.items():
        status = push.send(sub, message, s.vapid_private_key, subject)
        sent = sent or 200 <= status < 300
        if status in (404, 410):
            store.remove_push(access.hid, pid)
    log.info("remind push: sent=%s phones=%d", sent, len(subs))
    return "sent" if sent else "failed"


@app.get("/api/push/key")
def push_key(s: Settings = Depends(get_settings)) -> dict:
    """The key a phone subscribes with; 404 when phone reminders aren't set up on this server."""
    if not s.vapid_private_key:
        raise HTTPException(404, "Phone reminders aren't set up here.")
    return {"key": push.public_key(s.vapid_private_key)}


class PushKeys(BaseModel):
    p256dh: str = Field(..., max_length=200)
    auth: str = Field(..., max_length=100)


class PushSubscription(BaseModel):
    endpoint: str = Field(..., max_length=1000)
    keys: PushKeys
    lang: Literal["en", "zh", "ms", "ta"] = "en"  # for the test notification


def _push_id(endpoint: str) -> str:
    return hashlib.sha256(endpoint.encode()).hexdigest()[:16]


@app.put("/api/households/{hid}/push")
def add_push(body: PushSubscription, request: Request, access: Access = Depends(owner_access),
             store: Store = Depends(get_store), s: Settings = Depends(get_settings)) -> dict:
    """The senior's phone asks for reminders. Only a known push service's address is kept. It gets
    one test notification at once; "test" says whether the push service took it."""
    if not push.allowed_endpoint(body.endpoint):
        raise HTTPException(422, "That isn't a phone's push address.")
    try:
        if len(push.unb64u(body.keys.auth)) != 16:
            raise ValueError
        push.encrypt(b"", body.keys.p256dh, body.keys.auth)  # a key that isn't on P-256 fails here
    except (ValueError, TypeError):
        raise HTTPException(422, "That phone's keys don't work.")
    pid = _push_id(body.endpoint)
    try:
        sub = {"endpoint": body.endpoint, "p256dh": body.keys.p256dh, "auth": body.keys.auth}
        store.add_push(access.hid, pid, sub)
    except KeyError:
        raise HTTPException(404, "Household not found.")
    test = "off"
    if s.vapid_private_key:
        message = {"title": "Letterpal", "body": TEST_PUSH[body.lang],
                   "url": f"/?h={access.hid}&v=family", "tag": "test"}
        status = push.send(sub, message, s.vapid_private_key, f"https://{request.url.hostname}")
        test = "sent" if 200 <= status < 300 else "failed"
        log.info("test push: %s", test)
    return {"id": pid, "test": test}


@app.delete("/api/households/{hid}/push/{pid}", status_code=204)
def remove_push(pid: str, access: Access = Depends(owner_access), store: Store = Depends(get_store)) -> Response:
    """This phone stops getting reminders."""
    store.remove_push(access.hid, pid)
    return Response(status_code=204)


@app.get("/api/households/{hid}/tasks/{tid}/calendar.ics")
def task_calendar(tid: str, access: Access = Depends(household_access), store=Depends(get_store)) -> Response:
    """One dated task as a calendar file; the phone offers "Add to Calendar" and reminds the day before."""
    task = next((t for t in store.list_tasks(access.hid) if t["id"] == tid), None)
    if not task:
        raise HTTPException(404, "Task not found.")
    if not task.get("due_date"):
        raise HTTPException(404, "This task has no due date.")
    letter = store.get_letter(task["letter_id"]) or {}
    sender = (((letter.get("read") or {}).get("extraction") or {}).get("sender") or {}).get("value")
    return Response(task_ics(task, sender), media_type="text/calendar; charset=utf-8",
                    headers={"Content-Disposition": 'inline; filename="letterpal-task.ics"',
                             "Cache-Control": "no-store"})


@app.get("/api/samples/{sample_id}")
def get_sample(sample_id: str) -> FileResponse:
    """Serve one of the synthetic demo letters so visitors can test the flow in one tap."""
    filename = SAMPLE_LETTERS.get(sample_id)
    if not filename:
        raise HTTPException(404, "Sample letter not found.")
    path = SAMPLES_DIR / filename
    if not path.is_file():
        raise HTTPException(404, "Sample letter not found.")
    return FileResponse(path, media_type="image/png", filename=filename)


# The app's own pages: "/" is the app (the start page and setup on a first visit), /guide is the
# tour, /terms and /privacy the legal pages, /join where family type a code. They are one page;
# web/app.js picks the view from the path.
@app.get("/guide", include_in_schema=False)
@app.get("/join", include_in_schema=False)
@app.get("/terms", include_in_schema=False)
@app.get("/privacy", include_in_schema=False)
def app_page() -> FileResponse:
    return FileResponse(WEB_DIR / "index.html", media_type="text/html")


# The home-screen icon must open the person's own letters: an iPhone home-screen app keeps its
# own storage, apart from Safari's, so it can't find them by itself. On a household page the app
# points its manifest here with the key (and the language and text size, which that storage
# also lacks), and the icon starts at that address. Anything that isn't a key, a language or a
# text size is left out, so the answer only ever holds what the address already held.
_TEXT_SIZES = {"1", "1.3", "1.6", "2"}


@app.get("/manifest.webmanifest", include_in_schema=False)
def manifest(h: str = "", l: str = "", t: str = "") -> Response:
    data = json.loads((WEB_DIR / "manifest.webmanifest").read_text(encoding="utf-8"))
    if _KEY.match(h):
        query = {"h": h, **({"l": l} if l in LANGUAGES else {}), **({"t": t} if t in _TEXT_SIZES else {})}
        data["start_url"] = "/?" + urlencode(query)
    return Response(json.dumps(data, ensure_ascii=False), media_type="application/manifest+json",
                    headers={"Cache-Control": "no-store"})


# Mounted last so API routes take priority over static files.
app.mount("/", StaticFiles(directory=WEB_DIR, html=True), name="web")
