"""Households, letters, tasks and answers. Everything stored is masked first.

MemoryStore keeps them in this process (lost when Cloud Run scales to zero). FirestoreStore
keeps them in Firestore. STORE=firestore picks it; see make_store().
"""

import re
import secrets
import threading
import time
from datetime import datetime, timedelta, timezone
from typing import Protocol

from app.masking import mask_data


def _id() -> str:
    return secrets.token_urlsafe(12)


# A helper's own link carries a member code instead of the household ID. "." is not in the
# URL-safe alphabet, so a household ID can never start with this prefix.
MEMBER_PREFIX = "m."


def _member(name: str, created_at: str) -> dict:
    return {"id": _id(), "name": name, "code": MEMBER_PREFIX + secrets.token_urlsafe(18),
            "created_at": created_at, "opened_at": None}


# ---- joining by code ----
# The senior's phone shows a 4-digit code. A family member types it at /join with their own name,
# which makes a join request; the senior allows it or says no on their own phone. A code works
# once and for JOIN_CODE_S; a request waits JOIN_REQUEST_S for an answer. 4 digits can be guessed,
# so a code is only ever a way to ask: the key comes only after the senior says yes, and the
# person joining waits with a long secret token, never the code.
JOIN_PREFIX = "j."
JOIN_CODE_S = 600
JOIN_REQUEST_S = 1800
# On an open step: who said "I'll do it", and who last reminded the senior, each with a time.
# Ticking the step done clears them all.
TASK_MARKS = ("claimed_by", "claimed_at", "reminded_by", "reminded_at")
# Phones of the senior's that asked for reminders (Web Push addresses), newest kept.
MAX_PUSH = 5


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _new_code() -> str:
    return f"{secrets.randbelow(10000):04d}"


def _past(iso: str) -> bool:
    return datetime.fromisoformat(iso) < utcnow()


def _request_expired(req: dict) -> bool:
    return datetime.fromisoformat(req["created_at"]) + timedelta(seconds=JOIN_REQUEST_S) < utcnow()


def _join_request(name: str) -> dict:
    return {"id": _id(), "name": name, "token": JOIN_PREFIX + secrets.token_urlsafe(18),
            "status": "pending", "created_at": utcnow().isoformat()}


def _stale_requests(joins: dict) -> list[dict]:
    return [r for r in joins.values() if isinstance(r, dict) and "created_at" in r and _request_expired(r)]


def _pending(joins: dict) -> list[dict]:
    """Requests still waiting for the senior, oldest first: id, name and when (never the token)."""
    waiting = [r for r in joins.values() if isinstance(r, dict) and r.get("status") == "pending"
               and "created_at" in r and not _request_expired(r)]
    return [{k: r[k] for k in ("id", "name", "created_at")} for r in sorted(waiting, key=lambda r: r["created_at"])]


def _join_answer(req: dict) -> dict:
    """What the person joining is told: pending, allowed (with their own link's key), declined or expired."""
    if req["status"] == "pending" and _request_expired(req):
        return {"status": "expired"}
    out = {"status": req["status"]}
    if req["status"] == "allowed":
        out["key"] = req["member_code"]
    return out


