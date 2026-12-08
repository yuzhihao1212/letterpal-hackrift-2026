"""Questions about all her letters at once (app/household.py and POST /api/households/{hid}/ask)."""
import copy

from app import household as h
from app.config import Settings
from app.pipeline import SCAM_ANSWER
from app.schemas import HouseholdAnswer
from tests.fixtures import HDB_PLAN, HDB_READ, SCAM_PLAN
from tests.test_api import WAV, client, everything_stored, upload  # noqa: F401  (client is a fixture)


def letter(lid, plan, deadline="2026-12-19", amount=1240.5, created="2026-12-01T00:00:00"):
    read = copy.deepcopy(HDB_READ)
    read["extraction"]["deadline"]["value"] = deadline
    read["extraction"]["amount"]["value"] = amount
    return {"id": lid, "created_at": created, "read": read, "plan": {"plan": plan}}


def task(lid, due, status="todo"):
    return {"letter_id": lid, "due_date": due, "status": status, "title": f"Pay {lid}"}


HOSPITAL = letter("hosp", HDB_PLAN, deadline="2026-12-28", amount=860.0)
HDB = letter("hdb", HDB_PLAN)
SCAM = letter("scam", SCAM_PLAN, created="2026-12-08T00:00:00")
LETTERS = [HOSPITAL, HDB, SCAM]
TASKS = [task("hosp", "2026-12-28"), task("hdb", "2026-12-19"), task("scam", None)]


def test_rank_puts_scams_first_then_the_nearest_date():
    assert [l["id"] for l in h.rank(LETTERS, TASKS)] == ["scam", "hdb", "hosp"]


def test_rank_leaves_out_finished_and_unexplained_letters():
    tasks = [task("hosp", "2026-12-28", "done"), task("hdb", "2026-12-19"), task("scam", None)]
    unexplained = {**letter("new", HDB_PLAN), "plan": None}
    assert [l["id"] for l in h.rank([*LETTERS, unexplained], tasks)] == ["scam", "hdb"]


def test_the_model_never_sees_a_scams_amount_or_action():
    ctx, ids = h.context(LETTERS, TASKS)
    assert ctx["order_by_code"] == ["L1", "L2", "L3"] and ids["L1"]["id"] == "scam"
    scam = ctx["letters"][0]
    assert scam["scam"] is True and "fields" not in scam and "steps" not in scam
    assert "1,240.50" not in str(scam) and "Transfer funds" not in str(scam)
    assert ctx["letters"][1]["fields"]["amount"]["value"] == 1240.5


def answer(**kw):
    return HouseholdAnswer.model_validate({"question": "q", "on_topic": True, "answer": "Pay HDB first.", **kw})


def test_quotes_must_come_from_the_same_letter():
    _, ids = h.context(LETTERS, TASKS)
    out = h.checked(answer(letters=[
        {"letter": "L2", "source_quote": "by 19 December 2026"},          # in this letter: kept
        {"letter": "L3", "source_quote": "made up line"},                  # not in it: dropped
        {"letter": "L9", "source_quote": "by 19 December 2026"},          # no such letter: dropped
        {"letter": "L2", "source_quote": None},                            # same letter twice: dropped
    ]), ids, "en")
    assert out["letters"] == [
        {"letter_id": "hdb", "source_quote": "by 19 December 2026", "scam": False},
        {"letter_id": "hosp", "source_quote": None, "scam": False},
    ]


def test_pointing_to_a_scam_always_says_call_1799_and_quotes_nothing():
    _, ids = h.context(LETTERS, TASKS)
    out = h.checked(answer(letters=[{"letter": "L1", "source_quote": "by 19 December 2026"}]), ids, "zh")
    assert out["letters"] == [{"letter_id": "scam", "source_quote": None, "scam": True}]
    assert out["answer"] == "Pay HDB first." + SCAM_ANSWER["zh"]  # Chinese: no space between sentences


def test_at_most_three_letters():
    many = [letter(f"x{i}", HDB_PLAN) for i in range(5)]
    _, ids = h.context(many, [task(f"x{i}", "2026-12-20") for i in range(5)])
    out = h.checked(answer(letters=[{"letter": f"L{i}"} for i in range(1, 6)]), ids, "en")
    assert len(out["letters"]) == 3


def test_fake_answer_follows_codes_order():
    out = h.fake_answer(LETTERS, TASKS, "en", "Which first?", False)
    assert out["answer"].startswith("Start with the letter from Housing & Development Board.")
    assert "1799" in out["answer"]
    assert [c["letter_id"] for c in out["letters"]] == ["hdb", "hosp", "scam"]
    assert out["letters"][2]["source_quote"] is None


