from app.checks import check_boxes, check_quotes, dates_in, eligibility_claim, is_share_task, numbers_in
from app.schemas import LetterExtraction
from tests.fixtures import HDB_READ


def ext(**over):
    data = {**HDB_READ["extraction"], **over}
    return LetterExtraction.model_validate(data)


def test_numbers_and_dates_parse():
    assert 1240.5 in numbers_in("arrears amount to $1,240.50.")
    assert [d.isoformat() for d in dates_in("by 19 December 2026")] == ["2026-12-19"]
    assert [d.isoformat() for d in dates_in("due 28/12/2026")] == ["2026-12-28"]
    assert [d.isoformat() for d in dates_in("请在 2026年12月22日 或之前缴清欠款 $268.40。")] == ["2026-12-22"]
    assert dates_in("2026年13月40日") == []


def test_matching_quotes_keep_confidence():
    checked, notes = check_quotes(ext())
    assert checked.amount.confidence == 0.95 and checked.deadline.confidence == 0.95
    assert notes == []


def test_wrong_amount_drops_to_zero():
    checked, notes = check_quotes(ext(amount={"value": 3420.0, "source_quote": "AMOUNT PAYABLE 860.00", "confidence": 0.9}))
    assert checked.amount.confidence == 0.0
    assert "amount" in notes[0]


def test_wrong_date_drops_to_zero():
    checked, _ = check_quotes(ext(deadline={"value": "2026-12-20", "source_quote": "by 19 December 2026", "confidence": 0.9}))
    assert checked.deadline.confidence == 0.0


def test_relative_deadline_is_flagged_not_zeroed():
    checked, notes = check_quotes(ext(deadline={"value": "2026-12-28", "source_quote": "within 30 days of the bill date", "confidence": 0.9}))
    assert checked.deadline.confidence == 0.5
    assert checked.low_confidence_fields(0.7) == ["deadline"]


def test_eligibility_claims_caught():
    assert eligibility_claim("You are eligible for MediFund.")
    assert eligibility_claim("您符合资格")
    assert eligibility_claim("MediFund may help. The hospital decides.") is None
    # Hedges are what the prompt asks for and must not force a retry.
    assert eligibility_claim("ComCare 可能会帮到您，但是否符合资格由有关机构决定。") is None
    assert eligibility_claim("能否获得帮助、是否有资格，要由有关机构决定。") is None
    assert eligibility_claim("Whether you are eligible is up to the agency.") is None
    assert eligibility_claim("您符合资格，是否申请由您决定。")  # a claim, even with 是否 later


def test_share_the_letter_tasks_are_caught():
    # Titles the plan step wrote in the 5 Dec eval runs, plus Malay and Tamil equivalents.
    for title in (
        "Show this letter to your family member",
        "Show this bill to your family member or caregiver",
        "把这封信拿给家人看",
        "把这封建屋发展局的信拿给家人看",
        "把这条短信给家人看",
        "Tunjukkan surat ini kepada ahli keluarga",
        "இந்தக் கடிதத்தைக் குடும்பத்தினரிடம் காட்டுங்கள்",
    ):
        assert is_share_task(title), title


def test_real_tasks_are_kept():
    for title in (
        "Pay HDB arrears of $1,240.50 by 19 Dec 2026",
        "Bring your medication list to the appointment",
        "Fast from 10pm the night before",
        "前一晚10点后不要吃东西，并准备好药物清单",
        "Call HDB Branch to ask about a payment plan",
        "Do not reply or pay. Call ScamShield 1799",
        "Send the GIRO form to SP Group",
    ):
        assert not is_share_task(title), title


def _with_box(field, box, quote=None):
    data = {**HDB_READ["extraction"]}
    data[field] = {**data[field], "box": box}
    if quote is not None:
        data[field]["source_quote"] = quote
    return LetterExtraction.model_validate(data)


def test_plausible_box_is_kept():
    e, notes = check_boxes(_with_box("amount", [357, 108, 369, 187]))
    assert e.amount.box == [357, 108, 369, 187] and notes == []


def test_impossible_boxes_are_dropped():
    for bad in ([1, 2, 3], [100, 50, 90, 60], [100, 50, 110, 50], [0, 0, 1200, 10], [100, 0, 900, 1000]):
        e, notes = check_boxes(_with_box("amount", bad))
        assert e.amount.box == [] and len(notes) == 1, bad


def test_box_without_a_quote_is_cleared_silently():
    e, notes = check_boxes(_with_box("amount", [357, 108, 369, 187], quote=""))
    assert e.amount.box == [] and notes == []


def test_hedged_and_negative_eligibility_allowed_in_each_language():
    for text in ("如果您符合资格，ComCare 可能会帮到您", "您没有资格", "不一定符合资格，由机构决定",
                 "anda mungkin layak menerima bantuan", "sama ada anda layak menerima bantuan",
                 "தகுதி உள்ளதா என்பதை நிறுவனம் முடிவு செய்யும்", "தகுதி இல்லை"):
        assert eligibility_claim(text) is None, text


def test_plain_eligibility_claims_still_caught_in_each_language():
    for text in ("不过您有资格", "anda layak menerima bantuan", "நீங்கள் தகுதி பெற்றவர்"):
        assert eligibility_claim(text), text
