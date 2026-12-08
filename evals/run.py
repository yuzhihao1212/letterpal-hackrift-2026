"""Run the demo letters through the real read and plan steps and score them.

    set -a; source .env; set +a
    .venv/bin/python -m evals.run                              # all letters, once, in Chinese
    .venv/bin/python -m evals.run --runs 3 --languages en,zh   # the full run: about 240 calls
    .venv/bin/python -m evals.run --only letter-2-hospital-bill.png --languages en

Each letter is read once per run and explained in every language from that one reading, so
languages are compared on the same read and the read isn't paid for twice. The question step runs
only on the first `--ask-runs` runs (default 1). Every result is scored twice from the same model
answers: with the checks (what the app shows) and without them (the model's own read and plan),
so the baseline costs no extra calls and differs only by the checks. The baseline doesn't show how
a plan would differ if it got an unchecked read, and the plan's eligibility retry has already run.

Writes evals/runs/<timestamp>-<languages>.json with model IDs, prompt fingerprints, timings and failures.
Synthetic demo letters only.
"""

import argparse
import hashlib
import json
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

from app.config import get_settings
from app.gemini import LLM, LLMError, make_client
from app import scam_signals
from app.pipeline import PROMPTS, ask_letter, plan_letter, read_letter
from evals.score import score, score_answer, silent_errors, unchecked

ROOT = Path(__file__).resolve().parent.parent
SAMPLES = ROOT / "samples"
RUNS = Path(__file__).resolve().parent / "runs"


def fingerprint(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]


def _ms(t0: float, t1: float) -> int:
    return round((t1 - t0) * 1000)


def run_letter(llm, s, name: str, image: bytes, exp: dict, languages: list[str], run: int, ask: bool) -> list[dict]:
    """One reading of one letter, explained and scored in each language. One row per language."""
    fallbacks = getattr(llm, "fallbacks", None)
    if fallbacks is not None:
        fallbacks.clear()
    raw: dict = {}
    t0 = time.perf_counter()
    try:
        read = read_letter(llm, s, image, "image/png", raw=raw)
    except LLMError as e:
        return [{"letter": name, "run": run, "language": lang, "fails": [f"error: {e}"],
                 "fallbacks": [f"{st}:{m}" for st, m in (fallbacks or [])]} for lang in languages]
    read_ms = _ms(t0, time.perf_counter())
    # Code's scam signs from the lines Gemini quoted (the eval runs without Vision).
    signals = scam_signals.find(scam_signals.letter_text(read["extraction"], None))
    ep = exp.get("plan", {})
    is_scam = ep.get("scam_risk_in") == ["high"]
    genuine = "high" not in ep.get("scam_risk_in", ["high"])
    rows = []
    for lang in languages:
        row = {"letter": name, "run": run, "language": lang, "read_ms": read_ms}
        raw_lang = {"read": raw["read"]}
        t1 = time.perf_counter()
        try:
            plan = plan_letter(llm, s, read["extraction"], lang, signals, raw=raw_lang)
            t2 = time.perf_counter()
            fails = score(exp, read, plan, lang)
            base_read, base_plan = unchecked(raw_lang["read"], raw_lang["plan"], s.low_confidence)
            answer, t3 = None, t2
            questions = plan["plan"].get("suggested_questions") or []
            if ask and questions:
                answer = ask_letter(llm, s, {"language": lang, "read": read, "plan": plan}, question=questions[0])
                t3 = time.perf_counter()
                fails += score_answer(exp, answer, lang)
            row.update(
                plan_ms=_ms(t1, t2), ask_ms=_ms(t2, t3) if answer else None,
                fails=fails, silent=silent_errors(exp, read),
                baseline_fails=score(exp, base_read, base_plan, lang), baseline_silent=silent_errors(exp, base_read),
                # Who called it a scam: the model alone, code's signs alone, and the app (both).
                scam={"is_scam": is_scam, "genuine": genuine,
                      "model": raw_lang["plan"]["scam_risk"]["level"] == "high",
                      "code": scam_signals.is_scam(signals),
                      "app": plan["plan"]["scam_risk"]["level"] == "high"},
                read=read, plan=plan, ask=answer, raw=raw_lang)
        except LLMError as e:
            row.update(fails=[f"error: {e}"])
        # Steps the fallback model answered: not Hydrogen's result, so report them apart.
        row["fallbacks"] = [f"{st}:{m}" for st, m in (fallbacks or [])]
        rows.append(row)
    return rows


