import pytest
from pydantic import ValidationError

from app.gemini import inline_schema
from app.schemas import LetterExtraction, LetterPlan

EXTRACTION = {
    "sender": {"value": "HDB", "source_quote": "Housing & Development Board", "confidence": 0.95},
    "letter_type": "notice",
    "amount": {"value": 1240.5, "source_quote": "$1,240.50", "confidence": 0.95},
    "deadline": {"value": "2026-12-19", "source_quote": "by 19 December 2026", "confidence": 0.6},
    "required_action": {"value": "Pay arrears", "source_quote": "please pay the arrears", "confidence": 0.9},
    "reference_no": {"value": None, "source_quote": "", "confidence": 0.0},
    "urgency": "high",
    "language_detected": "en",
}


def test_extraction_valid_and_flags_low_confidence():
    e = LetterExtraction.model_validate(EXTRACTION)
    assert e.amount.value == 1240.5
    # reference_no is null, so it is not flagged even though confidence is 0.
    assert e.low_confidence_fields(0.7) == ["deadline"]


def test_bad_deadline_rejected():
    bad = {**EXTRACTION, "deadline": {"value": "19/12/2026", "source_quote": "", "confidence": 0.5}}
    with pytest.raises(ValidationError):
        LetterExtraction.model_validate(bad)


def test_plan_allows_at_most_two_schemes():
    plan = {"language": "zh", "explanation": "...", "tasks": [],
            "scheme_ids": ["a", "b", "c"], "scam_risk": {"level": "none"}}
    with pytest.raises(ValidationError):
        LetterPlan.model_validate(plan)


def test_extraction_schema_exports():
    # Gemini gets this schema; make sure it builds.
    assert "properties" in LetterExtraction.model_json_schema()


def test_only_the_three_shown_facts_have_a_box():
    # The screen marks sender, amount and deadline on the photo; a box on any other
    # field costs read-step output tokens for nothing. Check the schema Gemini gets.
    props = inline_schema(LetterExtraction)["properties"]
    boxed = {name for name, p in props.items() if "box" in p.get("properties", {})}
    assert boxed == {"sender", "amount", "deadline"}


def test_box_on_another_field_is_ignored():
    data = {**EXTRACTION, "required_action": {**EXTRACTION["required_action"], "box": [1, 2, 3, 4]}}
    e = LetterExtraction.model_validate(data)
    assert not hasattr(e.required_action, "box")
    assert "box" not in e.model_dump()["required_action"]


def test_dates_normalised_and_error_hides_value():
    compact = {**EXTRACTION, "deadline": {"value": "20261219", "source_quote": "", "confidence": 0.9}}
    assert LetterExtraction.model_validate(compact).deadline.value == "2026-12-19"
    bad = {**EXTRACTION, "deadline": {"value": "S1234567A", "source_quote": "", "confidence": 0.5}}
    with pytest.raises(ValidationError) as err:
        LetterExtraction.model_validate(bad)
    assert "S1234567A" not in str(err.value.errors(include_input=False))
