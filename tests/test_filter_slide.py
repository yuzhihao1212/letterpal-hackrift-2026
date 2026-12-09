"""The To do / Done switch on Family glides, and the list slides with it.

The white side is one piece (.seg-thumb) that moves under the two sides; the switch is kept
between taps instead of rebuilt, so it can move and focus stays put. The list slides a little
the same way and fades, then the other list comes in. Reduced motion: a plain swap.

web/app.js: drawFilter / markFilter / pickFilter. Headless Chrome; skips without Playwright and
Chrome. No Gemini calls: the letters are put straight into the store.
"""
import pytest

import app.main as main
from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home

pytest.importorskip("playwright.sync_api")

DONE = '.filter-pill.is-done'
TODO = '.filter-pill.is-todo'
SWAPPING = "() => document.getAnimations().some((a) => a.id === 'list-swap' || a.transitionProperty === 'transform')"


def _letters(hid: str) -> None:
    s = main._store
    for sender in ("HDB", "Hospital"):
        lid = s.add_letter(hid, {"sender": sender, "language": "en"})
        s.save_plan(lid, {"plan": {"explanation": f"Pay {sender}."}}, [{"title": "Pay", "due_date": "2026-12-31"}])
    lid = s.add_letter(hid, {"sender": "CPF", "language": "en"})
    for tk in s.save_plan(lid, {"plan": {"explanation": "Nothing to do."}}, [{"title": "Read it"}]):
        s.set_task_status(tk["id"], "done")


def _family(browser, base_url, motion="no-preference"):  # noqa: F811
    context, page, errors = _home(browser, base_url, motion=motion)
    hid = page.evaluate("() => new URLSearchParams(location.search).get('h')")
    _letters(hid)
    page.goto(f"{base_url}/?h={hid}&v=family")
    page.wait_for_selector(DONE)
    page.wait_for_function("() => document.querySelectorAll('.family-cards .letter-row').length === 2")
    return context, page, errors


def _state(page):
    return page.evaluate("""() => {
      const thumb = document.querySelector('.seg-thumb').getBoundingClientRect();
      const on = document.querySelector('.filter-pill.active');
      const box = document.querySelector('.family-cards');
      return { on: on.classList.contains('is-done') ? 'done' : 'todo',
               pressed: [...document.querySelectorAll('.filter-pill')].map((p) => p.getAttribute('aria-pressed')),
               thumbOverOn: Math.abs(thumb.left - on.getBoundingClientRect().left) < 1.5
                 && Math.abs(thumb.width - on.getBoundingClientRect().width) < 1.5,
               cards: box.querySelectorAll('.letter-card, .letter-row').length, opacity: getComputedStyle(box).opacity,
               focused: document.activeElement === on, same: !!on.dataset.kept || null };
    }""")


def test_the_white_side_glides_and_the_list_slides_after_it(browser, base_url):  # noqa: F811
    context, page, errors = _family(browser, base_url)
    try:
        assert _state(page)["thumbOverOn"]
        page.evaluate(f"() => document.querySelector('{DONE}').dataset.kept = '1'")
        page.locator(DONE).click()
        # Mid-swap: the white side is moving and the list is sliding.
        moving = page.evaluate("""() => document.getAnimations().map((a) => a.id || a.transitionProperty)""")
        assert "transform" in moving and "list-swap" in moving, moving
        page.wait_for_function(f"() => !({SWAPPING})()")
        got = _state(page)
        assert got == {"on": "done", "pressed": ["false", "true"], "thumbOverOn": True, "cards": 1,
                       "opacity": "1", "focused": True, "same": True}  # the same button: not redrawn
        # Two quick taps end where the last one points, with the list in full view.
        page.locator(TODO).click()
        page.locator(DONE).click()
        page.locator(TODO).click()
        page.wait_for_function(f"() => !({SWAPPING})()")
        got = _state(page)
        assert (got["on"], got["cards"], got["opacity"], got["thumbOverOn"]) == ("todo", 2, "1", True)
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_reduced_motion_swaps_at_once(browser, base_url):  # noqa: F811
    context, page, errors = _family(browser, base_url, motion="reduce")
    try:
        page.locator(DONE).click()
        assert not page.evaluate(f"({SWAPPING})()")
        got = _state(page)
        assert (got["on"], got["cards"], got["thumbOverOn"]) == ("done", 1, True)
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
