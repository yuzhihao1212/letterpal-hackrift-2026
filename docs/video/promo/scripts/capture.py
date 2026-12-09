"""Captures the app screens the promo film uses. Fake mode only: no Gemini, Vision or TTS calls.

Run it from a checkout of committed HEAD, never the working tree or the live site:

    git archive HEAD | tar -x -C /tmp/letterpal-head
    cd /tmp/letterpal-head
    <repo>/.venv/bin/python <repo>/docs/video/promo/scripts/capture.py <repo>/docs/video/promo/public/screens

Every answer comes from the saved demo results in samples/cache. Phone size 390 x 844 at 3x.
Writes <name>.png per state and layout.json with the CSS-px boxes of the elements the film points at.
"""
import os
import sys

os.environ.update({"FAKE_GEMINI": "true", "GEMINI_API_KEY": "", "STORE": "memory"})
sys.path.insert(0, os.getcwd())

import json  # noqa: E402
from pathlib import Path  # noqa: E402

from playwright.sync_api import sync_playwright  # noqa: E402

from scripts.pitch_screens import API, PHONE, serve  # noqa: E402

OUT = Path(sys.argv[1]).resolve()
OUT.mkdir(parents=True, exist_ok=True)
SAMPLES = Path(os.getcwd()) / "samples"
LAYOUT = {}

SETUP = """([lang, text]) => { localStorage.clear(); sessionStorage.clear();
    localStorage.setItem('lang', lang); localStorage.setItem('lp_welcomed', '1');
    localStorage.setItem('lp_device', 'own'); localStorage.setItem('lp_text', text);
    localStorage.setItem('lp_terms', JSON.stringify({v: TERMS_VERSION, at: 'demo'})); }"""

SELECTORS = {
    "listen": ".dock-main", "send": ".dock-send", "onletter": ".todo-letter", "digits": ".join-code, .join-digits",
    "digit": ".join-digit", "change": ".change-card", "scam": ".scam-alert", "call": "a[href^='tel:']",
    "answer": ".answer-a", "chip": ".chip.ask-q", "camera": ".home-target-btn", "tick": ".next-tick",
    "request": ".join-request", "allow": ".join-request .btn.primary", "stamped": ".is-stamped",
    "header": "header, .topbar, .app-header", "dock": ".dock", "tabs": ".tabbar, nav", "mark": ".evidence-mark, .letter-mark, .on-letter mark, .hl-box",
    "row": ".letter-card.is-row-open", "claim": "button.claim, .task-claim", "check": ".letter-card.is-row-open .task-check, .letter-card.is-row-open [role=checkbox]", "joinform": ".join-form", "submit": ".join-form button[type=submit]",
}

BOXES = """(sels) => { const out = {};
  for (const [k, s] of Object.entries(sels)) { const e = [...document.querySelectorAll(s)].find(n => { const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
    if (e) { const r = e.getBoundingClientRect(); out[k] = [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; } }
  return out; }"""


def shot(page, name):
    page.wait_for_timeout(350)
    page.screenshot(path=str(OUT / f"{name}.png"))
    LAYOUT[name] = page.evaluate(BOXES, SELECTORS)
    print(name, LAYOUT[name])


def phone(browser, base, lang, text="1"):
    ctx = browser.new_context(viewport=PHONE, device_scale_factor=3, has_touch=False,
                              reduced_motion="reduce", locale="en-SG")
    page = ctx.new_page()
    page.goto(f"{base}/")
    page.evaluate(SETUP, [lang, text])
    return page


def home(page, base):
    page.goto(f"{base}/")
    page.wait_for_url("**/?h=*")
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(700)
    return page.url


def upload(page, file):
    page.locator("input[type=file][accept='image/*']").first.set_input_files(str(file))


def wait_result(page):
    page.wait_for_selector(".result-done, .sender-saved, .scam-alert", timeout=30000)
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(900)


def scroll_to(page, locator, block="center"):
    locator.evaluate(f"e => e.scrollIntoView({{behavior: 'instant', block: '{block}'}})")
    page.wait_for_timeout(500)


