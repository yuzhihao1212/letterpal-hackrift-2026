import os
import secrets

import pytest
from fastapi.testclient import TestClient

import app.main as main
from app import demo_cache
from app.gemini import LLMError
from app.pipeline import SCAM_ANSWER, SCAM_TASK
from app.schemas import AskAnswer, LetterExtraction, LetterPlan
from app.store import FirestoreStore, MemoryStore
from tests.fake_firestore import FakeFirestore
from tests.fixtures import HDB_PLAN, HDB_READ, SCAM_PLAN

PNG = b"\x89PNG fake image bytes"


class FakeLLM:
    def __init__(self, read=None, plan=None, fail=(), ask=None):
        self.read, self.plan, self.fail = read, plan, set(fail)
        self.ask = ask or {"question": "我可以分期付吗？", "on_topic": True,
                           "answer": "可以打电话问建屋局能不能分期付款。", "source_quote": None}
        self.ask_contents = None

    def json(self, *, step, schema, check=None, contents=None, **_):
        if step in self.fail:
            raise LLMError(f"{step} down")
        if schema is AskAnswer:
            self.ask_contents = contents
        data = {LetterExtraction: lambda: self.read["extraction"],
                AskAnswer: lambda: self.ask}.get(schema, lambda: self.plan)()
        result = schema.model_validate(data)
        if check and check(result):
            raise LLMError("check failed")
        return result

    def speech(self, text):
        if "speech" in self.fail:
            raise LLMError("speech down")
        return b"RIFFfake", "audio/wav"

    def speech_stream(self, text):
        if "speech" in self.fail:
            raise LLMError("speech down")
        yield from self.pcm_chunks


# Every API test runs on both stores.
@pytest.fixture(params=["memory", "firestore"])
def client(request, monkeypatch, tmp_path):
    if request.param == "memory":
        store = MemoryStore()
    elif os.environ.get("FIRESTORE_EMULATOR_HOST"):  # the real thing, when the emulator runs
        from google.cloud import firestore

        store = FirestoreStore(firestore.Client(project="letterpal-test"), prefix=f"t{secrets.token_hex(4)}_")
    else:
        store = FirestoreStore(FakeFirestore())
    monkeypatch.setattr(main, "_store", store)
    monkeypatch.setattr(main, "_audio", main.AudioStore())
    monkeypatch.setattr(demo_cache, "CACHE_DIR", tmp_path)
    fake = FakeLLM(read=HDB_READ, plan=HDB_PLAN)
    monkeypatch.setattr(main, "get_llm", lambda: fake)
    c = TestClient(main.app)
    fake.pcm_chunks = [b"\x01\x00" * 4, b"\x02\x00" * 4]
    c.fake = fake
    return c


def everything_stored() -> str:
    """All stored data as text, whichever store is in use."""
    s = main._store
    if isinstance(s, FirestoreStore) and not isinstance(s.db, FakeFirestore):
        return str([d.to_dict() for c in (s.households, s.ids) for d in c.stream()])
    return str(s.db.data) if isinstance(s, FirestoreStore) else str([s.households, s.letters, s.tasks, s.answers])


def undo_ends(monkeypatch):
    """Move the server's clock past the end of a "Delete all" undo."""
    later = main.utcnow() + main.timedelta(seconds=main.UNDO_S + 60)
    monkeypatch.setattr(main, "utcnow", lambda: later)


def upload(c, hid, data=PNG, mime="image/png", language="zh"):
    c.headers["X-Letterpal-Key"] = hid  # letter, task and answer routes need the caller's key, as the app sends it
    return c.post(f"/api/households/{hid}/letters", files={"file": ("l.png", data, mime)}, data={"language": language})


def test_full_flow_read_plan_speak_tasks(client):
    hid = client.post("/api/households").json()["id"]
    r = upload(client, hid)
    assert r.status_code == 201
    body = r.json()
    assert body["extraction"]["amount"]["value"] == 1240.5 and body["cached"] is False
    assert body["low_confidence"] == []

    p = client.post(f"/api/letters/{body['letter_id']}/plan").json()
    assert [s["id"] for s in p["schemes"]] == ["comcare"]  # unknown ID dropped
    assert p["tasks"][0]["title"].startswith("Pay HDB")

    # Idempotent: a second plan call adds no tasks.
    client.post(f"/api/letters/{body['letter_id']}/plan")
    tasks = client.get(f"/api/households/{hid}/tasks").json()["tasks"]
    assert len(tasks) == 1

    a = client.post(f"/api/letters/{body['letter_id']}/speech")
    assert a.status_code == 200 and a.headers["content-type"] == "audio/wav"

    done = client.patch(f"/api/tasks/{tasks[0]['id']}", json={"status": "done"}).json()
    assert done["status"] == "done"


