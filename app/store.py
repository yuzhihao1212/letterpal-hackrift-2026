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


class MemoryStore:
    def __init__(self):
        self._lock = threading.Lock()
        self.households: dict[str, dict] = {}
        self.letters: dict[str, dict] = {}
        self.tasks: dict[str, dict] = {}
        self.answers: dict[str, dict] = {}
        self.codes: dict[str, tuple[str, str]] = {}  # member code -> (household ID, member ID)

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

    def get_household(self, hid: str) -> dict | None:
        return self.households.get(hid)

    def set_caregiver_name(self, hid: str, caregiver_name: str) -> None:
        with self._lock:
            self.households[hid]["caregiver_name"] = caregiver_name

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
            if hid not in self.households:  # deleted while the letter was being read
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
            for t in tasks:
                tid = _id()
                rec = mask_data({**t, "id": tid, "household_id": hid, "letter_id": lid, "status": "todo"})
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
            for t in tasks:
                tid = _id()
                self.tasks[tid] = mask_data({**t, "id": tid, "household_id": hid, "letter_id": lid, "status": "todo"})
                out.append(self.tasks[tid])
        return out

    def list_tasks(self, hid: str) -> list[dict]:
        with self._lock:
            items = [t for t in self.tasks.values() if t["household_id"] == hid]
        return sorted(items, key=lambda t: (t["status"] == "done", t.get("due_date") or "9999"))

    def set_task_status(self, tid: str, status: str) -> dict | None:
        with self._lock:
            if tid not in self.tasks:
                return None
            self.tasks[tid]["status"] = status
            return self.tasks[tid]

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
            for code in [c for c, (h, _) in self.codes.items() if h == hid]:
                del self.codes[code]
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
    def set_task_status(self, tid: str, status: str) -> dict | None: ...
    def add_answer(self, hid: str, lid: str, data: dict) -> dict: ...
    def get_answer(self, aid: str) -> dict | None: ...
    def list_answers(self, lid: str) -> list[dict]: ...
    def delete_letter(self, lid: str) -> list[str]: ...
    def delete_household(self, hid: str) -> None: ...
    def add_member(self, hid: str, name: str) -> dict: ...
    def list_members(self, hid: str) -> list[dict]: ...
    def remove_member(self, hid: str, mid: str) -> bool: ...
    def find_member(self, code: str) -> tuple[str, dict] | None: ...
    def mark_member_opened(self, hid: str, mid: str) -> None: ...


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
        """Update the household and record new IDs in one atomic batch."""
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

    def set_caregiver_name(self, hid: str, caregiver_name: str) -> None:
        self._write(hid, {"caregiver_name": caregiver_name}, {})

    def get_household(self, hid: str) -> dict | None:
        doc = self._doc(hid)
        return {k: doc[k] for k in ("id", "caregiver_name", "created_at")} if doc else None

    def has_household(self, hid: str) -> bool:
        return self._doc(hid) is not None

    def list_letters(self, hid: str) -> list[dict]:
        doc = self._doc(hid) or {}
        return sorted(_whole(doc.get("letters", {})), key=lambda l: l["created_at"], reverse=True)

    def add_letter(self, hid: str, data: dict) -> str:
        from google.api_core.exceptions import NotFound

        lid = _id()
        record = mask_data({**data, "id": lid, "household_id": hid, "created_at": self._now().isoformat()})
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
        out = [mask_data({**t, "id": _id(), "household_id": hid, "letter_id": lid, "status": "todo"}) for t in tasks]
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
            if not doc or lid not in doc.get("letters", {}):
                self._forget(hid)
                return None
            out = [mask_data({**t, "id": _id(), "household_id": hid, "letter_id": lid, "status": "todo"}) for t in tasks]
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

    def set_task_status(self, tid: str, status: str) -> dict | None:
        found = self._item("tasks", tid)
        if not found:
            return None
        self._write(found[0], {field_path("tasks", tid, "status"): status}, {})
        return {**found[1], "status": status}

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
        doc = self._doc(hid)
        refs = [self.households.document(hid)]
        if doc:
            refs += [self.ids.document(i) for kind in ("letters", "tasks", "answers") for i in doc.get(kind, {})]
            refs += [self.ids.document(m["code"]) for m in (doc.get("members") or {}).values()
                     if isinstance(m, dict) and "code" in m]
        for start in range(0, len(refs), 400):  # a batch takes at most 500 writes
            batch = self.db.batch()
            for ref in refs[start:start + 400]:
                batch.delete(ref)
            batch.commit()
        self._forget(hid)
        with self._lock:
            for k in [k for k, v in self._owner.items() if v == hid]:
                del self._owner[k]


def make_store(kind: str = "memory", *, project: str = "", database: str = "", retention_days: int = 90) -> Store:
    if kind == "memory":
        return MemoryStore()
    if kind == "firestore":
        from google.cloud import firestore  # only needed when Firestore is switched on

        db = firestore.Client(project=project or None, database=database or "(default)")
        return FirestoreStore(db, retention_days=retention_days)
    raise ValueError(f"STORE must be memory or firestore, not {kind!r}")
