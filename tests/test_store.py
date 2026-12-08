"""One set of behaviour checks for every store, plus Firestore-only checks.

The "emulator" case runs only when FIRESTORE_EMULATOR_HOST is set, e.g.
  gcloud emulators firestore start --host-port=localhost:8681
  FIRESTORE_EMULATOR_HOST=localhost:8681 .venv/bin/python -m pytest tests/test_store.py
"""

import os
import secrets
from datetime import datetime, timezone

import pytest

from app.store import FirestoreStore, MemoryStore
from tests.fake_firestore import FakeFirestore, split_path


def _emulator_store():
    if not os.environ.get("FIRESTORE_EMULATOR_HOST"):
        pytest.skip("FIRESTORE_EMULATOR_HOST not set")
    from google.cloud import firestore

    db = firestore.Client(project="letterpal-test")
    return FirestoreStore(db, cache_s=0, prefix=f"t{secrets.token_hex(4)}_")


@pytest.fixture(params=["memory", "fake-firestore", "emulator"])
def store(request):
    if request.param == "memory":
        return MemoryStore()
    if request.param == "fake-firestore":
        return FirestoreStore(FakeFirestore(), cache_s=0)
    return _emulator_store()


READ = {"extraction": {"sender": {"value": "HDB"}, "language_detected": "en"}}


def test_household_round_trip(store):
    hid = store.create_household("Wei Ming")
    assert store.has_household(hid)
    assert store.get_household(hid)["caregiver_name"] == "Wei Ming"
    assert not store.has_household("nope")
    assert store.get_household("nope") is None


def test_helper_named_later(store):
    hid = store.create_household()
    assert store.get_household(hid)["caregiver_name"] == ""
    store.set_caregiver_name(hid, "Wei Ming")
    assert store.get_household(hid)["caregiver_name"] == "Wei Ming"


def test_letters_tasks_and_answers(store):
    hid = store.create_household()
    lid = store.add_letter(hid, {"language": "zh", "read": READ})
    assert store.get_letter(lid)["read"] == READ
    store.update_letter(lid, plan={"plan": {"explanation": "要付钱"}})
    assert store.get_letter(lid)["plan"]["plan"]["explanation"] == "要付钱"
    assert [l["id"] for l in store.list_letters(hid)] == [lid]

    tasks = store.add_tasks(hid, lid, [{"title": "Pay", "due_date": "2026-12-19"}, {"title": "Call", "due_date": None}])
    assert [t["status"] for t in store.list_tasks(hid)] == ["todo", "todo"]
    done = store.set_task_status(tasks[0]["id"], "done")
    assert done["status"] == "done"
    assert [t["title"] for t in store.list_tasks(hid)] == ["Call", "Pay"]  # done tasks go last
    assert store.set_task_status("nope", "done") is None

    a1 = store.add_answer(hid, lid, {"question": "Can I pay later?", "answer": "Call HDB."})
    a2 = store.add_answer(hid, lid, {"question": "Who is this?", "answer": "HDB."})
    assert store.get_answer(a1["id"])["answer"] == "Call HDB."
    assert [a["id"] for a in store.list_answers(lid)] == [a1["id"], a2["id"]]
    assert store.get_letter("nope") is None and store.get_answer("nope") is None


def test_delete_letter_takes_its_tasks_and_answers(store):
    hid = store.create_household()
    keep = store.add_letter(hid, {"read": READ})
    store.add_tasks(hid, keep, [{"title": "Keep me", "assignee": "senior"}])
    lid = store.add_letter(hid, {"read": READ})
    tasks = store.add_tasks(hid, lid, [{"title": "Pay", "assignee": "senior"}])
    answer = store.add_answer(hid, lid, {"question": "Who?", "answer": "HDB."})
    gone = store.delete_letter(lid)
    assert set(gone) == {lid, tasks[0]["id"], answer["id"]}
    assert store.get_letter(lid) is None and store.get_answer(answer["id"]) is None
    assert [l["id"] for l in store.list_letters(hid)] == [keep]
    assert [t["title"] for t in store.list_tasks(hid)] == ["Keep me"]
    assert store.delete_letter(lid) == [] and store.delete_letter("nope") == []


def test_nric_is_masked_before_storing(store):
    hid = store.create_household()
    lid = store.add_letter(hid, {"read": {"text": "NRIC S1234567D"}})
    assert "S1234567D" not in str(store.get_letter(lid))
    store.update_letter(lid, plan={"note": "for S1234567D"})
    assert "S1234567D" not in str(store.get_letter(lid))


