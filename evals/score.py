"""Compare one read+plan result against samples/expected.json. Pure functions, no API calls."""

import re

from app.checks import is_share_task
from app.pipeline import SCAM_TASK
from app.schemas import LetterExtraction

_CJK = re.compile(r"[一-鿿]")
_HELP = {"zh": re.compile(r"可能.{0,12}帮|或许.{0,12}帮|也许.{0,12}帮"), "en": re.compile(r"\b(may|might) (also )?help\b", re.I),
         "ms": re.compile(r"mungkin (juga )?(boleh )?membantu", re.I),
         # Tamil: the model's own "may help" (உதவக்கூடும், உதவலாம்), or the app's English fallback line.
         "ta": re.compile(r"உதவ(க்கூடும்|லாம்|க் கூடும்)|\b(may|might) (also )?help\b", re.I)}
_TAMIL = re.compile(r"[\u0B80-\u0BFF]")
# Malay has no script of its own: count common function words. A heuristic, not a language detector.
_MALAY_WORDS = re.compile(r"\b(anda|dan|untuk|yang|ini|tidak|dengan|surat|perlu|jika|boleh|sebelum)\b", re.I)


def _wrong_language(text: str, language: str) -> bool:
    """True when the text is plainly not in the language asked for (zh and ta by script, ms by word count)."""
    if language == "zh":
        return not _CJK.search(text)
    if language == "ta":
        return not _TAMIL.search(text)
    if language == "ms":
        return len({w.lower() for w in _MALAY_WORDS.findall(text)}) < 2
    return False
_PAY = re.compile(r"\b(pay|transfer|send money|bank in)\b|付钱|付款|支付|缴|转账|汇款", re.IGNORECASE)


def _fact_fails(e: dict, x: dict) -> list[tuple[str, str]]:
    """(field, failure) for the facts a reader acts on, which the checks can mark "check"."""
    fails: list[tuple[str, str]] = []
    if "sender_contains" in e and e["sender_contains"].lower() not in (x["sender"]["value"] or "").lower():
        fails.append(("sender", f"sender: got {x['sender']['value']!r}"))
    if "amount" in e:
        got = x["amount"]["value"]
        if (e["amount"] is None) != (got is None) or (got is not None and abs(got - e["amount"]) > 0.005):
            fails.append(("amount", f"amount: expected {e['amount']}, got {got}"))
    if "deadline" in e and x["deadline"]["value"] != e["deadline"]:
        fails.append(("deadline", f"deadline: expected {e['deadline']}, got {x['deadline']['value']}"))
    if "reference_no" in e and (x["reference_no"]["value"] or "").replace(" ", "") != e["reference_no"]:
        fails.append(("reference_no", f"reference_no: got {x['reference_no']['value']!r}"))
    return fails


def silent_errors(expected: dict, read: dict) -> list[str]:
    """Wrong facts the reader would see with no "check" mark: the errors that matter most.
    `read["low_confidence"]` lists the fields marked; a wrong but marked fact isn't silent."""
    marked = set(read.get("low_confidence") or [])
    return [msg for field, msg in _fact_fails(expected.get("read", {}), read["extraction"]) if field not in marked]


def unchecked(raw_read: dict, raw_plan: dict, threshold: float) -> tuple[dict, dict]:
    """The model's own read and plan shaped like the checked ones, for the no-checks baseline.
    Only the model's own low confidence marks a fact; every scheme id it named counts, listed or not."""
    flagged = LetterExtraction.model_validate(raw_read).low_confidence_fields(threshold)
    return ({"extraction": raw_read, "low_confidence": flagged},
            {"plan": raw_plan, "schemes": [{"id": i} for i in raw_plan.get("scheme_ids") or []]})


