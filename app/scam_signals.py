"""Scam signs that code can check, apart from Gemini's own judgement.

Reads the letter's text (Cloud Vision's reading when there is one, else the lines Gemini quoted)
and looks for things a real agency or bank never does. Two strengths:

- **strong**: a link dressed up as an official site, a request for an OTP or password, or a
  "safety account". Any one of these makes the letter a scam, whatever the model said.
- **weak**: a link not on our list, a short link, a mobile number from an "agency", or pressure
  to pay within hours. These never raise the level on their own; they only stop the screen from
  saying "no scam signs found".

Code only ever raises the warning, never lowers it, and never says a letter is safe. The list of
official sites is hand-kept (OFFICIAL_DOMAINS), so a new official site shows as a weak sign.
"""
import re

from app.masking import mask_text

# Every *.gov.sg site, plus these. A link to any of them (or a subdomain) is official.
OFFICIAL_DOMAINS = {
    "gov.sg",
    "dbs.com.sg", "dbs.com", "posb.com.sg", "ocbc.com", "ocbc.com.sg", "uob.com.sg",
    "spgroup.com.sg", "singpost.com",
    "singhealth.com.sg", "nhgp.com.sg", "nhg.com.sg", "nuhs.edu.sg", "sgh.com.sg",
}
SHORTENERS = {"bit.ly", "tinyurl.com", "t.co", "rb.gy", "cutt.ly", "is.gd", "shorturl.at", "tiny.cc", "s.id"}
# Names a fake site borrows. Matched as whole pieces of the host (split at "." and "-"),
# so "christmas" never counts as "mas".
BRANDS = {"gov", "govsg", "hdb", "cpf", "iras", "mas", "spf", "police", "singpass", "moh", "mom", "ica",
          "lta", "msf", "comcare", "dbs", "posb", "ocbc", "uob", "singpost", "scamshield", "spgroup"}
# Bare domains (no http:// or www.) count only with one of these endings, so "today.Call" isn't a link.
BARE_TLDS = "sg|com|net|org|info|xyz|top|io|ly|cc|me|link|site|online|club|vip|shop|app|co"

URL = re.compile(
    r"(?:https?://|www\.)[^\s<>\"']+"
    rf"|\b(?:[a-z0-9-]+\.)+(?:{BARE_TLDS})\b(?:/[^\s<>\"']*)?",
    re.IGNORECASE,
)
MOBILE = re.compile(r"(?<!\d)(?:\+?65[\s-]?)?([89]\d{3})[\s-]?(\d{4})(?!\d)")

SECRET = re.compile(r"\bOTP\b|one[- ]time (?:password|code)|password|\bPIN\b|\bCVV\b|verification code|"
                    r"验证码|一次性密码|密码", re.IGNORECASE)
ASK = re.compile(r"\b(?:provide|share|send|enter|reply|give|key in|tell|submit|confirm)\b|提供|发送|输入|告诉|回复|发给",
                 re.IGNORECASE)
NEVER = re.compile(r"\bnever\b|\bnot\b|n't\b|\bno one\b|\bnobody\b|不会|不要|切勿|请勿|绝不|别|从不", re.IGNORECASE)
SAFE_ACCOUNT = re.compile(r"\b(?:safety|safe|secure|holding|protected)\s+account\b|安全账户|安全帐户|安全户口",
                          re.IGNORECASE)
RUSH = re.compile(r"within\s+\d+\s*(?:hours?|hrs?|minutes?|mins?)\b|\bimmediately\b|\bright now\b|"
                  r"\d+\s*小时内|立即|马上|立刻", re.IGNORECASE)
MONEY = re.compile(r"\$\s?\d|\bS?GD\b|\bfunds?\b|\btransfer\b|\bpay\b|元|新币|转账|付款|汇款", re.IGNORECASE)
AGENCY = re.compile(r"\b(?:MAS|SPF|police|CPF|HDB|IRAS|MOH|MOM|ICA|government|ministry|bank|DBS|POSB|OCBC|UOB|"
                    r"SingPost|officer)\b|警察|政府|银行|公积金|建屋局|官员", re.IGNORECASE)
# A full stop ends a sentence only before a space and a word that doesn't start in lower case, so
# "gov.sg" and Vision's "gov . sg" stay whole. Chinese stops need no space.
SENTENCE = re.compile(r"(?<=[.!?])\s+(?=[^a-z])|(?<=[。！？\n])\s*")