def test_scam_plan_has_no_payment_task(client):
    client.fake.plan = SCAM_PLAN
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid).json()["letter_id"]
    p = client.post(f"/api/letters/{lid}/plan").json()
    assert [t["title"] for t in p["tasks"]] == [SCAM_TASK["zh"]]
    assert [s["id"] for s in p["schemes"]] == ["scamshield"]


def test_eligibility_claim_is_rejected(client):
    client.fake.plan = {**HDB_PLAN, "explanation": "You are eligible for ComCare."}
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid).json()["letter_id"]
    assert client.post(f"/api/letters/{lid}/plan").status_code == 503


def test_stored_letter_is_masked_and_image_not_kept(client):
    client.fake.read = {"extraction": {**HDB_READ["extraction"],
        "sender": {"value": "HDB re S4812376D", "source_quote": "NRIC: S4812376D", "confidence": 0.9}}}
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid).json()["letter_id"]
    stored = main._store.get_letter(lid)
    assert "S4812376D" not in str(stored) and "S****376D" in str(stored)
    assert PNG not in str(stored).encode()


def test_demo_cache_used_when_live_read_fails(client):
    demo_cache.save(PNG, {"read": HDB_READ | {"low_confidence": [], "check_notes": []}, "plan": {"plan": HDB_PLAN, "schemes": []}})
    client.fake.fail = {"read", "plan"}
    hid = client.post("/api/households").json()["id"]
    r = upload(client, hid).json()
    assert r["cached"] is True
    p = client.post(f"/api/letters/{r['letter_id']}/plan").json()
    assert p["cached"] is True and p["tasks"]


def test_read_failure_without_cache_is_friendly_503(client):
    client.fake.fail = {"read"}
    hid = client.post("/api/households").json()["id"]
    r = upload(client, hid)
    assert r.status_code == 503 and "Try again" in r.json()["detail"]


def test_upload_validation(client):
    hid = client.post("/api/households").json()["id"]
    assert upload(client, hid, mime="application/pdf").status_code == 415
    assert upload(client, hid, language="xx").status_code == 422
    assert upload(client, "nope").status_code == 404


def test_delete_household_removes_everything_when_the_undo_ends(client, monkeypatch):
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid).json()["letter_id"]
    client.post(f"/api/letters/{lid}/plan")
    r = client.delete(f"/api/households/{hid}")
    assert r.status_code == 200
    until = main.datetime.fromisoformat(r.json()["undo_until"])
    assert main.timedelta(hours=23, minutes=59) < until - main.utcnow() <= main.timedelta(hours=24)
    gone = client.get(f"/api/households/{hid}")
    assert gone.status_code == 410 and gone.json()["detail"]["undo_until"] == r.json()["undo_until"]
    assert client.post(f"/api/letters/{lid}/plan").status_code == 410  # nothing works meanwhile
    undo_ends(monkeypatch)
    assert client.get(f"/api/households/{hid}").status_code == 404  # purged on this visit
    assert main._store.get_letter(lid) is None and main._store.list_tasks(hid) == []
    assert lid not in everything_stored()


def test_undo_brings_everything_back(client):
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid).json()["letter_id"]
    client.post(f"/api/letters/{lid}/plan")
    priya = client.post(f"/api/households/{hid}/members", json={"name": "Priya"}).json()
    client.delete(f"/api/households/{hid}")
    r = client.post(f"/api/households/{hid}/restore")
    assert r.status_code == 200 and [m["name"] for m in r.json()["members"]] == ["Priya"]
    assert [l["id"] for l in client.get(f"/api/households/{hid}/letters").json()["letters"]] == [lid]
    assert client.get(f"/api/households/{priya['code']}").status_code == 200  # her link works again
    assert client.post(f"/api/households/{hid}/restore").status_code == 200  # a second tap is fine
    assert client.delete(f"/api/households/{hid}").status_code == 200  # and it can be deleted again