def test_delete_household_removes_everything(store):
    hid = store.create_household()
    other = store.create_household()
    lid = store.add_letter(hid, {"read": READ})
    tid = store.add_tasks(hid, lid, [{"title": "Pay"}])[0]["id"]
    aid = store.add_answer(hid, lid, {"question": "q", "answer": "a"})["id"]
    keep = store.add_letter(other, {"read": READ})
    store.delete_household(hid)
    assert not store.has_household(hid)
    assert store.get_letter(lid) is None and store.get_answer(aid) is None
    assert store.set_task_status(tid, "done") is None
    assert store.get_letter(keep) is not None


# ---- Firestore only ----

def test_field_paths_quote_ids_with_dashes():
    assert split_path("letters.`a-b`.plan") == ["letters", "a-b", "plan"]
    db = FakeFirestore()
    s = FirestoreStore(db, cache_s=0)
    hid = s.create_household()
    s._owner.clear()
    lid = s.add_letter(hid, {"read": READ})
    lid2 = "x-y_z"  # an ID like token_urlsafe makes, with a dash
    s._write(hid, {f"letters.`{lid2}`": {"id": lid2, "created_at": "1"}}, {lid2: "letter"})
    assert set(db.data["households"][hid]["letters"]) == {lid, lid2}


def test_data_survives_a_restart():
    db = FakeFirestore()
    hid = FirestoreStore(db).create_household("Wei Ming")
    first = FirestoreStore(db)
    lid = first.add_letter(hid, {"read": READ})
    tid = first.add_tasks(hid, lid, [{"title": "Pay"}])[0]["id"]
    later = FirestoreStore(db)  # a new instance after scale-to-zero
    assert later.get_letter(lid)["read"] == READ
    assert later.set_task_status(tid, "done")["status"] == "done"


def test_a_family_refresh_reads_one_document():
    db = FakeFirestore()
    s = FirestoreStore(db, cache_s=60)
    hid = s.create_household()
    lids = [s.add_letter(hid, {"read": READ}) for _ in range(5)]
    for lid in lids:
        s.add_answer(hid, lid, {"question": "q", "answer": "a"})
    db.reads = 0
    # What GET /letters and GET /tasks do on each 5-second refresh.
    s.has_household(hid)
    for l in s.list_letters(hid):
        s.list_answers(l["id"])
    s.has_household(hid)
    s.list_tasks(hid)
    assert db.reads == 1


def test_every_write_pushes_expiry_forward():
    db = FakeFirestore()
    s = FirestoreStore(db, retention_days=90, cache_s=0)
    hid = s.create_household()
    first = db.data["households"][hid]["expire_at"]
    s.add_letter(hid, {"read": READ})
    later = db.data["households"][hid]["expire_at"]
    assert later >= first
    assert 89 <= (later - datetime.now(timezone.utc)).days <= 90
    s.delete_household(hid)
    assert db.data["ids"] == {}


@pytest.fixture(params=["fake-firestore", "emulator"])
def fs_store(request):
    if request.param == "fake-firestore":
        return FirestoreStore(FakeFirestore(), cache_s=0)
    return _emulator_store()


def test_ids_with_dashes_work_end_to_end(fs_store, monkeypatch):
    # token_urlsafe IDs often hold "-" and "_"; force them so the quoted field paths are exercised.
    ids = iter(["h-1_a", "l-2_b", "t-3_c", "a-4_d"])
    monkeypatch.setattr("app.store._id", lambda: next(ids))
    s = fs_store
    hid = s.create_household("Wei-Ming")
    lid = s.add_letter(hid, {"read": READ})
    s.update_letter(lid, plan={"plan": {"explanation": "ok"}})
    tid = s.add_tasks(hid, lid, [{"title": "Pay"}])[0]["id"]
    assert s.set_task_status(tid, "done")["status"] == "done"
    aid = s.add_answer(hid, lid, {"question": "q", "answer": "a"})["id"]
    assert (hid, lid, tid, aid) == ("h-1_a", "l-2_b", "t-3_c", "a-4_d")
    assert s.get_letter(lid)["plan"]["plan"]["explanation"] == "ok"
    assert s.list_tasks(hid)[0]["status"] == "done"
    assert [a["id"] for a in s.list_answers(lid)] == [aid]
    s.delete_household(hid)
    assert s.get_letter(lid) is None