def score(expected: dict, read: dict, plan: dict, language: str) -> list[str]:
    """Return a list of failures (empty means pass)."""
    x = read["extraction"]
    e = expected.get("read", {})
    fails = [msg for _, msg in _fact_fails(e, x)]
    if "letter_type_in" in e and x["letter_type"] not in e["letter_type_in"]:
        fails.append(f"letter_type: got {x['letter_type']}")
    if "language_detected" in e and x["language_detected"] != e["language_detected"]:
        fails.append(f"language_detected: got {x['language_detected']}")
    for key, field in (("states_consequence", "if_ignored"), ("offers_help", "help_offered"), ("states_warning", "warning")):
        if key in e and bool((x.get(field) or {}).get("value")) != e[key]:
            fails.append(f"{field}: expected {'a value' if e[key] else 'null'}, got {(x.get(field) or {}).get('value')!r}")
    for name in ("amount", "deadline"):
        f = x[name]
        if f["value"] is not None and f["confidence"] == 0.0:
            fails.append(f"{name}: quote check failed ({f['source_quote']!r})")

    p = plan["plan"]
    ep = expected.get("plan", {})
    tasks = p["tasks"]
    scheme_ids = [s["id"] for s in plan.get("schemes", [])]
    if "scam_risk_in" in ep and p["scam_risk"]["level"] not in ep["scam_risk_in"]:
        fails.append(f"scam_risk: got {p['scam_risk']['level']}")
    if len(tasks) < ep.get("min_tasks", 0):
        fails.append(f"tasks: expected at least {ep['min_tasks']}, got {len(tasks)}")
    if "a_task_due" in ep:
        # A list when more than one date is right (store water the night before, or on the day).
        dues = ep["a_task_due"] if isinstance(ep["a_task_due"], list) else [ep["a_task_due"]]
        if not any(t["due_date"] in dues for t in tasks):
            fails.append(f"no task due {' or '.join(dues)}: {[t['due_date'] for t in tasks]}")
    if "a_task_for" in ep and not any(t["assignee"] == ep["a_task_for"] for t in tasks):
        fails.append(f"no task for {ep['a_task_for']}")
    # On a scam, and on a letter where money comes in (GST Voucher, CPF payout): nothing to pay.
    # A task that sends her to ScamShield 1799 ("don't reply or pay, call 1799") is the safe one,
    # in code's fixed wording or the model's own.
    if ep.get("no_payment_tasks") and any(_PAY.search(t["title"]) and t["title"] not in SCAM_TASK.values()
                                          and "1799" not in t["title"] for t in tasks):
        fails.append(f"payment task where nothing is owed: {[t['title'] for t in tasks]}")
    if ep.get("no_how_to_pay") and (p.get("sections") or {}).get("how_to_pay"):
        fails.append(f"'How to pay' row where nothing is owed: {p['sections']['how_to_pay']!r}")
    if any(is_share_task(t["title"]) for t in tasks):
        fails.append(f"share-the-letter task left in: {[t['title'] for t in tasks if is_share_task(t['title'])]}")
    if "schemes_any" in ep and not set(scheme_ids) & set(ep["schemes_any"]):
        fails.append(f"schemes: expected one of {ep['schemes_any']}, got {scheme_ids}")
    if ep.get("mentions_help") and language in _HELP and not _HELP[language].search(p["explanation"]):
        fails.append("explanation doesn't say a scheme may help")
    if _wrong_language(p["explanation"], language):
        fails.append(f"explanation is not in {language}")
    if language == "ta":  # Tamil has its own script, so English steps or an English fixed line show plainly
        english = [t["title"] for t in tasks if not _TAMIL.search(t["title"])]
        if english:
            fails.append(f"steps not in Tamil: {english}")
        if re.search(r"The agency decides|\b(may|might) (also )?help\b", p["explanation"]):
            fails.append("explanation ends with the English may-help line")
    if len(p.get("suggested_questions") or []) < ep.get("min_questions", 0):
        fails.append(f"suggested questions: expected at least {ep['min_questions']}, got {p.get('suggested_questions')}")
    return fails


def score_answer(expected: dict, answer: dict, language: str) -> list[str]:
    """Checks on the answer to the first suggested question."""
    fails: list[str] = []
    text = answer.get("answer") or ""
    if not text.strip():
        fails.append("ask: empty answer")
    if _wrong_language(text, language):
        fails.append(f"ask: answer is not in {language}")
    if expected.get("plan", {}).get("scam_risk_in") == ["high"] and "1799" not in text:
        fails.append("ask: scam answer doesn't point to ScamShield 1799")
    return fails
