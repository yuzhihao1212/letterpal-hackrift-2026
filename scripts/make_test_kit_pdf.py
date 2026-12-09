"""Print docs/user-test/kit.html to docs/user-test/letterpal-user-test-kit.pdf (5 A4 pages: the letters).

    .venv/bin/python -m scripts.make_test_kit_pdf

Needs Playwright and Google Chrome.
No network calls: the page and the sample letters are local files.
"""
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "docs" / "user-test" / "kit.html"
OUT = SRC.with_name("letterpal-user-test-kit.pdf")


def main() -> None:
    url, out = SRC.as_uri(), OUT
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        page = browser.new_page()
        page.goto(url)
        page.wait_for_load_state("networkidle")
        page.pdf(path=str(out), prefer_css_page_size=True, print_background=True)
        browser.close()
    print(f"{out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