class MemoryStore:
    def __init__(self):
        self._lock = threading.Lock()
        self.households: dict[str, dict] = {}
        self.letters: dict[str, dict] = {}
        self.tasks: dict[str, dict] = {}
        self.answers: dict[str, dict] = {}
        self.codes: dict[str, tuple[str, str]] = {}  # member code -> (household ID, member ID)
        self.join_codes: dict[str, tuple[str, str]] = {}  # 4-digit code -> (household ID, expires at)
        self.join_tokens: dict[str, tuple[str, str]] = {}  # join token -> (household ID, request ID)

    def create_household(self, caregiver_name: str = "") -> str:
        hid = _id()
        with self._lock:
            self.households[hid] = {"id": hid, "caregiver_name": caregiver_name,
                                    "created_at": datetime.now(timezone.utc).isoformat(), "members": {}}
        return hid

    def add_member(self, hid: str, name: str) -> dict:
        m = _member(name, datetime.now(timezone.utc).isoformat())
        with self._lock:
            if hid not in self.households:
                raise KeyError(hid)
            self.households[hid].setdefault("members", {})[m["id"]] = m
            self.codes[m["code"]] = (hid, m["id"])
        return dict(m)

    def list_members(self, hid: str) -> list[dict]:
        with self._lock:
            members = [dict(m) for m in self.households.get(hid, {}).get("members", {}).values()]
        return sorted(members, key=lambda m: m["created_at"])

    def remove_member(self, hid: str, mid: str) -> bool:
        with self._lock:
            m = self.households.get(hid, {}).get("members", {}).pop(mid, None)
            if m:
                self.codes.pop(m["code"], None)
        return m is not None

    def set_member_photo(self, hid: str, mid: str, photo: str | None) -> bool:
        with self._lock:
            m = self.households.get(hid, {}).get("members", {}).get(mid)
            if not m:
                return False
            if photo:
                m["photo"] = photo
            else:
                m.pop("photo", None)
        return True

    def find_member(self, code: str) -> tuple[str, dict] | None:
        with self._lock:
            hit = self.codes.get(code)
            m = self.households.get(hit[0], {}).get("members", {}).get(hit[1]) if hit else None
            return (hit[0], dict(m)) if m else None

    def mark_member_opened(self, hid: str, mid: str) -> None:
        with self._lock:
            m = self.households.get(hid, {}).get("members", {}).get(mid)
            if m and not m.get("opened_at"):
                m["opened_at"] = datetime.now(timezone.utc).isoformat()

    def new_join_code(self, hid: str) -> dict:
        """A fresh code for this household; the one before it stops working."""
        with self._lock:
            h = self.households.get(hid)
            if h is None:
                raise KeyError(hid)
            old = h.pop("join_code", None)
            if old and self.join_codes.get(old["code"], ("",))[0] == hid:
                del self.join_codes[old["code"]]
            for _ in range(100):
                code = _new_code()
                hit = self.join_codes.get(code)
                if not hit or _past(hit[1]):
                    break
            else:
                raise RuntimeError("no free join code")
            expires = (utcnow() + timedelta(seconds=JOIN_CODE_S)).isoformat()
            self.join_codes[code] = (hid, expires)
            h["join_code"] = {"code": code, "expires_at": expires}
            return dict(h["join_code"])

    def request_join(self, code: str, name: str) -> str | None:
        """Use up a code: a request waiting for the senior. Returns its token, or None."""
        with self._lock:
            hit = self.join_codes.pop(code, None)
            h = self.households.get(hit[0]) if hit else None
            if not h or _past(hit[1]):
                return None
            h.pop("join_code", None)
            joins = h.setdefault("joins", {})
            for old in _stale_requests(joins):
                del joins[old["id"]]
                self.join_tokens.pop(old["token"], None)
            req = _join_request(name)
            joins[req["id"]] = req
            self.join_tokens[req["token"]] = (hit[0], req["id"])
            return req["token"]

    def list_join_requests(self, hid: str) -> list[dict]:
        with self._lock:
            return _pending(self.households.get(hid, {}).get("joins", {}))

    def answer_join(self, hid: str, rid: str, allow: bool) -> dict | None:
        """Allow (the person becomes a member with their own link) or decline a waiting request.
        None if there is no such request still waiting."""
        with self._lock:
            h = self.households.get(hid)
            req = (h or {}).get("joins", {}).get(rid)
            if not req or req["status"] != "pending" or _request_expired(req):
                return None
            if not allow:
                req["status"] = "declined"
                return {"status": "declined", "member": None}
            m = _member(req["name"], utcnow().isoformat())
            h.setdefault("members", {})[m["id"]] = m
            self.codes[m["code"]] = (hid, m["id"])
            req.update(status="allowed", member_code=m["code"])
            return {"status": "allowed", "member": dict(m)}

    def join_status(self, token: str) -> dict | None:
        with self._lock:
            hit = self.join_tokens.get(token)
            h = self.households.get(hit[0], {}) if hit else {}
            req = None if h.get("deleted_until") else h.get("joins", {}).get(hit[1])
            return _join_answer(req) if req else None

    def get_household(self, hid: str) -> dict | None:
        return self.households.get(hid)

    def mark_deleted(self, hid: str, until: str) -> bool:
        """"Delete all": every link stops at once, but the senior can undo it until `until`.
        The live join code goes now; the letters go for good when the household is purged."""
        with self._lock:
            h = self.households.get(hid)
            if h is None:
                return False
            h["deleted_until"] = until
            old = h.pop("join_code", None)
            if old and self.join_codes.get(old["code"], ("",))[0] == hid:
                del self.join_codes[old["code"]]
            return True

    def restore_household(self, hid: str) -> bool:
        with self._lock:
            h = self.households.get(hid)
            if h is None:
                return False
            h.pop("deleted_until", None)
            return True

    def set_caregiver_name(self, hid: str, caregiver_name: str) -> None:
        with self._lock:
            self.households[hid]["caregiver_name"] = caregiver_name

    def set_senior_name(self, hid: str, name: str) -> None:
        with self._lock:
            self.households[hid]["senior_name"] = name

    def set_senior_photo(self, hid: str, photo: str | None) -> None:
        with self._lock:
            if photo:
                self.households[hid]["senior_photo"] = photo
            else:
                self.households[hid].pop("senior_photo", None)

    def add_push(self, hid: str, pid: str, sub: dict) -> None:
        """A phone of the senior's that wants reminders; the oldest goes past MAX_PUSH."""
        with self._lock:
            subs = self.households[hid].setdefault("push", {})
            subs[pid] = {**sub, "created_at": utcnow().isoformat()}
            for old in sorted(subs, key=lambda k: subs[k]["created_at"])[:-MAX_PUSH]:
                del subs[old]

    def remove_push(self, hid: str, pid: str) -> None:
        with self._lock:
            self.households.get(hid, {}).get("push", {}).pop(pid, None)

    def list_push(self, hid: str) -> dict:
        with self._lock:
            return dict(self.households.get(hid, {}).get("push", {}))

    def list_letters(self, hid: str) -> list[dict]:
        with self._lock:  # the Family refresh runs on another thread than the writers
            items = [l for l in self.letters.values() if l["household_id"] == hid]
        return sorted(items, key=lambda l: l["created_at"], reverse=True)

    def has_household(self, hid: str) -> bool:
        return hid in self.households

    def add_letter(self, hid: str, data: dict) -> str:
        lid = _id()
        record = mask_data({**data, "id": lid, "household_id": hid,
                            "created_at": datetime.now(timezone.utc).isoformat()})
        with self._lock:
            h = self.households.get(hid)
            if h is None or h.get("deleted_until"):  # deleted while the letter was being read
                raise KeyError(hid)
            self.letters[lid] = record
        return lid

    def get_letter(self, lid: str) -> dict | None:
        return self.letters.get(lid)

    def update_letter(self, lid: str, **fields) -> None:
        with self._lock:
            self.letters[lid].update(mask_data(fields))

    def add_tasks(self, hid: str, lid: str, tasks: list[dict]) -> list[dict]:
        out = []
        with self._lock:
            for i, t in enumerate(tasks):
                tid = _id()
                rec = mask_data({**t, "id": tid, "household_id": hid, "letter_id": lid, "status": "todo", "order": i})
                self.tasks[tid] = rec
                out.append(rec)
        return out

    def save_plan(self, lid: str, plan: dict, tasks: list[dict]) -> list[dict] | None:
        with self._lock:
            letter = self.letters.get(lid)
            if letter is None:
                return None
            hid = letter["household_id"]
            letter.update(mask_data({"plan": plan}))
            out = []
            for i, t in enumerate(tasks):
                tid = _id()
                self.tasks[tid] = mask_data({**t, "id": tid, "household_id": hid, "letter_id": lid, "status": "todo", "order": i})
                out.append(self.tasks[tid])
        return out

    def list_tasks(self, hid: str) -> list[dict]:
        with self._lock:
            items = [t for t in self.tasks.values() if t["household_id"] == hid]
        return sorted(items, key=lambda t: (t["status"] == "done", t.get("due_date") or "9999"))

    def set_task_status(self, tid: str, status: str, by: str | None = None) -> dict | None:
        """`by` is who ticked it ("owner" or a member ID), kept with the time while it's done."""
        with self._lock:
            if tid not in self.tasks:
                return None
            t = self.tasks[tid]
            t["status"] = status
            if status == "done" and by:
                t.update(done_by=by, done_at=utcnow().isoformat())
            else:
                t.pop("done_by", None)
                t.pop("done_at", None)
            if status == "done":  # dealt with: nobody is "on it" any more, and no reminder stays
                for k in TASK_MARKS:
                    t.pop(k, None)
            return t

    def set_task_marks(self, tid: str, marks: dict) -> dict | None:
        """Who took a step on, or who last reminded the senior (TASK_MARKS); None removes one."""
        with self._lock:
            if tid not in self.tasks:
                return None
            t = self.tasks[tid]
            for k, v in marks.items():
                if v is None:
                    t.pop(k, None)
                else:
                    t[k] = v
            return t

    def add_answer(self, hid: str, lid: str, data: dict) -> dict:
        aid = _id()
        rec = mask_data({**data, "id": aid, "household_id": hid, "letter_id": lid,
                         "created_at": datetime.now(timezone.utc).isoformat()})
        with self._lock:
            self.answers[aid] = rec
        return rec

    def get_answer(self, aid: str) -> dict | None:
        return self.answers.get(aid)

    def list_answers(self, lid: str) -> list[dict]:
        with self._lock:
            items = [a for a in self.answers.values() if a["letter_id"] == lid]
        return sorted(items, key=lambda a: a["created_at"])

    def delete_letter(self, lid: str) -> list[str]:
        with self._lock:
            if self.letters.pop(lid, None) is None:
                return []
            gone = [lid]
            for d in (self.tasks, self.answers):
                for k in [k for k, v in d.items() if v["letter_id"] == lid]:
                    del d[k]
                    gone.append(k)
            return gone

    def delete_household(self, hid: str) -> None:
        with self._lock:
            self.households.pop(hid, None)
            for codes in (self.codes, self.join_codes, self.join_tokens):
                for code in [c for c, (h, _) in codes.items() if h == hid]:
                    del codes[code]
            for d in (self.letters, self.tasks, self.answers):
                for k in [k for k, v in d.items() if v["household_id"] == hid]:
                    del d[k]


