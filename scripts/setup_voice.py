"""Record the setup language step's speaker clips: each language says its own name, once per language.

    set -a; source .env; set +a
    .venv/bin/python -m scripts.setup_voice            # makes the clips that are missing
    .venv/bin/python -m scripts.setup_voice --force    # re-records all four

Reads the text from LANG_CLIPS in web/app.js, so a clip always says what the code expects.
Uses the app's own voice (TTS_MODEL, TTS_VOICE) and key, one call per language, and saves
small mono MP3s in web/setup/. Readers play these files; the setup step never calls Gemini.
Re-record whenever LANG_CLIPS changes.
"""
import sys

from app.config import get_settings
from app.gemini import LLM, make_client, make_tts_client
from scripts.landing_voice import LANGS, ROOT, js_texts, save_mp3

OUT = ROOT / "web" / "setup"


def main() -> None:
    force = "--force" in sys.argv[1:]
    texts = js_texts("LANG_CLIPS")
    todo = [lang for lang in LANGS if force or not (OUT / f"lang-{lang}.mp3").exists()]
    if not todo:
        print("All four clips exist. Use --force to re-record.")
        return
    s = get_settings()
    llm = LLM(make_client(s), s, make_tts_client(s))
    print(f"model={s.tts_model} voice={s.tts_voice}")
    for lang in todo:
        wav, _ = llm.speech(texts[lang])
        save_mp3(wav, OUT / f"lang-{lang}.mp3")


if __name__ == "__main__":
    main()
