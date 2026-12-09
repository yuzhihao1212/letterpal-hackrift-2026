"""Who can do what: the senior's own link (owner), a helper's own link (member), a removed
helper, an unknown key, and another household. Runs on both stores, like the API tests."""

import app.main as main
from app.store import FirestoreStore
from tests.fake_firestore import FakeFirestore
from tests.test_api import client, everything_stored, undo_ends, upload  # noqa: F401  (client is a fixture)


def setup_family(c):
    """A household with one letter planned (one task, one answer) and one helper, Priya."""
    hid = c.post("/api/households").json()["id"]
    lid = upload(c, hid).json()["letter_id"]
    plan = c.post(f"/api/letters/{lid}/plan").json()
    tid = plan["tasks"][0]["id"]
    aid = c.post(f"/api/letters/{lid}/ask", data={"question": plan["plan"]["suggested_questions"][0]}).json()["id"]
    priya = c.post(f"/api/households/{hid}/members", json={"name": "Priya"}).json()
    return hid, lid, tid, aid, priya


def as_key(c, key):
    c.headers["X-Letterpal-Key"] = key


def test_owner_adds_a_helper_who_gets_their_own_link(client):
    hid, _, _, _, priya = setup_family(client)
    assert priya["name"] == "Priya" and priya["code"].startswith("m.") and priya["code"] != hid
    owner_view = client.get(f"/api/households/{hid}").json()
    assert owner_view["role"] == "owner" and owner_view["id"] == hid
    assert [(m["name"], m["code"]) for m in owner_view["members"]] == [("Priya", priya["code"])]


def test_a_helper_sees_the_family_but_never_a_key(client):
    hid, lid, tid, aid, priya = setup_family(client)
    code = priya["code"]
    as_key(client, code)
    view = client.get(f"/api/households/{code}")
    assert view.status_code == 200
    body = view.json()
    assert body["role"] == "member" and body["me"] == priya["id"] and "id" not in body
    assert [m["name"] for m in body["members"]] == ["Priya"] and "code" not in body["members"][0]

    responses = [
        view,
        client.get(f"/api/households/{code}/letters"),
        client.get(f"/api/households/{code}/tasks"),
        client.post(f"/api/letters/{lid}/plan"),
        client.post(f"/api/letters/{lid}/ask", data={"question": "Can I pay later?"}),
        client.patch(f"/api/tasks/{tid}", json={"status": "done"}),
    ]
    assert all(r.status_code in (200, 201) for r in responses), [r.status_code for r in responses]
    for r in responses:  # the owner's key must never reach a helper, in any answer
        assert hid not in r.text and "household_id" not in r.text


def test_a_helper_can_read_tick_ask_scan_and_cancel(client):
    hid, lid, tid, aid, priya = setup_family(client)
    code = priya["code"]
    as_key(client, code)
    assert client.post(f"/api/letters/{lid}/speech").status_code == 200
    assert client.post(f"/api/answers/{aid}/speech").status_code == 200
    assert client.patch(f"/api/tasks/{tid}", json={"status": "done"}).json()["status"] == "done"
    assert client.get(f"/api/households/{code}/tasks/{tid}/calendar.ics").status_code == 200
    new = client.post(f"/api/households/{code}/letters", files={"file": ("l.png", b"\x89PNG x", "image/png")},
                      data={"language": "en"})
    assert new.status_code == 201
    assert main._store.get_letter(new.json()["letter_id"])["household_id"] == hid  # lands in the senior's family
    assert client.delete(f"/api/households/{code}/letters/{new.json()['letter_id']}").status_code == 204
    assert main._store.get_letter(new.json()["letter_id"]) is None


def test_only_the_owner_manages_the_family(client):
    hid, _, _, _, priya = setup_family(client)
    code = priya["code"]
    other = client.post(f"/api/households/{hid}/members", json={"name": "Wei"}).json()
    assert client.post(f"/api/households/{code}/members", json={"name": "Stranger"}).status_code == 403
    assert client.delete(f"/api/households/{code}/members/{other['id']}").status_code == 403
    assert client.patch(f"/api/households/{code}", json={"caregiver_name": "X"}).status_code == 403
    assert client.delete(f"/api/households/{code}").status_code == 403
    assert main._store.has_household(hid)
    assert [m["name"] for m in client.get(f"/api/households/{hid}").json()["members"]] == ["Priya", "Wei"]