def test_expiry_is_a_timestamp_in_the_future(fs_store):
    hid = fs_store.create_household()
    fs_store.add_letter(hid, {"read": READ})
    snap = fs_store.households.document(hid).get().to_dict()
    assert 89 <= (snap["expire_at"] - datetime.now(timezone.utc)).days <= 90  # a TTL policy needs a timestamp


def test_save_plan_saves_the_plan_and_tasks_together(store):
    hid = store.create_household()
    lid = store.add_letter(hid, {"language": "en", "read": READ})
    tasks = store.save_plan(lid, {"plan": {"explanation": "Pay HDB."}}, [{"title": "Pay", "due_date": "2026-12-19"}])
    assert store.get_letter(lid)["plan"]["plan"]["explanation"] == "Pay HDB."
    assert [t["title"] for t in store.list_tasks(hid)] == ["Pay"]
    assert tasks[0]["letter_id"] == lid and tasks[0]["status"] == "todo"
    assert store.set_task_status(tasks[0]["id"], "done")["status"] == "done"


def test_save_plan_on_a_deleted_letter_writes_nothing(store):
    hid = store.create_household()
    lid = store.add_letter(hid, {"read": READ})
    store.delete_letter(lid)
    assert store.save_plan(lid, {"plan": {}}, [{"title": "Pay"}]) is None
    assert store.save_plan("nope", {"plan": {}}, []) is None
    assert store.list_letters(hid) == [] and store.list_tasks(hid) == []


def test_add_letter_to_a_deleted_household_is_refused(store):
    hid = store.create_household()
    store.delete_household(hid)
    with pytest.raises(KeyError):
        store.add_letter(hid, {"read": READ})


def _between_read_and_commit(db, action):
    """Run `action` once, just before the next batch commits: another writer getting in first."""
    real_batch = db.batch

    def batch():
        b = real_batch()
        real_commit = b.commit

        def commit():
            db.batch = real_batch
            action()
            real_commit()

        b.commit = commit
        return b

    db.batch = batch


@pytest.fixture(params=["fake-firestore", "emulator"])
def fstore(request):
    """A Firestore store on the fake, and on the real client when the emulator runs."""
    return FirestoreStore(FakeFirestore(), cache_s=0) if request.param == "fake-firestore" else _emulator_store()


def test_save_plan_does_not_bring_back_a_letter_deleted_mid_save(fstore):
    s = fstore
    hid = s.create_household()
    lid = s.add_letter(hid, {"read": READ})
    _between_read_and_commit(s.db, lambda: s.delete_letter(lid))
    assert s.save_plan(lid, {"plan": {"explanation": "x"}}, [{"title": "Pay"}]) is None
    raw = s.households.document(hid).get().to_dict()
    assert raw["letters"] == {} and raw["tasks"] == {}
    assert s.list_letters(hid) == [] and s.list_tasks(hid) == []
    assert not s.ids.document(lid).get().exists


def test_save_plan_retries_when_something_else_wrote_first(fstore):
    s = fstore
    hid = s.create_household()
    lid = s.add_letter(hid, {"read": READ})
    _between_read_and_commit(s.db, lambda: s.set_caregiver_name(hid, "Wei Ming"))
    tasks = s.save_plan(lid, {"plan": {"explanation": "x"}}, [{"title": "Pay"}])
    assert [t["title"] for t in tasks] == ["Pay"] and len(s.list_tasks(hid)) == 1  # saved once, not twice
    assert s.get_letter(lid)["plan"] == {"plan": {"explanation": "x"}}
    assert s.get_household(hid)["caregiver_name"] == "Wei Ming"


def test_a_read_that_started_before_a_write_is_not_cached():
    db = FakeFirestore()
    s = FirestoreStore(db, cache_s=60)
    hid = s.create_household()
    doc = s.households.document(hid)
    real_document = s.households.document

    class SlowDoc:  # the Family refresh's read: taken before the write, arriving after it
        def get(self):
            snap = doc.get()
            s.households.document = real_document
            s.add_letter(hid, {"read": READ})
            return snap

    s.households.document = lambda _hid: SlowDoc()
    assert s.list_letters(hid) == []  # the old read itself is old, and that's fine
    assert len(s.list_letters(hid)) == 1  # but it wasn't kept: the next read sees the letter


