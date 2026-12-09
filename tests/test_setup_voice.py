"""Setup's recorded clips, served as MP3: each language row's speaker clip (lang-xx.mp3, from
LANG_CLIPS) and step 1's hello with its startup chime (hello-xx.mp3, from HELLO_CLIPS).

The clips are static files made by scripts/setup_voice.py (and scripts/welcome_sound.py for the
chime), so setup never calls Gemini. If a language or a line changes, record its clip before merging.
"""
import pytest

from fastapi.testclient import TestClient

from app.main import app
from scripts.landing_voice import LANGS, js_texts


CLIPS = [("lang", "LANG_CLIPS"), ("hello", "HELLO_CLIPS")]


@pytest.mark.parametrize("kind,const", CLIPS)
def test_every_language_has_a_clip_line(kind, const):
    texts = js_texts(const)
    assert set(texts) == set(LANGS)
    assert all(t.strip() for t in texts.values())


def test_step_one_says_something_new():
    """Step 1 follows the rows' "Welcome" clip, so it must not say the same line again."""
    rows, hello = js_texts("LANG_CLIPS"), js_texts("HELLO_CLIPS")
    assert all(rows[lang] != hello[lang] for lang in LANGS)


@pytest.mark.parametrize("kind", [k for k, _ in CLIPS])
def test_every_clip_is_served(kind):
    c = TestClient(app)
    for lang in LANGS:
        r = c.get(f"/setup/{kind}-{lang}.mp3")
        assert r.status_code == 200, lang
        assert r.headers["content-type"] == "audio/mpeg"
        assert len(r.content) > 5_000, lang


@pytest.mark.parametrize("kind", [k for k, _ in CLIPS])
def test_every_clip_starts_with_a_short_silence(kind):
    """A phone can swallow the very start of a clip, so each one waits before speaking."""
    import array
    import shutil
    import subprocess
    from pathlib import Path

    if not shutil.which("ffmpeg"):
        pytest.skip("ffmpeg not installed")
    for lang in LANGS:
        clip = Path(__file__).resolve().parent.parent / "web" / "setup" / f"{kind}-{lang}.mp3"
        pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(clip), "-t", "0.2", "-ac", "1",
                              "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
        samples = array.array("h", pcm)
        assert len(samples) > 3000, lang
        assert max(abs(x) for x in samples) < 330, lang  # quieter than -40 dBFS for the first 0.2 s
