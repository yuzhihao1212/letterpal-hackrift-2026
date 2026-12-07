"""Fixed scheme catalogue. The model picks IDs; URLs only ever come from schemes.json."""

import json
from functools import lru_cache
from pathlib import Path

_PATH = Path(__file__).with_name("schemes.json")


@lru_cache
def catalogue() -> dict[str, dict]:
    """Only entries whose URL a person has checked ("checked" is a date, not null)."""
    return {s["id"]: s for s in json.loads(_PATH.read_text(encoding="utf-8")) if s.get("checked")}


def resolve(ids: list[str], limit: int = 2) -> list[dict]:
    """Return catalogue entries for known IDs, dropping unknown ones and duplicates."""
    cat = catalogue()
    out: list[dict] = []
    for i in dict.fromkeys(ids):
        if i in cat:
            out.append(cat[i])
        if len(out) == limit:
            break
    return out


def prompt_block() -> str:
    """Catalogue as text for the plan prompt: id, name and when it may apply. No URLs."""
    return "\n".join(f"- {s['id']}: {s['name']}. {s['may_apply_when']}" for s in catalogue().values())