def test_removing_a_helper_stops_only_their_link_at_once(client):
    hid, lid, tid, aid, priya = setup_family(client)
    wei = client.post(f"/api/households/{hid}/members", json={"name": "Wei"}).json()
    code = priya["code"]
    as_key(client, code)
    assert client.get(f"/api/households/{code}/letters").status_code == 200  # works before

    assert client.delete(f"/api/households/{hid}/members/{priya['id']}").status_code == 204
    assert client.get(f"/api/households/{code}").status_code == 404
    assert client.get(f"/api/households/{code}/letters").status_code == 404
    assert client.get(f"/api/households/{code}/tasks").status_code == 404
    assert client.get(f"/api/households/{code}/tasks/{tid}/calendar.ics").status_code == 404
    # A letter, task or answer they already had open is closed to them too.
    assert client.post(f"/api/letters/{lid}/plan").status_code == 404
    assert client.post(f"/api/letters/{lid}/speech").status_code == 404
    assert client.post(f"/api/letters/{lid}/ask", data={"question": "x"}).status_code == 404
    assert client.post(f"/api/answers/{aid}/speech").status_code == 404
    assert client.post(f"/api/letters/{lid}/speech/stream").status_code == 404
    assert client.patch(f"/api/tasks/{tid}", json={"status": "done"}).status_code == 404

    assert client.get(f"/api/households/{wei['code']}/letters").status_code == 200  # Wei still in
    assert client.get(f"/api/households/{hid}/letters").status_code == 200  # and the senior
    assert [m["name"] for m in client.get(f"/api/households/{hid}").json()["members"]] == ["Wei"]
    assert code not in everything_stored()
    assert client.delete(f"/api/households/{hid}/members/{priya['id']}").status_code == 404  # already gone


def test_letter_routes_need_a_key_from_the_same_household(client):
    hid, lid, tid, aid, _ = setup_family(client)
    other = client.post("/api/households").json()["id"]
    for key in ("", "nonsense", "m.nonsense", other):
        as_key(client, key)
        assert client.post(f"/api/letters/{lid}/plan").status_code == 404, key
        assert client.post(f"/api/answers/{aid}/speech/stream").status_code == 404, key
        assert client.patch(f"/api/tasks/{tid}", json={"status": "done"}).status_code == 404, key
    assert main._store.list_tasks(hid)[0]["status"] == "todo"


def test_the_owner_sees_when_a_link_was_first_opened(client):
    hid, _, _, _, priya = setup_family(client)
    assert client.get(f"/api/households/{hid}").json()["members"][0]["opened_at"] is None
    client.get(f"/api/households/{priya['code']}")
    first = client.get(f"/api/households/{hid}").json()["members"][0]["opened_at"]
    assert first
    client.get(f"/api/households/{priya['code']}/letters")
    assert client.get(f"/api/households/{hid}").json()["members"][0]["opened_at"] == first  # set once


def test_delete_all_turns_off_every_helper_link_at_once(client, monkeypatch):
    hid, lid, tid, _, priya = setup_family(client)
    assert client.delete(f"/api/households/{hid}").status_code == 200
    assert client.get(f"/api/households/{priya['code']}").status_code == 404
    as_key(client, priya["code"])
    assert client.patch(f"/api/tasks/{tid}", json={"status": "done"}).status_code == 404
    assert client.post(f"/api/letters/{lid}/speech").status_code == 404
    as_key(client, hid)
    assert client.patch(f"/api/tasks/{tid}", json={"status": "done"}).status_code == 410
    assert client.post(f"/api/households/{hid}/members", json={"name": "Ahmad"}).status_code == 410
    undo_ends(monkeypatch)
    assert client.get(f"/api/households/{priya['code']}").status_code == 404  # this visit purges it
    assert priya["code"] not in everything_stored() and lid not in everything_stored()


def test_a_name_is_needed_to_add_someone(client):
    hid = client.post("/api/households").json()["id"]
    assert client.post(f"/api/households/{hid}/members", json={"name": "   "}).status_code == 422
    assert client.post(f"/api/households/{hid}/members", json={"name": ""}).status_code == 422
    assert client.post("/api/households/nope/members", json={"name": "A"}).status_code == 404


