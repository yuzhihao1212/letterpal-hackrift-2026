"""Saved results for the demo letters, served only when a live Gemini call fails.

One JSON file per demo image:
{"read": {...}, "plans": {"en": {...}}, "plan": {...}, "speech": {"zh": "<base64 wav>"}, "ask": {"en:<question>": {...}}}.
The explanation is written in one language, so it is saved per language under "plans".
"plan" holds the first recordings, which are Chinese.
"""

import hashlib
import json
import os
from pathlib import Path

# DEMO_CACHE_DIR lets local previews use a scratch cache without touching samples/cache.
CACHE_DIR = Path(os.environ.get("DEMO_CACHE_DIR") or Path(__file__).resolve().parent.parent / "samples" / "cache")


def image_key(image: bytes) -> str:
    return hashlib.sha256(image).hexdigest()


# A demo letter uploaded from a phone is re-encoded by the browser, so its bytes (and hash)
# differ from the recorded upload. The page also sends a fingerprint: a 16x16 grid of average
# brightness (hex, 512 chars), too coarse to read anything on the letter. An upload whose
# fingerprint is close to a recorded one uses that recording.
FP_CELLS = 256
MATCH_MAX_DIFF = 2.0  # per cell, out of 255. Re-encoding moves it <= 0.6; HDB vs hospital letter: 5.5
_fp_index: dict[Path, tuple[float, bytes | None]] = {}


def parse_fingerprint(fp: str) -> bytes | None:
    try:
        raw = bytes.fromhex(fp or "")
    except ValueError:
        return None
    return raw if len(raw) == FP_CELLS else None


def _recorded_fingerprint(path: Path) -> bytes | None:
    mtime = path.stat().st_mtime
    hit = _fp_index.get(path)
    if not hit or hit[0] != mtime:
        hit = (mtime, parse_fingerprint(json.loads(path.read_text(encoding="utf-8")).get("fingerprint", "")))
        _fp_index[path] = hit
    return hit[1]


def match(image: bytes, fingerprint: str = "") -> str:
    """The cache key for an upload: its own hash if recorded, else the closest recorded demo
    letter by fingerprint, else its own hash (nothing recorded yet)."""
    key = image_key(image)
    fp = parse_fingerprint(fingerprint)
    if (CACHE_DIR / f"{key}.json").exists() or fp is None or not CACHE_DIR.exists():
        return key
    best: tuple[float, str] | None = None
    for path in CACHE_DIR.glob("*.json"):
        other = _recorded_fingerprint(path)
        if other is None:
            continue
        diff = sum(abs(a - b) for a, b in zip(fp, other)) / FP_CELLS
        if diff <= MATCH_MAX_DIFF and (best is None or diff < best[0]):
            best = (diff, path.stem)
    return best[1] if best else key


# FAKE_GEMINI's stand-in letter: samples/letter-9-hdb-arrears-nov.png, saved with plans in all
# four languages and speech in English and Chinese.
FAKE_KEY = "ce834e06504fdef9dd6d47d80f232639c84af6eee83ab022e3d05ec1575f9654"


def load_key(key: str) -> dict | None:
    path = CACHE_DIR / f"{key}.json"
    if not key or not path.exists():
        return None
    result = json.loads(path.read_text(encoding="utf-8"))
    result["cached"] = True
    return result


def plan_for(entry: dict | None, language: str) -> dict | None:
    """The saved explanation in this language, or None. Never one in another language:
    a Chinese explanation on an English page reads as a bug, and a Tamil reader can't use it."""
    if not entry:
        return None
    return entry.get("plans", {}).get(language) or (entry.get("plan") if language == "zh" else None)


def speech_for(entry: dict | None, language: str, any_language: bool = False) -> str | None:
    """The saved spoken explanation (base64 WAV) in this language. With any_language (FAKE_GEMINI
    only), another language's when this one wasn't recorded: wrong words, but the player still plays."""
    speech = (entry or {}).get("speech", {})
    if speech.get(language) or not any_language:
        return speech.get(language)
    return speech.get("en") or next(iter(speech.values()), None)


def fake_answer(explanation: str, question: str, spoken: bool) -> dict:
    """FAKE_GEMINI's answer to a question nobody recorded: the letter's own explanation, so it's
    in the right language and its saved speech matches it."""
    return {"question": question or "(spoken question)", "spoken": spoken, "on_topic": True, "answer": explanation}


def load(image: bytes) -> dict | None:
    return load_key(image_key(image))


def record(key: str, part: str, value, sub: str | None = None) -> Path:
    """Merge one step's live result into the cache entry for this image key.

    With `sub`, the value goes under entry[part][sub] (speech by language, answers by question)."""
    path = CACHE_DIR / f"{key}.json"
    entry = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
    if sub is not None:
        entry.setdefault(part, {})[sub] = value
    else:
        entry[part] = value
    path.write_text(json.dumps(entry, ensure_ascii=False, indent=2), encoding="utf-8")
    return path


def save(image: bytes, result: dict) -> Path:
    """Record a good live result for a demo letter. Synthetic letters only."""
    path = CACHE_DIR / f"{image_key(image)}.json"
    path.write_text(json.dumps({k: v for k, v in result.items() if k != "cached"}, ensure_ascii=False, indent=2), encoding="utf-8")
    return path