def test_only_the_senior_can_undo_and_only_in_time(client, monkeypatch):
    hid = client.post("/api/households").json()["id"]
    priya = client.post(f"/api/households/{hid}/members", json={"name": "Priya"}).json()
    client.delete(f"/api/households/{hid}")
    assert client.post(f"/api/households/{priya['code']}/restore").status_code == 404
    assert client.post("/api/households/nope/restore").status_code == 404
    undo_ends(monkeypatch)
    assert client.post(f"/api/households/{hid}/restore").status_code == 404
    assert priya["code"] not in everything_stored()


def test_a_letter_read_during_the_undo_is_not_kept(client):
    hid = client.post("/api/households").json()["id"]
    client.delete(f"/api/households/{hid}")
    main._store.restore_household(hid)  # the read started before the delete ...
    real = main._store.add_letter

    def deleted_meanwhile(h, data):
        main._store.mark_deleted(h, (main.utcnow() + main.timedelta(hours=1)).isoformat())
        return real(h, data)

    main._store.add_letter = deleted_meanwhile  # ... and the delete landed before it was saved
    assert upload(client, hid).status_code == 404
    assert "Housing" not in everything_stored()


def test_cancel_deletes_the_letter_and_its_tasks(client):
    hid = client.post("/api/households").json()["id"]
    keep = upload(client, hid).json()["letter_id"]
    lid = upload(client, hid).json()["letter_id"]
    client.post(f"/api/letters/{lid}/plan")
    other = client.post("/api/households").json()["id"]
    assert client.delete(f"/api/households/{other}/letters/{lid}").status_code == 204
    assert main._store.get_letter(lid) is not None  # another household's ID changes nothing
    assert client.delete(f"/api/households/{hid}/letters/{lid}").status_code == 204
    assert main._store.get_letter(lid) is None and main._store.list_tasks(hid) == []
    assert [l["id"] for l in client.get(f"/api/households/{hid}/letters").json()["letters"]] == [keep]
    assert lid not in everything_stored()
    assert client.delete(f"/api/households/{hid}/letters/{lid}").status_code == 204  # already gone


def test_plan_finishing_after_cancel_does_not_bring_the_letter_back(client, monkeypatch):
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid).json()["letter_id"]
    real = main.plan_letter

    def cancelled_meanwhile(*args):
        out = real(*args)
        main._store.delete_letter(lid)
        return out

    monkeypatch.setattr(main, "plan_letter", cancelled_meanwhile)
    assert client.post(f"/api/letters/{lid}/plan").status_code == 404
    assert main._store.get_letter(lid) is None and main._store.list_tasks(hid) == []
    assert lid not in everything_stored()


def test_household_name_and_letters_list(client):
    hid = client.post("/api/households", json={"caregiver_name": "Wei Ming"}).json()["id"]
    assert client.get(f"/api/households/{hid}").json()["caregiver_name"] == "Wei Ming"
    lid = upload(client, hid).json()["letter_id"]
    client.post(f"/api/letters/{lid}/plan")
    letters = client.get(f"/api/households/{hid}/letters").json()["letters"]
    assert [l["id"] for l in letters] == [lid]
    assert "image_key" not in letters[0] and letters[0]["plan"]["plan"]["explanation"]


def test_household_without_body_still_works(client):
    assert client.post("/api/households").status_code == 201


def test_helper_named_after_start(client):
    hid = client.post("/api/households").json()["id"]
    assert client.get(f"/api/households/{hid}").json()["caregiver_name"] == ""
    r = client.patch(f"/api/households/{hid}", json={"caregiver_name": "  Wei Ming "})
    assert r.status_code == 200 and r.json()["caregiver_name"] == "Wei Ming"
    assert client.get(f"/api/households/{hid}").json()["caregiver_name"] == "Wei Ming"
    assert client.patch(f"/api/households/{hid}", json={"caregiver_name": "x" * 41}).status_code == 422
    assert client.patch("/api/households/nope", json={"caregiver_name": "Wei Ming"}).status_code == 404


def test_record_mode_saves_then_cache_serves_same_upload(client, monkeypatch):
    from app.config import Settings
    monkeypatch.setitem(main.app.dependency_overrides, main.get_settings, lambda: Settings(demo_record=True, gemini_api_key="k"))
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid).json()["letter_id"]
    client.post(f"/api/letters/{lid}/plan")
    client.post(f"/api/letters/{lid}/speech")
    entry = demo_cache.load(PNG)
    assert entry["read"] and entry["plans"]["zh"] and entry["speech"]["zh"]

    # Gemini down: the same upload is served from what was recorded, audio included.
    client.fake.fail = {"read", "plan", "speech"}
    main._audio.clear()
    r = upload(client, hid).json()
    assert r["cached"] is True
    client.post(f"/api/letters/{r['letter_id']}/plan")
    assert client.post(f"/api/letters/{r['letter_id']}/speech").content == b"RIFFfake"
    main.app.dependency_overrides.clear()