def test_a_removal_on_another_instance_counts_at_once():
    """Cloud Run may run the removal on one instance while another has the family cached."""
    db = FakeFirestore()
    a, b = FirestoreStore(db), FirestoreStore(db)
    hid = a.create_household()
    m = a.add_member(hid, "Priya")
    assert a.find_member(m["code"])[1]["name"] == "Priya"
    a.list_letters(hid)  # a now holds the household in its 1 s cache
    assert b.remove_member(hid, m["id"])
    assert a.find_member(m["code"]) is None


def test_a_helper_can_remove_only_letters_they_scanned(client):
    hid, lid, _, _, priya = setup_family(client)
    as_key(client, priya["code"])
    assert client.delete(f"/api/households/{priya['code']}/letters/{lid}").status_code == 403
    assert main._store.get_letter(lid)  # the senior's letter is still there
    mine = client.post(f"/api/households/{priya['code']}/letters", files={"file": ("l.png", b"\x89PNG x", "image/png")},
                       data={"language": "en"}).json()["letter_id"]
    as_key(client, hid)
    assert client.delete(f"/api/households/{hid}/letters/{mine}").status_code == 204  # the senior can


def test_a_key_that_could_not_be_a_link_is_just_unknown(client):
    _, lid, _, _, _ = setup_family(client)
    for key in ("a/b", "m./x", "m.a/b/c", "x" * 200, "with space"):
        as_key(client, key)
        assert client.post(f"/api/letters/{lid}/plan").status_code == 404, key

    class NeverAsked:  # real Firestore raises on a "/" in a document ID: such a key mustn't reach it
        def __getattr__(self, name):
            raise AssertionError(f"store.{name} was called")

    for key in ("a/b", "m./x", "m.a/b/c"):
        assert main._resolve(key, NeverAsked()) is None


def test_firestore_races_with_a_deleted_family_are_not_errors():
    """The family is deleted between reading a helper and writing to them (another tab, another instance)."""
    db = FakeFirestore()
    a, b = FirestoreStore(db), FirestoreStore(db)
    hid = a.create_household()
    m = a.add_member(hid, "Priya")
    stale = a._doc(hid)
    b.delete_household(hid)
    a.mark_member_opened(hid, m["id"])  # no error, and nothing comes back to life
    assert not FirestoreStore(db).has_household(hid)
    a._doc = lambda _hid: stale  # remove_member read the family just before it was deleted
    assert a.remove_member(hid, m["id"]) is False


def test_a_tick_records_who_and_when_and_an_untick_clears_it(client):
    hid, lid, tid, _, priya = setup_family(client)
    as_key(client, priya["code"])
    done = client.patch(f"/api/tasks/{tid}", json={"status": "done"}).json()
    assert done["done_by"] == priya["id"] and done["done_at"]
    as_key(client, hid)
    seen = next(t for t in client.get(f"/api/households/{hid}/tasks").json()["tasks"] if t["id"] == tid)
    assert seen["done_by"] == priya["id"]
    assert client.patch(f"/api/tasks/{tid}", json={"status": "done"}).json()["done_by"] == "owner"
    back = client.patch(f"/api/tasks/{tid}", json={"status": "todo"}).json()
    assert "done_by" not in back and "done_at" not in back
    seen = next(t for t in client.get(f"/api/households/{hid}/tasks").json()["tasks"] if t["id"] == tid)
    assert "done_by" not in seen and "done_at" not in seen


def test_the_seniors_name_reaches_helpers_and_keeps_the_old_helper_name(client):
    hid, _, _, _, priya = setup_family(client)
    client.patch(f"/api/households/{hid}", json={"caregiver_name": "Wei Ming"})
    assert client.patch(f"/api/households/{hid}", json={"senior_name": "  Ah Ma "}).json()["senior_name"] == "Ah Ma"
    view = client.get(f"/api/households/{priya['code']}").json()
    assert view["senior_name"] == "Ah Ma" and view["caregiver_name"] == "Wei Ming"
    assert client.patch(f"/api/households/{priya['code']}", json={"senior_name": "x"}).status_code == 403
    assert client.patch(f"/api/households/{hid}", json={"senior_name": "x" * 41}).status_code == 422