class AskAll:
    """Stands in for Gemini in the API tests: one fixed household answer."""

    def __init__(self, fake, reply):
        self.fake, self.reply, self.contents = fake, reply, None

    def json(self, *, schema, contents=None, check=None, **kw):
        if schema is not HouseholdAnswer:
            return self.fake.json(schema=schema, contents=contents, check=check, **kw)
        self.contents = contents
        return HouseholdAnswer.model_validate(self.reply)

    def speech(self, text):
        return self.fake.speech(text)


def two_letters(client):
    hid = client.post("/api/households").json()["id"]
    client.fake.plan = HDB_PLAN
    hdb = upload(client, hid, data=b"\x89PNG hdb").json()["letter_id"]
    client.post(f"/api/letters/{hdb}/plan")
    client.fake.plan = SCAM_PLAN
    scam = upload(client, hid, data=b"\x89PNG scam").json()["letter_id"]
    client.post(f"/api/letters/{scam}/plan")
    return hid, hdb, scam


def test_ask_all_answers_with_checked_letters_and_can_be_heard(client, monkeypatch):
    import app.main as main

    hid, hdb, scam = two_letters(client)
    llm = AskAll(client.fake, {"question": "", "on_topic": True, "answer": "Pay HDB first. Don't pay the MAS one.",
                               "letters": [{"letter": "L2", "source_quote": "by 19 December 2026"}, {"letter": "L1"}]})
    monkeypatch.setattr(main, "get_llm", lambda: llm)
    r = client.post(f"/api/households/{hid}/ask", data={"question": "Which first?", "language": "en"})
    assert r.status_code == 201
    a = r.json()
    assert a["question"] == "Which first?" and a["cached"] is False and "household_id" not in a
    assert [c["letter_id"] for c in a["letters"]] == [hdb, scam]
    assert a["letters"][0]["source_quote"] == "by 19 December 2026" and "1799" in a["answer"]
    assert "Transfer funds" not in str(llm.contents)  # the scam's own demand never reaches the model
    # It isn't any letter's answer, but it can still be heard.
    letters = client.get(f"/api/households/{hid}/letters").json()["letters"]
    assert all(l["answers"] == [] for l in letters)
    assert client.post(f"/api/answers/{a['id']}/speech").status_code == 200


def test_ask_all_by_voice_never_stores_the_recording(client, monkeypatch):
    import app.main as main

    hid, _, _ = two_letters(client)
    llm = AskAll(client.fake, {"question": "Which first?", "on_topic": True, "answer": "HDB first.", "letters": []})
    monkeypatch.setattr(main, "get_llm", lambda: llm)
    r = client.post(f"/api/households/{hid}/ask", files={"audio": ("q.wav", WAV, "audio/wav")}, data={"language": "en"})
    assert r.status_code == 201 and r.json()["spoken"] is True and r.json()["question"] == "Which first?"
    assert "RIFF" not in everything_stored()


def test_ask_all_rejects_bad_input(client):
    hid = client.post("/api/households").json()["id"]
    assert client.post(f"/api/households/{hid}/ask", data={"question": "hi"}).status_code == 409  # nothing explained
    two_letters_hid, _, _ = two_letters(client)
    assert client.post(f"/api/households/{two_letters_hid}/ask", data={"question": " "}).status_code == 422
    assert client.post(f"/api/households/{two_letters_hid}/ask", data={"question": "hi", "language": "fr"}).status_code == 422
    assert client.post("/api/households/nope/ask", data={"question": "hi"}).status_code == 404


def test_ask_all_down_says_so_but_fake_mode_answers_from_code(client, monkeypatch):
    import app.main as main
    from app.gemini import LLMError

    hid, hdb, _ = two_letters(client)

    def down():
        raise LLMError("down")

    monkeypatch.setattr(main, "get_llm", down)
    assert client.post(f"/api/households/{hid}/ask", data={"question": "Which first?"}).status_code == 503
    main.app.dependency_overrides[main.get_settings] = lambda: Settings(fake_gemini=True)
    try:
        a = client.post(f"/api/households/{hid}/ask", data={"question": "Which first?", "language": "en"}).json()
    finally:
        main.app.dependency_overrides.clear()
    assert a["cached"] is True and a["letters"][0]["letter_id"] == hdb and "1799" in a["answer"]
