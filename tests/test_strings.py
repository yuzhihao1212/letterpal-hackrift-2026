"""Every language has every string English has, so no part of a page falls back to English."""

import re
from pathlib import Path

APP = (Path(__file__).resolve().parent.parent / "web" / "app.js").read_text(encoding="utf-8")


def strings_by_language() -> dict[str, set[str]]:
    body = APP[APP.index("const T = {"):]
    body = body[: body.index("\n};\n")]
    blocks = re.split(r"\n  (\w+): \{\n", body)[1:]
    return {lang: set(re.findall(r"^    (\w+):", text, re.M)) for lang, text in zip(blocks[::2], blocks[1::2])}


def test_every_language_has_every_string():
    langs = strings_by_language()
    assert set(langs) == {"en", "zh", "ms", "ta"}
    for lang, keys in langs.items():
        missing = sorted(langs["en"] - keys)
        assert not missing, f"{lang} is missing {missing}"
