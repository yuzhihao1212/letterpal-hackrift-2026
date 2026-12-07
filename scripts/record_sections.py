"""Add the result page's `sections` to the saved demo plans, keeping everything else as recorded.

    set -a; source .env; set +a
    .venv/bin/python -m scripts.record_sections                          # dry run: lists what it would call
    .venv/bin/python -m scripts.record_sections --live --cap 24          # all non-scam letters, 4 languages
    .venv/bin/python -m scripts.record_sections --live --cap 2 --only 61e0 --lang en zh   # a tuning try

Each plan step is one Gemini call, or two when the first answer fails its checks. The script
counts every call and stops before the one that would pass --cap. It runs the live plan step
(plan_letter, the app's own prompt and checks) on the saved read, then copies only `sections`
into the saved plan: the explanation, tasks, schemes and questions stay as recorded, so the saved
speech still matches the explanation. Scam letters are skipped: their sections are always null.

A section comes from a fresh call but sits beside an older explanation, so before it is saved
every number in it (amounts, dates, reference numbers) must appear in that letter's saved read.
A row with a number the read doesn't have is not saved; the run lists it to check by hand. So is
if_hard when this run picked a scheme the saved plan doesn't show (it could name one the page
doesn't list).
"""
import argparse
import hashlib
import json
import re

from app import demo_cache
from app.config import get_settings
from app.gemini import LLM, LLMError, make_client
from app.pipeline import PROMPTS, plan_letter

LANGS = ["en", "zh", "ms", "ta"]


class CapReached(RuntimeError):
    pass


_NUM = re.compile(r"\d+(?:[.,]\d+)*")


def _numbers(text: str) -> set[str]:
    """Digit runs, with thousands commas dropped and leading zeros ignored: "$1,240.50" -> 1240.50."""
    out = set()
    for n in _NUM.findall(text):
        n = n.replace(",", "")
        out.add(n.lstrip("0") or "0")
        if "." in n:
            whole, frac = n.split(".", 1)
            out.add(f"{whole.lstrip('0') or '0'}.{frac.rstrip('0') or '0'}")
    return out


def _read_numbers(extraction: dict) -> set[str]:
    """Every number the read found: in any value or quote, a date's year, month and day, the amount
    written with or without cents."""
    found: set[str] = set()

    def walk(v):
        if isinstance(v, dict):
            for x in v.values():
                walk(x)
        elif isinstance(v, list):
            for x in v:
                walk(x)
        elif isinstance(v, (int, float)) and not isinstance(v, bool):
            found.update(_numbers(f"{v:.2f}") | _numbers(str(v)))
        elif isinstance(v, str):
            found.update(_numbers(v))

    walk(extraction)
    return found


def unmatched_numbers(sections: dict | None, extraction: dict) -> dict[str, list[str]]:
    """For each row, the numbers in it that the saved read doesn't have (empty: all match)."""
    known = _read_numbers(extraction)
    bad = {}
    for key, text in (sections or {}).items():
        if not text:
            continue
        missing = sorted(n for n in _numbers(text) if n not in known
                         and not ("." in n and n.split(".")[0] in known and n.endswith(".0")))
        if missing:
            bad[key] = missing
    return bad


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--live", action="store_true", help="make the calls (without it: a dry run)")
    ap.add_argument("--cap", type=int, default=0, help="most Gemini calls this run may make")
    ap.add_argument("--only", nargs="*", default=[], help="cache key prefixes")
    ap.add_argument("--lang", nargs="*", default=LANGS)
    args = ap.parse_args()

    todo = []
    for path in sorted(demo_cache.CACHE_DIR.glob("*.json")):
        if args.only and not any(path.stem.startswith(k) for k in args.only):
            continue
        entry = json.loads(path.read_text(encoding="utf-8"))
        plans = entry.get("plans", {})
        if not entry.get("read") or any(p["plan"]["scam_risk"]["level"] == "high" for p in plans.values()):
            continue
        # A pair already recorded (its plan has the key, even as null) is skipped: a re-run picks up where one stopped.
        todo += [(path, lang) for lang in args.lang if lang in plans and "sections" not in plans[lang]["plan"]]

    s = get_settings()
    prompt_fp = hashlib.sha256((PROMPTS / "plan.md").read_bytes()).hexdigest()[:12]
    print(f"model={s.plan_model} thinking={s.plan_thinking} prompt=plan.md@{prompt_fp} letters x languages={len(todo)}")
    for path, lang in todo:
        print(f"  {path.stem[:10]} {lang}")
    if not args.live:
        print("Dry run: no calls made. Add --live --cap N to record.")
        return
    if args.cap < 1:
        raise SystemExit("--live needs --cap: the most calls this run may make.")

    client = make_client(s)
    calls = 0
    real = client.models.generate_content

    def counted(*a, **kw):
        nonlocal calls
        if calls >= args.cap:
            raise CapReached(f"stopped before call {calls + 1}: the cap is {args.cap}")
        calls += 1
        return real(*a, **kw)

    client.models.generate_content = counted
    llm = LLM(client, s)
    held: list[str] = []
    try:
        for path, lang in todo:
            entry = json.loads(path.read_text(encoding="utf-8"))
            before = calls
            try:
                result = plan_letter(llm, s, entry["read"]["extraction"], lang)
            except LLMError as e:
                print(f"{path.stem[:10]} {lang}: {calls - before} call(s), failed: {e}")
                continue
            saved = entry["plans"][lang]
            sections = result["plan"]["sections"]
            bad = {k: f"{v} not in the read" for k, v in unmatched_numbers(sections, entry["read"]["extraction"]).items()}
            picked = [x["id"] for x in result["schemes"]]
            kept = [x["id"] for x in saved.get("schemes", [])]
            if sections and sections.get("if_hard") and not set(picked) <= set(kept):
                bad.setdefault("if_hard", f"this run picked {picked}, the saved plan shows only {kept}")
            for key, why in bad.items():
                held.append(f"{path.stem[:10]} {lang} {key}: {why}: {sections[key]}")
            if sections is not None:
                sections = {k: (None if k in bad else v) for k, v in sections.items()}
            saved["plan"]["sections"] = sections
            path.write_text(json.dumps(entry, ensure_ascii=False, indent=2), encoding="utf-8")
            print(f"{path.stem[:10]} {lang}: {calls - before} call(s), saved sections={json.dumps(sections, ensure_ascii=False)}")
    except CapReached as e:
        print(e)
    finally:
        print(f"live plan calls made: {calls}")
        for line in held:
            print("NOT SAVED (check by hand):", line)


if __name__ == "__main__":
    main()
