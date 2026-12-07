"""Record Cloud Vision's reading of the sample letters into the demo cache, once, so FAKE_GEMINI
can show the OCR cross-check without calling Vision.

This makes LIVE Vision calls: one per sample letter (9 today, inside Vision's free 1,000 a month).
It needs `gcloud auth application-default login` and GOOGLE_CLOUD_PROJECT set to the project with
the Vision API on. Run it yourself:

    GOOGLE_CLOUD_PROJECT=your-project-id .venv/bin/python -m scripts.record_ocr --yes

Each reading goes into every demo-cache entry it belongs to: the entry for the PNG itself, and
any entry recorded from a phone upload of the same letter (found by checking that the entry's
sender, amount and reference quotes are all in this reading). Entries for other letters are left alone.
"""

import argparse
import sys
from pathlib import Path

from app import demo_cache, ocr
from app.checks import OcrText
from app.config import Settings

SAMPLES = Path(__file__).resolve().parent.parent / "samples"
KEY_FIELDS = ("sender", "amount", "reference_no")


def belongs(entry: dict, doc: OcrText) -> bool:
    """True when this cache entry's own key quotes are all in this reading."""
    extraction = (entry.get("read") or {}).get("extraction") or {}
    quotes = [(extraction.get(f) or {}).get("source_quote") or "" for f in KEY_FIELDS]
    quotes = [q for q in quotes if q.strip()]
    return bool(quotes) and all(doc.locate(q) for q in quotes)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--yes", action="store_true", help="confirm the live Vision calls")
    args = ap.parse_args()
    pngs = sorted(SAMPLES.glob("letter-*.png"))
    if not args.yes:
        print(f"This makes {len(pngs)} live Cloud Vision calls. Run again with --yes.")
        return 1
    s = Settings()
    if s.fake_gemini:
        print("FAKE_GEMINI is on; unset it to record.", file=sys.stderr)
        return 1
    cached = {p.stem: demo_cache.load_key(p.stem) for p in demo_cache.CACHE_DIR.glob("*.json")}
    for png in pngs:
        image = png.read_bytes()
        try:
            reading = ocr.read_text(image, s)
        except ocr.OCRError as e:
            print(f"{png.name}: {e}", file=sys.stderr)
            return 1
        doc = OcrText(reading["words"])
        own = demo_cache.image_key(image)
        keys = [k for k, entry in cached.items() if k == own or belongs(entry or {}, doc)]
        for key in keys:
            demo_cache.record(key, "ocr", reading)
        print(f"{png.name}: {len(reading['words'])} words -> {len(keys)} cache entr{'y' if len(keys) == 1 else 'ies'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
