"""Moving between pages outside the tabs: Terms, Privacy, Join, Back and Forward.

web/app.js, movePage: the old page drifts away and fades, the new one comes in from the side of
travel once it is drawn (from the right going deeper, from the left going back). These check the
direction each way, that every move ends on the right page with focus on its heading and nothing
left hidden, that a double tap goes one page only, and that reduced motion only fades.

Needs Playwright and Google Chrome; skips without them. No Gemini calls: no letter is read.
"""
import pytest

from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home

pytest.importorskip("playwright.sync_api")

# Records where each new page starts its fade-in ("translateX(24px)" from the right, and so on).
WATCH = """() => { window.__moves = [];
  const seen = new Set();
  const look = () => document.getAnimations().forEach((a) => {
    if (a.id !== 'page-move' || seen.has(a)) return;
    seen.add(a);
    const k = a.effect.getKeyframes();
    if (k[0].opacity == 0) window.__moves.push(k[0].transform || 'fade');
  });
  setInterval(look, 5); }"""
SETTLED = """() => !softBusy && !document.getAnimations().some((a) => a.id === 'page-move')
  && [...document.querySelectorAll('.app-scroll')].every((s) => getComputedStyle(s).opacity === '1')"""
STATE = """() => ({ path: location.pathname, view: new URLSearchParams(location.search).get('v'),
  focus: document.activeElement.tagName, pages: document.querySelectorAll('.app-scroll').length })"""


def _settle(page):
    page.wait_for_function(SETTLED)
    page.wait_for_load_state("networkidle")
    page.wait_for_function(SETTLED)
    return page.evaluate(STATE)


def _settings(page):
    page.locator("nav.tab-bar >> visible=true").get_by_text("Settings", exact=True).click()
    page.wait_for_function("() => !softBusy && !document.getAnimations().some((a) => a.id === 'tab-switch')")
    page.wait_for_load_state("networkidle")


def test_deeper_comes_from_the_right_and_back_from_the_left(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url)
    try:
        _settings(page)
        page.evaluate(WATCH)
        page.locator('a[href="/terms"]').click()
        assert _settle(page) == {"path": "/terms", "view": None, "focus": "H1", "pages": 1}
        page.locator(".terms-back").click()
        assert _settle(page) == {"path": "/", "view": "settings", "focus": "H1", "pages": 1}
        page.go_forward()
        assert _settle(page)["path"] == "/terms"
        page.go_back()
        assert _settle(page)["view"] == "settings"
        page.locator('[data-key="join"]').click()
        assert _settle(page)["path"] == "/join"
        assert page.evaluate("window.__moves") == [
            "translateX(24px)", "translateX(-24px)", "translateX(24px)", "translateX(-24px)", "translateX(24px)"]
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_a_double_tap_goes_one_page(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url)
    try:
        _settings(page)
        terms = page.locator('a[href="/terms"]')
        box = terms.bounding_box()
        terms.click()
        page.wait_for_timeout(30)  # while Settings is still fading out
        page.mouse.click(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
        assert _settle(page)["path"] == "/terms"
        page.go_back()
        assert _settle(page)["view"] == "settings"  # one Back, so only one page was added
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_reduced_motion_only_fades(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url, motion="reduce")
    try:
        _settings(page)
        page.evaluate(WATCH)
        page.locator('a[href="/privacy"]').click()
        assert _settle(page) == {"path": "/privacy", "view": None, "focus": "H1", "pages": 1}
        page.go_back()
        assert _settle(page)["view"] == "settings"
        assert page.evaluate("window.__moves") == ["fade", "fade"]
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
