"""Add someone: the senior's name first with Save beside it from the start, then the code, then
"Send a link instead" at the bottom under a line, all on one phone screen (Yu, 9 Dec).

web/app.js: familySheet (nameField, renderCode). Headless Chrome; no Gemini calls."""

import pytest

from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home

pytest.importorskip("playwright.sync_api")


def _open_code(browser, base_url, width=375, height=812):  # noqa: F811
    context, page, errors = _home(browser, base_url, width=width, height=height)
    hid = page.evaluate("() => new URLSearchParams(location.search).get('h')")
    page.goto(f"{base_url}/?h={hid}&v=settings")
    page.click('[data-key="people"]')
    page.click(".family-add .btn.primary")
    page.wait_for_selector(".join-digit")
    page.wait_for_timeout(500)  # the sheet's rise
    return context, page, errors


def test_name_first_save_always_there_link_last_and_no_scroll(browser, base_url):  # noqa: F811
    context, page, errors = _open_code(browser, base_url)
    try:
        order = page.evaluate("() => [...document.querySelector('.family-add').children].map((n) => n.className)")
        assert order == ["senior-name", "join-panel", "join-send-link"]
        assert page.locator(".senior-name button[type=submit]").is_visible(), "Save shows before typing"
        before = page.evaluate("() => document.querySelector('.helper-sheet').scrollHeight")
        page.fill("#senior-name", "Ah Ma")
        assert page.evaluate("() => document.querySelector('.helper-sheet').scrollHeight") == before, "nothing jumps"
        assert page.evaluate("""() => { const s = document.querySelector('.helper-sheet');
          return s.scrollHeight <= s.clientHeight + 1; }"""), "fits without scrolling"
        page.click(".senior-name button[type=submit]")
        page.wait_for_selector(".senior-name-saved")
        assert page.inner_text(".senior-name-value") == "Ah Ma"
        page.click(".join-send-link")
        assert page.evaluate("() => document.activeElement.id") == "family-name"
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_save_on_an_empty_field_goes_back_to_it(browser, base_url):  # noqa: F811
    context, page, errors = _open_code(browser, base_url)
    try:
        page.click(".senior-name button[type=submit]")
        assert page.evaluate("() => document.activeElement.id") == "senior-name"
        assert page.locator(".senior-name-saved").count() == 0
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
