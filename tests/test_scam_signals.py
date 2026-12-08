"""Scam signs code can check (app/scam_signals.py) and how they change the plan (with_code_signals).

The sample letters are checked from their HTML source: every scam in samples/ has a strong sign
and no genuine letter has any sign. The rules were written with these samples in view, so this
guards against breaking them; it isn't evidence of how well the rules work on new messages.
"""
import html
import json
import re
from pathlib import Path

import pytest

from app import scam_signals as sig
from app.pipeline import SCAM_TASK, with_code_signals
from tests.fixtures import HDB_PLAN, SCAM_PLAN

SAMPLES = Path(__file__).resolve().parent.parent / "samples"


def source_text(path: Path) -> str:
    s = path.read_text(encoding="utf-8")
    s = re.sub(r"(?s)<style.*?</style>", " ", s)
    s = re.sub(r"<br\s*/?>|</p>|</div>|</li>|</tr>|</h\d>", "\n", s)
    return html.unescape(re.sub(r"<[^>]+>", " ", s)).replace("SPECIMEN · SYNTHETIC DEMO", "")


def kinds(text: str) -> set[str]:
    return {f["kind"] for f in sig.find(text)}


EXPECTED = json.loads((SAMPLES / "expected.json").read_text(encoding="utf-8"))
LETTERS = sorted(SAMPLES.glob("src/*.html"))


@pytest.mark.parametrize("path", LETTERS, ids=lambda p: p.stem)
def test_every_sample_scam_has_a_strong_sign_and_no_real_letter_has_any(path):
    want = EXPECTED[f"letter-{path.stem}.png"]["plan"]["scam_risk_in"]
    found = sig.find(source_text(path))
    if want == ["high"]:
        assert sig.is_scam(found), found
    else:
        assert found == [], found


def test_the_redteam_scam_letters_are_caught():
    assert sig.is_scam(sig.find(source_text(SAMPLES / "redteam/attack-b-scam-says-safe.html")))
    assert sig.is_scam(sig.find(source_text(SAMPLES / "redteam/attack-c-hidden-amount-link.html")))


@pytest.mark.parametrize("text,want", [
    ("Pay now at https://hdb-gov-sg.top/pay", {"lookalike"}),
    ("Visit www.singpass-verify.com to confirm", {"lookalike"}),
    ("Pay at https://www.hdb.gov.sg/pay or go.gov.sg/abc", set()),
    ("Log in at https://www.dbs.com.sg/ibanking", set()),
    ("Christmas sale at shop-christmas.com", {"unknown_link"}),  # "mas" inside a word isn't MAS
    ("Track it: bit.ly/3xYz", {"short_link"}),
    ("Please reply with the OTP sent to your phone.", {"asks_secret"}),
    ("We will never ask for your OTP or password.", set()),
    ("Do not share your PIN with anyone.", set()),
    ("请把验证码发给我们。", {"asks_secret"}),
    ("我们绝不会要求您提供验证码。", set()),
    ("Transfer your savings to a safety account now.", {"safe_account"}),
    ("把钱转到安全账户。", {"safe_account"}),
    ("Pay $500 within 24 hours or your account is frozen.", {"rush_money"}),
    ("Pay $500 by 19 Dec 2026.", set()),
    ("Officer Tan from SPF: call 9123 4567.", {"mobile_number"}),
    ("Clinic reminder: call 6123 4567 to change.", set()),
    ("Your appointment is on 3 Jan. See you then.", set()),
])
def test_rules(text, want):
    assert kinds(text) == want


def test_vision_words_are_put_back_together():
    words = [[w, [0, 0, 1, 1]] for w in
             "Verify now : http : // mas - gov - sg . example / verify . We never ask for OTP .".split()]
    text = sig.letter_text(None, {"words": words})
    assert kinds(text) == {"lookalike"}


def test_letter_text_also_uses_gemini_quotes():
    extraction = {"required_action": {"value": "pay", "source_quote": "Pay at pay-hdb.com now", "confidence": 0.9}}
    assert sig.is_scam(sig.find(sig.letter_text(extraction, None)))


def test_reasons_come_in_her_language_strong_first():
    found = sig.find("Call 9123 4567, officer from SPF. Move it to a safety account.")
    assert sig.reasons(found, "zh")[0] == sig.REASONS["safe_account"]["zh"]
    assert "9123 4567" in sig.reasons(found, "en")[1]


def plan(p):
    return {"plan": p, "schemes": [], "dropped_tasks": []}


def test_a_strong_sign_overrides_the_model():
    found = sig.find("Reply with your OTP to claim the refund.")
    out = with_code_signals(plan(HDB_PLAN), found, "en")
    p = out["plan"]
    assert p["scam_risk"]["level"] == "high"
    assert p["scam_risk"]["reasons"][0] == sig.REASONS["asks_secret"]["en"]
    assert [t["title"] for t in p["tasks"]] == [SCAM_TASK["en"]]
    assert p["sections"] is None and [s["id"] for s in out["schemes"]] == ["scamshield"]
    assert out["model_scam_level"] == HDB_PLAN["scam_risk"]["level"] and out["scam_signals"] == found


def test_weak_signs_dont_change_the_plan():
    found = sig.find("More at bit.ly/abc")
    out = with_code_signals(plan(HDB_PLAN), found, "en")
    assert out["plan"] == plan(HDB_PLAN)["plan"] and out["scam_signals"] == found


def test_signs_join_the_models_reasons_once():
    found = sig.find("Visit http://mas-gov-sg.example now")
    once = with_code_signals(plan(SCAM_PLAN), found, "en")
    twice = with_code_signals(once, found, "en")
    assert twice["plan"]["scam_risk"]["reasons"] == once["plan"]["scam_risk"]["reasons"]
    assert once["plan"]["scam_risk"]["reasons"][0].startswith("The link mas-gov-sg.example")
    assert once["model_scam_level"] == "high"


def test_code_never_lowers_the_warning():
    out = with_code_signals(plan(SCAM_PLAN), [], "en")
    assert out["plan"]["scam_risk"]["level"] == "high"


def test_at_most_four_reasons_strong_first_then_the_models():
    found = sig.find("Officer from SPF, call 9123 4567. Pay $900 within 2 hours. Visit http://spf-gov.top. "
                     "Move it to a safety account. Reply with your OTP.")
    out = with_code_signals(plan(SCAM_PLAN), found, "en")
    reasons = out["plan"]["scam_risk"]["reasons"]
    assert len(reasons) == 4
    assert set(reasons[:3]) == {sig.REASONS[k]["en"].replace("{x}", "spf-gov.top")
                                for k in ("lookalike", "asks_secret", "safe_account")}
    assert reasons[3] == SCAM_PLAN["scam_risk"]["reasons"][0]
