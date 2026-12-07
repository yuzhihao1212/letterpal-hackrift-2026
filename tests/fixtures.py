HDB_READ = {
    "extraction": {
        "sender": {"value": "Housing & Development Board", "source_quote": "HOUSING & DEVELOPMENT BOARD", "confidence": 0.95},
        "letter_type": "notice",
        "amount": {"value": 1240.5, "source_quote": "the total outstanding arrears amount to $1,240.50", "confidence": 0.95},
        "currency": "SGD",
        "deadline": {"value": "2026-12-19", "source_quote": "by 19 December 2026", "confidence": 0.95},
        "required_action": {"value": "Pay the outstanding arrears", "source_quote": "Please pay the outstanding arrears", "confidence": 0.9},
        "if_ignored": {"value": "HDB may take further action", "source_quote": "HDB may take further action against you", "confidence": 0.9},
        "help_offered": {"value": "Contact your HDB Branch", "source_quote": "please contact your HDB Branch as soon as possible", "confidence": 0.9},
        "reference_no": {"value": "HDB/AR/2026/0481273", "source_quote": "Our Ref: HDB/AR/2026/0481273", "confidence": 0.9},
        "urgency": "high",
        "language_detected": "en",
    }
}

HDB_PLAN = {
    "language": "zh",
    "explanation": "这是建屋局的信。您欠了 $1,240.50，要在 2026年12月19日 前付。如果付钱有困难，ComCare 可能会帮到您，由有关机构决定。",
    "tasks": [{"title": "Pay HDB arrears $1,240.50", "due_date": "2026-12-19", "assignee": "caregiver"}],
    "scheme_ids": ["comcare", "made_up"],
    "scam_risk": {"level": "none", "reasons": []},
    "suggested_questions": ["What if I can't pay?", "Can I pay in parts?"],
}

SCAM_PLAN = {
    "language": "en",
    "explanation": "This message is a scam. MAS never asks you to move money.",
    "tasks": [{"title": "Transfer funds to safety account", "due_date": None, "assignee": "senior"}],
    "scheme_ids": [],
    "scam_risk": {"level": "high", "reasons": ["asks to move money", "says not to tell family"]},
    "suggested_questions": ["Is this message real?", "What if I already paid?"],
}
