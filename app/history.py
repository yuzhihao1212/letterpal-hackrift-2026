"""Link a new letter to earlier letters about the same matter, so a reminder isn't read as a new bill.

Only an exact reference-number match links two letters. Monthly bills share a sender, and a
scam can copy a sender's name, so the sender alone is never enough. Letters already judged a
scam are never linked to.
"""

import re

MIN_REF = 5  # shorter references ("A1", "123") match by chance too easily


def ref_key(ref: str | None) -> str:
    """Compare references by letters and digits only. Masked digits keep their '*', and both
    sides were masked the same way before storing, so they still compare equal."""
    return re.sub(r"[^0-9a-z*]", "", (ref or "").lower())


def _value(letter: dict, field: str):
    return (((letter.get("read") or {}).get("extraction") or {}).get(field) or {}).get("value")


def _is_scam(letter: dict) -> bool:
    return ((((letter.get("plan") or {}).get("plan") or {}).get("scam_risk") or {}).get("level")) == "high"


def related(current: dict, letters: list[dict]) -> dict | None:
    """Earlier letters in the household with the same reference, and how the amount changed
    since the latest of them. None when there are none."""
    key = ref_key(_value(current, "reference_no"))
    if len(key) < MIN_REF:
        return None
    earlier = sorted(
        (l for l in letters
         if l["id"] != current["id"]
         and l["created_at"] <= current["created_at"]
         and not _is_scam(l)
         and ref_key(_value(l, "reference_no")) == key),
        key=lambda l: l["created_at"],
    )
    if not earlier:
        return None
    before, now = _value(earlier[-1], "amount"), _value(current, "amount")
    change = round(now - before, 2) if before is not None and now is not None else None
    return {
        "count": len(earlier) + 1,
        "earlier": [
            {"letter_id": l["id"], "scanned_at": l["created_at"],
             "amount": _value(l, "amount"), "deadline": _value(l, "deadline")}
            for l in earlier
        ],
        "amount_before": before,
        "amount_now": now,
        "amount_change": change,
    }
