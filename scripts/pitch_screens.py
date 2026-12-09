"""Screenshots of the app for the pitch deck, in fake mode: no Gemini, Vision or TTS calls.

    .venv/bin/python -m scripts.pitch_screens            # writes docs/pitch/screens/*.png

Starts the app in-process with FAKE_GEMINI=true, no API key and the memory store, opens the
home page's sample letters in Google Chrome at phone size, and saves each screen. Every answer
comes from the saved demo results in samples/cache.
"""
import os

os.environ.update({"FAKE_GEMINI": "true", "GEMINI_API_KEY": "", "STORE": "memory"})

import socket  # noqa: E402
import threading  # noqa: E402
import time  # noqa: E402
from pathlib import Path  # noqa: E402

import uvicorn  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

from app.config import get_settings  # noqa: E402
from app.main import app  # noqa: E402

OUT = Path(__file__).resolve().parent.parent / "docs" / "pitch" / "screens"
PHONE = {"width": 390, "height": 844}
SAMPLES = {"hdb": 0, "scam": 2}  # their place in the home page's samples row


def serve() -> tuple[str, uvicorn.Server]:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=port, log_level="warning"))
    threading.Thread(target=server.run, daemon=True).start()
    for _ in range(200):
        if server.started:
            break
        time.sleep(0.05)
    return f"http://127.0.0.1:{port}", server


def fresh(page, base: str, lang: str, text: str = "1") -> str:
    page.goto(f"{base}/")
    page.evaluate("""([lang, text]) => { localStorage.clear(); sessionStorage.clear();
        localStorage.setItem('lang', lang); localStorage.setItem('lp_welcomed', '1');
        localStorage.setItem('lp_device', 'own'); localStorage.setItem('lp_text', text);
        localStorage.setItem('lp_terms', JSON.stringify({v: TERMS_VERSION, at: 'pitch'})); }""", [lang, text])
    page.goto(f"{base}/")
    page.wait_for_url("**/?h=*")
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(600)
    return page.url


def open_sample(page, which: str) -> None:
    page.click(".home-samples-toggle")
    page.locator(".home-sample-btn").nth(SAMPLES[which]).click()
    # A genuine letter ends on Done (or "saved" once the family is linked); a scam on its red alert.
    page.wait_for_selector(".result-done, .sender-saved, .scam-alert", timeout=30000)
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(800)


def shot(page, name: str, full: bool = False) -> None:
    path = OUT / f"{name}.png"
    page.screenshot(path=str(path), full_page=full)
    print(path.relative_to(OUT.parent.parent.parent))


API = """async ([method, path, body, key]) => {
    const r = await fetch(path, {method, headers: {'Content-Type': 'application/json', 'X-Letterpal-Key': key},
                                 body: body ? JSON.stringify(body) : undefined});
    return r.status === 204 ? null : r.json(); }"""


def large(browser, base: str) -> None:
    """The HDB result at the largest text size (double), in Chinese and in English."""
    for lang in ("zh", "en"):
        ctx = browser.new_context(viewport=PHONE, device_scale_factor=2, reduced_motion="reduce")
        page = ctx.new_page()
        fresh(page, base, lang, "2")
        open_sample(page, "hdb")
        shot(page, f"{lang}-hdb-largest")
        ctx.close()


def family(browser, base: str) -> None:
    """The helper's side: Mdm Tan adds Priya, who opens her own link, takes on the HDB payment
    and reminds her. Then her Family tab shows who is on it."""
    ctx = browser.new_context(viewport=PHONE, device_scale_factor=2, reduced_motion="reduce")
    page = ctx.new_page()
    home = fresh(page, base, "en")
    hid = home.split("h=")[1].split("&")[0]
    open_sample(page, "hdb")
    page.goto(home)
    page.wait_for_load_state("networkidle")
    open_sample(page, "scam")
    call = lambda method, path, body=None, key=hid: page.evaluate(API, [method, path, body, key])  # noqa: E731
    call("PATCH", f"/api/households/{hid}", {"senior_name": "Mdm Tan"})
    code = call("POST", f"/api/households/{hid}/members", {"name": "Priya"})["code"]
    tasks = call("GET", f"/api/households/{hid}/tasks")["tasks"]
    pay = next(t for t in tasks if "1240" in str(t).replace(",", "") or "pay" in t.get("title", "").lower())
    call("PATCH", f"/api/tasks/{pay['id']}", {"claim": True}, code)
    call("PATCH", f"/api/tasks/{pay['id']}", {"remind": True}, code)

    helper = browser.new_context(viewport=PHONE, device_scale_factor=2, reduced_motion="reduce")
    hp = helper.new_page()
    hp.goto(f"{base}/")
    hp.evaluate("""() => { localStorage.clear(); localStorage.setItem('lang', 'en');
        localStorage.setItem('lp_welcomed', '1'); localStorage.setItem('lp_device', 'own');
        localStorage.setItem('lp_text', '1');
        localStorage.setItem('lp_terms', JSON.stringify({v: TERMS_VERSION, at: 'pitch'})); }""")
    hp.goto(f"{base}/?h={code}&v=family")
    hp.wait_for_load_state("networkidle")
    hp.wait_for_timeout(1200)
    close = hp.locator(".photo-prompt-close")
    if close.count():
        close.first.click()
        hp.wait_for_timeout(600)
    shot(hp, "en-helper")
    open_letter(hp, "Housing & Development Board")
    shot(hp, "en-helper-hdb")
    helper.close()

    page.goto(home + "&v=family")
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(1200)
    close_keep(page)
    open_letter(page, "Housing & Development Board")
    shot(page, "en-senior-reminded")

    # Priya pays and ticks the step; on Mdm Tan's phone the step shows who ticked it and when.
    call("PATCH", f"/api/tasks/{pay['id']}", {"status": "done"}, code)
    page.goto(home + "&v=family")
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(1000)
    close_keep(page)
    open_letter(page, "Housing & Development Board")
    shot(page, "en-senior-done")
    ctx.close()


