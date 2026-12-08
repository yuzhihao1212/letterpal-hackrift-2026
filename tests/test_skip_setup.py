"""Skip setup on the language page.

"Skip setup" opens a sheet listing the standard settings (English, normal text, not remembered on
this phone) above the terms line; only its "Agree and start" saves anything. That records the
terms as agreed through the skip, keeps the voice guide as the page's switch says, and lands on
Home in English. Closing the sheet saves nothing and puts focus back on the Skip button.

Headless Chrome; skips without Playwright and Chrome. No Gemini calls.
"""
import pytest

pytest.importorskip("playwright.sync_api")

from tests.test_layout import SETTLED, base_url, browser  # noqa: F401  (pytest fixtures)


def _fresh(page, base_url, lang="en"):
    page.goto(f"{base_url}/")
    page.evaluate("""(lang) => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('lang', lang);
                     localStorage.setItem('lp_welcomed', '1'); }""", lang)
    page.goto(f"{base_url}/")
    page.wait_for_function(SETTLED)


def test_closing_the_skip_sheet_saves_nothing(browser, base_url):  # noqa: F811
    context = browser.new_context(viewport={"width": 375, "height": 812})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    try:
        _fresh(page, base_url, "zh")
        page.locator(".skip-entry").click()
        sheet = page.locator(".skip-sheet")
        sheet.wait_for()
        assert sheet.get_attribute("role") == "dialog"
        assert page.locator("#skip-q").text_content() == "先用这些设置"
        assert page.locator(".skip-row").all_text_contents() == ["English", "标准字", "不会记住这部手机"]
        assert sheet.locator(".setup-terms-link").count() == 2
        page.keyboard.press("Escape")
        page.wait_for_function("() => !document.querySelector('.helper-backdrop')")
        assert page.evaluate("document.activeElement.classList.contains('skip-entry')")
        assert page.evaluate("[sessionStorage.getItem('lp_terms'), localStorage.getItem('lp_terms')]") == [None, None]
        assert page.evaluate("location.pathname + location.search") == "/"
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


@pytest.mark.parametrize("voice", ["on", "off"])
def test_agree_and_start_uses_the_standard_settings(browser, base_url, voice):  # noqa: F811
    context = browser.new_context(viewport={"width": 375, "height": 812})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    try:
        _fresh(page, base_url, "ta")
        if voice == "off":
            page.locator(".setup-voice").click()
        page.locator(".skip-entry").click()
        page.locator(".skip-sheet .dock-main").click()
        page.wait_for_url("**/?h=*")
        page.wait_for_function("() => !!document.querySelector('.tab-scan')")
        terms = page.evaluate("JSON.parse(sessionStorage.getItem('lp_terms'))")
        assert terms["via"] == "skip" and terms["v"] and terms["at"]
        assert page.evaluate("document.documentElement.lang") == "en"
        assert page.evaluate("localStorage.getItem('lang')") == "en"
        assert page.evaluate("sessionStorage.getItem('lp_text')") == "1"
        assert page.evaluate("document.documentElement.style.fontSize") == ""
        # Shared: nothing about this setup stays on the phone.
        assert page.evaluate("[sessionStorage.getItem('lp_device'), localStorage.getItem('lp_device')]") == ["shared", None]
        assert page.evaluate("sessionStorage.getItem('lp_voice')") == (None if voice == "on" else "off")
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_the_skip_sheet_fits_tamil_at_320px(browser, base_url):  # noqa: F811
    context = browser.new_context(viewport={"width": 320, "height": 700})
    page = context.new_page()
    try:
        _fresh(page, base_url, "ta")
        page.locator(".skip-entry").click()
        page.locator(".skip-sheet").wait_for()
        page.wait_for_timeout(400)
        assert page.evaluate("document.documentElement.scrollWidth") <= 320
        box = page.locator(".skip-sheet .dock-main").bounding_box()
        assert box["y"] + box["height"] <= 700
    finally:
        context.close()
