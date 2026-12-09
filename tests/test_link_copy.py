"""Settings: "Share my link" has a Copy button beside it that copies the link in one tap.

The row still opens the share sheet; Copy puts the link on the clipboard, says "Copied" in green
for 2 seconds, then goes back. Headless Chrome; skips without Playwright and Chrome.
"""

import pytest

from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home

pytest.importorskip("playwright.sync_api")


def test_copy_puts_the_link_on_the_clipboard(browser, base_url):  # noqa: F811
    context, page, errors = _home(browser, base_url)
    try:
        context.grant_permissions(["clipboard-read", "clipboard-write"], origin=base_url)
        hid = page.evaluate("() => new URLSearchParams(location.search).get('h')")
        page.goto(f"{base_url}/?h={hid}&v=settings")
        copy = page.locator(".link-copy")
        assert copy.get_attribute("aria-label") == "Copy my link"
        assert copy.inner_text() == "Copy"

        copy.click()
        assert page.evaluate("() => navigator.clipboard.readText()") == f"{base_url}/?h={hid}"
        assert copy.inner_text() == "Copied" and "is-copied" in copy.get_attribute("class")
        page.wait_for_function("() => document.querySelector('.link-copy').innerText === 'Copy'", timeout=3500)

        # Side by side and inside the card, not pushed off the edge.
        box = page.evaluate("""() => { const b = document.querySelector('.link-copy').getBoundingClientRect(),
          g = document.querySelector('.settings-row-split').getBoundingClientRect();
          return b.right <= g.right && b.height >= 40 && document.documentElement.scrollWidth <= innerWidth; }""")
        assert box
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