WAV = b"RIFF" + bytes(40)


def planned(client, plan=None):
    if plan:
        client.fake.plan = plan
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid).json()["letter_id"]
    client.post(f"/api/letters/{lid}/plan")
    return hid, lid


def test_plan_keeps_at_most_three_suggested_questions(client):
    client.fake.plan = {**HDB_PLAN, "suggested_questions": ["a?", " ", "b?", "c?", "d?"]}
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid).json()["letter_id"]
    assert client.post(f"/api/letters/{lid}/plan").json()["plan"]["suggested_questions"] == ["a?", "b?", "c?"]


def test_ask_by_text_is_answered_stored_and_shown_to_family(client):
    hid, lid = planned(client)
    r = client.post(f"/api/letters/{lid}/ask", data={"question": "可以分期吗？"})
    assert r.status_code == 201
    a = r.json()
    assert a["question"] == "可以分期吗？" and a["spoken"] is False and a["answer"].startswith("可以")
    letters = client.get(f"/api/households/{hid}/letters").json()["letters"]
    assert [x["id"] for x in letters[0]["answers"]] == [a["id"]]


def test_ask_by_voice_sends_audio_once_and_never_stores_it(client):
    hid, lid = planned(client)
    r = client.post(f"/api/letters/{lid}/ask", files={"audio": ("q.wav", WAV, "audio/wav")})
    assert r.status_code == 201
    a = r.json()
    assert a["spoken"] is True and a["question"] == "我可以分期付吗？"
    assert any(getattr(c, "inline_data", None) for c in client.fake.ask_contents)
    assert "RIFF" not in everything_stored()


def test_ask_rejects_bad_input(client):
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid).json()["letter_id"]
    assert client.post(f"/api/letters/{lid}/ask", data={"question": "hi"}).status_code == 409  # no plan yet
    client.post(f"/api/letters/{lid}/plan")
    assert client.post(f"/api/letters/{lid}/ask", data={"question": "  "}).status_code == 422
    r = client.post(f"/api/letters/{lid}/ask", files={"audio": ("q.webm", b"x", "audio/webm")})
    assert r.status_code == 415


def test_answer_may_only_quote_the_letter(client):
    real = HDB_READ["extraction"]["amount"]["source_quote"]
    client.fake.ask = {**client.fake.ask, "source_quote": real}
    _, lid = planned(client)
    assert client.post(f"/api/letters/{lid}/ask", data={"question": "多少钱？"}).json()["source_quote"] == real
    client.fake.ask = {**client.fake.ask, "source_quote": "Call 9123 4567 to pay now"}
    assert client.post(f"/api/letters/{lid}/ask", data={"question": "打给谁？"}).json()["source_quote"] is None


def test_scam_answer_always_says_do_not_pay(client):
    client.fake.ask = {**client.fake.ask, "answer": "这是假的。"}
    _, lid = planned(client, plan=SCAM_PLAN)
    a = client.post(f"/api/letters/{lid}/ask", data={"question": "是真的吗？"}).json()
    assert a["answer"].endswith(SCAM_ANSWER["zh"])


def test_answer_claiming_eligibility_is_refused(client):
    client.fake.ask = {**client.fake.ask, "answer": "You are eligible for ComCare."}
    _, lid = planned(client)
    assert client.post(f"/api/letters/{lid}/ask", data={"question": "help?"}).status_code == 503


def test_answer_speech_and_cache_replay_for_suggested_question(client):
    main.app.dependency_overrides[main.get_settings] = lambda: main.Settings(demo_record=True)
    try:
        _, lid = planned(client)
        a = client.post(f"/api/letters/{lid}/ask", data={"question": "可以分期吗？"}).json()
        assert client.post(f"/api/answers/{a['id']}/speech").content == b"RIFFfake"
        # Gemini down: the same suggested question on the same demo letter replays from the cache.
        main.app.dependency_overrides[main.get_settings] = lambda: main.Settings(demo_record=False)
        client.fake.fail = {"ask", "speech"}
        main._audio.clear()
        b = client.post(f"/api/letters/{lid}/ask", data={"question": "可以分期吗？"}).json()
        assert b["cached"] is True and b["answer"] == a["answer"]
        assert client.post(f"/api/answers/{b['id']}/speech").content == b"RIFFfake"
        assert client.post(f"/api/letters/{lid}/ask", data={"question": "新问题？"}).status_code == 503
    finally:
        main.app.dependency_overrides.clear()


