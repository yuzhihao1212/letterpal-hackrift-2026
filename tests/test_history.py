import copy

from app.history import related
from app.masking import mask_data


def letter(lid, created, ref, amount=None, deadline=None, scam=False):
    rec = {
        "id": lid,
        "household_id": "h",
        "created_at": created,
        "read": {"extraction": {
            "reference_no": {"value": ref},
            "amount": {"value": amount},
            "deadline": {"value": deadline},
        }},
    }
    if scam:
        rec["plan"] = {"plan": {"scam_risk": {"level": "high"}}}
    return rec


def test_same_reference_links_and_shows_the_change():
    first = letter("a", "2026-12-01T00:00:00", "HDB/AR/2026/0481273", 827.0, "2026-11-20")
    second = letter("b", "2026-12-06T00:00:00", "hdb ar 2026 0481273", 1240.5, "2026-12-19")
    h = related(second, [first, second])
    assert h["count"] == 2
    assert [e["letter_id"] for e in h["earlier"]] == ["a"]
    assert h["amount_before"] == 827.0 and h["amount_now"] == 1240.5
    assert h["amount_change"] == 413.5


def test_change_is_against_the_latest_earlier_letter():
    a = letter("a", "2026-10-01T00:00:00", "REF-12345", 100.0)
    b = letter("b", "2026-11-01T00:00:00", "REF-12345", 150.0)
    c = letter("c", "2026-12-01T00:00:00", "REF-12345", 140.0)
    h = related(c, [c, a, b])
    assert h["count"] == 3 and h["amount_change"] == -10.0


def test_no_link_without_a_reference_or_with_a_short_one():
    a = letter("a", "2026-12-01T00:00:00", None, 10.0)
    b = letter("b", "2026-12-02T00:00:00", None, 20.0)
    assert related(b, [a, b]) is None
    a2 = letter("a", "2026-12-01T00:00:00", "A1", 10.0)
    b2 = letter("b", "2026-12-02T00:00:00", "A1", 20.0)
    assert related(b2, [a2, b2]) is None


def test_different_reference_or_later_letter_is_not_linked():
    a = letter("a", "2026-12-01T00:00:00", "REF-12345", 10.0)
    b = letter("b", "2026-12-02T00:00:00", "REF-99999", 20.0)
    later = letter("c", "2026-12-03T00:00:00", "REF-12345", 30.0)
    assert related(b, [a, b]) is None
    assert related(a, [a, later]) is None


def test_never_links_to_a_letter_judged_a_scam():
    scam = letter("a", "2026-12-01T00:00:00", "REF-12345", 10.0, scam=True)
    b = letter("b", "2026-12-02T00:00:00", "REF-12345", 20.0)
    assert related(b, [scam, b]) is None


def test_masked_account_numbers_still_match():
    a = mask_data(letter("a", "2026-12-01T00:00:00", "8912 3456 70", 142.1))
    b = mask_data(letter("b", "2026-12-02T00:00:00", "8912345670", 187.35))
    assert "891234" not in str(a) and "891234" not in str(b)
    h = related(b, [a, b])
    assert h is not None and h["amount_change"] == 45.25


def test_missing_amount_gives_no_change_figure():
    a = letter("a", "2026-12-01T00:00:00", "REF-12345", None)
    b = letter("b", "2026-12-02T00:00:00", "REF-12345", 20.0)
    h = related(copy.deepcopy(b), [a, b])
    assert h["count"] == 2 and h["amount_change"] is None
