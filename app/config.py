"""Settings read from environment variables. Model IDs live here, never in code."""

import os
from dataclasses import dataclass, field


def _env(name: str, default: str = "") -> str:
    return os.environ.get(name, default).strip()


@dataclass(frozen=True)
class Settings:
    gemini_api_key: str = field(default_factory=lambda: _env("GEMINI_API_KEY"))
    project: str = field(default_factory=lambda: _env("GOOGLE_CLOUD_PROJECT"))
    region: str = field(default_factory=lambda: _env("REGION", "asia-southeast1"))
    # false: Gemini API with an API key (not pinned to a region).
    # true: Vertex AI in vertex_location with the service account (production path for data residency).
    use_vertex: bool = field(default_factory=lambda: _env("USE_VERTEX", "false").lower() in ("1", "true", "yes"))
    vertex_location: str = field(default_factory=lambda: _env("VERTEX_LOCATION", "asia-southeast1"))
    # IDs from aistudio.google.com/docs/models (checked 5 Dec 2026); preflight confirms them live.
    extract_model: str = field(default_factory=lambda: _env("EXTRACT_MODEL", "gemini-4-hydrogen"))
    # Hydrogen on LOW: same eval results as Neon on MEDIUM at about a third of the time
    # (evals/runs/2026-12-05T025112Z.json). PLAN_MODEL=gemini-4-neon PLAN_THINKING=MEDIUM to go back.
    plan_model: str = field(default_factory=lambda: _env("PLAN_MODEL", "gemini-4-hydrogen"))
    tts_model: str = field(default_factory=lambda: _env("TTS_MODEL", "gemini-3.8-flash-tts"))
    extract_thinking: str = field(default_factory=lambda: _env("EXTRACT_THINKING", "LOW"))
    plan_thinking: str = field(default_factory=lambda: _env("PLAN_THINKING", "LOW"))
    # The ask step hears audio and should be quick: Hydrogen unless ASK_MODEL says otherwise.
    ask_model: str = field(default_factory=lambda: _env("ASK_MODEL"))
    ask_thinking: str = field(default_factory=lambda: _env("ASK_THINKING", "LOW"))
    tts_voice: str = field(default_factory=lambda: _env("TTS_VOICE", "Aoede"))
    # true: save every successful live result to the demo cache (run the demo letters once from the demo phone).
    demo_record: bool = field(default_factory=lambda: _env("DEMO_RECORD", "false").lower() in ("1", "true", "yes"))
    # true: never call Gemini. Every step answers from samples/cache (a photo with no saved answer
    # reads as the November HDB letter), so the UI can be changed and clicked through for free.
    # For local work only: the app refuses to start with it on Cloud Run (main.py).
    fake_gemini: bool = field(default_factory=lambda: _env("FAKE_GEMINI", "false").lower() in ("1", "true", "yes"))
    # true, with FAKE_GEMINI: fake answers take about as long as live ones (read 5.8 s, explain 4.7 s,
    # one live read on 7 Dec 2026), so previews show the loading screen. Off: they return at once.
    fake_slow: bool = field(default_factory=lambda: _env("FAKE_SLOW", "false").lower() in ("1", "true", "yes"))
    # true = serve FastAPI's /docs and /openapi.json. Off by default, so the live app doesn't hand
    # anyone a map of every route; turn it on locally to explore the API.
    api_docs: bool = field(default_factory=lambda: _env("API_DOCS", "false").lower() in ("1", "true", "yes"))
    # vision: a second reading by Google Cloud Vision, to check Gemini's quotes against the letter
    # and mark them on the photo from Vision's word boxes. off: Gemini's reading only (as before).
    # Under FAKE_GEMINI, OCR answers come from samples/cache only, never from Vision.
    ocr: str = field(default_factory=lambda: _env("OCR", "vision").lower())
    ocr_timeout_s: float = field(default_factory=lambda: float(_env("OCR_TIMEOUT_S", "10")))
    max_upload_mb: float = field(default_factory=lambda: float(_env("MAX_UPLOAD_MB", "10")))
    # Fields below this confidence are highlighted for a person to check.
    low_confidence: float = field(default_factory=lambda: float(_env("LOW_CONFIDENCE", "0.7")))
    gemini_timeout_s: float = field(default_factory=lambda: float(_env("GEMINI_TIMEOUT_S", "25")))
    # When a model is busy (429 or 5xx), wait this long and ask it once more; if it's still busy or
    # timed out, ask FALLBACK_MODEL once. Hydrogen answered 503 "high demand" to 18 of 20 eval
    # letters on 7 Dec 2026. FALLBACK_MODEL= (empty) turns the fallback off.
    retry_wait_s: float = field(default_factory=lambda: float(_env("RETRY_WAIT_S", "1.5")))
    fallback_model: str = field(default_factory=lambda: _env("FALLBACK_MODEL", "gemini-3.5-flash-lite"))
    # Read and plan stop waiting for Gemini after this many seconds when the demo cache has the answer.
    # Gemini usually answers in 5-6 s; one live read took 22 s on 5 Dec 2026.
    demo_fallback_s: float = field(default_factory=lambda: float(_env("DEMO_FALLBACK_S", "12")))
    # memory: kept in this process, lost when Cloud Run scales to zero (tests, local demo).
    # firestore: kept in Firestore in GOOGLE_CLOUD_PROJECT; households expire after STORE_RETENTION_DAYS untouched.
    store: str = field(default_factory=lambda: _env("STORE", "memory").lower())
    firestore_database: str = field(default_factory=lambda: _env("FIRESTORE_DATABASE", "(default)"))
    store_retention_days: int = field(default_factory=lambda: int(_env("STORE_RETENTION_DAYS", "90")))
    # Phone reminders (Web Push): our VAPID key, the 32-byte P-256 secret in base64url, from Secret
    # Manager on Cloud Run (scripts/deploy.sh makes it once). Empty: reminders stay in the app only.
    vapid_private_key: str = field(default_factory=lambda: _env("VAPID_PRIVATE_KEY"))


def get_settings() -> Settings:
    return Settings()
