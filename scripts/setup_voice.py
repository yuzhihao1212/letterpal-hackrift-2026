"""Record the setup language step's speaker clips: each language says its own name, once per language.

    set -a; source .env; set +a
    .venv/bin/python -m scripts.setup_voice            # makes the clips that are missing
    .venv/bin/python -m scripts.setup_voice --force    # re-records all four

Reads the text from LANG_CLIPS in web/app.js, so a clip always says what the code expects.
Uses the app's TTS model and key, one call per language, and saves small mono MP3s in
web/setup/ with LEAD_MS of silence first, since a phone can swallow the very start of a clip
(the old clips began speaking in their first 0.1 s). Readers play these files; the setup step never calls
Gemini. Re-record whenever LANG_CLIPS changes.

English uses Sulafat, not the app's voice (Yu picked it from three takes, 8 Dec 2026). That clip
was asked to be slow and warm, and the model read the request aloud before the line, so the line
was cut out by hand. A plain re-record says it faster; keep the current file unless the text changes.
"""
import dataclasses
import sys

from app.config import get_settings
from app.gemini import LLM, make_client, make_tts_client
from scripts.landing_voice import LANGS, ROOT, js_texts, save_mp3

OUT = ROOT / "web" / "setup"
LEAD_MS = 250
VOICES = {"en": "Sulafat"}  # others use TTS_VOICE


def main() -> None:
    force = "--force" in sys.argv[1:]
    texts = js_texts("LANG_CLIPS")
    todo = [lang for lang in LANGS if force or not (OUT / f"lang-{lang}.mp3").exists()]
    if not todo:
        print("All four clips exist. Use --force to re-record.")
        return
    base = get_settings()
    for lang in todo:
        s = dataclasses.replace(base, tts_voice=VOICES.get(lang, base.tts_voice))
        print(f"{lang}: model={s.tts_model} voice={s.tts_voice}")
        wav, _ = LLM(make_client(s), s, make_tts_client(s)).speech(texts[lang])
        save_mp3(wav, OUT / f"lang-{lang}.mp3", lead_ms=LEAD_MS)


if __name__ == "__main__":
    main()
