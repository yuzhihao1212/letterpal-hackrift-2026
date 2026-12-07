"""The setup language step's speaker clips: one recorded clip per language, served as MP3.

The clips are static files made by scripts/setup_voice.py from LANG_CLIPS in web/app.js, so the
step never calls Gemini. If a language is added to LANG_CLIPS, record its clip before merging.
"""
from fastapi.testclient import TestClient

from app.main import app
from scripts.landing_voice import LANGS, js_texts


def test_every_language_has_a_clip_line():
    texts = js_texts("LANG_CLIPS")
    assert set(texts) == set(LANGS)
    assert all(t.strip() for t in texts.values())


def test_every_clip_is_served():
    c = TestClient(app)
    for lang in LANGS:
        r = c.get(f"/setup/lang-{lang}.mp3")
        assert r.status_code == 200, lang
        assert r.headers["content-type"] == "audio/mpeg"
        assert len(r.content) > 5_000, lang
