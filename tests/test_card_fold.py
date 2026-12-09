"""A letter card on Family shows only its next to-do until it's opened.

Closed: the first step not yet done, then a row saying what's folded away ("2 more to-dos").
Open: every step, "If needed", the details, and "Show less". A step ticked on this visit stays
where it was, so the next one appears below it instead of under the finger.
"""

import os

import app.main as main
from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home

SHOT = os.environ.get("CARD_FOLD_SHOT")  # set to a path to save a screenshot of the closed card


def _seed(hid):
    s = main._store
    lid = s.add_letter(hid, {"sender": "HDB", "language": "en", "read": {"extraction": {"amount": {"value": 1240.5}}}})
    s.save_plan(lid, {"plan": {"explanation": "You owe HDB money."}}, [
        {"title": "Pay HDB arrears of $1,240.50"},
        {"title": "Contact HDB Branch about a payment plan"},
        {"title": "Keep the receipt"},
    ])


def _card(page):
    return page.evaluate("""() => {
      const c = document.querySelector('.letter-card');
      const more = c.querySelector('.letter-more');
      return { rows: [...c.querySelectorAll('.letter-tasks .task-title')].map((n) => n.textContent),
               more: more ? more.textContent : null, expanded: more ? more.getAttribute('aria-expanded') : null,
               details: !!c.querySelector('.letter-details') };
    }""")


def test_a_card_shows_its_next_step_and_opens_for_the_rest(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url, width=375)
    try:
        hid = page.evaluate("() => new URLSearchParams(location.search).get('h')")
        _seed(hid)
        page.evaluate("() => localStorage.setItem('lang', 'en')")
        page.goto(f"{base_url}/?h={hid}&v=family")
        page.wait_for_selector(".letter-card .letter-more")

        closed = _card(page)
        assert closed == {"rows": ["Pay HDB arrears of $1,240.50"], "more": "2 more to-dos",
                          "expanded": "false", "details": False}, closed
        if SHOT:
            page.locator(".letter-card").screenshot(path=SHOT)

        page.click(".letter-more")
        opened = _card(page)
        assert len(opened["rows"]) == 3 and opened["more"] == "Show less" and opened["expanded"] == "true"
        assert opened["details"], "the details come back when the card is open"
        assert page.evaluate("() => document.activeElement.classList.contains('letter-more')"), "focus stays on the row"

        page.click(".letter-more")
        assert _card(page)["rows"] == ["Pay HDB arrears of $1,240.50"]

        # Tick the step on show: it stays put, and the next one appears below it.
        page.click(".letter-card .check-btn")
        page.wait_for_function("() => document.querySelectorAll('.letter-card .letter-tasks .task-title').length === 2")
        after = _card(page)
        assert after["rows"] == ["Pay HDB arrears of $1,240.50", "Contact HDB Branch about a payment plan"], after
        assert after["more"] == "1 more to-do"
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
