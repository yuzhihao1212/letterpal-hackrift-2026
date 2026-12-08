"""Spending caps (app/main.py, spend): the public link can't run up the Gemini and Vision bill.

Reads, questions and new recordings are capped per household, per caller address and for the
whole service each day; new households per address each hour. Fake mode spends nothing and isn't
capped. A replayed recording costs nothing and isn't counted.
"""
import pytest
from fastapi.testclient import TestClient

import app.main as main
from app import demo_cache
from app.store import MemoryStore
from tests.fixtures import HDB_PLAN, HDB_READ
from tests.test_api import FakeLLM, upload


@pytest.fixture
def c(monkeypatch, tmp_path):
    monkeypatch.delenv("FAKE_GEMINI", raising=False)
    monkeypatch.setattr(main, "_store", MemoryStore())
    monkeypatch.setattr(main, "_audio", main.AudioStore())
    monkeypatch.setattr(demo_cache, "CACHE_DIR", tmp_path)
    fake = FakeLLM(read=HDB_READ, plan=HDB_PLAN)
    fake.pcm_chunks = [b"\x01\x00" * 4]
    monkeypatch.setattr(main, "get_llm", lambda: fake)
    yield TestClient(main.app)


def small(monkeypatch, kind, household=100, caller=100, all_=100):
    monkeypatch.setitem(main._caps, kind, {"household": main.TryLimit(household, main.DAY),
                                           "caller": main.TryLimit(caller, main.DAY),
                                           "all": main.TryLimit(all_, main.DAY)})


def test_a_household_stops_at_its_daily_reads(c, monkeypatch):
    small(monkeypatch, "read", household=2)
    hid = c.post("/api/households").json()["id"]
    assert [upload(c, hid).status_code for _ in range(3)] == [201, 201, 429]
    assert upload(c, hid).json()["detail"] == main.TOO_MANY_TODAY
    other = c.post("/api/households").json()["id"]
    assert upload(c, other).status_code == 201  # another household still reads


def test_one_address_cant_spread_over_many_households(c, monkeypatch):
    small(monkeypatch, "read", caller=2)
    hids = [c.post("/api/households").json()["id"] for _ in range(3)]
    assert [upload(c, h).status_code for h in hids] == [201, 201, 429]


def test_the_whole_service_stops_at_its_daily_total(c, monkeypatch):
    small(monkeypatch, "read", all_=1)
    a = c.post("/api/households").json()["id"]
    b = c.post("/api/households", headers={"X-Forwarded-For": "203.0.113.9"}).json()["id"]
    assert upload(c, a).status_code == 201
    assert upload(c, b).status_code == 429


def test_a_stopped_caller_doesnt_use_up_the_household(c, monkeypatch):
    small(monkeypatch, "read", household=2, caller=1)
    hid = c.post("/api/households").json()["id"]
    assert upload(c, hid).status_code == 201
    assert upload(c, hid).status_code == 429  # this address is done
    c.headers["X-Forwarded-For"] = "203.0.113.9"
    assert upload(c, hid).status_code == 201  # the household still had one left


def test_questions_are_capped(c, monkeypatch):
    small(monkeypatch, "ask", household=1)
    hid = c.post("/api/households").json()["id"]
    lid = upload(c, hid).json()["letter_id"]
    c.post(f"/api/letters/{lid}/plan")
    assert c.post(f"/api/letters/{lid}/ask", data={"question": "可以分期吗？"}).status_code == 201
    assert c.post(f"/api/letters/{lid}/ask", data={"question": "还有呢？"}).status_code == 429


def test_only_new_recordings_count(c, monkeypatch):
    small(monkeypatch, "speech", household=1)
    hid = c.post("/api/households").json()["id"]
    lid = upload(c, hid).json()["letter_id"]
    c.post(f"/api/letters/{lid}/plan")
    assert c.post(f"/api/letters/{lid}/speech/stream").status_code == 200
    assert c.post(f"/api/letters/{lid}/speech/stream").status_code == 200  # replayed, free
    assert c.post(f"/api/letters/{lid}/speech").status_code == 200
    lid2 = upload(c, hid).json()["letter_id"]
    c.post(f"/api/letters/{lid2}/plan")
    assert c.post(f"/api/letters/{lid2}/speech/stream").status_code == 429
    assert c.post(f"/api/letters/{lid2}/speech").status_code == 429


def test_new_households_are_capped_per_address(c, monkeypatch):
    monkeypatch.setattr(main, "_new_households", main.TryLimit(2, 3600))
    assert [c.post("/api/households").status_code for _ in range(3)] == [201, 201, 429]
    assert c.post("/api/households", headers={"X-Forwarded-For": "203.0.113.9"}).status_code == 201


def test_fake_mode_is_never_capped(c, monkeypatch):
    monkeypatch.setenv("FAKE_GEMINI", "true")
    small(monkeypatch, "read", household=0, caller=0, all_=0)
    hid = c.post("/api/households").json()["id"]
    assert upload(c, hid).status_code == 201
