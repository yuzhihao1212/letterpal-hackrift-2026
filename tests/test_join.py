"""Joining by code: the senior shows a 4-digit code, family type it with their name, and the
senior allows them or says no. Runs on both stores, like the API tests."""

from datetime import timedelta

import pytest

import app.main as main
import app.store as store_mod
from app.store import FirestoreStore
from tests.fake_firestore import FakeFirestore
from tests.test_api import client, everything_stored  # noqa: F401  (client is a fixture)


@pytest.fixture(autouse=True)
def fresh_limit(monkeypatch):
    monkeypatch.setattr(main, "_join_tries", main.TryLimit(main.JOIN_TRIES, 600))


def later(monkeypatch, seconds):
    """Move the store's clock forward."""
    now = store_mod.utcnow()
    monkeypatch.setattr(store_mod, "utcnow", lambda: now + timedelta(seconds=seconds))


def new_code(c, hid):
    r = c.post(f"/api/households/{hid}/join-code")
    assert r.status_code == 201
    return r.json()["code"]


def join(c, code, name="Priya"):
    return c.post("/api/join", json={"code": code, "name": name})


def answer(c, hid, rid, allow):
    return c.post(f"/api/households/{hid}/join-requests/{rid}", json={"allow": allow})


def test_code_then_yes_gives_the_family_member_their_own_link(client):
    hid = client.post("/api/households").json()["id"]
    code = new_code(client, hid)
    assert len(code) == 4 and code.isdigit()

    token = join(client, code).json()["token"]
    assert token.startswith("j.") and hid not in token
    assert client.get(f"/api/join/{token}").json() == {"status": "pending"}

    waiting = client.get(f"/api/households/{hid}").json()["join_requests"]
    assert [w["name"] for w in waiting] == ["Priya"] and "token" not in waiting[0]

    out = answer(client, hid, waiting[0]["id"], True).json()
    assert out["status"] == "allowed" and out["member"]["name"] == "Priya"
    status = client.get(f"/api/join/{token}").json()
    assert status == {"status": "allowed", "key": out["member"]["code"]}

    # The key is a member's own link, not the senior's: it opens the family as a helper.
    view = client.get(f"/api/households/{status['key']}").json()
    assert view["role"] == "member" and "id" not in view and "join_requests" not in view
    owner = client.get(f"/api/households/{hid}").json()
    assert owner["join_requests"] == [] and [m["name"] for m in owner["members"]] == ["Priya"]


def test_no_means_no_key(client):
    hid = client.post("/api/households").json()["id"]
    token = join(client, new_code(client, hid), "Stranger").json()["token"]
    rid = client.get(f"/api/households/{hid}").json()["join_requests"][0]["id"]
    assert answer(client, hid, rid, False).json() == {"status": "declined", "member": None}
    assert client.get(f"/api/join/{token}").json() == {"status": "declined"}
    assert client.get(f"/api/households/{hid}").json()["members"] == []
    assert answer(client, hid, rid, True).status_code == 404  # too late to change it to yes


def test_a_code_works_once(client):
    hid = client.post("/api/households").json()["id"]
    code = new_code(client, hid)
    assert join(client, code).status_code == 201
    r = join(client, code, "Someone else")
    assert r.status_code == 404 and "didn't work" in r.json()["detail"]


def test_a_new_code_stops_the_old_one(client):
    hid = client.post("/api/households").json()["id"]
    first = new_code(client, hid)
    second = new_code(client, hid)
    if first != second:
        assert join(client, first).status_code == 404
    assert join(client, second).status_code == 201


def test_a_code_runs_out_after_ten_minutes(client, monkeypatch):
    hid = client.post("/api/households").json()["id"]
    code = new_code(client, hid)
    later(monkeypatch, store_mod.JOIN_CODE_S + 1)
    assert join(client, code).status_code == 404


def test_a_request_nobody_answers_runs_out(client, monkeypatch):
    hid = client.post("/api/households").json()["id"]
    token = join(client, new_code(client, hid)).json()["token"]
    rid = client.get(f"/api/households/{hid}").json()["join_requests"][0]["id"]
    later(monkeypatch, store_mod.JOIN_REQUEST_S + 1)
    assert client.get(f"/api/households/{hid}").json()["join_requests"] == []
    assert client.get(f"/api/join/{token}").json() == {"status": "expired"}
    assert answer(client, hid, rid, True).status_code == 404


