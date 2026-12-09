"""The voice guide switch (language step and Settings) and the welcome on setup step 1.

Picking a language opens step 1 with "Welcome" in that language; her language's recorded
hello (startup chime, then a warm line) plays only while the voice guide is on. Coming back to step 1 from step 2 shows no
welcome. The choice is kept for the tab during setup and moves to the phone with "my own phone".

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


@pytest.mark.parametrize("voice", ["on", "off"])
def test_the_welcome_speaks_only_with_the_voice_guide_on(browser, base_url, voice):  # noqa: F811
    context = browser.new_context(viewport={"width": 375, "height": 812})
    page = context.new_page()
    errors, clips = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: clips.append(r.url) if "/setup/" in r.url else None)
    try:
        _fresh(page, base_url)
        switch = page.locator(".setup-voice")
        assert switch.get_attribute("aria-checked") == "true"  # on unless she turns it off
        if voice == "off":
            switch.click()
            assert switch.get_attribute("aria-checked") == "false"
        page.locator('.setup-lang[lang="zh"]').click()
        page.wait_for_function(SETTLED)
        assert page.evaluate("location.search") == "?setup=1"
        assert page.locator(".setup-greet").text_content() == "欢迎"
        assert page.locator(".setup-greet").get_attribute("lang") == "zh"
        page.wait_for_timeout(300)
        # Her language's hello (with its startup chime), not the row's "Welcome" she may have just heard.
        assert [u.rsplit("/", 1)[1] for u in clips] == (["hello-zh.mp3"] if voice == "on" else [])
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_back_to_step_one_has_no_welcome_and_the_choice_moves_to_the_phone(browser, base_url):  # noqa: F811
    context = browser.new_context(viewport={"width": 375, "height": 812})
    page = context.new_page()
    try:
        _fresh(page, base_url)
        page.locator(".setup-voice").click()  # off
        assert page.evaluate("sessionStorage.getItem('lp_voice')") == "off"
        page.locator('.setup-lang[lang="en"]').click()
        page.wait_for_function(SETTLED)
        page.locator(".setup-dock .dock-main").click()  # agree: the seal, then step 2
        page.wait_for_url("**/?setup=2")
        page.wait_for_function(SETTLED)
        page.locator(".header-back").click()
        page.wait_for_function(SETTLED)
        assert page.evaluate("location.search") == "?setup=1"
        assert page.locator(".setup-greet").count() == 0
        # Finish setup on "my own phone": the choice moves from the tab to the phone.
        page.goto(f"{base_url}/?setup=3")
        page.wait_for_function(SETTLED)
        page.locator(".btn.setup-choice").first.click()
        page.wait_for_url("**/?h=*")
        assert page.evaluate("[localStorage.getItem('lp_voice'), sessionStorage.getItem('lp_voice')]") == ["off", None]
        # Settings shows it off, and one press turns it on.
        page.goto(page.url + "&v=settings")
        page.wait_for_function(SETTLED)
        row = page.locator('[data-key="voice"]')
        assert row.get_attribute("aria-checked") == "false"
        row.click()
        page.wait_for_function("document.querySelector('[data-key=\"voice\"]').getAttribute('aria-checked') === 'true'")
        assert page.evaluate("localStorage.getItem('lp_voice')") is None
    finally:
        context.close()
