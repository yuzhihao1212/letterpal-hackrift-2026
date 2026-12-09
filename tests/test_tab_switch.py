"""Switching tabs: the pill glides, the page shifts, and a tap mid-switch does nothing.

web/app.js, tabSwitch: the old page fades out, a stand-in pill (.tab-ghost) glides from the old
tab to the new one while the new page fades in from the side it came from. These check that
every pair of tabs ends on the right page with focus on its heading, that the stand-in is gone
afterwards, that a second tap during the switch is ignored, and that reduced motion and the
laptop's top tabs (no pill) get only the page change.

Needs Playwright and Google Chrome; skips without them. No Gemini calls: no letter is read.
"""
import pytest

from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)

pytest.importorskip("playwright.sync_api")

# No tab-switch or setup animation is running and taps are let through again.
SETTLED = ("() => !document.getAnimations().some((a) => a.id === 'tab-switch' || a.id === 'soft-step')"
           " && !softBusy")
# What is on screen once settled: which view, where focus is, and any glide leftovers.
STATE = """() => ({
  view: new URLSearchParams(location.search).get('v') || 'scan',
  focus: document.activeElement.tagName,
  ghosts: document.querySelectorAll('.tab-ghost').length,
  marked: document.querySelectorAll('.tab-bar.is-gliding, .tab-bar.is-landing').length,
})"""
WATCH = """() => { window.__ghost = false;
  new MutationObserver(() => { if (document.querySelector('.tab-ghost')) window.__ghost = true; })
    .observe(document.body, {childList: true, subtree: true}); }"""
LABEL = {"family": "Family circle", "scan": "Scan", "settings": "Settings"}
PAIRS = [("scan", "family"), ("family", "settings"), ("settings", "scan"),
         ("scan", "settings"), ("settings", "family"), ("family", "scan")]


def _home(browser, base, width=375, height=812, motion="no-preference"):  # noqa: F811
    context = browser.new_context(viewport={"width": width, "height": height}, reduced_motion=motion)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(f"{base}/")
    page.evaluate("""() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('lang', 'en');
                     localStorage.setItem('lp_welcomed', '1'); localStorage.setItem('lp_device', 'own');
                     localStorage.setItem('lp_terms', JSON.stringify({v: TERMS_VERSION, at: 'test'})); }""")
    page.goto(f"{base}/")
    page.wait_for_url("**/?h=*")
    page.wait_for_load_state("networkidle")
    page.wait_for_function(SETTLED)
    return context, page, errors


def _tab(page, view):
    return page.locator("nav.tab-bar >> visible=true").get_by_text(LABEL[view], exact=True)


def _settle(page):
    page.wait_for_function(SETTLED)
    page.wait_for_load_state("networkidle")
    page.wait_for_function(SETTLED)
    page.wait_for_timeout(100)  # the two frames before is-landing comes off
    return page.evaluate(STATE)


def test_every_tab_pair_glides_and_lands(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url)
    glided = []
    try:
        page.evaluate(WATCH)
        for start, target in PAIRS:
            if page.evaluate(STATE)["view"] != start:
                _tab(page, start).click()
                _settle(page)
            page.evaluate("window.__ghost = false")
            _tab(page, target).click()
            state = _settle(page)
            glided.append(page.evaluate("window.__ghost"))
            assert state == {"view": target, "focus": "H1", "ghosts": 0, "marked": 0}, (start, target)
    finally:
        context.close()
    assert all(glided), "the stand-in pill never showed on some switches"
    assert not errors, f"script errors: {errors}"


@pytest.mark.parametrize("motion", ["no-preference", "reduce"])
def test_second_tap_during_switch_is_ignored(browser, base_url, motion):  # noqa: F811
    context, page, errors = _home(browser, base_url, motion=motion)
    try:
        box = _tab(page, "family").bounding_box()  # where Family sits; the bar may be redrawn mid-switch
        _tab(page, "settings").click()
        page.wait_for_timeout(40)
        page.mouse.click(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
        assert _settle(page)["view"] == "settings"
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_reduced_motion_fades_without_a_glide(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url, motion="reduce")
    try:
        page.evaluate(WATCH)
        _tab(page, "family").click()
        assert _settle(page) == {"view": "family", "focus": "H1", "ghosts": 0, "marked": 0}
        assert page.evaluate("window.__ghost") is False
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_top_tabs_shift_the_page_only(browser, base_url):  # noqa: F811
    """On a laptop the tabs sit in the header with an underline and no pill: no stand-in."""
    context, page, errors = _home(browser, base_url, width=1280, height=800)
    try:
        page.evaluate(WATCH)
        for target in ("family", "settings", "scan"):
            _tab(page, target).click()
            assert _settle(page) == {"view": target, "focus": "H1", "ghosts": 0, "marked": 0}
        assert page.evaluate("window.__ghost") is False
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
