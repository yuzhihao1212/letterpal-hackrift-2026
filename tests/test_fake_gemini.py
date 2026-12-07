"""FAKE_GEMINI: the whole flow works from samples/cache without one Gemini call."""
import os
import subprocess
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import app.main as main
from app import demo_cache
from app.store import MemoryStore

ROOT = Path(__file__).resolve().parent.parent
PHOTO = b"\x89PNG a photo nobody recorded"


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv("FAKE_GEMINI", "true")
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("DEMO_RECORD", raising=False)
    monkeypatch.setattr(main, "_store", MemoryStore())
    monkeypatch.setattr(main, "_audio", main.AudioStore())
    monkeypatch.setattr(demo_cache, "CACHE_DIR", ROOT / "samples" / "cache")

    def no_client(*_a, **_k):
        raise AssertionError("FAKE_GEMINI must not make a Gemini client")

    monkeypatch.setattr(main, "make_client", no_client)
    monkeypatch.setattr(main, "make_tts_client", no_client)
    main._llm.cache_clear()
    return TestClient(main.app)


def test_stand_in_letter_is_recorded_with_plans_in_every_language():
    entry = demo_cache.load_key(demo_cache.FAKE_KEY)
    assert entry and "read" in entry
    assert all(demo_cache.plan_for(entry, lang) for lang in ("en", "zh", "ms", "ta"))
    assert demo_cache.speech_for(entry, "ta", any_language=True)


def test_health_says_fake(client):
    assert client.get("/health").json()["fake_gemini"] is True


@pytest.mark.parametrize("language", ["en", "zh", "ms", "ta"])
def test_whole_flow_without_gemini(client, language):
    hid = client.post("/api/households").json()["id"]
    client.headers["X-Letterpal-Key"] = hid
    r = client.post(f"/api/households/{hid}/letters", files={"file": ("l.png", PHOTO, "image/png")},
                    data={"language": language})
    assert r.status_code == 201, r.text
    letter = r.json()
    assert letter["cached"] is True

    plan = client.post(f"/api/letters/{letter['letter_id']}/plan")
    assert plan.status_code == 200, plan.text
    explanation = plan.json()["plan"]["explanation"]
    assert explanation and plan.json()["tasks"]

    # Speech plays in every language, even where only English and Chinese were recorded.
    assert client.post(f"/api/letters/{letter['letter_id']}/speech/stream").status_code == 200
    assert client.post(f"/api/letters/{letter['letter_id']}/speech").status_code == 200

    # A question nobody recorded gets the explanation back, and its speech plays.
    ans = client.post(f"/api/letters/{letter['letter_id']}/ask", data={"question": "Can I pay later?"})
    assert ans.status_code == 201, ans.text
    assert ans.json()["answer"] == explanation
    assert client.post(f"/api/answers/{ans.json()['id']}/speech/stream").status_code == 200


def test_refuses_to_start_on_cloud_run():
    env = {**os.environ, "FAKE_GEMINI": "true", "K_SERVICE": "letterpal"}
    r = subprocess.run([sys.executable, "-c", "import app.main"], cwd=ROOT, env=env, capture_output=True, text=True)
    assert r.returncode != 0
    assert "FAKE_GEMINI" in r.stderr


def test_fake_slow_waits_like_a_live_call(client, monkeypatch):
    waits = []

    async def sleep(seconds):
        waits.append(seconds)

    monkeypatch.setattr(main, "_sleep", sleep)
    hid = client.post("/api/households").json()["id"]
    client.headers["X-Letterpal-Key"] = hid
    send = lambda: client.post(f"/api/households/{hid}/letters", files={"file": ("l.png", PHOTO, "image/png")},
                               data={"language": "en"})
    send()
    assert waits == []  # off by default: fake answers come back at once

    monkeypatch.setenv("FAKE_SLOW", "true")
    lid = send().json()["letter_id"]
    assert client.post(f"/api/letters/{lid}/plan").status_code == 200
    assert waits == [main.FAKE_WAIT_S["read"], main.FAKE_WAIT_S["plan"]]