def test_listen_streams_pcm_then_replays_without_gemini(client):
    _, lid = planned(client)
    r = client.post(f"/api/letters/{lid}/speech/stream")
    assert r.status_code == 200 and r.headers["x-sample-rate"] == "24000"
    assert r.headers["content-type"].startswith("audio/L16")
    assert r.content == b"\x01\x00" * 4 + b"\x02\x00" * 4
    # The whole recording is kept: replays and the whole-file route need no Gemini call.
    client.fake.fail = {"speech"}
    assert client.post(f"/api/letters/{lid}/speech/stream").content == r.content
    assert client.post(f"/api/letters/{lid}/speech").content[:4] == b"RIFF"


def test_stream_falls_back_to_demo_cache_then_503(client):
    main.app.dependency_overrides[main.get_settings] = lambda: main.Settings(demo_record=True)
    try:
        hid, lid = planned(client)
        recorded = client.post(f"/api/letters/{lid}/speech/stream").content
        main.app.dependency_overrides[main.get_settings] = lambda: main.Settings(demo_record=False)
        client.fake.fail = {"speech"}
        main._audio.clear()
        lid2 = upload(client, hid).json()["letter_id"]
        client.post(f"/api/letters/{lid2}/plan")
        assert client.post(f"/api/letters/{lid2}/speech/stream").content == recorded
        a = client.post(f"/api/letters/{lid2}/ask", data={"question": "没录过的问题？"}).json()
        assert client.post(f"/api/answers/{a['id']}/speech/stream").status_code == 503
    finally:
        main.app.dependency_overrides.clear()


def test_stream_with_no_audio_at_all_is_503(client):
    client.fake.pcm_chunks = []
    _, lid = planned(client)
    assert client.post(f"/api/letters/{lid}/speech/stream").status_code == 503
    assert client.post("/api/letters/nope/speech/stream").status_code == 404


def test_answer_speech_streams(client):
    _, lid = planned(client)
    a = client.post(f"/api/letters/{lid}/ask", data={"question": "可以分期吗？"}).json()
    r = client.post(f"/api/answers/{a['id']}/speech/stream")
    assert r.status_code == 200 and len(r.content) == 16


def _fp(base: int, jitter: int = 0) -> str:
    return "".join(f"{min(255, (base + i * 7) % 200 + (jitter if i % 2 else 0)):02x}" for i in range(256))


def test_demo_cache_matches_a_reencoded_upload_by_fingerprint(client):
    hid = client.post("/api/households").json()["id"]
    main.app.dependency_overrides[main.get_settings] = lambda: main.Settings(demo_record=True)
    try:
        client.post(f"/api/households/{hid}/letters",
                    files={"file": ("a.png", b"original-bytes", "image/png")}, data={"fingerprint": _fp(10)})
    finally:
        main.app.dependency_overrides.clear()
    client.fake.fail = {"read"}
    # The phone's browser re-encoded the same letter: different bytes, nearly the same fingerprint.
    r = client.post(f"/api/households/{hid}/letters",
                    files={"file": ("a.jpg", b"phone-bytes", "image/jpeg")}, data={"fingerprint": _fp(10, jitter=2)})
    assert r.status_code == 201 and r.json()["cached"] is True
    # A different letter, or no fingerprint, doesn't match.
    far = client.post(f"/api/households/{hid}/letters",
                      files={"file": ("b.jpg", b"other-bytes", "image/jpeg")}, data={"fingerprint": _fp(90)})
    assert far.status_code == 503
    assert client.post(f"/api/households/{hid}/letters",
                       files={"file": ("c.jpg", b"phone-bytes", "image/jpeg")}, data={"fingerprint": "zz"}).status_code == 503
def test_bill_with_a_scheme_always_says_it_may_help(client):
    client.fake.plan = {**HDB_PLAN, "explanation": "这是建屋局的信。您欠了 $1,240.50。", "scheme_ids": ["comcare"]}
    _, lid = planned(client)
    p = client.post(f"/api/letters/{lid}/plan").json()
    assert p["plan"]["explanation"].endswith("如果付钱有困难，ComCare 可能会帮到您，由有关机构决定。")
    # Already said: left alone.
    client.fake.plan = {**HDB_PLAN, "scheme_ids": ["comcare"]}
    _, lid = planned(client)
    assert client.post(f"/api/letters/{lid}/plan").json()["plan"]["explanation"] == HDB_PLAN["explanation"]


