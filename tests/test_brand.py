"""The UI keeps to the colour rules in docs/brand.md.

If a test here fails, read docs/brand.md before changing the test: the rule is probably
the thing to keep.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
CSS = (WEB / "styles.css").read_text(encoding="utf-8")
DOC = (ROOT / "docs" / "brand.md").read_text(encoding="utf-8")

# Text pairs need 7:1 (WCAG AAA, our readers are seniors). Large bold text needs 4.5,
# icons and borders that carry meaning need 3. See rule 5 in docs/brand.md.
PAIRS = [
    ("--text", "--bg", 7), ("--text", "--card", 7),
    ("--muted", "--bg", 7), ("--muted", "--card", 7),
    ("--on-primary", "--primary", 7),
    ("--accent", "--bg", 7), ("--accent", "--card", 7),
    ("--text", "--hl", 7), ("--text", "--hl-soft", 7), ("--text", "--info-bg", 7),
    ("--danger-text", "--danger-bg", 7), ("--danger-text", "--card", 7), ("--danger-text", "--bg", 7),
    ("--on-primary", "--danger", 4.5),  # recording button: bold 20px text
    ("--on-primary", "--ok", 3),  # tick icon in a done box
    ("--ok", "--bg", 3), ("--ok", "--card", 3),  # the done box itself
    ("--ok-ink", "--bg", 7), ("--ok-ink", "--card", 7), ("--ok-ink", "--ok-bg", 7),  # green text
    ("--text", "--bg", 3), ("--text", "--card", 3),  # the outer focus ring
    ("--text", "--icon-tint", 3), ("--ok", "--icon-tint-ok", 3),  # duotone icon lines over their tint
]

COLOUR = re.compile(
    r"#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(|"
    r"(?<![\w-])(?:white|black|red|green|blue|yellow|orange|purple|pink|brown|gray|grey|navy|teal|gold|silver)(?![\w-])",
    re.I,
)


def _strip_comments(css: str) -> str:
    return re.sub(r"/\*.*?\*/", "", css, flags=re.S)


def _root_and_rest() -> tuple[str, str]:
    css = _strip_comments(CSS)
    m = re.search(r":root\s*\{(.*?)\}", css, re.S)
    assert m, "web/styles.css needs a :root block of colour tokens"
    return m.group(1), css[: m.start()] + css[m.end():]


def tokens() -> dict[str, str]:
    root, _ = _root_and_rest()
    out = {}
    for name, value in re.findall(r"(--[\w-]+)\s*:\s*([^;]+);", root):
        if COLOUR.search(value):
            out[name] = value.strip().lower()
    return out


def _luminance(hex_: str) -> float:
    h = hex_.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def contrast(a: str, b: str) -> float:
    hi, lo = sorted([_luminance(a), _luminance(b)], reverse=True)
    return (hi + 0.05) / (lo + 0.05)


def test_no_colour_values_outside_the_token_block():
    _, rest = _root_and_rest()
    bad = [line.strip() for line in rest.splitlines() if COLOUR.search(line)]
    assert not bad, f"Use a token from :root instead (docs/brand.md, Tokens): {bad}"


def test_no_colour_values_in_scripts():
    for js in WEB.glob("*.js"):
        code = re.sub(r"//[^\n]*|/\*.*?\*/", "", js.read_text(encoding="utf-8"), flags=re.S)
        bad = re.findall(r"#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])|\b(?:rgba?|hsla?)\(", code)
        assert not bad, f"{js.name} sets a colour; use a CSS class and a token: {bad}"


def test_page_theme_colour_and_manifest_match_the_paper():
    bg = tokens()["--bg"]
    html = (WEB / "index.html").read_text(encoding="utf-8")
    colours = re.findall(r"#[0-9a-fA-F]{3,8}\b", html)
    assert [c.lower() for c in colours] == [bg], f"index.html may only use --bg ({bg}), in theme-color: {colours}"
    manifest = json.loads((WEB / "manifest.webmanifest").read_text(encoding="utf-8"))
    assert manifest["background_color"].lower() == bg and manifest["theme_color"].lower() == bg


def test_logo_uses_the_highlighter_and_ink():
    t = tokens()
    svg_colours = {c.lower() for c in re.findall(r"#[0-9a-fA-F]{6}\b", (WEB / "brand" / "mark.svg").read_text(encoding="utf-8"))}
    assert svg_colours == {t["--hl"], t["--text"]}, svg_colours


def test_every_token_is_documented_and_every_documented_token_exists():
    documented = set(re.findall(r"^\| `(--[\w-]+)` \|", DOC, re.M))
    assert documented == set(tokens()), (
        f"Only in CSS: {set(tokens()) - documented}; only in docs/brand.md: {documented - set(tokens())}")


def test_documented_values_match_the_css():
    t = tokens()
    for name, value in re.findall(r"^\| `(--[\w-]+)` \| `(#[0-9a-fA-F]{6})` \|", DOC, re.M):
        assert t[name] == value.lower(), f"docs/brand.md says {name} is {value}, CSS has {t[name]}"


def test_token_pairs_meet_their_contrast_targets():
    t = tokens()
    for fg, bg, need in PAIRS:
        ratio = contrast(t[fg], t[bg])
        assert ratio >= need, f"{fg} on {bg} is {ratio:.2f}:1, needs {need}:1 (docs/brand.md, rule 5)"


def test_highlighter_is_never_text():
    _, rest = _root_and_rest()
    bad = re.findall(r"(?<![\w-])color\s*:\s*var\(--hl(?:-soft)?\)", rest)
    assert not bad, "Yellow is a fill behind ink, never text (docs/brand.md, rule 2)"


def test_focus_is_the_yellow_and_ink_ring():
    _, rest = _root_and_rest()
    rules = re.findall(r"([^{}]*:focus-visible[^{}]*)\{([^}]*)\}", rest)
    assert rules, "no :focus-visible rule"
    for selector, body in rules:
        assert "var(--hl)" in body and "var(--text)" in body, f"{selector.strip()} must use the focus ring (rule 6)"
