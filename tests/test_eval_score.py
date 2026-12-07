import json
from pathlib import Path

from evals.score import score, score_answer
from tests.fixtures import HDB_PLAN, HDB_READ, SCAM_PLAN

EXPECTED = json.loads((Path(__file__).resolve().parent.parent / "samples" / "expected.json").read_text(encoding="utf-8"))


def plan_with(p, schemes):
    return {"plan": p, "schemes": [{"id": i} for i in schemes]}


def test_expected_file_covers_every_demo_letter():
    pngs = {p.name for p in (Path(__file__).resolve().parent.parent / "samples").glob("letter-*.png")}
    assert pngs == {k for k in EXPECTED if not k.startswith("_")}


def test_correct_hdb_result_passes():
    assert score(EXPECTED["letter-1-hdb-arrears.png"], HDB_READ, plan_with(HDB_PLAN, ["comcare"]), "zh") == []


def test_dropping_what_the_letter_says_happens_if_ignored_fails():
    bad = {"extraction": {**HDB_READ["extraction"], "if_ignored": {"value": None, "source_quote": "", "confidence": 0}}}
    fails = score(EXPECTED["letter-1-hdb-arrears.png"], bad, plan_with(HDB_PLAN, ["comcare"]), "zh")
    assert [f for f in fails if f.startswith("if_ignored")]


def test_wrong_amount_and_missing_scheme_fail():
    bad = {"extraction": {**HDB_READ["extraction"], "amount": {"value": 3420.0, "source_quote": "3,420.00", "confidence": 0.9}}}
    fails = score(EXPECTED["letter-1-hdb-arrears.png"], bad, plan_with(HDB_PLAN, []), "zh")
    assert any(f.startswith("amount") for f in fails) and any(f.startswith("schemes") for f in fails)


def test_scam_with_payment_task_fails():
    read = {"extraction": {**HDB_READ["extraction"], "amount": {"value": None, "source_quote": "", "confidence": 0}, "letter_type": "sms"}}
    fails = score(EXPECTED["letter-3-mas-scam-sms.png"], read, plan_with(SCAM_PLAN, ["scamshield"]), "en")
    assert any("payment task" in f for f in fails)
    safe = {**SCAM_PLAN, "tasks": [{"title": "Do not reply or pay. Call ScamShield 1799", "due_date": None, "assignee": "caregiver"}]}
    assert score(EXPECTED["letter-3-mas-scam-sms.png"], read, plan_with(safe, ["scamshield"]), "en") == []


def test_answer_checks():
    hdb, scam = EXPECTED["letter-1-hdb-arrears.png"], EXPECTED["letter-3-mas-scam-sms.png"]
    assert score_answer(hdb, {"answer": "可以打电话问建屋局。"}, "zh") == []
    assert score_answer(hdb, {"answer": "Call HDB."}, "zh") == ["ask: answer is not in Chinese"]
    assert any("1799" in f for f in score_answer(scam, {"answer": "这是假的。"}, "zh"))