def test_uploads_run_side_by_side_not_one_after_another(client, monkeypatch):
    import asyncio
    import time

    import httpx

    real = client.fake.json

    def slow(**kw):
        time.sleep(0.4)
        return real(**kw)

    monkeypatch.setattr(client.fake, "json", slow)
    hid = client.post("/api/households").json()["id"]

    async def both():
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=main.app), base_url="http://t") as ac:
            up = lambda: ac.post(f"/api/households/{hid}/letters", files={"file": ("l.png", PNG, "image/png")})
            t0 = time.perf_counter()
            rs = await asyncio.gather(up(), up())
            return time.perf_counter() - t0, [r.status_code for r in rs]

    took, codes = asyncio.run(both())
    assert codes == [201, 201]
    assert took < 0.75  # one after another would take 0.8 s or more


def _slow_steps(client, monkeypatch, delay, steps):
    import time

    real = client.fake.json

    def slow(**kw):
        if kw["step"] in steps:
            time.sleep(delay)
        return real(**kw)

    monkeypatch.setattr(client.fake, "json", slow)
    monkeypatch.setitem(main.app.dependency_overrides, main.get_settings,
                        lambda: main.Settings(demo_fallback_s=0.2, gemini_api_key="k"))


def test_slow_gemini_falls_back_to_demo_cache_for_a_demo_letter(client, monkeypatch):
    import time

    demo_cache.save(PNG, {"read": HDB_READ | {"low_confidence": [], "check_notes": []}, "plan": {"plan": HDB_PLAN, "schemes": []}})
    _slow_steps(client, monkeypatch, 1.0, {"read", "plan"})
    hid = client.post("/api/households").json()["id"]
    t0 = time.perf_counter()
    r = upload(client, hid).json()
    p = client.post(f"/api/letters/{r['letter_id']}/plan").json()
    assert r["cached"] is True and p["cached"] is True and p["tasks"]
    assert time.perf_counter() - t0 < 0.9  # two 1 s calls; each given up after 0.2 s


def test_scam_instruction_exists_in_every_language():
    for language in main.LANGUAGES:
        assert "1799" in SCAM_TASK[language] and "1799" in SCAM_ANSWER[language]


def test_saved_explanation_is_served_only_in_its_own_language(client):
    en_plan = {"plan": HDB_PLAN | {"explanation": "This is a letter from HDB."}, "schemes": []}
    demo_cache.save(PNG, {"read": HDB_READ | {"low_confidence": [], "check_notes": []},
                          "plan": {"plan": HDB_PLAN, "schemes": []}, "plans": {"en": en_plan}})
    client.fake.fail = {"read", "plan"}
    hid = client.post("/api/households").json()["id"]

    def plan(language):
        lid = upload(client, hid, language=language).json()["letter_id"]
        return client.post(f"/api/letters/{lid}/plan")

    en = plan("en").json()
    assert en["cached"] is True and en["plan"]["explanation"] == "This is a letter from HDB."
    assert plan("zh").json()["plan"]["explanation"] == HDB_PLAN["explanation"]  # the first recordings are Chinese
    assert plan("ta").status_code == 503  # nothing saved in Tamil: say so, don't answer in Chinese


def test_slow_gemini_is_waited_for_when_nothing_is_saved_in_that_language(client, monkeypatch):
    demo_cache.save(PNG, {"read": HDB_READ | {"low_confidence": [], "check_notes": []}, "plan": {"plan": HDB_PLAN, "schemes": []}})
    _slow_steps(client, monkeypatch, 0.4, {"plan"})
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid, language="en").json()["letter_id"]
    p = client.post(f"/api/letters/{lid}/plan").json()
    assert p["cached"] is False and p["tasks"]  # only Chinese is saved, so the live answer is worth the wait


def test_slow_gemini_still_waited_for_when_nothing_is_recorded(client, monkeypatch):
    _slow_steps(client, monkeypatch, 0.4, {"read", "plan"})
    hid = client.post("/api/households").json()["id"]
    r = upload(client, hid)
    assert r.status_code == 201 and r.json()["cached"] is False
    p = client.post(f"/api/letters/{r.json()['letter_id']}/plan").json()
    assert p["cached"] is False and p["tasks"]


