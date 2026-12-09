"""A step the plan marks for a helper carries no "For family" label.

The plan gives family every payment, form and call, so the label sat on nearly every step and
told the senior the step wasn't hers. Now a step reads as hers until a helper takes it on.

web/app.js: ownerTag. Headless Chrome; skips without Playwright and Chrome. No Gemini calls:
the letter and its steps are put straight into the store.
"""
import pytest

import app.main as main
from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home

pytest.importorskip("playwright.sync_api")


def test_the_senior_sees_no_for_family_label_on_any_step(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url)
    try:
        hid = page.evaluate("() => new URLSearchParams(location.search).get('h')")
        s = main._store
        lid = s.add_letter(hid, {"sender": "HDB", "language": "en", "read": {"extraction": {"sender": {"value": "HDB"}}}})
        s.save_plan(lid, {"plan": {"explanation": "You owe HDB money."}}, [
            {"title": "Pay HDB arrears of $1,240.50", "due_date": "2026-12-19", "assignee": "caregiver"},
            {"title": "Bring the letter to the HDB Branch", "assignee": "senior"},
        ])
        page.goto(f"{base_url}/?h={hid}&v=family")
        page.wait_for_selector(".next-step")
        page.locator('[data-key^="row:"]').first.click()  # open the letter's card, with both steps
        page.wait_for_selector(".task-title")
        assert page.locator(".task-title").count() == 2
        assert page.locator(".task-owner").count() == 0
        assert "For family" not in page.locator("#app").inner_text()
        assert errors == []
    finally:
        context.close()