class Store(Protocol):
    def create_household(self, caregiver_name: str = "") -> str: ...
    def get_household(self, hid: str) -> dict | None: ...
    def set_caregiver_name(self, hid: str, caregiver_name: str) -> None: ...
    def has_household(self, hid: str) -> bool: ...
    def list_letters(self, hid: str) -> list[dict]: ...
    def add_letter(self, hid: str, data: dict) -> str: ...
    def get_letter(self, lid: str) -> dict | None: ...
    def update_letter(self, lid: str, **fields) -> None: ...
    def add_tasks(self, hid: str, lid: str, tasks: list[dict]) -> list[dict]: ...
    def save_plan(self, lid: str, plan: dict, tasks: list[dict]) -> list[dict] | None: ...
    def list_tasks(self, hid: str) -> list[dict]: ...
    def set_task_status(self, tid: str, status: str, by: str | None = None) -> dict | None: ...
    def set_task_marks(self, tid: str, marks: dict) -> dict | None: ...
    def set_senior_name(self, hid: str, name: str) -> None: ...
    def set_senior_photo(self, hid: str, photo: str | None) -> None: ...
    def add_push(self, hid: str, pid: str, sub: dict) -> None: ...
    def remove_push(self, hid: str, pid: str) -> None: ...
    def list_push(self, hid: str) -> dict: ...
    def add_answer(self, hid: str, lid: str, data: dict) -> dict: ...
    def get_answer(self, aid: str) -> dict | None: ...
    def list_answers(self, lid: str) -> list[dict]: ...
    def delete_letter(self, lid: str) -> list[str]: ...
    def delete_household(self, hid: str) -> None: ...
    def mark_deleted(self, hid: str, until: str) -> bool: ...
    def restore_household(self, hid: str) -> bool: ...
    def add_member(self, hid: str, name: str) -> dict: ...
    def list_members(self, hid: str) -> list[dict]: ...
    def remove_member(self, hid: str, mid: str) -> bool: ...
    def set_member_photo(self, hid: str, mid: str, photo: str | None) -> bool: ...
    def find_member(self, code: str) -> tuple[str, dict] | None: ...
    def mark_member_opened(self, hid: str, mid: str) -> None: ...
    def new_join_code(self, hid: str) -> dict: ...
    def request_join(self, code: str, name: str) -> str | None: ...
    def list_join_requests(self, hid: str) -> list[dict]: ...
    def answer_join(self, hid: str, rid: str, allow: bool) -> dict | None: ...
    def join_status(self, token: str) -> dict | None: ...