def take_main(browser, base):
    page = phone(browser, base, "zh")
    home(page, base)
    shot(page, "zh-home")
    upload(page, SAMPLES / "letter-1-hdb-arrears.png")
    wait_result(page)
    shot(page, "zh-result")
    # the same result a little further down, so the film can scroll it
    page.mouse.move(195, 420)
    page.mouse.wheel(0, 380)
    page.wait_for_timeout(600)
    shot(page, "zh-result-2")
    page.mouse.wheel(0, 500)
    page.wait_for_timeout(600)
    shot(page, "zh-result-3")
    page.mouse.wheel(0, -2000)
    page.wait_for_timeout(500)
    page.locator(".dock-main").first.click()
    page.wait_for_timeout(1500)
    shot(page, "zh-listening")
    try:
        page.get_by_text("就这封信提问").first.click()
        page.wait_for_timeout(800)
        chip = page.locator(".chip.ask-q").first
        scroll_to(page, chip)
        shot(page, "zh-ask")
        chip.click()
        page.wait_for_selector(".answer-a", timeout=30000)
        page.wait_for_timeout(600)
        scroll_to(page, page.locator(".answer-a").first)
        page.wait_for_timeout(900)
        shot(page, "zh-answer")
    except Exception as e:  # noqa: BLE001
        print("ask failed", e)
    try:
        page.evaluate("window.scrollTo({top: 0})")
        btn = page.locator(".todo-letter").first
        scroll_to(page, btn)
        shot(page, "zh-check-button")
        btn.click()
        page.wait_for_timeout(1800)
        shot(page, "zh-on-letter")
    except Exception as e:  # noqa: BLE001
        print("on-letter failed", e)
    page.context.close()

    # the same letter's answer in the other three languages
    for lang in ("en", "ms", "ta"):
        page = phone(browser, base, lang)
        home(page, base)
        if lang == "en":
            shot(page, "en-home")
        upload(page, SAMPLES / "letter-1-hdb-arrears.png")
        wait_result(page)
        shot(page, f"{lang}-result")
        if lang == "en":
            try:
                btn = page.locator(".todo-letter").first
                scroll_to(page, btn)
                shot(page, "en-check-button")
                btn.click()
                page.wait_for_timeout(1800)
                shot(page, "en-on-letter")
            except Exception as e:  # noqa: BLE001
                print("en on-letter failed", e)
        page.context.close()


