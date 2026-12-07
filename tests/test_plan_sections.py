"""The plan's optional `sections` (how to pay, if you don't pay, if paying is hard).

The client is mocked (tests.test_api.FakeLLM): no Gemini calls. A plan without sections, or with
null, still works (the page then shows the explanation paragraph); a scam never keeps them; and
the eligibility check reads them too.
"""
from app.schemas import LetterPlan
from tests.fixtures import HDB_PLAN, SCAM_PLAN
from tests.test_api import client, upload  # noqa: F401  (pytest fixture)

SECTIONS = {
    "how_to_pay": "Pay by AXS, internet banking or at an HDB Branch. Quote HDB/AR/2026/0481273.",
    "if_ignored": "HDB may take further action under your housing loan.",
    "if_hard": "Talk to your HDB Branch about a payment plan. ComCare may help, and the agency decides.",
}


def _plan(c, plan):
    c.fake.plan = plan
    hid = c.post("/api/households").json()["id"]
    lid = upload(c, hid).json()["letter_id"]
    return c.post(f"/api/letters/{lid}/plan")


def test_sections_are_optional_in_the_schema():
    assert LetterPlan.model_validate(HDB_PLAN).sections is None
    assert LetterPlan.model_validate({**HDB_PLAN, "sections": None}).sections is None
    partial = LetterPlan.model_validate({**HDB_PLAN, "sections": {"how_to_pay": "Pay at AXS."}}).sections
    assert partial.how_to_pay == "Pay at AXS." and partial.if_ignored is None and partial.if_hard is None


def test_a_plan_without_sections_still_has_its_explanation(client):  # noqa: F811
    for plan in (HDB_PLAN, {**HDB_PLAN, "sections": None}):
        p = _plan(client, plan).json()
        assert p["plan"]["sections"] is None
        assert p["plan"]["explanation"] == HDB_PLAN["explanation"]


def test_sections_come_through(client):  # noqa: F811
    p = _plan(client, {**HDB_PLAN, "sections": SECTIONS}).json()
    assert p["plan"]["sections"] == SECTIONS


def test_a_scam_never_keeps_sections(client):  # noqa: F811
    p = _plan(client, {**SCAM_PLAN, "sections": SECTIONS}).json()
    assert p["plan"]["scam_risk"]["level"] == "high"
    assert p["plan"]["sections"] is None


def test_an_eligibility_claim_in_a_section_is_rejected(client):  # noqa: F811
    bad = {**SECTIONS, "if_hard": "You are eligible for ComCare."}
    assert _plan(client, {**HDB_PLAN, "sections": bad}).status_code == 503


def test_recording_holds_back_a_row_with_a_number_the_read_lacks():
    from scripts.record_sections import unmatched_numbers
    from tests.fixtures import HDB_READ

    x = HDB_READ["extraction"]
    good = {"how_to_pay": f"Pay ${x['amount']['value']:,.2f} by AXS.", "if_ignored": None, "if_hard": "ComCare may help."}
    assert unmatched_numbers(good, x) == {}
    bad = {**good, "if_ignored": "You will pay a $50 late fee after 3 days."}
    assert unmatched_numbers(bad, x) == {"if_ignored": ["3", "50"]}
    assert unmatched_numbers(None, x) == {}
