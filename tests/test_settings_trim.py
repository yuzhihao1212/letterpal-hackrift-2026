"""Settings: your own face and name, then six rows in two cards, all on one phone screen; the quiet
line of links under them may need a short scroll (since the profile row, 9 Dec).

Text size is one row with - and + at the end (spoken as "Smaller" and "Bigger"); Join another
family, Terms of use and Privacy notice are links under the cards, each still 44 px tall.

web/app.js: settingsView. Headless Chrome; skips without Playwright and Chrome. No Gemini calls:
the page only draws the household's own Settings screen.
"""
import pytest

from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home

pytest.importorskip("playwright.sync_api")

SIZE = """() => ({
  marks: [...document.querySelectorAll('.settings-size .size-level span')].map((n) => n.classList.contains('on')),
  off: [...document.querySelectorAll('.settings-size .size-step')].map((b) => b.getAttribute('aria-disabled')),
  root: getComputedStyle(document.documentElement).fontSize })"""


def _settings(browser, base_url, width=375, height=812):  # noqa: F811
    context, page, errors = _home(browser, base_url, width=width, height=height)
    hid = page.evaluate("() => new URLSearchParams(location.search).get('h')")
    page.goto(f"{base_url}/?h={hid}&v=settings")
    page.wait_for_selector(".settings-foot a")
    return context, page, errors


def test_settings_rows_all_fit_on_one_screen(browser, base_url):  # noqa: F811
    context, page, errors = _settings(browser, base_url)
    try:
        rows = page.evaluate("""() => [...document.querySelectorAll('.settings-group')].map((g) =>
          [...g.children].map((r) => r.querySelector('.settings-label').textContent))""")
        assert rows == [["You"], ["Who can see the letters", "Share my link"],
                        ["Text size", "Language", "Voice guide", "This phone"]]
        assert page.evaluate("""() => { const s = document.querySelector('.app-scroll').getBoundingClientRect();
          const last = [...document.querySelectorAll('.settings-group')].pop().getBoundingClientRect();
          return last.bottom <= s.bottom + 1 && document.documentElement.scrollWidth <= innerWidth; }""")
        assert errors == []
    finally:
        context.close()


def test_text_size_is_one_row_with_minus_and_plus(browser, base_url):  # noqa: F811
    context, page, errors = _settings(browser, base_url)
    try:
        steps = page.locator(".settings-size .size-step")
        assert [steps.nth(i).text_content().strip() for i in range(2)] == ["Smaller", "Bigger"]
        assert all(min(steps.nth(i).bounding_box()[k] for k in ("width", "height")) >= 44 for i in range(2))
        assert page.evaluate(SIZE) == {"marks": [True, False, False, False], "off": ["true", "false"], "root": "16px"}
        page.get_by_role("button", name="Bigger").click()
        assert page.evaluate(SIZE) == {"marks": [True, True, False, False], "off": ["false", "false"], "root": "20.8px"}
        page.get_by_role("button", name="Smaller").click()
        assert page.evaluate(SIZE)["root"] == "16px"
        assert errors == []
    finally:
        context.close()


def test_join_terms_and_privacy_are_links_under_the_cards(browser, base_url):  # noqa: F811
    context, page, errors = _settings(browser, base_url)
    try:
        links = page.evaluate("""() => [...document.querySelectorAll('.settings-foot a')].map((a) =>
          [a.textContent, a.getAttribute('href'), a.getBoundingClientRect().height >= 44])""")
        assert links == [["Join another family circle", "/join", True], ["Terms of use", "/terms", True],
                         ["Privacy notice", "/privacy", True]]
        assert errors == []
    finally:
        context.close()


def test_largest_text_on_a_small_phone_cuts_nothing_off(browser, base_url):  # noqa: F811
    context, page, errors = _settings(browser, base_url, width=320, height=700)
    try:
        page.evaluate("() => sessionStorage.setItem('lp_text', '2')")
        page.reload()
        page.wait_for_selector(".settings-foot a")
        assert page.evaluate("""() => [...document.querySelectorAll('.settings-label, .settings-foot a')]
          .every((e) => e.scrollWidth <= e.clientWidth + 1) && document.documentElement.scrollWidth <= innerWidth""")
        assert errors == []
    finally:
        context.close()
