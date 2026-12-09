"""Record the setup clips: each language row's speaker clip, and the hello said on step 1.

    set -a; source .env; set +a
    .venv/bin/python -m scripts.setup_voice                 # makes the clips that are missing
    .venv/bin/python -m scripts.setup_voice --force         # re-records all eight
    .venv/bin/python -m scripts.setup_voice hello --voice Laomedeia --out /tmp/takes
                                                            # step-1 takes in one voice, to listen to

Reads the text from LANG_CLIPS (the rows) and HELLO_CLIPS (step 1) in web/app.js, so a clip
always says what the code expects. Uses the app's TTS model and key, one call per clip, and saves
small mono MP3s with LEAD_MS of silence first, since a phone can swallow the very start of a
clip: the rows' in web/setup/lang-xx.mp3, the hello's voice in scripts/sounds/hello-xx-voice.mp3
(scripts/welcome_sound.py then adds the startup chime and writes web/setup/hello-xx.mp3).
Both use Sulafat (Yu's pick by ear: the English row on 8 Dec, the hello with its chime on
9 Dec). Readers play these files; setup never calls Gemini.
Re-record whenever LANG_CLIPS or HELLO_CLIPS changes.

The English row clip uses Sulafat, not the app's voice (Yu picked it from three takes, 8 Dec
2026). That clip was asked to be slow and warm, and the model read the request aloud before the
line, so the line was cut out by hand. A plain re-record says it faster; keep the current file
unless the text changes. No style is asked for in the text any more: the voice carries the tone.
"""
import dataclasses
import sys
from pathlib import Path

from app.config import get_settings
from app.gemini import LLM, make_client, make_tts_client
from scripts.landing_voice import LANGS, ROOT, js_texts, save_mp3

OUT = ROOT / "web" / "setup"
LEAD_MS = 250
# Clip set -> (the const in web/app.js, the voice per language (others use TTS_VOICE), where
# the clips go, and their name's ending). The step-1 hello is recorded voice only; then
# `python3 scripts/welcome_sound.py` puts the startup chime in front and writes web/setup/.
SETS = {
    "lang": ("LANG_CLIPS", {"en": "Sulafat"}, OUT, ""),
    "hello": ("HELLO_CLIPS", dict.fromkeys(LANGS, "Sulafat"), ROOT / "scripts" / "sounds", "-voice"),
}


def _arg(name: str) -> str | None:
    args = sys.argv[1:]
    return args[args.index(name) + 1] if name in args and args.index(name) + 1 < len(args) else None


def main() -> None:
    force = "--force" in sys.argv[1:]
    voice, out_dir = _arg("--voice"), _arg("--out")
    picked = [k for k in SETS if k in sys.argv[1:]] or list(SETS)
    base = get_settings()
    made = 0
    for kind in picked:
        const, voices, home, ending = SETS[kind]
        out = Path(out_dir) if out_dir else home
        texts = js_texts(const)
        for lang in LANGS:
            name = f"{kind}-{lang}" + (f"-{voice}" if out_dir and voice else ending) + ".mp3"
            if not (force or out_dir) and (out / name).exists():
                continue
            s = dataclasses.replace(base, tts_voice=voice or voices.get(lang, base.tts_voice))
            print(f"{kind} {lang}: model={s.tts_model} voice={s.tts_voice}")
            wav, _ = LLM(make_client(s), s, make_tts_client(s)).speech(texts[lang])
            save_mp3(wav, out / name, lead_ms=LEAD_MS)
            made += 1
    if not made:
        print("All clips exist. Use --force to re-record.")


if __name__ == "__main__":
    main()
