"""Deterministic checks that the model's values match the text it quoted."""

import re
from datetime import date, datetime

from app.schemas import BoxedField, LetterExtraction

_NUM = re.compile(r"\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?")
_DATE_FORMATS = ("%d %B %Y", "%d %b %Y", "%d/%m/%Y", "%Y-%m-%d", "%d-%m-%Y", "%B %d, %Y", "%b %d, %Y")
_DATE_CANDIDATES = re.compile(
    r"\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{4}|\d{1,2} [A-Za-z]{3,9} \d{4}|[A-Za-z]{3,9} \d{1,2}, \d{4}"
)
_ZH_DATE = re.compile(r"(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日")  # 2026年12月22日
UNVERIFIED = 0.5  # below the default flag threshold, so the UI asks a person to check


def numbers_in(text: str) -> list[float]:
    return [float(n.replace(",", "")) for n in _NUM.findall(text)]


def dates_in(text: str) -> list[date]:
    found = []
    for cand in _DATE_CANDIDATES.findall(text):
        for fmt in _DATE_FORMATS:
            try:
                found.append(datetime.strptime(cand, fmt).date())
                break
            except ValueError:
                continue
    for y, m, d in _ZH_DATE.findall(text):
        try:
            found.append(date(int(y), int(m), int(d)))
        except ValueError:
            continue
    return found


def check_quotes(e: LetterExtraction) -> tuple[LetterExtraction, list[str]]:
    """Return a copy with confidence lowered where a value doesn't match its quote, and the reasons."""
    e = e.model_copy(deep=True)
    notes: list[str] = []

    if e.amount.value is not None:
        nums = numbers_in(e.amount.source_quote)
        if not nums:
            e.amount.confidence = min(e.amount.confidence, UNVERIFIED)
            notes.append("amount: quote has no number to check against")
        elif not any(abs(n - e.amount.value) < 0.005 for n in nums):
            e.amount.confidence = 0.0
            notes.append(f"amount: {e.amount.value} not found in quote")

    if e.deadline.value is not None:
        found = dates_in(e.deadline.source_quote)
        if not found:
            e.deadline.confidence = min(e.deadline.confidence, UNVERIFIED)
            notes.append("deadline: quote has no full date (may be relative), check by hand")
        elif date.fromisoformat(e.deadline.value) not in found:
            e.deadline.confidence = 0.0
            notes.append(f"deadline: {e.deadline.value} not found in quote")

    return e, notes


# A box marks the quoted line on the photo, so the senior can see where a value came from.
# Code can't read the photo, so it can't prove the box holds the quote; it drops any box
# that can't be a quoted line: wrong shape, off the image, or most of the page.
BOX_SCALE = 1000
MAX_BOX_HEIGHT = 300  # a few lines at most; a taller box points at a paragraph, not a quote


def box_problem(box: list[int]) -> str | None:
    if len(box) != 4:
        return "needs 4 numbers"
    if any(not 0 <= v <= BOX_SCALE for v in box):
        return "off the image"
    ymin, xmin, ymax, xmax = box
    if ymax <= ymin or xmax <= xmin:
        return "has no area"
    if ymax - ymin > MAX_BOX_HEIGHT:
        return "too tall to be a quoted line"
    return None


def check_boxes(e: LetterExtraction) -> tuple[LetterExtraction, list[str]]:
    """Return a copy where every box (on any BoxedField) is empty or a plausible rectangle around its quote."""
    e = e.model_copy(deep=True)
    notes: list[str] = []
    for name in type(e).model_fields:
        f = getattr(e, name)
        if not isinstance(f, BoxedField) or not f.box:
            continue
        if not f.source_quote.strip():
            f.box = []
            continue
        problem = box_problem(f.box)
        if problem:
            notes.append(f"{name}: box {problem}, dropped")
            f.box = []
    return e, notes


_ELIGIBILITY = re.compile(
    r"\byou (are|'re) (eligible|qualified)\b|\byou qualify\b|\byou will (get|receive) (the )?(grant|subsidy|aid)\b"
    r"|符合资格|有资格|layak menerima|தகுதி",
    re.IGNORECASE,
)


# "Whether she qualifies is up to the agency" is the hedge we ask for, not a claim.
# So are "if you qualify", "may qualify" and "not eligible", in each language.
_HEDGE_BEFORE = re.compile(
    r"(?:(?:是否|能否|会否|是不是|会不会|如果|假如|若|要是|不一定|未必|不|没|未)(?:您|你|他|她|他们|您们)?"
    r"|\bwhether|\bif|\b(?:mungkin|jika|kalau|sama ada|tidak)(?:\s+(?:anda|dia|mereka))?)\s*$",
    re.IGNORECASE,
)
# Tamil puts the question, condition or negation after the word: "தகுதி உள்ளதா" (is there
# eligibility?), "தகுதி இருந்தால்" (if eligible), "தகுதி இல்லை" (not eligible).
_TAMIL_HEDGE_AFTER = ("ா", "ால்", "இல்லை", "அல்ல")


def _tamil_hedged(after: str) -> bool:
    words = [w.strip(" ,.?!;:") for w in after.split()[:2]]
    return any(w.endswith(_TAMIL_HEDGE_AFTER) or "இல்லை" in w or "அல்ல" in w for w in words)


def eligibility_claim(text: str) -> str | None:
    for m in _ELIGIBILITY.finditer(text):
        if _HEDGE_BEFORE.search(text[max(0, m.start() - 20):m.start()]):
            continue
        if m.group(0) == "தகுதி" and _tamil_hedged(text[m.end():m.end() + 40]):
            continue
        return f"states eligibility ('{m.group(0)}'); say a scheme 'may help' instead"
    return None


# "Show this letter to your family" and the like. Letterpal already shares every letter with the
# family list, so such a task is noise, and on the family list it tells the helper to show it to themselves.
_SHARE_TASK = (
    re.compile(r"^\s*(show|give|pass|send|share|forward)\b.{0,20}\b(letter|bill|message|sms|notice)\b.{0,10}\bto\b", re.I),
    re.compile(r"把这.{0,12}(信|短信|账单|通知|单子).{0,6}(给|拿给|交给|转给).{0,12}看"),
    re.compile(r"^\s*(tunjuk(kan)?|beri(kan)?|serahkan|kongsi(kan)?|hantar(kan)?)\b.{0,20}\b(surat|bil|mesej|sms|notis)\b", re.I),
    re.compile(r"(கடிதத்தை|கட்டணச் சீட்டை|செய்தியை).{0,40}(காட்ட|கொடு|அனுப்ப)"),
)


def is_share_task(title: str) -> bool:
    """True for a task that only asks someone to show or pass the letter on to family."""
    return any(p.search(title) for p in _SHARE_TASK)
