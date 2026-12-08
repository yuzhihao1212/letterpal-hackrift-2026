"""Run the demo letters through the real read and plan steps and score them.

    set -a; source .env; set +a
    .venv/bin/python -m evals.run              # all letters, once, in Chinese
    .venv/bin/python -m evals.run --runs 3     # repeat to see if results are stable
    .venv/bin/python -m evals.run --only letter-2-hospital-bill.png --language en

Writes evals/runs/<timestamp>-<language>.json with model IDs, prompt fingerprints, timings and failures.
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
from evals.score import score, score_answer

ROOT = Path(__file__).resolve().parent.parent
SAMPLES = ROOT / "samples"
RUNS = Path(__file__).resolve().parent / "runs"


def fingerprint(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--runs", type=int, default=1)
    ap.add_argument("--language", default="zh")
    ap.add_argument("--only")
    args = ap.parse_args()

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
        "language": args.language,
    }
    results, passed, total = [], 0, 0
    for name, exp in expected.items():
        image = (SAMPLES / name).read_bytes()
        for run in range(1, args.runs + 1):
            total += 1
            row = {"letter": name, "run": run}
            llm.fallbacks.clear()
            t0 = time.perf_counter()
            try:
                read = read_letter(llm, s, image, "image/png")
                t1 = time.perf_counter()
                # Code's scam signs from the lines Gemini quoted (the eval runs without Vision). The
                # plan keeps the model's own call as model_scam_level, to score each apart.
                signals = scam_signals.find(scam_signals.letter_text(read["extraction"], None))
                plan = plan_letter(llm, s, read["extraction"], args.language, signals)
                t2 = time.perf_counter()
                fails = score(exp, read, plan, args.language)
                questions = plan["plan"].get("suggested_questions") or []
                answer, t3 = None, t2
                if questions:
                    letter = {"language": args.language, "read": read, "plan": plan}
                    answer = ask_letter(llm, s, letter, question=questions[0])
                    t3 = time.perf_counter()
                    fails += score_answer(exp, answer, args.language)
                row.update(read_ms=round((t1 - t0) * 1000), plan_ms=round((t2 - t1) * 1000),
                           ask_ms=round((t3 - t2) * 1000), fails=fails, read=read, plan=plan, ask=answer)
            except LLMError as e:
                row.update(fails=[f"error: {e}"])
            # Steps the fallback model answered: not Hydrogen's result, so report them apart.
            row["fallbacks"] = [f"{step}:{model}" for step, model in llm.fallbacks]
            ok = not row["fails"]
            passed += ok
            timing = f"read {row.get('read_ms', '-')} ms, plan {row.get('plan_ms', '-')} ms, ask {row.get('ask_ms', '-')} ms"
            via = f"  [fallback: {', '.join(row['fallbacks'])}]" if row["fallbacks"] else ""
            print(f"{'PASS' if ok else 'FAIL'}  {name}  run {run}  ({timing}){via}")
            for f in row["fails"]:
                print(f"      - {f}")
            results.append(row)

    RUNS.mkdir(exist_ok=True)
    # The language is in the name, so a zh and an en run started in the same second don't overwrite each other.
    stem = f"{meta['at'].replace(':', '').replace('+0000', 'Z')}-{args.language}"
    out, n = RUNS / f"{stem}.json", 1
    while out.exists():
        n += 1
        out = RUNS / f"{stem}-{n}.json"
    out.write_text(json.dumps({"meta": meta, "passed": passed, "total": total, "results": results}, ensure_ascii=False, indent=2), encoding="utf-8")
    dropped = sum(bool((r.get("plan") or {}).get("dropped_tasks")) for r in results)
    print(f"Runs where the model wrote a share-the-letter task (dropped by code): {dropped}/{total}")
    print(f"Runs with a step answered by the fallback model: {sum(bool(r['fallbacks']) for r in results)}/{total}")
    print(f"\n{passed}/{total} passed. Saved {out.relative_to(ROOT)}")
    return 0 if passed == total else 1


if __name__ == "__main__":
    sys.exit(main())
