"""Family, To do: one step to do next, and each letter as a short row until it's opened.

"Do this next" shows the first open step of the most urgent letter with one big Done. Done moves
the card on to the next step at once and leaves a line with Undo. Each letter below is a row
(date, name, amount, steps left); a tap opens its full card, and "Show less" turns it back into
the row, with focus on it.
"""

import app.main as main
from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home


def _seed(hid):
    s = main._store
    lid = s.add_letter(hid, {"sender": "HDB", "language": "en", "read": {"extraction": {"sender": {"value": "HDB"}, "amount": {"value": 1240.5}}}})
    s.save_plan(lid, {"plan": {"explanation": "You owe HDB money."}}, [
        {"title": "Pay HDB arrears of $1,240.50"},
        {"title": "Contact HDB Branch about a payment plan"},
        {"title": "Keep the receipt"},
    ])


def _family(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url, width=375)
    hid = page.evaluate("() => new URLSearchParams(location.search).get('h')")
    _seed(hid)
    page.evaluate("() => localStorage.setItem('lang', 'en')")
    page.goto(f"{base_url}/?h={hid}&v=family")
    page.wait_for_selector(".next-card")
    return context, page, errors


def _next(page):
    return page.evaluate("""() => ({ step: document.querySelector('.next-step')?.textContent ?? null,
      undo: document.querySelector('.next-undo-text')?.textContent ?? null })""")


def test_done_moves_on_to_the_next_step_and_undo_brings_it_back(browser, base_url):  # noqa: F811
    context, page, errors = _family(browser, base_url)
    try:
        assert _next(page) == {"step": "Pay HDB arrears of $1,240.50", "undo": None}
        page.click(".next-done")
        assert _next(page) == {"step": "Contact HDB Branch about a payment plan",
                               "undo": "Done: Pay HDB arrears of $1,240.50"}
        assert page.evaluate("() => document.activeElement.classList.contains('next-done')"), "focus stays on Done"
        page.wait_for_timeout(800)  # the tick reaches the server and the list refreshes
        assert _next(page)["step"] == "Contact HDB Branch about a payment plan"
        page.click(".next-undo-btn")
        page.wait_for_timeout(800)
        assert _next(page) == {"step": "Pay HDB arrears of $1,240.50", "undo": None}
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_a_letter_row_opens_into_its_card_and_folds_back(browser, base_url):  # noqa: F811
    context, page, errors = _family(browser, base_url)
    try:
        row = page.evaluate("""() => { const r = document.querySelector('.letter-row');
          return [r.querySelector('.first-name').textContent, r.querySelector('.row-steps').textContent]; }""")
        assert row == ["HDB", "3 steps left"]
        assert page.locator(".letter-card").count() == 0

        page.click(".letter-row")
        titles = page.evaluate("() => [...document.querySelectorAll('.letter-card .task-title')].map((n) => n.textContent)")
        assert len(titles) == 3 and page.locator(".letter-card .letter-details").count() == 1
        assert page.evaluate("() => document.activeElement.classList.contains('letter-more')")

        page.click(".letter-more")  # Show less
        assert page.locator(".letter-card").count() == 0
        assert page.evaluate("() => document.activeElement.classList.contains('letter-row')"), "focus back on the row"

        page.click(".next-see")  # "See the letter" opens it too
        assert page.locator(".letter-card").count() == 1
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
