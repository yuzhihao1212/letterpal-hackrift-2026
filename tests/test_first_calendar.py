""""What to do first" rows lead with a small calendar of the due date (web/app.js: firstCal,
firstMeta), so the bills look different at a glance.

A bill shows its month and day, and its amount in ink with the days left; an overdue one turns
the month band red; a scam gets a red shield and the scam line; a letter with no date a plain
page. The calendar is hidden from screen readers, so the row still says the full due date.

Headless Chrome; skips without Playwright and Chrome. No Gemini calls: the letters are put
straight into the store.
"""
from datetime import date, timedelta

import pytest

import app.main as main
from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home

pytest.importorskip("playwright.sync_api")


def _letter(hid, sender, amount=None, due=None, scam=False):
    s = main._store
    read = {"extraction": {"amount": {"value": amount}}} if amount is not None else {}
    lid = s.add_letter(hid, {"sender": sender, "language": "en", "read": read})
    plan = {"explanation": sender}
    if scam:
        plan["scam_risk"] = {"level": "high"}
    task = {"title": "Pay"} | ({"due_date": due.isoformat()} if due else {})
    s.save_plan(lid, {"plan": plan}, [task])


def _rows(browser, base_url, lang, seed, width=375):  # noqa: F811
    context, page, errors = _home(browser, base_url, width=width)
    hid = page.evaluate("() => new URLSearchParams(location.search).get('h')")
    seed(hid)
    page.evaluate(f"() => localStorage.setItem('lang', '{lang}')")
    page.goto(f"{base_url}/?h={hid}&v=family")
    page.wait_for_selector(".first-row")
    rows = page.evaluate("""() => [...document.querySelectorAll('.first-row')].map((r) => {
      const cal = r.querySelector('.first-cal');
      return { cal: cal.className.replace('first-cal', '').trim(), hidden: cal.getAttribute('aria-hidden'),
               month: cal.querySelector('.first-cal-m')?.textContent ?? null,
               day: cal.querySelector('.first-cal-d')?.textContent ?? null,
               shown: (() => { const c = r.querySelector('.first-line').cloneNode(true);
                 c.querySelectorAll('.sr-only').forEach((n) => n.remove()); return c.textContent.replace(/\u00a0/g, ' ').trim(); })(),
               said: r.querySelector('.first-line').textContent,
               tag: r.querySelector('.first-tag')?.textContent ?? null,
               tagKind: r.querySelector('.first-tag')?.className.replace('first-tag', '').trim() ?? null,
               amountInk: getComputedStyle(r.querySelector('.first-amount') || r).fontWeight };
    })""")
    wide = page.evaluate("() => document.documentElement.scrollWidth > innerWidth")
    return context, page, errors, rows, wide


def test_each_row_shows_its_date_amount_and_kind(browser, base_url):  # noqa: F811
    today = date.today()
    late, soon = today - timedelta(days=3), today + timedelta(days=10)

    def seed(hid):
        _letter(hid, "Scam SMS", scam=True)
        _letter(hid, "Town Council", amount=42.0, due=late)
        _letter(hid, "HDB", amount=1240.5, due=soon)

    context, page, errors, rows, wide = _rows(browser, base_url, "en", seed)
    try:
        # The scam is no row: it sits folded behind the red strip at the top (renderFirst).
        overdue, hdb = rows
        strip = page.evaluate("() => document.querySelector('.scam-strip')?.textContent")
        assert strip == "1 scam letterScam. Don't pay. Call 1799."
        # Late: the red tag says so and by how much, so the line under the name is just the amount.
        assert (overdue["cal"], overdue["day"], overdue["shown"]) == ("is-late", str(late.day), "$42.00")
        assert (overdue["tag"], overdue["tagKind"]) == ("Overdue by 3 days", "is-late")
        assert hdb["tag"] is None  # 10 days out is plain
        assert (hdb["cal"], hdb["month"], hdb["day"]) == ("", soon.strftime("%b"), str(soon.day))
        assert hdb["shown"] == "$1,240.50 · in 10 days"
        assert hdb["amountInk"] == "700"
        # Read out in full: the calendar is hidden, so the line carries the date with its year.
        assert all(r["hidden"] == "true" for r in rows)
        assert hdb["said"].endswith(f"Due {soon.day} {soon.strftime('%b')} {soon.year}")
        assert not wide
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_a_tag_only_when_time_is_short(browser, base_url):  # noqa: F811
    today = date.today()

    def seed(hid):
        # Three letters: today, the last day of the week ahead, and the first after it.
        _letter(hid, "Due today", amount=10.0, due=today)
        _letter(hid, "In seven", amount=30.0, due=today + timedelta(days=7))
        _letter(hid, "In eight", amount=40.0, due=today + timedelta(days=8))

    context, page, errors, rows, wide = _rows(browser, base_url, "en", seed)
    try:
        tags = sorted((r["shown"], r["tag"], r["tagKind"]) for r in rows)
        assert tags == [
            ("$10.00", "Due today", "is-soon"),  # "today" moves into the tag
            ("$30.00 · in 7 days", "Within a week", "is-soon"),
            ("$40.00 · in 8 days", None, None),
        ], tags
        assert not wide
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_no_date_gets_a_plain_page(browser, base_url):  # noqa: F811
    def seed(hid):
        _letter(hid, "HDB", amount=1240.5, due=date.today() + timedelta(days=10))
        _letter(hid, "IRAS", amount=88.0)

    context, page, errors, rows, wide = _rows(browser, base_url, "en", seed)
    try:
        assert rows[1]["cal"] == "is-plain" and rows[1]["shown"] == "$88.00"
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


@pytest.mark.parametrize("lang", ["zh", "ms", "ta"])
def test_the_month_is_in_her_language_and_fits_a_small_phone(browser, base_url, lang):  # noqa: F811
    def seed(hid):
        _letter(hid, "Housing & Development Board", amount=1240.5, due=date(2026, 12, 19))
        _letter(hid, "Northview General Hospital", amount=860.0, due=date(2026, 12, 28))

    context, page, errors, rows, wide = _rows(browser, base_url, lang, seed, width=320)
    try:
        assert [r["day"] for r in rows] == ["19", "28"]
        assert rows[0]["month"] == {"zh": "12月", "ms": "Dis", "ta": "டிச."}[lang]
        assert not wide
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