REASONS = {
    "lookalike": {
        "en": "The link {x} looks like an official site, but it isn't one.",
        "zh": "链接 {x} 看起来像官方网站，但其实不是。",
        "ms": "Pautan {x} kelihatan seperti laman rasmi, tetapi bukan.",
        "ta": "{x} என்ற இணைப்பு அதிகாரப்பூர்வ தளம் போலத் தெரிகிறது, ஆனால் அது இல்லை.",
    },
    "asks_secret": {
        "en": "It asks for an OTP or password. Real agencies and banks never ask for these.",
        "zh": "它要你的一次性密码（OTP）或密码。真正的政府机构和银行从来不会这样要。",
        "ms": "Ia meminta OTP atau kata laluan. Agensi dan bank sebenar tidak pernah memintanya.",
        "ta": "இது OTP அல்லது கடவுச்சொல்லைக் கேட்கிறது. உண்மையான அரசு அமைப்புகளும் வங்கிகளும் இவற்றைக் கேட்பதில்லை.",
    },
    "safe_account": {
        "en": "It asks you to move money to a \"safe\" account. Real agencies never do this.",
        "zh": "它要你把钱转到“安全账户”。真正的政府机构从来不会这样做。",
        "ms": "Ia meminta anda memindahkan wang ke akaun \"selamat\". Agensi sebenar tidak pernah berbuat begitu.",
        "ta": "பணத்தை \"பாதுகாப்பான\" கணக்குக்கு மாற்றச் சொல்கிறது. உண்மையான அரசு அமைப்புகள் இப்படிச் செய்வதில்லை.",
    },
    "unknown_link": {
        "en": "The link {x} isn't on our list of official sites. Check before you tap it.",
        "zh": "链接 {x} 不在我们的官方网站名单上。点开之前先确认。",
        "ms": "Pautan {x} tiada dalam senarai laman rasmi kami. Semak dahulu sebelum menekannya.",
        "ta": "{x} என்ற இணைப்பு எங்கள் அதிகாரப்பூர்வ தளப் பட்டியலில் இல்லை. தொடுவதற்கு முன் சரிபார்க்கவும்.",
    },
    "short_link": {
        "en": "The short link {x} hides where it really goes.",
        "zh": "短链接 {x} 看不出真正会去哪里。",
        "ms": "Pautan pendek {x} menyembunyikan ke mana ia sebenarnya pergi.",
        "ta": "{x} என்ற சுருக்க இணைப்பு உண்மையில் எங்கே போகிறது என்பதை மறைக்கிறது.",
    },
    "mobile_number": {
        "en": "It gives a mobile number, {x}. Agencies and banks use official hotlines.",
        "zh": "它给的是手机号码 {x}。政府机构和银行用的是官方热线。",
        "ms": "Ia memberi nombor telefon bimbit, {x}. Agensi dan bank menggunakan talian rasmi.",
        "ta": "இது {x} என்ற கைபேசி எண்ணைத் தருகிறது. அரசு அமைப்புகளும் வங்கிகளும் அதிகாரப்பூர்வ உதவி எண்களையே பயன்படுத்துகின்றன.",
    },
    "rush_money": {
        "en": "It pushes you to pay or move money within hours.",
        "zh": "它催你在几个小时内付钱或转钱。",
        "ms": "Ia mendesak anda membayar atau memindahkan wang dalam beberapa jam.",
        "ta": "சில மணி நேரத்துக்குள் பணம் செலுத்த அல்லது மாற்றச் சொல்லி அவசரப்படுத்துகிறது.",
    },
}
STRONG = {"lookalike", "asks_secret", "safe_account"}


def letter_text(extraction: dict | None, ocr: dict | None) -> str:
    """The text to check: Vision's words when there are some (independent of Gemini), plus the
    lines Gemini quoted, which also covers a read with no OCR."""
    words = " ".join(w[0] for w in (ocr or {}).get("words", []) if w and isinstance(w[0], str))
    parts = [re.sub(r" ([.,:;!?)、。，！？])", r"\1", words)]  # Vision gives punctuation as its own word
    for field in (extraction or {}).values():
        if isinstance(field, dict) and isinstance(field.get("source_quote"), str):
            parts.append(field["source_quote"])
    return "\n".join(p for p in parts if p)


def _joined(text: str) -> str:
    """Vision splits "mas-gov-sg.example/verify" into pieces; put links back together. A space
    before the mark is Vision's; a space after it only joins when the next piece starts in lower
    case, so a full stop ending a sentence ("...spf-gov.top. Move it") stays where it is."""
    text = re.sub(r"\s+([./:\-_?=&])\s*(?=[A-Za-z0-9/])", r"\1", text)
    return re.sub(r"([./:\-_?=&])\s+(?=[a-z0-9/])", r"\1", text)


def _host(url: str) -> str:
    host = re.sub(r"^(?:https?://)?(?:www\.)?", "", url, flags=re.IGNORECASE).split("/")[0].split("?")[0]
    return host.lower().rstrip(".,;:)")


def _official(host: str) -> bool:
    return host.endswith(".gov.sg") or any(host == d or host.endswith("." + d) for d in OFFICIAL_DOMAINS)


def find(text: str) -> list[dict]:
    """Every scam sign in `text`, each once: {"kind", "text", "strong"}."""
    found: list[dict] = []
    seen: set[tuple[str, str]] = set()

    def add(kind: str, what: str = "") -> None:
        if (kind, what) not in seen:
            seen.add((kind, what))
            found.append({"kind": kind, "text": what, "strong": kind in STRONG})

    for m in URL.finditer(_joined(text)):
        host = _host(m.group(0))
        if "." not in host or _official(host):
            continue
        if host in SHORTENERS:
            add("short_link", host)
        elif BRANDS & set(re.split(r"[.\-]", host)):
            add("lookalike", host)
        else:
            add("unknown_link", host)

    for sentence in SENTENCE.split(text):
        if SECRET.search(sentence) and ASK.search(sentence) and not NEVER.search(sentence):
            add("asks_secret")
        if SAFE_ACCOUNT.search(sentence) and not NEVER.search(sentence):
            add("safe_account")
        if RUSH.search(sentence) and MONEY.search(sentence):
            add("rush_money")

    if AGENCY.search(text):
        for m in MOBILE.finditer(text):
            add("mobile_number", f"{m.group(1)} {m.group(2)}")
    for f in found:
        f["text"] = mask_text(f["text"])
    return found


def reasons(signals: list[dict], language: str) -> list[str]:
    """The signs in the reader's language, strong ones first."""
    ordered = sorted(signals, key=lambda f: not f.get("strong"))
    return [REASONS[f["kind"]].get(language, REASONS[f["kind"]]["en"]).replace("{x}", f.get("text", ""))
            for f in ordered if f.get("kind") in REASONS]


def is_scam(signals: list[dict]) -> bool:
    return any(f.get("strong") for f in signals)
