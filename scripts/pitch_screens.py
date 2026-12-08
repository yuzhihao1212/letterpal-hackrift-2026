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


def fresh(page, base: str, lang: str) -> str:
    page.goto(f"{base}/")
    page.evaluate("""(lang) => { localStorage.clear(); sessionStorage.clear();
        localStorage.setItem('lang', lang); localStorage.setItem('lp_welcomed', '1');
        localStorage.setItem('lp_device', 'own'); localStorage.setItem('lp_text', '1');
        localStorage.setItem('lp_terms', JSON.stringify({v: TERMS_VERSION, at: 'pitch'})); }""", lang)
    page.goto(f"{base}/")
    page.wait_for_url("**/?h=*")
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(600)
    return page.url


def open_sample(page, which: str) -> None:
    page.click(".home-samples-toggle")
    page.locator(".home-sample-btn").nth(SAMPLES[which]).click()
    page.wait_for_selector(".result-done", timeout=20000)
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(800)


def shot(page, name: str, full: bool = False) -> None:
    path = OUT / f"{name}.png"
    page.screenshot(path=str(path), full_page=full)
    print(path.relative_to(OUT.parent.parent.parent))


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
            browser.close()
    finally:
        server.should_exit = True


if __name__ == "__main__":
    main()
