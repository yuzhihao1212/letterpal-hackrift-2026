"""Changing language on a letter's result keeps the letter on screen, now in the new language.

Before 9 Dec the switch drew Scan again and the result was gone. The plan is saved on the letter,
so the redraw asks for it again without a model call.
"""

from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home


def test_language_change_keeps_the_letter_result(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url, motion="reduce")
    plans = []
    page.on("request", lambda r: plans.append(r.url) if r.url.endswith("/plan") else None)
    try:
        page.click(".home-samples-toggle")
        page.locator(".home-sample-btn").nth(0).click()
        page.wait_for_selector(".sender-name", timeout=20000)
        sender = page.inner_text(".sender-name")
        page.select_option(".lang-select", "zh")
        page.wait_for_function("() => document.documentElement.lang === 'zh'", timeout=5000)
        page.wait_for_selector(".sender-name", timeout=5000)
        state = page.evaluate("""() => ({
          scan: !!document.querySelector('.home-target'),
          sender: document.querySelector('.sender-name').textContent,
          lang: document.querySelector('.lang-wrap .lang-short').textContent,
          tab: document.querySelector('.tab-scan').textContent.trim(),
        })""")
        assert state["scan"] is False, state
        assert state["sender"] == sender, state
        assert state["lang"] == "中文", state
        assert state["tab"] != "Scan", state  # the tab bar speaks Chinese too
        assert len(plans) == 2, plans  # the first explanation, then the saved one again
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