def test_lists_leave_out_a_record_that_is_not_whole():
    db = FakeFirestore()
    s = FirestoreStore(db, cache_s=0)
    hid = s.create_household()
    lid = s.add_letter(hid, {"read": READ})
    home = db.data["households"][hid]
    home["letters"]["ghost"] = {"plan": {}}
    home["tasks"]["ghost"] = {"status": "done"}
    home["answers"]["ghost"] = {"answer": "?"}
    assert [l["id"] for l in s.list_letters(hid)] == [lid]
    assert s.list_tasks(hid) == [] and s.list_answers(lid) == []


# ---- "Delete all" with an undo ----
UNTIL = "2099-01-01T00:00:00+00:00"


def test_a_deleted_household_can_be_restored_whole(store):
    hid = store.create_household()
    lid = store.add_letter(hid, {"read": READ})
    m = store.add_member(hid, "Priya")
    store.new_join_code(hid)
    assert store.mark_deleted(hid, UNTIL)
    assert store.get_household(hid)["deleted_until"] == UNTIL
    with pytest.raises(KeyError):  # a letter read meanwhile isn't kept
        store.add_letter(hid, {"read": READ})
    assert store.restore_household(hid)
    assert not store.get_household(hid).get("deleted_until")
    assert store.get_letter(lid) is not None and store.find_member(m["code"])[1]["name"] == "Priya"
    assert store.mark_deleted("nope", UNTIL) is False and store.restore_household("nope") is False


def test_deleting_ends_the_live_join_code_and_waiting_requests(store):
    hid = store.create_household()
    token = store.request_join(store.new_join_code(hid)["code"], "Priya")
    code = store.new_join_code(hid)["code"]
    store.mark_deleted(hid, UNTIL)
    assert store.request_join(code, "Ahmad") is None
    assert store.join_status(token) is None


def test_the_ttl_takes_a_deleted_household_when_the_undo_ends(fs_store):
    hid = fs_store.create_household()
    fs_store.mark_deleted(hid, UNTIL)
    assert fs_store.households.document(hid).get().to_dict()["expire_at"] == datetime.fromisoformat(UNTIL)
    with pytest.raises(KeyError):  # a late write must not push expire_at 90 days on again
        fs_store.set_caregiver_name(hid, "Wei Ming")
    assert fs_store.households.document(hid).get().to_dict()["expire_at"] == datetime.fromisoformat(UNTIL)
    fs_store.restore_household(hid)
    assert 89 <= (fs_store.households.document(hid).get().to_dict()["expire_at"] - datetime.now(timezone.utc)).days <= 90


def test_a_plan_finished_after_the_delete_is_not_saved(store):
    hid = store.create_household()
    lid = store.add_letter(hid, {"read": READ})
    store.mark_deleted(hid, UNTIL)
    if isinstance(store, MemoryStore):  # the memory store has no TTL to protect; it saves and purges later
        return
    assert store.save_plan(lid, {"plan": {}}, [{"title": "Pay"}]) is None


def test_delete_household_removes_the_household_document_last():
    """If a later batch fails, the household is still there, so a retry finds everything."""
    db = FakeFirestore()
    s = FirestoreStore(db, cache_s=0)
    hid = s.create_household()
    for _ in range(450):  # more than one batch of 400
        s.add_tasks(hid, s.add_letter(hid, {"read": READ}), [])
    real_batch, made = db.batch, []

    def batch():
        b = real_batch()
        made.append(b)
        if len(made) == 2:
            b.commit = lambda: (_ for _ in ()).throw(RuntimeError("network"))
        return b

    db.batch = batch
    with pytest.raises(RuntimeError):
        s.delete_household(hid)
    assert s.has_household(hid)
    db.batch = real_batch
    s.delete_household(hid)
    assert not s.has_household(hid) and db.data["ids"] == {}


def test_tasks_keep_the_letters_order_and_the_optional_mark(store):
    hid = store.create_household()
    lid = store.add_letter(hid, {"read": READ})
    saved = store.save_plan(lid, {"plan": {}}, [{"title": "Pay"}, {"title": "If paying is hard, call", "optional": True}])
    assert [t["order"] for t in saved] == [0, 1]
    by_order = sorted(store.list_tasks(hid), key=lambda t: t["order"])
    assert [(t["title"], t.get("optional", False)) for t in by_order] == [("Pay", False), ("If paying is hard, call", True)]
    tid = by_order[0]["id"]
    assert store.set_task_status(tid, "done", "owner")["done_by"] == "owner"
    assert "done_by" not in store.set_task_status(tid, "todo", "owner")