_PLAIN = re.compile(r"^[A-Za-z_][A-Za-z_0-9]*$")


def field_path(*parts: str) -> str:
    """A Firestore field path. IDs can hold "-", so those parts are quoted in backticks."""
    return ".".join(p if _PLAIN.match(p) else "`" + p.replace("\\", "\\\\").replace("`", "\\`") + "`" for p in parts)


SAVE_PLAN_TRIES = 4


def _whole(records: dict) -> list[dict]:
    """Records that were written in full. A record missing its ID is a leftover of a write that
    raced a delete; leaving it out keeps one bad record from breaking the whole list."""
    return [r for r in records.values() if isinstance(r, dict) and "id" in r and "household_id" in r]


class FirestoreStore:
    """One Firestore document per household, with its letters, tasks and answers inside.

    The Family page refreshes every 5 s, and Firestore bills each document read, so one document
    per household keeps a refresh to about one read. A short in-process cache (cache_s) lets the
    several store calls of one request share that read. Small `ids/{id}` documents say which
    household a letter, task or answer belongs to; that mapping never changes, so it's cached for good.

    `expire_at` moves forward on every write. A Firestore TTL policy on that field deletes a
    household nobody has touched for `retention_days`.
    """

    def __init__(self, db, retention_days: int = 90, cache_s: float = 1.0, prefix: str = ""):
        self.db = db
        self.retention = timedelta(days=retention_days)
        self.cache_s = cache_s
        self.households = db.collection(prefix + "households")
        self.ids = db.collection(prefix + "ids")
        self._lock = threading.Lock()
        self._docs: dict[str, tuple[float, dict | None]] = {}
        self._writes: dict[str, int] = {}  # per household: how many times its cached copy was dropped
        self._owner: dict[str, str] = {}

    # ---- internals ----
    def _now(self) -> datetime:
        return datetime.now(timezone.utc)

    def _expiry(self) -> datetime:
        return self._now() + self.retention

    def _doc(self, hid: str) -> dict | None:
        with self._lock:
            hit = self._docs.get(hid)
            seen = self._writes.get(hid, 0)
        if hit and time.monotonic() - hit[0] < self.cache_s:
            return hit[1]
        snap = self.households.document(hid).get()
        data = snap.to_dict() if snap.exists else None
        with self._lock:
            # A write that landed while this read was on its way makes it old: don't keep it,
            # or the next request would miss what was just written.
            if self._writes.get(hid, 0) == seen:
                self._docs[hid] = (time.monotonic(), data)
        return data

    def _forget(self, hid: str) -> None:
        with self._lock:
            self._docs.pop(hid, None)
            self._writes[hid] = self._writes.get(hid, 0) + 1

    def _household_of(self, item_id: str) -> str | None:
        with self._lock:
            hid = self._owner.get(item_id)
        if hid:
            return hid
        snap = self.ids.document(item_id).get()
        if not snap.exists:
            return None
        hid = snap.to_dict()["household_id"]
        with self._lock:
            self._owner[item_id] = hid
        return hid

    def _write(self, hid: str, fields: dict, new_ids: dict[str, str]) -> None:
        """Update the household and record new IDs in one atomic batch.

        Not on a household waiting out its undo: the write would move `expire_at` 90 days on,
        and the TTL would then keep letters the senior deleted. KeyError, as if it were gone."""
        if (self._doc(hid) or {}).get("deleted_until"):
            raise KeyError(hid)
        batch = self.db.batch()
        batch.update(self.households.document(hid), {**fields, "expire_at": self._expiry()})
        for item_id, kind in new_ids.items():
            batch.set(self.ids.document(item_id), {"household_id": hid, "kind": kind})
        batch.commit()
        self._forget(hid)
        with self._lock:
            self._owner.update({item_id: hid for item_id in new_ids})

    def _item(self, kind: str, item_id: str) -> tuple[str, dict] | None:
        hid = self._household_of(item_id)
        doc = self._doc(hid) if hid else None
        if not doc or item_id not in doc.get(kind, {}):
            return None
        return hid, doc[kind][item_id]

    # ---- the Store methods ----
    def create_household(self, caregiver_name: str = "") -> str:
        hid = _id()
        self.households.document(hid).set({
            "id": hid, "caregiver_name": caregiver_name, "created_at": self._now().isoformat(),
            "expire_at": self._expiry(), "letters": {}, "tasks": {}, "answers": {}, "members": {},
        })
        self._forget(hid)
        return hid

    # ---- members: helpers with their own link ----
    # A member's code maps to its household through ids/{code}, like a letter's ID. That mapping
    # never changes, so it's cached; whether the member is still there is read fresh every time.
    def add_member(self, hid: str, name: str) -> dict:
        from google.api_core.exceptions import NotFound

        m = _member(name, self._now().isoformat())
        try:
            self._write(hid, {field_path("members", m["id"]): m}, {m["code"]: "member"})
        except NotFound:
            raise KeyError(hid) from None
        return dict(m)

    def list_members(self, hid: str) -> list[dict]:
        doc = self._doc(hid) or {}
        members = [dict(m) for m in doc.get("members", {}).values() if isinstance(m, dict) and "code" in m]
        return sorted(members, key=lambda m: m["created_at"])

    def remove_member(self, hid: str, mid: str) -> bool:
        from google.api_core.exceptions import NotFound
        from google.cloud.firestore import DELETE_FIELD

        self._forget(hid)
        m = ((self._doc(hid) or {}).get("members") or {}).get(mid)
        if not isinstance(m, dict) or "code" not in m:
            return False
        batch = self.db.batch()
        batch.update(self.households.document(hid), {field_path("members", mid): DELETE_FIELD, "expire_at": self._expiry()})
        batch.delete(self.ids.document(m["code"]))
        try:
            batch.commit()
        except NotFound:  # the whole household was deleted meanwhile, which removed them too
            return False
        finally:
            self._forget(hid)
        with self._lock:
            self._owner.pop(m["code"], None)
        return True

    def set_member_photo(self, hid: str, mid: str, photo: str | None) -> bool:
        """Base64 JPEG, or None to remove it. Read fresh: a removed member gets no photo field
        (a dotted update would otherwise make a half member with no code)."""
        from google.api_core.exceptions import NotFound
        from google.cloud.firestore import DELETE_FIELD

        self._forget(hid)
        m = ((self._doc(hid) or {}).get("members") or {}).get(mid)
        if not isinstance(m, dict) or "code" not in m:
            return False
        try:
            self._write(hid, {field_path("members", mid, "photo"): photo or DELETE_FIELD}, {})
        except NotFound:  # the whole household was deleted meanwhile
            return False
        return True

    def find_member(self, code: str) -> tuple[str, dict] | None:
        hid = self._household_of(code)
        if not hid:
            return None
        # Fresh, not from the 1 s cache: a removal (maybe on another instance) counts at once.
        # The rest of the request then reads from the cache this fills.
        self._forget(hid)
        for m in ((self._doc(hid) or {}).get("members") or {}).values():
            if isinstance(m, dict) and m.get("code") == code:
                return hid, dict(m)
        return None

    def mark_member_opened(self, hid: str, mid: str) -> None:
        from google.api_core.exceptions import NotFound

        try:
            self._write(hid, {field_path("members", mid, "opened_at"): self._now().isoformat()}, {})
        except NotFound:  # deleted meanwhile; the request then finds nothing and answers 404
            pass

    # ---- joining by code ----
    # A live code maps to its household through ids/join.{code}. Codes are reused once they
    # expire, so that document is read fresh every time, never through the _owner cache. A join
    # token maps through ids/{token}, which never changes, like a letter's ID.
    def _code_ref(self, code: str):
        return self.ids.document("join." + code)

    def new_join_code(self, hid: str) -> dict:
        from google.api_core.exceptions import NotFound

        self._forget(hid)
        doc = self._doc(hid)
        if doc is None:
            raise KeyError(hid)
        for _ in range(100):
            code = _new_code()
            snap = self._code_ref(code).get()
            taken = snap.to_dict() if snap.exists else None
            if not taken or _past(taken["expires_at"]):
                break
        else:
            raise RuntimeError("no free join code")
        expires = (utcnow() + timedelta(seconds=JOIN_CODE_S)).isoformat()
        batch = self.db.batch()
        old = doc.get("join_code")
        # The code before stops working. Only while it's live is it surely still this household's.
        if isinstance(old, dict) and old.get("code") != code and not _past(old["expires_at"]):
            batch.delete(self._code_ref(old["code"]))
        batch.set(self._code_ref(code), {"household_id": hid, "kind": "join-code", "expires_at": expires})
        batch.update(self.households.document(hid),
                     {"join_code": {"code": code, "expires_at": expires}, "expire_at": self._expiry()})
        try:
            batch.commit()
        except NotFound:
            raise KeyError(hid) from None
        finally:
            self._forget(hid)
        return {"code": code, "expires_at": expires}

    def request_join(self, code: str, name: str) -> str | None:
        """Use up a code. The write carries a precondition, so two people typing the same code at
        once can't both use it: the second one reads again and finds it gone."""
        from google.api_core.exceptions import FailedPrecondition, NotFound
        from google.cloud.firestore import DELETE_FIELD

        snap = self._code_ref(code).get()
        hit = snap.to_dict() if snap.exists else None
        if not hit or _past(hit["expires_at"]):
            return None
        hid = hit["household_id"]
        ref = self.households.document(hid)
        for _ in range(SAVE_PLAN_TRIES):
            hsnap = ref.get()
            doc = hsnap.to_dict() if hsnap.exists else None
            live = (doc or {}).get("join_code") or {}
            if live.get("code") != code or _past(live["expires_at"]):
                return None
            req = _join_request(name)
            stale = _stale_requests(doc.get("joins") or {})
            fields = {"join_code": DELETE_FIELD, field_path("joins", req["id"]): req, "expire_at": self._expiry(),
                      **{field_path("joins", r["id"]): DELETE_FIELD for r in stale}}
            batch = self.db.batch()
            batch.update(ref, fields, option=self.db.write_option(last_update_time=hsnap.update_time))
            batch.delete(self._code_ref(code))
            batch.set(self.ids.document(req["token"]), {"household_id": hid, "kind": "join"})
            for r in stale:
                batch.delete(self.ids.document(r["token"]))
            try:
                batch.commit()
            except (FailedPrecondition, NotFound):
                continue
            self._forget(hid)
            with self._lock:
                self._owner[req["token"]] = hid
            return req["token"]
        self._forget(hid)
        return None

    def list_join_requests(self, hid: str) -> list[dict]:
        return _pending((self._doc(hid) or {}).get("joins") or {})

    def answer_join(self, hid: str, rid: str, allow: bool) -> dict | None:
        """Two taps on Allow at once must not make two members, so this write carries a
        precondition too: the request is read again and must still be waiting."""
        from google.api_core.exceptions import FailedPrecondition, NotFound

        ref = self.households.document(hid)
        for _ in range(SAVE_PLAN_TRIES):
            snap = ref.get()
            req = (((snap.to_dict() if snap.exists else None) or {}).get("joins") or {}).get(rid)
            if not isinstance(req, dict) or req.get("status") != "pending" or _request_expired(req):
                self._forget(hid)
                return None
            m = _member(req["name"], self._now().isoformat()) if allow else None
            fields = {field_path("joins", rid, "status"): "allowed" if allow else "declined", "expire_at": self._expiry()}
            if m:
                fields[field_path("members", m["id"])] = m
                fields[field_path("joins", rid, "member_code")] = m["code"]
            batch = self.db.batch()
            batch.update(ref, fields, option=self.db.write_option(last_update_time=snap.update_time))
            if m:
                batch.set(self.ids.document(m["code"]), {"household_id": hid, "kind": "member"})
            try:
                batch.commit()
            except (FailedPrecondition, NotFound):
                continue
            self._forget(hid)
            if m:
                with self._lock:
                    self._owner[m["code"]] = hid
            return {"status": "allowed" if allow else "declined", "member": dict(m) if m else None}
        self._forget(hid)
        return None

    def join_status(self, token: str) -> dict | None:
        hid = self._household_of(token)
        if not hid:
            return None
        self._forget(hid)  # fresh: the senior's answer may have come in on another instance
        doc = self._doc(hid) or {}
        if doc.get("deleted_until"):
            return None
        for req in (doc.get("joins") or {}).values():
            if isinstance(req, dict) and req.get("token") == token:
                return _join_answer(req)
        return None

    def set_caregiver_name(self, hid: str, caregiver_name: str) -> None:
        self._write(hid, {"caregiver_name": caregiver_name}, {})

    def set_senior_name(self, hid: str, name: str) -> None:
        self._write(hid, {"senior_name": name}, {})

    def set_senior_photo(self, hid: str, photo: str | None) -> None:
        from google.cloud.firestore import DELETE_FIELD

        self._write(hid, {"senior_photo": photo if photo else DELETE_FIELD}, {})

    def add_push(self, hid: str, pid: str, sub: dict) -> None:
        from google.cloud.firestore import DELETE_FIELD

        subs = self.list_push(hid)
        subs[pid] = {**sub, "created_at": self._now().isoformat()}
        drop = sorted(subs, key=lambda k: subs[k]["created_at"])[:-MAX_PUSH]
        self._write(hid, {field_path("push", pid): subs[pid], **{field_path("push", k): DELETE_FIELD for k in drop}}, {})

    def remove_push(self, hid: str, pid: str) -> None:
        from google.cloud.firestore import DELETE_FIELD

        if pid in self.list_push(hid):
            self._write(hid, {field_path("push", pid): DELETE_FIELD}, {})

    def list_push(self, hid: str) -> dict:
        return dict((self._doc(hid) or {}).get("push", {}))

    def get_household(self, hid: str) -> dict | None:
        doc = self._doc(hid)
        return {k: doc.get(k) for k in ("id", "caregiver_name", "senior_name", "senior_photo", "created_at", "deleted_until")} if doc else None

    def has_household(self, hid: str) -> bool:
        return self._doc(hid) is not None

    def list_letters(self, hid: str) -> list[dict]:
        doc = self._doc(hid) or {}
        return sorted(_whole(doc.get("letters", {})), key=lambda l: l["created_at"], reverse=True)

    def add_letter(self, hid: str, data: dict) -> str:
        from google.api_core.exceptions import NotFound

        lid = _id()
        record = mask_data({**data, "id": lid, "household_id": hid, "created_at": self._now().isoformat()})
        self._forget(hid)  # fresh: "Delete all" may have been tapped while the letter was being read
        try:
            self._write(hid, {field_path("letters", lid): record}, {lid: "letter"})
        except NotFound:  # the household was deleted while the letter was being read
            raise KeyError(hid) from None
        return lid

    def get_letter(self, lid: str) -> dict | None:
        found = self._item("letters", lid)
        return found[1] if found else None

    def update_letter(self, lid: str, **fields) -> None:
        found = self._item("letters", lid)
        if not found:
            raise KeyError(lid)
        self._write(found[0], {field_path("letters", lid, k): v for k, v in mask_data(fields).items()}, {})

    def add_tasks(self, hid: str, lid: str, tasks: list[dict]) -> list[dict]:
        out = [mask_data({**t, "id": _id(), "household_id": hid, "letter_id": lid, "status": "todo", "order": i})
               for i, t in enumerate(tasks)]
        if out:
            self._write(hid, {field_path("tasks", t["id"]): t for t in out}, {t["id"]: "task" for t in out})
        return out

    def save_plan(self, lid: str, plan: dict, tasks: list[dict]) -> list[dict] | None:
        """Save a letter's plan and its tasks together, only if the letter is still there.

        A field-path update on a deleted letter would write a record holding only `plan`. So the
        write carries a precondition: the household must be unchanged since it was read here. If
        something else wrote in between, read again and retry."""
        from google.api_core.exceptions import FailedPrecondition, NotFound

        hid = self._household_of(lid)
        if not hid:
            return None
        ref = self.households.document(hid)
        for _ in range(SAVE_PLAN_TRIES):
            snap = ref.get()
            doc = snap.to_dict() if snap.exists else None
            if not doc or lid not in doc.get("letters", {}) or doc.get("deleted_until"):
                self._forget(hid)
                return None
            out = [mask_data({**t, "id": _id(), "household_id": hid, "letter_id": lid, "status": "todo", "order": i})
                   for i, t in enumerate(tasks)]
            fields = {field_path("letters", lid, "plan"): mask_data(plan), "expire_at": self._expiry(),
                      **{field_path("tasks", t["id"]): t for t in out}}
            batch = self.db.batch()
            batch.update(ref, fields, option=self.db.write_option(last_update_time=snap.update_time))
            for t in out:
                batch.set(self.ids.document(t["id"]), {"household_id": hid, "kind": "task"})
            try:
                batch.commit()
            except (FailedPrecondition, NotFound):
                continue  # the household changed (or went) since the read: look again
            self._forget(hid)
            with self._lock:
                self._owner.update({t["id"]: hid for t in out})
            return out
        self._forget(hid)
        raise RuntimeError("the household kept changing; plan not saved")

    def list_tasks(self, hid: str) -> list[dict]:
        doc = self._doc(hid) or {}
        return sorted(_whole(doc.get("tasks", {})), key=lambda t: (t["status"] == "done", t.get("due_date") or "9999"))

    def set_task_status(self, tid: str, status: str, by: str | None = None) -> dict | None:
        from google.cloud.firestore import DELETE_FIELD

        found = self._item("tasks", tid)
        if not found:
            return None
        mark = {"done_by": by, "done_at": self._now().isoformat()} if status == "done" and by else {}
        gone = ("done_by", "done_at", *(TASK_MARKS if status == "done" else ()))
        self._write(found[0], {field_path("tasks", tid, "status"): status,
                               **{field_path("tasks", tid, k): mark.get(k, DELETE_FIELD) for k in gone}}, {})
        out = {k: v for k, v in found[1].items() if k not in gone}
        return {**out, "status": status, **mark}

    def set_task_marks(self, tid: str, marks: dict) -> dict | None:
        from google.cloud.firestore import DELETE_FIELD

        found = self._item("tasks", tid)
        if not found:
            return None
        self._write(found[0], {field_path("tasks", tid, k): DELETE_FIELD if v is None else v for k, v in marks.items()}, {})
        out = {**found[1], **marks}
        return {k: v for k, v in out.items() if v is not None}

    def add_answer(self, hid: str, lid: str, data: dict) -> dict:
        aid = _id()
        rec = mask_data({**data, "id": aid, "household_id": hid, "letter_id": lid, "created_at": self._now().isoformat()})
        self._write(hid, {field_path("answers", aid): rec}, {aid: "answer"})
        return rec

    def get_answer(self, aid: str) -> dict | None:
        found = self._item("answers", aid)
        return found[1] if found else None

    def list_answers(self, lid: str) -> list[dict]:
        hid = self._household_of(lid)
        doc = (self._doc(hid) if hid else None) or {}
        return sorted((a for a in _whole(doc.get("answers", {})) if a["letter_id"] == lid), key=lambda a: a["created_at"])

    def delete_letter(self, lid: str) -> list[str]:
        """Remove one letter with its tasks and answers, in one batch. Returns the IDs removed."""
        from google.cloud.firestore import DELETE_FIELD

        hid = self._household_of(lid)
        if not hid:
            return []
        self._forget(hid)  # read fresh: the tasks may have just been added
        doc = self._doc(hid) or {}
        if lid not in doc.get("letters", {}):
            return []
        kinds = {lid: "letters"}
        for kind in ("tasks", "answers"):
            kinds.update({i: kind for i, v in doc.get(kind, {}).items() if v.get("letter_id") == lid})
        batch = self.db.batch()
        batch.update(self.households.document(hid),
                     {**{field_path(kind, i): DELETE_FIELD for i, kind in kinds.items()}, "expire_at": self._expiry()})
        for i in kinds:
            batch.delete(self.ids.document(i))
        batch.commit()
        self._forget(hid)
        with self._lock:
            for i in kinds:
                self._owner.pop(i, None)
        return list(kinds)

    def delete_household(self, hid: str) -> None:
        """For good. The household document goes last: if a batch fails, a retry still finds the
        rest through it, so nothing is left behind that no one can reach."""
        self._forget(hid)
        doc = self._doc(hid)
        refs = []
        if doc:
            refs += [self.ids.document(i) for kind in ("letters", "tasks", "answers") for i in doc.get(kind, {})]
            refs += [self.ids.document(m["code"]) for m in (doc.get("members") or {}).values()
                     if isinstance(m, dict) and "code" in m]
            refs += [self.ids.document(r["token"]) for r in (doc.get("joins") or {}).values()
                     if isinstance(r, dict) and "token" in r]
            live = doc.get("join_code")
            if isinstance(live, dict) and not _past(live["expires_at"]):  # an expired one may be someone else's now
                refs.append(self._code_ref(live["code"]))
        refs.append(self.households.document(hid))
        for start in range(0, len(refs), 400):  # a batch takes at most 500 writes
            batch = self.db.batch()
            for ref in refs[start:start + 400]:
                batch.delete(ref)
            batch.commit()
        self._forget(hid)
        with self._lock:
            for k in [k for k, v in self._owner.items() if v == hid]:
                del self._owner[k]

    def mark_deleted(self, hid: str, until: str) -> bool:
        """Every link stops at once; the senior can undo until `until`. `expire_at` moves to that
        time, so the TTL policy removes the household even if no one opens the link again."""
        from google.api_core.exceptions import NotFound
        from google.cloud.firestore import DELETE_FIELD

        self._forget(hid)
        doc = self._doc(hid)
        if doc is None:
            return False
        batch = self.db.batch()
        live = doc.get("join_code")
        if isinstance(live, dict) and not _past(live["expires_at"]):
            batch.delete(self._code_ref(live["code"]))
        batch.update(self.households.document(hid), {"deleted_until": until, "join_code": DELETE_FIELD,
                                                     "expire_at": datetime.fromisoformat(until)})
        try:
            batch.commit()
        except NotFound:
            return False
        finally:
            self._forget(hid)
        return True

    def restore_household(self, hid: str) -> bool:
        from google.api_core.exceptions import NotFound
        from google.cloud.firestore import DELETE_FIELD

        try:
            self.households.document(hid).update({"deleted_until": DELETE_FIELD, "expire_at": self._expiry()})
        except NotFound:
            return False
        finally:
            self._forget(hid)
        return True


def make_store(kind: str = "memory", *, project: str = "", database: str = "", retention_days: int = 90) -> Store:
    if kind == "memory":
        return MemoryStore()
    if kind == "firestore":
        from google.cloud import firestore  # only needed when Firestore is switched on

        db = firestore.Client(project=project or None, database=database or "(default)")
        return FirestoreStore(db, retention_days=retention_days)
    raise ValueError(f"STORE must be memory or firestore, not {kind!r}")
