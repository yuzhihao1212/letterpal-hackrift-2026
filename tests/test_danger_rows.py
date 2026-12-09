"""Clear all letters and Delete all family circle data are two rows in one card at the foot of Family.

Each row says what it costs, only the bigger action is red, and both still open their confirm
step. At the largest text size on a small phone the words drop below the icon; nothing is cut
off and the page doesn't scroll sideways.

web/app.js: renderDangerZone. Headless Chrome; skips without Playwright and Chrome. No Gemini
calls: the page only draws the household's own Family screen.
"""
import pytest

from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home

pytest.importorskip("playwright.sync_api")

ROWS = """() => [...document.querySelectorAll('.danger-links .danger-row')].map((r) => {
  const box = r.getBoundingClientRect(), sub = r.querySelector('.settings-sub');
  return { label: r.querySelector('.settings-label').textContent, note: sub.textContent,
           height: box.height, left: Math.round(box.left),
           red: getComputedStyle(r.querySelector('.settings-label')).color !== getComputedStyle(sub.closest('.danger-links')).color,
           cut: sub.scrollWidth > sub.clientWidth + 1 };
})"""


def _family(browser, base_url, width=375, text=None):  # noqa: F811
    context, page, errors = _home(browser, base_url, width=width)
    if text:
        page.evaluate("(v) => sessionStorage.setItem('lp_text', v)", text)
    hid = page.evaluate("() => new URLSearchParams(location.search).get('h')")
    page.goto(f"{base_url}/?h={hid}&v=family")
    page.wait_for_selector(".danger-row")
    return context, page, errors


def test_two_rows_say_what_each_costs_and_only_delete_is_red(browser, base_url):  # noqa: F811
    context, page, errors = _family(browser, base_url)
    try:
        clear, delete = page.evaluate(ROWS)
        assert (clear["label"], clear["note"]) == ("Clear all letters", "Your family circle stays linked")
        assert (delete["label"], delete["note"]) == ("Delete all family circle data", "You can undo this for 24 hours")
        assert clear["left"] == delete["left"]
        assert min(clear["height"], delete["height"]) >= 44
        assert (clear["red"], delete["red"]) == (False, True)
        assert errors == []
    finally:
        context.close()


def test_each_row_still_opens_its_confirm_step(browser, base_url):  # noqa: F811
    context, page, errors = _family(browser, base_url)
    try:
        page.locator(".danger-row.is-clear").click()
        assert page.evaluate("() => document.activeElement.id") == "clear-q"
        page.get_by_role("button", name="Keep letters").click()
        page.locator(".danger-row.is-delete").click()
        assert page.evaluate("() => document.activeElement.id") == "delete-q"
        page.get_by_role("button", name="Keep everything").click()
        assert page.locator(".danger-row").count() == 2
        assert errors == []
    finally:
        context.close()


def test_largest_text_on_a_small_phone_cuts_nothing_off(browser, base_url):  # noqa: F811
    context, page, errors = _family(browser, base_url, width=320, text="2")
    try:
        rows = page.evaluate(ROWS)
        assert [r["cut"] for r in rows] == [False, False]
        assert page.evaluate("() => document.documentElement.scrollWidth <= window.innerWidth")
        assert errors == []
    finally:
        context.close()
