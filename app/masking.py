"""Mask NRIC/FIN and account numbers before anything is stored or logged."""

import re
from typing import Any

# NRIC/FIN: prefix letter, 7 digits, checksum letter. S1234567A -> S****567A
_NRIC = re.compile(r"\b([STFGM])\d{4}(\d{3}[A-Z])\b", re.IGNORECASE)

# Bank, card and account numbers: 9-19 digits, unbroken or split by one kind of separator
# (all spaces or all dashes). One kind only, so a date can't join the number after it
# ("2026-12-22 5pm"). Nothing word-like may follow, so a phone can't take in a time ("6123 4567 9am").
# 8-digit Singapore phone numbers stay visible (the scam check needs them), and so do
# 1800 hotlines and numbers written with a + country code.
_ACCOUNT = re.compile(r"(?<![\d-])(?:\d+(?:-\d+)+|\d+(?: \d+)+|\d+)(?![\w:-])")

# Store fields that hold IDs or hashes, never letter text. Masking them would break lookups.
_KEEP = frozenset({"id", "household_id", "letter_id", "image_key", "created_at"})


def _mask_account(m: re.Match) -> str:
    raw = m.group(0)
    digits = re.sub(r"\D", "", raw)
    if not 9 <= len(digits) <= 19:
        return raw
    if m.start() > 0 and m.string[m.start() - 1] == "+":  # +65 6123 4567
        return raw
    if len(digits) == 11 and digits.startswith("1800"):  # 1800-225-5432
        return raw
    return "*" * (len(digits) - 4) + digits[-4:]


def mask_text(text: str) -> str:
    text = _NRIC.sub(lambda m: f"{m.group(1).upper()}****{m.group(2).upper()}", text)
    return _ACCOUNT.sub(_mask_account, text)


def mask_data(data: Any) -> Any:
    """Recursively mask every string in a dict/list structure, except ID and hash fields."""
    if isinstance(data, str):
        return mask_text(data)
    if isinstance(data, dict):
        return {k: v if k in _KEEP else mask_data(v) for k, v in data.items()}
    if isinstance(data, list):
        return [mask_data(v) for v in data]
    return data