def test_audio_store_keeps_only_the_newest():
    store = main.AudioStore(keep=2)
    store.put("a", (b"1", "audio/wav"))
    store.put("b", (b"2", "audio/wav"))
    store.get("a")  # used recently, so "b" is now the oldest
    store.put("c", (b"3", "audio/wav"))
    assert "a" in store and "c" in store and "b" not in store and len(store) == 2


def test_deleting_a_household_frees_its_audio(client):
    hid = client.post("/api/households").json()["id"]
    other = client.post("/api/households").json()["id"]
    lid = upload(client, hid).json()["letter_id"]
    keep = upload(client, other).json()["letter_id"]
    for l, key in ((lid, hid), (keep, other)):
        client.headers["X-Letterpal-Key"] = key
        client.post(f"/api/letters/{l}/plan")
        assert client.post(f"/api/letters/{l}/speech").status_code == 200
    client.headers["X-Letterpal-Key"] = hid
    q = client.post(f"/api/letters/{lid}/plan").json()["plan"]["suggested_questions"][0]
    aid = client.post(f"/api/letters/{lid}/ask", data={"question": q}).json()["id"]
    assert client.post(f"/api/answers/{aid}/speech").status_code == 200
    assert lid in main._audio and aid in main._audio

    assert client.delete(f"/api/households/{hid}").status_code == 200
    assert lid not in main._audio and aid not in main._audio
    assert keep in main._audio  # someone else's audio stays


def test_sample_letters_endpoint_serves_allowlisted_pngs(client):
    for sample_id in ("hdb", "hospital", "scam"):
        r = client.get(f"/api/samples/{sample_id}")
        assert r.status_code == 200
        assert r.headers["content-type"] == "image/png"
        assert r.content.startswith(b"\x89PNG")

    assert client.get("/api/samples/unknown").status_code == 404
    assert client.get("/api/samples/expected.json").status_code == 404

    hid = client.post("/api/households").json()["id"]
    sample_png = client.get("/api/samples/hdb").content
    up = upload(client, hid, data=sample_png, mime="image/png", language="en")
    assert up.status_code == 201


def test_share_the_letter_task_is_dropped(client):
    plan = {**HDB_PLAN, "tasks": [
        *HDB_PLAN["tasks"],
        {"title": "Show this letter to your family member", "due_date": None, "assignee": "senior"},
    ]}
    client.fake.plan = plan
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid).json()["letter_id"]
    p = client.post(f"/api/letters/{lid}/plan").json()
    assert [t["title"] for t in p["tasks"]] == ["Pay HDB arrears $1,240.50"]
    tasks = client.get(f"/api/households/{hid}/tasks").json()["tasks"]
    assert [t["title"] for t in tasks] == ["Pay HDB arrears $1,240.50"]


def test_second_letter_with_the_same_reference_shows_what_changed(client):
    import copy
    hid = client.post("/api/households").json()["id"]
    first = upload(client, hid).json()
    assert first["history"] is None
    later = copy.deepcopy(HDB_READ)
    later["extraction"]["amount"] = {"value": 1318.9, "source_quote": "amount to $1,318.90", "confidence": 0.95}
    client.fake.read = later
    second = upload(client, hid).json()
    h = second["history"]
    assert h["count"] == 2 and h["earlier"][0]["letter_id"] == first["letter_id"]
    assert h["amount_change"] == 78.4
    # The family view gets the same history with the letter.
    letters = client.get(f"/api/households/{hid}/letters").json()["letters"]
    assert next(l for l in letters if l["id"] == second["letter_id"])["history"]["count"] == 2


def test_a_scam_is_never_the_earlier_letter(client):
    hid = client.post("/api/households").json()["id"]
    client.fake.plan = SCAM_PLAN
    first = upload(client, hid).json()
    client.post(f"/api/letters/{first['letter_id']}/plan")
    assert upload(client, hid).json()["history"] is None


def test_saved_demo_plan_loses_its_share_task_too(client):
    # Saved results recorded before the share-task check still hold one; the live check must not be the only guard.
    plan = {**HDB_PLAN, "tasks": [*HDB_PLAN["tasks"], {"title": "把这封信拿给家人看", "due_date": None, "assignee": "senior"}]}
    demo_cache.save(PNG, {"read": HDB_READ | {"low_confidence": [], "check_notes": []}, "plan": {"plan": plan, "schemes": []}})
    client.fake.fail = {"plan"}
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid).json()["letter_id"]
    p = client.post(f"/api/letters/{lid}/plan").json()
    assert p["cached"] is True
    assert [t["title"] for t in p["tasks"]] == ["Pay HDB arrears $1,240.50"]


