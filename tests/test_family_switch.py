"""One phone, several families: joining another family adds it instead of replacing the phone's
own letters, the line under the name switches between them, and a link that stops working
offers a code and the way back to the other letters.

web/app.js: savedFamilies / rememberFamily / forgetFamily, familySwitcher, tabHeader, lostView,
and the Join another family circle row in Settings.

Needs Playwright and Google Chrome; skips without them. No Gemini calls: nothing is read.
"""
import pytest

import app.main as main
from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home

pytest.importorskip("playwright.sync_api")

SWITCH = '[data-key="family-switch"]'


def _hid(page) -> str:
    return page.evaluate("() => new URLSearchParams(location.search).get('h')")


def _ah_ma() -> str:
    hid = main._store.create_household()
    main._store.set_senior_name(hid, "Ah Ma")
    return hid


def _join(page, base, hid, name="Priya") -> None:
    """Type Ah Ma's code at /join, and Ah Ma allows it."""
    code = main._store.new_join_code(hid)["code"]
    page.goto(f"{base}/join")
    page.fill("#join-code", code)
    page.fill("#join-name", name)
    page.locator("form button[type=submit]").click()
    page.wait_for_function("() => document.body.textContent.length > 0")
    rid = None
    for _ in range(50):
        reqs = main._store.list_join_requests(hid)
        if reqs:
            rid = reqs[0]["id"]
            break
        page.wait_for_timeout(100)
    assert rid, "the join request never arrived"
    assert main._store.answer_join(hid, rid, True)["status"] == "allowed"
    page.wait_for_url("**v=family*", timeout=10000)
    page.wait_for_selector(SWITCH)


def _rows(page) -> list[str]:
    return page.locator(".switch-sheet :is(.switch-sec, .switch-label, .switch-join .switch-name)").all_inner_texts()


def test_settings_offers_join_and_joining_keeps_your_own_letters(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url)
    try:
        mine = _hid(page)
        assert page.locator(SWITCH).count() == 0  # one family: nothing to switch
        page.goto(f"{base_url}/?h={mine}&v=settings")
        join = page.locator('[data-key="join"]')
        assert join.inner_text().strip() == "Join another family circle"
        assert join.get_attribute("href") == "/join"

        _join(page, base_url, _ah_ma())
        assert page.locator(SWITCH).inner_text().strip() == "Ah Ma's letters"
        page.locator(SWITCH).click()
        assert _rows(page) == ["My circle", "Your letters", "Circles I'm in", "Ah Ma's letters", "Join another family circle"]
        assert page.locator('.switch-sheet [aria-current="page"] .switch-label').inner_text() == "Ah Ma's letters"
        # Ah Ma's circle: her face in the middle, Priya's on its edge, and how many are in it.
        assert page.locator('.switch-sheet [aria-current="page"] .is-me').inner_text() == "P"
        assert page.locator('.switch-sheet [aria-current="page"] .switch-sub').inner_text() == "2 people"
        assert page.evaluate("() => document.activeElement.getAttribute('aria-current')") == "page"

        page.locator(".switch-sheet .switch-go", has_text="Your letters").click()
        page.wait_for_function(f"() => new URLSearchParams(location.search).get('h') === '{mine}'")
        page.wait_for_selector(SWITCH)
        assert page.locator(SWITCH).inner_text().strip() == "Your letters"
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_a_helpers_family_can_be_removed_but_not_your_own(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url)
    try:
        mine = _hid(page)
        _join(page, base_url, _ah_ma())
        page.goto(f"{base_url}/?h={mine}")
        page.wait_for_selector(SWITCH).click()
        removes = page.locator(".switch-sheet .switch-remove")
        assert removes.count() == 1  # Ah Ma's only: your own letters have no Remove
        assert removes.get_attribute("aria-label") == "Remove Ah Ma's letters from this phone"
        removes.click()
        assert _rows(page) == ["My circle", "Your letters", "Join another family circle"]
        page.reload()
        page.wait_for_load_state("networkidle")
        assert page.locator(SWITCH).count() == 0
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_a_link_that_stopped_offers_a_code_and_your_other_letters(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url)
    try:
        mine = _hid(page)
        ah_ma = _ah_ma()
        _join(page, base_url, ah_ma)
        my_link = _hid(page)
        member = next(m for m in main._store.list_members(ah_ma) if m["code"] == my_link)
        assert main._store.remove_member(ah_ma, member["id"])  # Ah Ma takes Priya off

        page.reload()
        page.wait_for_selector(".app-dock .dock-main")
        assert page.locator(".app-dock .dock-main").inner_text().strip() == "Join with a code"
        back = page.locator(".app-dock a.btn:not(.dock-main)")
        assert back.inner_text().strip() == "Your letters"
        assert page.evaluate("() => JSON.parse(localStorage.getItem('lp_families')).map((f) => f.key)") == [mine]
        back.click()
        page.wait_for_function(f"() => new URLSearchParams(location.search).get('h') === '{mine}'")
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