def take_share(browser, base):
    tan = phone(browser, base, "zh")
    url = home(tan, base)
    hid = url.split("h=")[1].split("&")[0]
    tan.evaluate(API, ["PATCH", f"/api/households/{hid}", {"senior_name": "Mdm Tan"}, hid])
    upload(tan, SAMPLES / "letter-1-hdb-arrears.png")
    wait_result(tan)

    priya = phone(browser, base, "en")
    priya.goto(f"{base}/join")
    priya.wait_for_load_state("networkidle")
    priya.wait_for_timeout(600)
    shot(priya, "share-priya-join-empty")

    tan.locator(".dock-send").first.click()
    tan.wait_for_selector(".join-digit", timeout=10000)
    tan.wait_for_timeout(900)
    shot(tan, "share-tan-code")
    code = "".join(tan.locator(".join-digit").all_inner_texts())
    priya.locator("#join-code").click()
    priya.keyboard.type(code)
    priya.locator("#join-name").click()
    priya.keyboard.type("Priya")
    priya.wait_for_timeout(300)
    shot(priya, "share-priya-join")
    priya.locator(".join-form button[type=submit]").click()
    tan.wait_for_selector(".join-request", timeout=20000)
    tan.wait_for_timeout(900)
    shot(tan, "share-tan-allow")
    tan.locator(".join-request .btn.primary").first.click()
    tan.wait_for_timeout(900)
    shot(tan, "share-tan-allowed")
    try:
        tan.locator(".sheet .btn.primary, button", has_text="完成").last.click()
    except Exception as e:  # noqa: BLE001
        print("done button", e)
    priya.wait_for_selector(".next-tick", timeout=20000)
    priya.wait_for_timeout(800)
    close = priya.locator(".photo-prompt-close")
    if close.count() and close.first.is_visible():
        close.first.click()
        priya.wait_for_timeout(600)
    shot(priya, "share-priya-family")
    row = priya.locator(".letter-row", has_text="Housing").first
    scroll_to(priya, row, block="start")
    row.click()
    priya.wait_for_timeout(900)
    shot(priya, "share-priya-open")
    claim = priya.locator("button:visible", has_text="I'll do it").first
    scroll_to(priya, claim)
    claim.click()
    priya.wait_for_timeout(1500)
    shot(priya, "share-priya-claimed")
    tick = priya.locator(".letter-card.is-row-open .task-check, .letter-card.is-row-open [role=checkbox], .letter-card.is-row-open input[type=checkbox]").first
    if not tick.count():
        priya.evaluate("window.scrollTo({top: 0})")
        tick = priya.locator(".next-tick").first
    tick.click()
    priya.wait_for_timeout(1200)
    shot(priya, "share-priya-ticking")
    priya.wait_for_timeout(5000)  # the tick saves once its undo window has passed
    shot(priya, "share-priya-ticked")
    tan.goto(f"{base}/?h={hid}&v=family")
    tan.wait_for_load_state("networkidle")
    tan.wait_for_timeout(800)
    for sel in (".photo-prompt-close", ".keep-card .photo-prompt-close"):
        close = tan.locator(sel)
        if close.count() and close.first.is_visible():
            close.first.click()
            tan.wait_for_timeout(500)
    shot(tan, "share-tan-family")
    row = tan.locator(".letter-row", has_text="Housing").first
    if row.count():
        scroll_to(tan, row, block="start")
        row.click()
        tan.wait_for_timeout(900)
    shot(tan, "share-tan-ticked")
    tan.evaluate("document.querySelector('.letter-card.is-row-open')?.scrollIntoView({block: 'center'})")
    tan.wait_for_timeout(500)
    shot(tan, "share-tan-ticked-2")
    tan.context.close()
    priya.context.close()


def take_repeat(browser, base):
    for lang in ("zh", "en"):
        page = phone(browser, base, lang)
        url = home(page, base)
        upload(page, SAMPLES / "letter-9-hdb-arrears-nov.png")
        wait_result(page)
        shot(page, f"{lang}-repeat-nov")
        page.goto(url.split("&")[0])
        page.wait_for_load_state("networkidle")
        page.wait_for_timeout(800)
        upload(page, SAMPLES / "letter-1-hdb-arrears.png")
        page.wait_for_selector(".change-card", timeout=30000)
        page.wait_for_load_state("networkidle")
        page.wait_for_timeout(700)
        shot(page, f"{lang}-repeat-top")
        scroll_to(page, page.locator(".change-card").first)
        shot(page, f"{lang}-repeat-card")
        page.context.close()


def take_scam(browser, base):
    for lang in ("zh", "en"):
        page = phone(browser, base, lang)
        home(page, base)
        upload(page, SAMPLES / "letter-3-mas-scam-sms.png")
        page.wait_for_selector(".scam-alert", timeout=30000)
        page.wait_for_load_state("networkidle")
        page.wait_for_timeout(900)
        shot(page, f"{lang}-scam")
        call = page.locator("a[href^='tel:'], .call-1799").first
        if call.count():
            scroll_to(page, call)
            shot(page, f"{lang}-scam-call")
        page.context.close()


def main():
    names = sys.argv[2:] or ["main", "share", "repeat", "scam"]
    base, server = serve()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(channel="chrome")
            for n in names:
                print("==", n)
                try:
                    {"main": take_main, "share": take_share, "repeat": take_repeat, "scam": take_scam}[n](browser, base)
                except Exception as e:  # noqa: BLE001
                    print("TAKE FAILED", n, e)
            browser.close()
    finally:
        server.should_exit = True
        old = {}
        lp = OUT / "layout.json"
        if lp.exists():
            old = json.loads(lp.read_text())
        old.update(LAYOUT)
        lp.write_text(json.dumps(old, indent=1))


if __name__ == "__main__":
    main()
