"""The person badge on the Family tab while someone waits for the senior's yes.

web/app.js, buildTabBar and watchJoins: someone typed the senior's join code, so the Family tab
gets a person badge on its left corner (the to-do count keeps the right one), read out as
"Priya wants to see your letters". These check that it appears on Scan without a reload, shows
at once on Settings next to the count without overlapping it (also at 200% text), goes when the
senior taps Allow, never shows on a helper's link, and shows in the wide header tabs.

Needs Playwright and Google Chrome; skips without them. No Gemini calls: the letter and its task
are put in the store directly, and nothing is read.
"""
import pytest

import app.main as main
from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home

pytest.importorskip("playwright.sync_api")

BADGE = "nav.tab-bar >> visible=true >> .tab-join-badge"
COUNT = "nav.tab-bar >> visible=true >> .tab-badge"
POLL_MS = 5000  # how often Scan and Settings check (watchJoins)


def _hid(page) -> str:
    return page.evaluate("() => new URLSearchParams(location.search).get('h')")


def _someone_waits(hid: str, name: str = "Priya") -> None:
    """What a family member's phone does at /join: use a fresh code with their name."""
    s = main._store
    assert s.request_join(s.new_join_code(hid)["code"], name)


def _one_letter_to_do(hid: str) -> None:
    lid = main._store.add_letter(hid, {"sender": "HDB", "language": "en"})
    main._store.add_tasks(hid, lid, [{"title": "Pay the arrears", "due_date": "2026-12-31"}])


def _family_tab_says(page) -> str:
    """What a screen reader hears for the Family tab: its name, then the hidden spans."""
    return page.evaluate("""() => { const tab = [...document.querySelectorAll('nav.tab-bar')]
        .find((n) => n.offsetParent !== null).querySelector('.tab-item');
      return [...tab.querySelectorAll('.tab-label, .sr-only')].map((n) => n.textContent).join(''); }""")


def _overlap(page) -> bool:
    return page.evaluate("""() => { const vis = [...document.querySelectorAll('nav.tab-bar')].find((n) => n.offsetParent !== null);
      const a = vis.querySelector('.tab-join-badge').getBoundingClientRect();
      const b = vis.querySelector('.tab-badge').getBoundingClientRect();
      return !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top); }""")


def test_the_badge_appears_on_scan_without_a_reload(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url)
    try:
        assert page.locator(BADGE).count() == 0
        _someone_waits(_hid(page))
        page.wait_for_selector(BADGE, timeout=POLL_MS + 3000)
        assert _family_tab_says(page) == "Family circle, Priya wants to see your letters"
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


@pytest.mark.parametrize("text", ["1", "2"])
def test_settings_shows_it_beside_the_count(browser, base_url, text):  # noqa: F811
    context, page, errors = _home(browser, base_url)
    try:
        hid = _hid(page)
        _one_letter_to_do(hid)
        _someone_waits(hid, "Priya")
        _someone_waits(hid, "Ravi")
        page.evaluate("(t) => localStorage.setItem('lp_text', t)", text)
        page.goto(f"{base_url}/?h={hid}&v=settings")
        page.wait_for_selector(COUNT)
        page.wait_for_selector(BADGE)  # at once: Settings has the household from its first load
        assert _family_tab_says(page) == "Family circle, 1 To do, 2 people want to see your letters"
        assert not _overlap(page), f"the two badges overlap at text size {text}"
        badge, count = page.locator(BADGE).bounding_box(), page.locator(COUNT).bounding_box()
        assert badge["x"] < count["x"], "the person should sit left of the count"
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_allow_on_the_family_page_takes_it_away(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url)
    try:
        hid = _hid(page)
        _someone_waits(hid)
        page.goto(f"{base_url}/?h={hid}&v=family")
        page.wait_for_selector(BADGE)
        page.locator(".join-request").get_by_role("button", name="Allow").click()
        page.wait_for_selector(BADGE, state="detached")
        assert "wants to see" not in _family_tab_says(page)
        assert [m["name"] for m in main._store.list_members(hid)] == ["Priya"]
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_a_helper_never_sees_it(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url)
    try:
        hid = _hid(page)
        helper = main._store.add_member(hid, "Mei")
        _someone_waits(hid)
        for view in ("family", "settings"):
            page.goto(f"{base_url}/?h={helper['code']}&v={view}")
            page.wait_for_load_state("networkidle")
            page.wait_for_selector("nav.tab-bar >> visible=true")
            assert page.locator(BADGE).count() == 0, view
            assert "wants to see" not in _family_tab_says(page), view
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_the_wide_header_tabs_show_it(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url, width=1280, height=800)
    try:
        hid = _hid(page)
        _someone_waits(hid)
        page.goto(f"{base_url}/?h={hid}&v=settings")
        page.wait_for_selector("nav.top-tabs .tab-join-badge")
        assert page.locator("nav.top-tabs .tab-join-badge").is_visible()
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