def test_task_calendar_file(client):
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid).json()["letter_id"]
    client.post(f"/api/letters/{lid}/plan")
    task = client.get(f"/api/households/{hid}/tasks").json()["tasks"][0]
    r = client.get(f"/api/households/{hid}/tasks/{task['id']}/calendar.ics")
    assert r.status_code == 200 and r.headers["content-type"].startswith("text/calendar")
    assert "DTSTART;VALUE=DATE:20261219" in r.text and "Pay HDB arrears" in r.text
    other = client.post("/api/households").json()["id"]
    assert client.get(f"/api/households/{other}/tasks/{task['id']}/calendar.ics").status_code == 404
    assert client.get(f"/api/households/{hid}/tasks/nope/calendar.ics").status_code == 404


def test_two_plan_calls_at_once_add_the_tasks_once(client):
    import asyncio
    import time as _time

    import httpx

    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid).json()["letter_id"]
    slow = client.fake.json

    def slow_json(**kw):
        _time.sleep(0.2)  # both requests are inside the Gemini call at once
        return slow(**kw)

    client.fake.json = slow_json

    async def both():
        transport = httpx.ASGITransport(app=main.app)
        async with httpx.AsyncClient(transport=transport, base_url="http://t") as ac:
            return await asyncio.gather(*(ac.post(f"/api/letters/{lid}/plan", headers={"X-Letterpal-Key": hid})
                                          for _ in range(2)))

    r1, r2 = asyncio.run(both())
    assert r1.status_code == r2.status_code == 200
    assert len(client.get(f"/api/households/{hid}/tasks").json()["tasks"]) == 1


def test_delete_all_during_a_read_keeps_nothing(client, monkeypatch):
    hid = client.post("/api/households").json()["id"]
    real = main.read_letter

    def deleted_meanwhile(*args):
        out = real(*args)
        main._store.delete_household(hid)
        return out

    monkeypatch.setattr(main, "read_letter", deleted_meanwhile)
    assert upload(client, hid).status_code == 404
    assert "Housing" not in everything_stored()


def test_pages_and_scripts_are_checked_with_the_server_each_time(client):
    for path in ("/", "/app.js", "/styles.css"):
        r = client.get(path)
        assert r.status_code == 200 and r.headers["cache-control"] == "no-cache"
        again = client.get(path, headers={"If-None-Match": r.headers["etag"]})
        assert again.status_code == 304  # unchanged: nothing is sent again
    hid = client.post("/api/households").json()["id"]
    assert client.get(f"/api/households/{hid}").headers["cache-control"] == "no-store"


def test_a_busy_speech_stream_is_asked_once_more(client, monkeypatch):
    from google.genai import errors as genai_errors
    monkeypatch.setenv("RETRY_WAIT_S", "0")
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid).json()["letter_id"]
    client.post(f"/api/letters/{lid}/plan")
    tries = []
    real = client.fake.speech_stream

    def flaky(text):
        tries.append(text)
        if len(tries) == 1:
            raise genai_errors.APIError(503, {"error": {"message": "overloaded"}})
        return real(text)

    monkeypatch.setattr(client.fake, "speech_stream", flaky)
    r = client.post(f"/api/letters/{lid}/speech/stream")
    assert r.status_code == 200 and r.content == b"".join(client.fake.pcm_chunks)
    assert len(tries) == 2


def test_a_scam_sign_in_the_letter_overrides_a_calm_model(client):
    import copy
    read = copy.deepcopy(HDB_READ)
    read["extraction"]["required_action"]["source_quote"] = "Reply with the OTP we sent to receive your refund."
    client.fake.read = read
    hid = client.post("/api/households").json()["id"]
    up = upload(client, hid).json()
    assert [f["kind"] for f in up["scam_signals"]] == ["asks_secret"]
    p = client.post(f"/api/letters/{up['letter_id']}/plan").json()
    assert p["plan"]["scam_risk"]["level"] == "high" and p["model_scam_level"] != "high"
    assert [t["title"] for t in p["tasks"]] == [SCAM_TASK["zh"]]
    again = client.post(f"/api/letters/{up['letter_id']}/plan").json()  # stored, not redone
    assert again["plan"]["scam_risk"] == p["plan"]["scam_risk"]