def close_keep(page) -> None:
    """Close the "Keep your letters" card the senior's Family circle tab shows first."""
    close = page.locator(".keep-card .photo-prompt-close")
    if close.count():
        close.first.click()
        page.wait_for_timeout(600)


def open_letter(page, sender: str) -> None:
    """Open a letter from its row on the Family circle tab (not the "Do this next" card)."""
    row = page.locator(".letter-row", has_text=sender).first
    row.click()
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(1000)
    # It opens in place at the bottom of the list: bring it up under the To do / Done bar. The page
    # ends just below it, so add only the blank room that needs, after the card (the screenshot only).
    # The row is redrawn as an open card (.letter-card.is-row-open).
    page.locator(".letter-card.is-row-open", has_text=sender).first.evaluate("""e => {
        let box = e.parentElement;
        while (box && !/(auto|scroll)/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
        box = box || document.scrollingElement;
        const want = e.getBoundingClientRect().top - 150, room = box.scrollHeight - box.clientHeight - box.scrollTop;
        if (want > room) { const pad = document.createElement('div'); pad.style.height = `${want - room}px`; e.after(pad); }
        box.scrollTop += want; }""")
    page.wait_for_timeout(600)


def repeat(browser, base: str) -> None:
    """The card a reminder gets: scan November's HDB notice (letter 9) as a photo, then December's
    (the HDB sample), same reference number. Saves the card alone, for slide 5."""
    ctx = browser.new_context(viewport=PHONE, device_scale_factor=2, reduced_motion="reduce")
    page = ctx.new_page()
    fresh(page, base, "en")
    samples = Path(__file__).resolve().parent.parent / "samples"
    page.locator('input[type=file][accept="image/*"]').first.set_input_files(str(samples / "letter-9-hdb-arrears-nov.png"))
    page.wait_for_selector(".result-done, .sender-saved", timeout=30000)
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(800)
    # Home hides the sample buttons once a letter is in, so December's comes in as a photo too.
    page.goto(page.url.split("&")[0])
    page.wait_for_load_state("networkidle")
    page.locator('input[type=file][accept="image/*"]').first.set_input_files(str(samples / "letter-1-hdb-arrears.png"))
    page.wait_for_selector(".change-card", timeout=30000)
    page.wait_for_load_state("networkidle")
    card = page.locator(".change-card").first
    card.scroll_into_view_if_needed()
    page.wait_for_timeout(400)
    path = OUT / "en-repeat-card.png"
    card.screenshot(path=str(path))
    print(path.relative_to(OUT.parent.parent.parent))
    ctx.close()


def main() -> None:
    assert get_settings().fake_gemini, "must run in fake mode"
    OUT.mkdir(parents=True, exist_ok=True)
    base, server = serve()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel="chrome")
            for lang in ("en", "zh"):
                ctx = browser.new_context(viewport=PHONE, device_scale_factor=2, reduced_motion="reduce")
                page = ctx.new_page()
                home = fresh(page, base, lang)
                if lang == "en":
                    shot(page, "en-home")
                open_sample(page, "hdb")
                shot(page, f"{lang}-hdb")
                if lang == "en":  # the photo, with a band on the lines the amount and date came from
                    page.click(".todo-letter")
                    page.wait_for_timeout(1200)
                    shot(page, "en-on-letter")
                    page.keyboard.press("Escape")
                    page.wait_for_timeout(600)
                if lang == "en":
                    page.goto(home)
                    page.wait_for_load_state("networkidle")
                    page.wait_for_timeout(600)
                    open_sample(page, "scam")
                    shot(page, "en-scam")
                    page.goto(home + "&v=family")
                    page.wait_for_load_state("networkidle")
                    page.wait_for_timeout(1000)
                    close = page.locator(".keep-card .photo-prompt-close")
                    if close.count():
                        close.first.click()
                        page.wait_for_timeout(600)
                    shot(page, "en-family")
                ctx.close()
            large(browser, base)
            family(browser, base)
            repeat(browser, base)
            browser.close()
    finally:
        server.should_exit = True


if __name__ == "__main__":
    main()