def task_seen(c, hid, tid):
    return next(t for t in c.get(f"/api/households/{hid}/tasks").json()["tasks"] if t["id"] == tid)


def test_a_helper_takes_a_step_on_and_only_they_give_it_back(client):
    hid, lid, tid, _, priya = setup_family(client)
    ravi = client.post(f"/api/households/{hid}/members", json={"name": "Ravi"}).json()
    as_key(client, priya["code"])
    on = client.patch(f"/api/tasks/{tid}", json={"claim": True}).json()
    assert on["claimed_by"] == priya["id"] and on["claimed_at"] and on["status"] == "todo"
    as_key(client, ravi["code"])
    assert client.patch(f"/api/tasks/{tid}", json={"claim": False}).status_code == 403  # not Ravi's to give back
    assert client.patch(f"/api/tasks/{tid}", json={"claim": True}).json()["claimed_by"] == ravi["id"]  # he takes it over
    assert client.patch(f"/api/tasks/{tid}", json={"claim": False}).status_code == 200
    as_key(client, hid)
    assert "claimed_by" not in task_seen(client, hid, tid) and "claimed_at" not in task_seen(client, hid, tid)


def test_a_helper_reminds_the_senior_and_the_senior_cannot_remind_themself(client):
    hid, lid, tid, _, priya = setup_family(client)
    assert client.patch(f"/api/tasks/{tid}", json={"remind": True}).status_code == 403  # the senior's own key
    as_key(client, priya["code"])
    sent = client.patch(f"/api/tasks/{tid}", json={"remind": True}).json()
    assert sent["reminded_by"] == priya["id"] and sent["reminded_at"]
    as_key(client, hid)
    assert task_seen(client, hid, tid)["reminded_by"] == priya["id"]


def test_ticking_a_step_clears_who_was_on_it_and_the_reminder(client):
    hid, lid, tid, _, priya = setup_family(client)
    as_key(client, priya["code"])
    client.patch(f"/api/tasks/{tid}", json={"claim": True})
    client.patch(f"/api/tasks/{tid}", json={"remind": True})
    done = client.patch(f"/api/tasks/{tid}", json={"status": "done"}).json()
    assert not {"claimed_by", "claimed_at", "reminded_by", "reminded_at"} & done.keys()
    as_key(client, hid)
    assert not {"claimed_by", "claimed_at", "reminded_by", "reminded_at"} & task_seen(client, hid, tid).keys()
    assert client.patch(f"/api/tasks/{tid}", json={"claim": True}).status_code == 409  # nothing left to take on


def test_a_task_change_is_exactly_one_of_status_claim_or_remind(client):
    hid, lid, tid, _, _ = setup_family(client)
    for body in ({}, {"status": "done", "claim": True}, {"remind": False}, {"claim": "yes"}):
        assert client.patch(f"/api/tasks/{tid}", json=body).status_code == 422, body
    other = client.post("/api/households").json()["id"]
    as_key(client, other)
    assert client.patch(f"/api/tasks/{tid}", json={"claim": True}).status_code == 404  # another family's step


def test_owner_clears_letters_and_the_family_stays_linked(client):
    hid, lid, tid, _, priya = setup_family(client)
    second = upload(client, hid).json()["letter_id"]
    out = client.delete(f"/api/households/{hid}/letters")
    assert out.status_code == 200 and out.json() == {"removed": 2}
    assert main._store.get_letter(lid) is None and main._store.get_letter(second) is None
    assert client.get(f"/api/households/{hid}/letters").json()["letters"] == []
    assert client.get(f"/api/households/{hid}/tasks").json()["tasks"] == []
    owner_view = client.get(f"/api/households/{hid}").json()
    assert [m["name"] for m in owner_view["members"]] == ["Priya"]
    as_key(client, priya["code"])
    assert client.get(f"/api/households/{priya['code']}").status_code == 200  # her link still works


def test_a_helper_cannot_clear_letters(client):
    hid, lid, _, _, priya = setup_family(client)
    as_key(client, priya["code"])
    assert client.delete(f"/api/households/{priya['code']}/letters").status_code == 403
    assert main._store.get_letter(lid) is not None


def test_clearing_an_empty_family_is_fine(client):
    hid = client.post("/api/households").json()["id"]
    assert client.delete(f"/api/households/{hid}/letters").json() == {"removed": 0}
