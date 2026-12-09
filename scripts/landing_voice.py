"""Record the landing page's Listen clips: the phone's short HDB explanation, once per language.

    set -a; source .env; set +a
    .venv/bin/python -m scripts.landing_voice            # makes the clips that are missing
    .venv/bin/python -m scripts.landing_voice --force    # re-records all four

Reads the text from TOUR_EXPLAIN in web/app.js, so the clip always says what the phone shows.
Uses the app's own voice (TTS_MODEL, TTS_VOICE) and key, one call per language, then
compresses each to a small mono MP3 in web/landing/ with ffmpeg. Visitors play these files;
the landing page never calls Gemini. Re-record whenever TOUR_EXPLAIN changes.
"""
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from app.config import get_settings
from app.gemini import LLM, make_client, make_tts_client

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "web" / "landing"
LANGS = ("en", "zh", "ms", "ta")


def js_texts(const: str) -> dict[str, str]:
    """The four languages' strings in `const NAME = { en: "...", ... };` in web/app.js."""
    js = (ROOT / "web" / "app.js").read_text(encoding="utf-8")
    block = re.search(rf"const {const} = \{{(.*?)\n\}};", js, re.S)
    if not block:
        sys.exit(f"{const} not found in web/app.js")
    found = dict(re.findall(r'^\s*(\w+): "((?:[^"\\]|\\.)*)",?$', block.group(1), re.M))
    missing = [lang for lang in LANGS if lang not in found]
    if missing:
        sys.exit(f"{const} has no text for {', '.join(missing)}")
    return {lang: found[lang] for lang in LANGS}


def tour_explain() -> dict[str, str]:
    return js_texts("TOUR_EXPLAIN")


def save_mp3(wav: bytes, out: Path, lead_ms: int = 0) -> None:
    """Compresses a WAV to a small mono MP3 with ffmpeg, after `lead_ms` of silence."""
    out.parent.mkdir(parents=True, exist_ok=True)
    pad = ["-af", f"adelay={lead_ms}:all=1"] if lead_ms else []
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        tmp.write(wav)
        tmp.flush()
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp.name, *pad,
                        "-ac", "1", "-b:a", "48k", str(out)], check=True)
    where = out.relative_to(ROOT) if out.is_relative_to(ROOT) else out  # takes may go outside the repo
    print(f"{where}  {out.stat().st_size // 1024} KB")


def main() -> None:
    force = "--force" in sys.argv[1:]
    texts = tour_explain()
    todo = [lang for lang in LANGS if force or not (OUT / f"listen-{lang}.mp3").exists()]
    if not todo:
        print("All four clips exist. Use --force to re-record.")
        return
    s = get_settings()
    llm = LLM(make_client(s), s, make_tts_client(s))
    print(f"model={s.tts_model} voice={s.tts_voice}")
    for lang in todo:
        wav, _ = llm.speech(texts[lang])
        save_mp3(wav, OUT / f"listen-{lang}.mp3")


if __name__ == "__main__":
    main()