def test_only_the_senior_makes_codes_and_answers(client):
    hid = client.post("/api/households").json()["id"]
    priya = client.post(f"/api/households/{hid}/members", json={"name": "Priya"}).json()
    assert client.post(f"/api/households/{priya['code']}/join-code").status_code == 403
    join(client, new_code(client, hid), "Ravi")
    rid = client.get(f"/api/households/{hid}").json()["join_requests"][0]["id"]
    assert answer(client, priya["code"], rid, True).status_code == 403
    other = client.post("/api/households").json()["id"]
    assert answer(client, other, rid, True).status_code == 404  # another family's request


def test_bad_input_is_refused(client):
    hid = client.post("/api/households").json()["id"]
    code = new_code(client, hid)
    assert join(client, code, "   ").status_code == 422
    for wrong in ("", "12", "12345", "abcd"):
        assert join(client, wrong).status_code == 404, wrong
    assert join(client, f" {code[:2]} {code[2:]} ").status_code == 201  # spaces typed in are fine
    for token in ("nope", "j./x", "j.short", "m." + "x" * 24):
        assert client.get(f"/api/join/{token}").status_code == 404, token


def test_guessing_is_capped(client):
    hid = client.post("/api/households").json()["id"]
    code = new_code(client, hid)
    wrong = "0000" if code != "0000" else "1111"
    for _ in range(main.JOIN_TRIES):
        assert join(client, wrong).status_code == 404
    r = join(client, code)  # even the right code waits now
    assert r.status_code == 429


def test_the_tries_count_by_the_address_cloud_run_adds():
    from starlette.requests import Request

    def req(xff):
        return Request({"type": "http", "headers": [(b"x-forwarded-for", xff.encode())], "client": ("10.0.0.1", 1)})

    assert main._caller(req("1.2.3.4")) == "1.2.3.4"
    assert main._caller(req("made-up, 5.6.7.8")) == "5.6.7.8"


def test_deleting_the_family_ends_codes_and_requests(client):
    hid = client.post("/api/households").json()["id"]
    token = join(client, new_code(client, hid)).json()["token"]
    code = new_code(client, hid)
    assert client.delete(f"/api/households/{hid}").status_code == 200
    assert client.get(f"/api/join/{token}").status_code == 404
    assert join(client, code).status_code == 404
    main._store.delete_household(hid)  # what the end of the undo does
    assert token not in everything_stored()


class StaleFirst:
    """A document whose first read gives an old snapshot: as if this instance read it just
    before another instance wrote."""

    def __init__(self, ref, snaps):
        self.ref, self.snaps = ref, snaps

    def get(self):
        return self.snaps.pop(self.ref.id) if self.ref.id in self.snaps else self.ref.get()

    def __getattr__(self, name):
        return getattr(self.ref, name)


def test_two_people_with_one_code_at_once_get_one_request():
    """Both instances read the code and the family before either writes: only one may use it."""
    db = FakeFirestore()
    a, b = FirestoreStore(db), FirestoreStore(db)
    hid = a.create_household()
    code = a.new_join_code(hid)["code"]
    snaps = {"join." + code: a._code_ref(code).get(), hid: a.households.document(hid).get()}
    assert a.request_join(code, "Priya")

    real_code_ref, real_households = b._code_ref, b.households

    class Households:
        def document(self, doc_id):
            return StaleFirst(real_households.document(doc_id), snaps)

    b._code_ref = lambda c: StaleFirst(real_code_ref(c), snaps)
    b.households = Households()
    assert b.request_join(code, "Stranger") is None
    assert not snaps  # b did read the old copies, so its write was the one refused
    assert [r["name"] for r in a.list_join_requests(hid)] == ["Priya"]


def test_two_taps_on_allow_make_one_member():
    db = FakeFirestore()
    a, b = FirestoreStore(db), FirestoreStore(db)
    hid = a.create_household()
    a.request_join(a.new_join_code(hid)["code"], "Priya")
    rid = a.list_join_requests(hid)[0]["id"]
    assert a.answer_join(hid, rid, True)["status"] == "allowed"
    assert b.answer_join(hid, rid, True) is None
    assert [m["name"] for m in a.list_members(hid)] == ["Priya"]
