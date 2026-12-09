"""The Family card shows a letter's steps in this phone's language (web/app.js: stepCopy,
stepText, translatedLine), with one line saying so and a way back to her own words.

Headless Chrome; skips without Playwright and Chrome. FAKE_GEMINI is on for these tests, so the
copy is the marked "[en] ..." one and nothing is spent.
"""
import pytest

import app.main as main
from app.config import Settings
from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home

pytest.importorskip("playwright.sync_api")

ZH = "通过 AXS 缴付欠款 $1,240.50"
ZH_MAYBE = "如果付款有困难，联系建屋局"


@pytest.fixture
def fake_mode():
    main.app.dependency_overrides[main.get_settings] = lambda: Settings(fake_gemini=True)
    yield
    main.app.dependency_overrides.pop(main.get_settings, None)


def _family(browser, base_url, language):  # noqa: F811
    context, page, errors = _home(browser, base_url)
    asked = []
    page.on("request", lambda r: asked.append(r.url) if r.url.endswith("/translate") else None)
    hid = page.evaluate("() => new URLSearchParams(location.search).get('h')")
    s = main._store
    lid = s.add_letter(hid, {"language": language, "read": {"extraction": {"sender": {"value": "HDB"}}}})
    s.save_plan(lid, {"plan": {"explanation": "x"}}, [{"title": ZH, "due_date": "2026-12-19"}, {"title": ZH_MAYBE, "optional": True}])
    page.goto(f"{base_url}/?h={hid}&v=family")
    page.wait_for_selector(".task-title")
    page.click(".letter-more")  # "If needed" sits in the folded part of a closed card
    page.wait_for_selector(".letter-maybe-text")
    return context, page, errors, asked


def _card(page):
    return page.evaluate("""() => ({
      step: document.querySelector('.task-title').textContent, stepLang: document.querySelector('.task-title').lang,
      maybe: document.querySelector('.letter-maybe-text').textContent,
      line: document.querySelector('.letter-translated')?.textContent.replace(/\\s+/g, ' ').trim() ?? null,
      focused: document.activeElement.dataset.key || null })""")


def test_steps_swap_into_this_phones_language_with_a_way_back(browser, base_url, fake_mode):  # noqa: F811
    context, page, errors, asked = _family(browser, base_url, "zh")
    try:
        page.wait_for_function("() => document.querySelector('.task-title').textContent.startsWith('[en]')")
        got = _card(page)
        assert (got["step"], got["stepLang"], got["maybe"]) == (f"[en] {ZH}", "en", f"[en] {ZH_MAYBE}")
        assert got["line"] == "Translated from 中文 · Show original"
        page.locator(".letter-translated-btn").click()
        got = _card(page)
        assert (got["step"], got["stepLang"], got["maybe"]) == (ZH, "zh", ZH_MAYBE)
        assert got["line"] == "中文 · Show in English"
        assert got["focused"] and got["focused"].startswith("original:")  # focus stays on the button
        page.locator(".letter-translated-btn").click()
        assert _card(page)["step"] == f"[en] {ZH}"
        assert len(asked) == 1  # asked once, not on every redraw
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_a_letter_in_this_phones_language_asks_for_nothing(browser, base_url, fake_mode):  # noqa: F811
    context, page, errors, asked = _family(browser, base_url, "en")
    try:
        page.wait_for_timeout(300)
        got = _card(page)
        assert (got["step"], got["line"], asked) == (ZH, None, [])
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
