"""Score a saved eval run again with the current scorer. No model calls.

    .venv/bin/python -m evals.rescore evals/runs/2026-12-08T130427Z-en+zh.json

Uses the answers saved in the run (the checked read and plan, the raw model answers and the
question's answer) and samples/expected.json as it is now. Writes <run>-rescored.json beside it,
with the scorer's fingerprint in meta, so the old and new scores both stay on record.
"""
import hashlib
import json
import sys
from pathlib import Path

from evals.run import ROOT, SAMPLES, summary
from evals.score import score, score_answer, silent_errors, unchecked


def rescore(run: dict, expected: dict) -> dict:
    threshold = run["meta"].get("low_confidence", 0.7)
    rows = []
    for r in run["results"]:
        r = dict(r)
        exp = expected[r["letter"]]
        if "raw" in r and r.get("plan"):
            lang = r["language"]
            fails = score(exp, r["read"], r["plan"], lang)
            if r.get("ask"):
                fails += score_answer(exp, r["ask"], lang)
            base_read, base_plan = unchecked(r["raw"]["read"], r["raw"]["plan"], threshold)
            r.update(fails=fails, silent=silent_errors(exp, r["read"]),
                     baseline_fails=score(exp, base_read, base_plan, lang), baseline_silent=silent_errors(exp, base_read))
        rows.append(r)
    scorer = hashlib.sha256((ROOT / "evals" / "score.py").read_bytes()).hexdigest()[:12]
    return {**run, "meta": {**run["meta"], "rescored_with": scorer},
            "passed": sum(not r["fails"] for r in rows), "results": rows}


def main() -> int:
    src = Path(sys.argv[1])
    expected = {k: v for k, v in json.loads((SAMPLES / "expected.json").read_text(encoding="utf-8")).items() if not k.startswith("_")}
    out = rescore(json.loads(src.read_text(encoding="utf-8")), expected)
    dest = src.with_name(src.stem + "-rescored.json")
    dest.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print("\n".join(summary(out["results"], out["meta"]["languages"])))
    print(f"\n{out['passed']}/{out['total']} passed. Saved {dest.resolve().relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
