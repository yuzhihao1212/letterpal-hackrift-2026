"""Changing language: the words turn to shimmering bars for a moment, then the new language lands.

The bars are spans wrapped around each run of text; none may be left behind, the page takes no
taps while they show, and with reduced motion the switch is instant.
"""

from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home

STATE = """() => ({ bars: document.querySelectorAll('.lang-skel').length, lang: document.documentElement.lang,
  busy: document.getElementById('app').getAttribute('aria-busy') })"""


def _settings(page):
    hid = page.evaluate("() => new URLSearchParams(location.search).get('h')")
    page.goto(page.url.split("?")[0] + f"?h={hid}&v=settings")
    page.wait_for_selector(".lang-select")


def test_switching_language_shimmers_then_lands(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url)
    try:
        _settings(page)
        page.select_option(".lang-select", "zh")
        during = page.evaluate(STATE)
        assert during["bars"] > 5 and during["lang"] == "en" and during["busy"] == "true", during
        page.wait_for_function("() => document.documentElement.lang === 'zh'", timeout=3000)
        after = page.evaluate(STATE)
        assert after == {"bars": 0, "lang": "zh", "busy": None}, after
        assert page.evaluate("() => document.activeElement.classList.contains('lang-select')")
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_reduced_motion_switches_at_once(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url, motion="reduce")
    try:
        _settings(page)
        page.select_option(".lang-select", "ms")
        assert page.evaluate(STATE) == {"bars": 0, "lang": "ms", "busy": None}
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
