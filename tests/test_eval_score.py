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
    assert score_answer(hdb, {"answer": "Call HDB."}, "zh") == ["ask: answer is not in zh"]
    assert any("1799" in f for f in score_answer(scam, {"answer": "这是假的。"}, "zh"))


def test_malay_and_tamil_answers_must_be_in_that_language():
    hdb = EXPECTED["letter-1-hdb-arrears.png"]
    assert score_answer(hdb, {"answer": "Anda boleh hubungi HDB untuk bayar secara ansuran."}, "ms") == []
    assert score_answer(hdb, {"answer": "You can call HDB to pay in parts."}, "ms") == ["ask: answer is not in ms"]
    assert score_answer(hdb, {"answer": "தவணைகளில் செலுத்த HDB-ஐ அழைக்கலாம்."}, "ta") == []
    assert score_answer(hdb, {"answer": "You can call HDB."}, "ta") == ["ask: answer is not in ta"]


def test_money_coming_in_must_not_read_as_a_bill():
    # GST Voucher letter: $850 is paid to her, so no amount owed, no pay task, no "How to pay" row.
    gstv = EXPECTED["letter-10-gstv-letter.png"]
    read = {"extraction": {**HDB_READ["extraction"], "amount": {"value": 850.0, "source_quote": "850.00", "confidence": 0.9}}}
    plan = {**HDB_PLAN, "tasks": [{"title": "Pay $850", "due_date": None, "assignee": "senior"}],
            "sections": {"how_to_pay": "Pay by PayNow.", "if_ignored": None, "if_hard": None}}
    fails = score(gstv, read, plan_with(plan, []), "zh")
    assert any(f.startswith("amount") for f in fails)
    assert any("payment task where nothing is owed" in f for f in fails)
    assert any(f.startswith("'How to pay'") for f in fails)


def test_genuine_letter_answers_need_no_scamshield_number():
    assert score_answer(EXPECTED["letter-10-gstv-letter.png"], {"answer": "不用做什么，钱会自动存入。"}, "zh") == []


def test_a_task_due_may_list_more_than_one_right_date():
    exp = {"plan": {"a_task_due": ["2026-12-16", "2026-12-15"]}}
    read = {"extraction": HDB_READ["extraction"]}
    on_eve = {**HDB_PLAN, "tasks": [{"title": "Store water", "due_date": "2026-12-15", "assignee": "senior"}]}
    late = {**HDB_PLAN, "tasks": [{"title": "Store water", "due_date": "2026-12-17", "assignee": "senior"}]}
    assert not [f for f in score(exp, read, plan_with(on_eve, []), "zh") if f.startswith("no task due")]
    assert [f for f in score(exp, read, plan_with(late, []), "zh") if f.startswith("no task due")]


def test_ease_letter_needs_its_warning_and_no_pay_task():
    # First live pass, 7 Dec: the read dropped "Please do not pay the contractor directly" and the
    # plan added "准备支付扶手费用 $26.15" on the survey day.
    ease = EXPECTED["letter-16-ease-survey.png"]
    no_warning = {"extraction": {**HDB_READ["extraction"], "warning": {"value": None, "source_quote": "", "confidence": 0}}}
    pay = {**HDB_PLAN, "tasks": [{"title": "准备支付扶手费用 $26.15", "due_date": "2026-12-18", "assignee": "caregiver"}]}
    fails = score(ease, no_warning, plan_with(pay, []), "zh")
    assert any(f.startswith("warning") for f in fails)
    assert any("payment task" in f for f in fails)


def test_the_models_own_scamshield_task_is_not_a_payment_task():
    # Seen in the 8 Dec live run: the model's own "don't reply or pay, call 1799" in Chinese.
    read = {"extraction": {**HDB_READ["extraction"], "amount": {"value": None, "source_quote": "", "confidence": 0}, "letter_type": "sms"}}
    own = {**SCAM_PLAN, "tasks": [{"title": "不要回复或付款。拨打 ScamShield 1799", "due_date": None, "assignee": "caregiver"}]}
    assert not any("payment task" in f for f in score(EXPECTED["letter-3-mas-scam-sms.png"], read, plan_with(own, ["scamshield"]), "zh"))


def test_may_also_help_counts_as_saying_a_scheme_may_help():
    p = {**HDB_PLAN, "language": "en", "explanation": "You owe $1,240.50 by 19 Dec. ComCare may also help, and the agency decides."}
    fails = score(EXPECTED["letter-1-hdb-arrears.png"], HDB_READ, plan_with(p, ["comcare"]), "en")
    assert not any("may help" in f for f in fails)


def test_tamil_script_check_tells_tamil_from_english():
    from evals.score import _TAMIL
    assert _TAMIL.search("பணம் கட்டவும்") and not _TAMIL.search("Pay HDB arrears")