def summary(results: list[dict], languages: list[str]) -> list[str]:
    lines = []
    for lang in languages:
        rows = [r for r in results if r["language"] == lang]
        done = [r for r in rows if "baseline_fails" in r]
        lines.append(f"[{lang}] passed with checks {sum(not r['fails'] for r in rows)}/{len(rows)}, "
                     f"without {sum(not r['baseline_fails'] for r in done)}/{len(done)}; "
                     f"wrong facts shown unmarked: {sum(len(r['silent']) for r in done)} with checks, "
                     f"{sum(len(r['baseline_silent']) for r in done)} without")
        scams = [r["scam"] for r in done if r["scam"]["is_scam"]]
        real = [r["scam"] for r in done if r["scam"]["genuine"]]
        for who in ("model", "code", "app"):
            lines.append(f"      scams caught by {who}: {sum(x[who] for x in scams)}/{len(scams)}, "
                         f"genuine called scam: {sum(x[who] for x in real)}/{len(real)}")
    return lines


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--runs", type=int, default=1)
    ap.add_argument("--languages", default=None, help="comma-separated, e.g. en,zh")
    ap.add_argument("--language", default="zh", help="one language (older form of --languages)")
    ap.add_argument("--ask-runs", type=int, default=1, help="ask a question on the first N runs only")
    ap.add_argument("--only")
    args = ap.parse_args()
    languages = [x.strip() for x in (args.languages or args.language).split(",") if x.strip()]

    s = get_settings()
    try:
        llm = LLM(make_client(s), s)
    except RuntimeError as e:
        print(f"Not set up: {e}. Run: set -a; source .env; set +a")
        return 2
    if not s.extract_model:
        print("Not set up: EXTRACT_MODEL is empty.")
        return 2
    expected = {k: v for k, v in json.loads((SAMPLES / "expected.json").read_text(encoding="utf-8")).items() if not k.startswith("_")}
    if args.only:
        expected = {args.only: expected[args.only]}

    meta = {
        "at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "backend": f"vertex:{s.vertex_location}" if s.use_vertex else "gemini-api",
        "models": {"extract": s.extract_model, "plan": s.plan_model, "ask": s.ask_model or s.extract_model,
                   "fallback": s.fallback_model or None},
        "retry_wait_s": s.retry_wait_s,
        "thinking": {"extract": s.extract_thinking, "plan": s.plan_thinking, "ask": s.ask_thinking},
        "prompts": {p.name: fingerprint(p) for p in sorted(PROMPTS.glob("*.md"))},
        "schemes_json": fingerprint(ROOT / "app" / "schemes.json"),
        "languages": languages,
        "runs": args.runs,
        "ask_runs": args.ask_runs,
        "low_confidence": s.low_confidence,
    }
    results = []
    for name, exp in expected.items():
        image = (SAMPLES / name).read_bytes()
        for run in range(1, args.runs + 1):
            for row in run_letter(llm, s, name, image, exp, languages, run, ask=run <= args.ask_runs):
                timing = f"read {row.get('read_ms', '-')} ms, plan {row.get('plan_ms', '-')} ms, ask {row.get('ask_ms') or '-'} ms"
                via = f"  [fallback: {', '.join(row['fallbacks'])}]" if row["fallbacks"] else ""
                print(f"{'PASS' if not row['fails'] else 'FAIL'}  {name}  {row['language']}  run {run}  ({timing}){via}")
                for f in row["fails"]:
                    print(f"      - {f}")
                results.append(row)

    passed, total = sum(not r["fails"] for r in results), len(results)
    RUNS.mkdir(exist_ok=True)
    # The languages are in the name, so runs started in the same second don't overwrite each other.
    stem = f"{meta['at'].replace(':', '').replace('+0000', 'Z')}-{'+'.join(languages)}"
    out, n = RUNS / f"{stem}.json", 1
    while out.exists():
        n += 1
        out = RUNS / f"{stem}-{n}.json"
    out.write_text(json.dumps({"meta": meta, "passed": passed, "total": total, "results": results}, ensure_ascii=False, indent=2), encoding="utf-8")
    dropped = sum(bool((r.get("plan") or {}).get("dropped_tasks")) for r in results)
    print(f"Runs where the model wrote a share-the-letter task (dropped by code): {dropped}/{total}")
    print(f"Runs with a step answered by the fallback model: {sum(bool(r['fallbacks']) for r in results)}/{total}")
    print("\n".join(["", *summary(results, languages)]))
    print(f"\n{passed}/{total} passed. Saved {out.relative_to(ROOT)}")
    return 0 if passed == total else 1


if __name__ == "__main__":
    sys.exit(main())
