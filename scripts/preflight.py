"""Check the configured Gemini models before building on them.

For each step it checks the model ID exists, Gemini accepts our real JSON schema and
thinking level, and speech comes back in a format the phone can play. It prints the
actual error text (the app only logs error types), and close model IDs when one is wrong.

    set -a; source .env; set +a
    .venv/bin/python -m scripts.preflight
"""

import sys
import time

from google.genai import types
from pydantic import BaseModel, ValidationError

from app.config import Settings, get_settings
from app.gemini import LLM, inline_schema, make_client, make_tts_client
from app.schemas import LetterExtraction, LetterPlan

PROMPT = "Connectivity test, no real letter. Fill every field with a short made-up example."


def short(e: Exception) -> str:
    return f"{type(e).__name__}: {' '.join(str(e).split())[:240]}"


def list_models(client) -> list[str] | None:
    try:
        return sorted((m.name or "").split("/")[-1] for m in client.models.list())
    except Exception:
        return None


def near(model_id: str, names: list[str]) -> list[str]:
    stem = "tts" if "tts" in model_id else "-".join(model_id.split("-")[:2])
    return [n for n in names if stem in n][:8]


def check_json(client, s: Settings, model: str, schema: type[BaseModel], thinking: str) -> str:
    """Raises if Gemini rejects the request; returns a note on whether the output validated."""
    config = types.GenerateContentConfig(
        http_options=types.HttpOptions(timeout=int(s.gemini_timeout_s * 1000)),
        response_mime_type="application/json",
        response_json_schema=inline_schema(schema),
        thinking_config=types.ThinkingConfig(thinking_level=thinking.upper()),
    )
    resp = client.models.generate_content(model=model, contents=PROMPT, config=config)
    try:
        schema.model_validate_json(resp.text or "")
        return f"schema and thinking={thinking.upper()} accepted, output valid"
    except ValidationError as e:
        return f"schema accepted, but output failed validation ({e.error_count()} errors; the app retries once)"


def check_speech(tts_client, s: Settings) -> str:
    data, mime, rate = LLM(tts_client, s).speech_raw("Hello, this is a test.")
    return f"voice {s.tts_voice}, {mime} at {rate} Hz, {len(data)} bytes"


def run(client, s: Settings, out=print, tts_client=None) -> int:
    backend = f"Vertex AI ({s.vertex_location})" if s.use_vertex else "Gemini API"
    out(f"Backend: {backend}")
    names = list_models(client)
    out(f"Models visible to this key: {len(names)}" if names is not None else "Could not list models")

    steps = [
        ("read", s.extract_model, lambda: check_json(client, s, s.extract_model, LetterExtraction, s.extract_thinking)),
        ("plan", s.plan_model, lambda: check_json(client, s, s.plan_model, LetterPlan, s.plan_thinking)),
        ("speech", s.tts_model, lambda: check_speech(tts_client or client, s)),
    ]
    if s.fallback_model:
        # The model a busy read or plan falls back to must take the same schema and thinking setting.
        steps.append(("fallback", s.fallback_model,
                      lambda: check_json(client, s, s.fallback_model, LetterExtraction, s.extract_thinking)))
    failed = 0
    for step, model, check in steps:
        if not model:
            out(f"FAIL  {step:<8} (no model set)  set the env var first")
            failed += 1
            continue
        t0 = time.perf_counter()
        try:
            note = check()
            out(f"PASS  {step:<8} {model}  {time.perf_counter() - t0:.1f} s  {note}")
        except Exception as e:
            failed += 1
            out(f"FAIL  {step:<8} {model}  {short(e)}")
            if names and model not in names and step != "speech":
                out(f"      not in the model list. Close matches: {', '.join(near(model, names)) or 'none'}")
    out("All checks passed." if not failed else f"{failed} check(s) failed.")
    return 1 if failed else 0


def main() -> int:
    s = get_settings()
    try:
        client = make_client(s)
    except RuntimeError as e:
        print(f"Not set up: {e}", file=sys.stderr)
        return 2
    return run(client, s, tts_client=make_tts_client(s))


if __name__ == "__main__":
    sys.exit(main())
