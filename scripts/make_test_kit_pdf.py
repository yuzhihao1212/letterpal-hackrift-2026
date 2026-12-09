"""Print docs/user-test/kit.html to docs/user-test/letterpal-user-test-kit.pdf (5 A4 pages).

    .venv/bin/python -m scripts.make_test_kit_pdf
    .venv/bin/python -m scripts.make_test_kit_pdf --contact "you@school.edu"

The committed PDF leaves the contact line blank. With --contact, the script writes a local print
copy, letterpal-user-test-kit-print.pdf, with the contact filled in. Git ignores that copy, so the
address never reaches the public repo.

Needs Playwright and Google Chrome. Uses the CSS page sizes (the record sheet is landscape).
No network calls: the page and the sample letters are local files.
"""
import argparse
from pathlib import Path
from urllib.parse import quote

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "docs" / "user-test" / "kit.html"
OUT = SRC.with_name("letterpal-user-test-kit.pdf")
PRINT_OUT = SRC.with_name("letterpal-user-test-kit-print.pdf")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--contact", help="contact to print on the info sheet (local copy only)")
    args = ap.parse_args()
    url, out = SRC.as_uri(), OUT
    if args.contact:
        url, out = f"{url}?contact={quote(args.contact)}", PRINT_OUT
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
