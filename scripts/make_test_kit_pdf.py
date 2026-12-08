"""Print docs/user-test/kit.html to docs/user-test/letterpal-user-test-kit.pdf (7 A4 pages).

    .venv/bin/python -m scripts.make_test_kit_pdf

Needs Playwright and Google Chrome. Uses the CSS page sizes (the record sheet is landscape).
No network calls: the page and the sample letters are local files.
"""
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "docs" / "user-test" / "kit.html"
OUT = SRC.with_name("letterpal-user-test-kit.pdf")


def main() -> None:
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        page = browser.new_page()
        page.goto(SRC.as_uri())
        page.wait_for_load_state("networkidle")
        page.pdf(path=str(OUT), prefer_css_page_size=True, print_background=True)
        browser.close()
    print(f"{OUT.relative_to(ROOT)} ({OUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
