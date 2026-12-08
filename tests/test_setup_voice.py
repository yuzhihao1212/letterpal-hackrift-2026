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


def test_every_clip_starts_with_a_short_silence():
    """A phone can swallow the very start of a clip, so each one waits before speaking."""
    import array
    import shutil
    import subprocess
    from pathlib import Path

    import pytest

    if not shutil.which("ffmpeg"):
        pytest.skip("ffmpeg not installed")
    for lang in LANGS:
        clip = Path(__file__).resolve().parent.parent / "web" / "setup" / f"lang-{lang}.mp3"
        pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(clip), "-t", "0.2", "-ac", "1",
                              "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
        samples = array.array("h", pcm)
        assert len(samples) > 3000, lang
        assert max(abs(x) for x in samples) < 330, lang  # quieter than -40 dBFS for the first 0.2 s
