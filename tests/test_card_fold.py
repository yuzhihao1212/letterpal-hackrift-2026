"""Family, To do: one step to do next, and each letter as a short row until it's opened.

"Do this next" shows the first open step of the most urgent letter, a tick row and a quiet
"See the letter" link. Ticking the step turns the tick row into Done; a moment later the card moves on to the next step
and leaves a line with Undo. With every step ticked, Pal says "All done!". Each letter below is a row
(date, name, amount, steps left); a tap opens its full card, which keeps the row's own top, and a
tap on that top turns it back into the row, with focus on it.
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


def test_ticking_turns_the_button_into_done_then_moves_on(browser, base_url):  # noqa: F811
    context, page, errors = _family(browser, base_url)
    try:
        assert _next(page) == {"step": "Pay HDB arrears of $1,240.50", "undo": None}
        assert page.inner_text(".next-tick").strip() == "Tick when it's done", "no Done before the tick"
        # The tick is the card's strong control; "See the letter" is a plain link under it.
        assert page.evaluate("""() => { const see = getComputedStyle(document.querySelector('.next-see'));
          const tick = getComputedStyle(document.querySelector('.next-tick'));
          return [see.borderTopWidth, see.boxShadow, tick.borderTopWidth,
            Math.round(document.querySelector('.next-see').getBoundingClientRect().height) >= 44]; }""") == ["0px", "none", "2px", True]
        page.click(".next-tick")
        assert page.evaluate("""() => [document.querySelector('.next-tick').getAttribute('aria-checked'),
          document.querySelector('.next-tick').textContent.trim(),
          document.querySelector('.next-see').textContent.trim()]""") == ["true", "Done", "See the letter"]
        page.wait_for_function("() => document.querySelector('.next-step')?.textContent.startsWith('Contact')", timeout=4000)
        assert _next(page) == {"step": "Contact HDB Branch about a payment plan",
                               "undo": "Done: Pay HDB arrears of $1,240.50"}
        assert page.evaluate("() => document.activeElement.classList.contains('next-tick')"), "focus moves to the next tick"
        assert page.evaluate("() => document.querySelector('.next-tick').getAttribute('aria-checked')") == "false"
        page.wait_for_timeout(800)  # the tick reaches the server and the list refreshes
        assert _next(page)["step"] == "Contact HDB Branch about a payment plan"
        page.click(".next-undo-btn")
        page.wait_for_timeout(800)
        assert _next(page) == {"step": "Pay HDB arrears of $1,240.50", "undo": None}
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_every_step_ticked_shows_pal_all_done(browser, base_url):  # noqa: F811
    context, page, errors = _family(browser, base_url)
    try:
        for _ in range(3):
            step = _next(page)["step"]
            page.click(".next-tick")
            page.wait_for_function("(s) => document.querySelector('.next-step')?.textContent !== s", arg=step, timeout=4000)
        page.wait_for_selector(".all-done", timeout=4000)
        assert page.evaluate("""() => [document.querySelector('.all-done-title').textContent,
          !!document.querySelector('.all-done .mascot'), document.querySelector('.all-done-scan').getAttribute('href').startsWith('/?h=')]""") \
            == ["All done!", True, True]
        assert page.locator(".next-card").count() == 0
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
        # The open card keeps the row's top (calendar, name, amount) and says how many steps are left.
        assert page.evaluate("""() => { const c = document.querySelector('.letter-card');
          return [c.querySelector('.letter-close .first-name').textContent, !!c.querySelector('.letter-close .first-cal'),
            c.querySelector('.letter-close .first-amount').textContent, c.querySelector('.letter-steps-label').textContent,
            c.querySelector('.letter-close').getAttribute('aria-expanded'), !!c.querySelector('.letter-head'), !!c.querySelector('.letter-more')]; }""") \
            == ["HDB", True, "$1,240.50", "3 steps left", "true", False, False]
        assert page.evaluate("() => document.activeElement.classList.contains('letter-close')")

        page.click(".letter-close")  # the card's top folds it back
        assert page.locator(".letter-card").count() == 0
        assert page.evaluate("() => document.activeElement.classList.contains('letter-row')"), "focus back on the row"

        page.click(".next-see")  # "See the letter" opens it too
        assert page.locator(".letter-card").count() == 1
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
