"""The eval runner: one read per letter for every language, and a no-checks baseline scored from
the same model answers. A fake model stands in for Gemini, so no calls are made."""
import json
from pathlib import Path

from app.config import get_settings
from evals.run import run_letter, summary
from evals.score import silent_errors, unchecked
from tests.fixtures import HDB_PLAN, HDB_READ, SCAM_PLAN
from tests.test_api import FakeLLM

EXPECTED = json.loads((Path(__file__).resolve().parent.parent / "samples" / "expected.json").read_text(encoding="utf-8"))
HDB = EXPECTED["letter-1-hdb-arrears.png"]
SCAM = EXPECTED["letter-3-mas-scam-sms.png"]


class CountingLLM(FakeLLM):
    def __init__(self, *a, **k):
        super().__init__(*a, **k)
        self.steps = []
        self.fallbacks = []

    def json(self, *, step, **kw):
        self.steps.append(step)
        return super().json(step=step, **kw)


def test_one_read_serves_every_language_and_the_question_runs_only_when_asked():
    llm = CountingLLM(read=HDB_READ, plan=HDB_PLAN)
    rows = run_letter(llm, get_settings(), "letter-1-hdb-arrears.png", b"png", HDB, ["en", "zh"], run=1, ask=True)
    assert [r["language"] for r in rows] == ["en", "zh"]
    assert llm.steps.count("read") == 1
    assert llm.steps.count("plan") == 2
    assert all(r["read"] is rows[0]["read"] for r in rows)  # the same reading, not a second one
    assert all(r["ask"] is not None for r in rows)

    llm = CountingLLM(read=HDB_READ, plan=HDB_PLAN)
    rows = run_letter(llm, get_settings(), "letter-1-hdb-arrears.png", b"png", HDB, ["en", "zh"], run=2, ask=False)
    assert "ask" not in llm.steps and all(r["ask"] is None and r["ask_ms"] is None for r in rows)


def test_the_baseline_scores_the_models_own_plan_before_code_rules():
    # The model calls it a scam but keeps a "transfer funds" task; code's scam rules replace it.
    read = {"extraction": {**HDB_READ["extraction"], "amount": {"value": None, "source_quote": "", "confidence": 0},
                           "letter_type": "sms"}}
    llm = CountingLLM(read=read, plan={**SCAM_PLAN, "scheme_ids": ["scamshield"]})
    [row] = run_letter(llm, get_settings(), "letter-3-mas-scam-sms.png", b"png", SCAM, ["en"], run=1, ask=False)
    assert not any("payment task" in f for f in row["fails"])
    assert any("payment task" in f for f in row["baseline_fails"])
    assert row["raw"]["plan"]["tasks"][0]["title"] == "Transfer funds to safety account"
    assert row["scam"] == {"is_scam": True, "genuine": False, "model": True, "code": False, "app": True}
    assert any("scams caught by app: 1/1" in line for line in summary([row], ["en"]))


def test_a_wrong_fact_is_silent_unless_it_is_marked():
    wrong = {**HDB_READ["extraction"], "amount": {"value": 3420.0, "source_quote": "3,420.00", "confidence": 0.9}}
    assert [e for e in silent_errors(HDB, {"extraction": wrong, "low_confidence": []}) if e.startswith("amount")]
    assert not [e for e in silent_errors(HDB, {"extraction": wrong, "low_confidence": ["amount"]}) if e.startswith("amount")]
    # Without the checks, only the model's own low confidence marks a fact.
    base_read, base_plan = unchecked({**wrong, "amount": {**wrong["amount"], "confidence": 0.4}}, HDB_PLAN, 0.7)
    assert "amount" in base_read["low_confidence"]
    assert base_plan["schemes"] == [{"id": i} for i in HDB_PLAN["scheme_ids"]]


def test_a_failed_read_gives_an_error_row_per_language():
    llm = CountingLLM(read=HDB_READ, plan=HDB_PLAN, fail={"read"})
    rows = run_letter(llm, get_settings(), "letter-1-hdb-arrears.png", b"png", HDB, ["en", "zh"], run=1, ask=True)
    assert [r["fails"] for r in rows] == [["error: read down"], ["error: read down"]]
    assert summary(rows, ["en", "zh"])  # still summarises


def test_rescoring_a_saved_run_makes_no_calls_and_keeps_the_rows():
    from evals.rescore import rescore

    llm = CountingLLM(read=HDB_READ, plan=HDB_PLAN)
    rows = run_letter(llm, get_settings(), "letter-1-hdb-arrears.png", b"png", HDB, ["zh"], run=1, ask=False)
    calls = len(llm.steps)
    run = {"meta": {"languages": ["zh"], "low_confidence": 0.7}, "passed": 1, "total": 1, "results": rows}
    out = rescore(run, {"letter-1-hdb-arrears.png": HDB})
    assert len(llm.steps) == calls
    assert out["meta"]["rescored_with"] and out["passed"] == 1 and out["results"][0]["fails"] == []
