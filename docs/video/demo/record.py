"""Records the demo video's app scenes in fake mode: no Gemini, Vision or TTS calls.

    PYTHONPATH=. .venv/bin/python docs/video/demo/record.py [take ...]     # from the repo root
    LP_LANG=en PYTHONPATH=. .venv/bin/python docs/video/demo/record.py      # senior in English, to takes-en/

Each take drives the app at phone size in headless Chrome and saves every screen frame with its
time (Chrome's screencast), plus named marks: takes/<take>/<phone>/f-NNNNN.jpg and meta.json
{frames: [[t, file]], marks: {name: t}, dur}. t is seconds from the take's start. A tap shows a
soft ripple where the finger lands. Every answer comes from the saved demo results in samples/cache.
"""
import os

os.environ.update({"FAKE_GEMINI": "true", "GEMINI_API_KEY": "", "STORE": "memory"})

import base64  # noqa: E402
import json  # noqa: E402
import shutil  # noqa: E402
import sys  # noqa: E402
import time  # noqa: E402
from pathlib import Path  # noqa: E402

from playwright.sync_api import sync_playwright  # noqa: E402

from scripts.pitch_screens import API, PHONE, serve  # noqa: E402

ROOT = Path(__file__).resolve().parents[3]
SAMPLES = ROOT / "samples"
# The senior's language: Chinese for the film, English for the README GIFs (scripts/make_gifs.sh).
LANG = os.environ.get("LP_LANG", "zh")
TAKES = Path(__file__).resolve().parent / ("takes" if LANG == "zh" else f"takes-{LANG}")
ASK = {"zh": "就这封信提问", "en": "Ask about this letter"}
DONE = {"zh": "完成", "en": "Done"}

# A ripple where a finger touches, and a smooth scroll helper. Headless Chrome draws no pointer.
TOUCH = """
(() => {
  const st = document.createElement('style');
  st.textContent = `@keyframes __tap{0%{transform:translate(-50%,-50%) scale(.35);opacity:.55}
    100%{transform:translate(-50%,-50%) scale(1);opacity:0}}
    .__tap{position:fixed;width:64px;height:64px;border-radius:50%;pointer-events:none;z-index:2147483647;
    background:rgba(23,24,27,.28);box-shadow:0 0 0 2px rgba(255,255,255,.7) inset;animation:__tap .6s ease-out forwards}`;
  const add = () => document.documentElement.appendChild(st);
  if (document.documentElement) add(); else document.addEventListener('DOMContentLoaded', add);
  addEventListener('pointerdown', (e) => {
    const d = document.createElement('div'); d.className = '__tap';
    d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px';
    document.documentElement.appendChild(d); setTimeout(() => d.remove(), 700);
  }, true);
})();
"""

SETUP = """([lang, text]) => { localStorage.clear(); sessionStorage.clear();
    localStorage.setItem('lang', lang); localStorage.setItem('lp_welcomed', '1');
    localStorage.setItem('lp_device', 'own'); localStorage.setItem('lp_text', text);
    localStorage.setItem('lp_terms', JSON.stringify({v: TERMS_VERSION, at: 'demo'})); }"""


class Cam:
    """Chrome's screencast of one page: every new frame, with its time from the take's start."""

    def __init__(self, ctx, page, out: Path, t0: float):
        self.out, self.t0, self.frames = out, t0, []
        out.mkdir(parents=True, exist_ok=True)
        self.cdp = ctx.new_cdp_session(page)
        self.cdp.on("Page.screencastFrame", self._frame)
        self.cdp.send("Page.startScreencast", {"format": "jpeg", "quality": 92,
                                               "maxWidth": PHONE["width"] * 2, "maxHeight": PHONE["height"] * 2})

    def _frame(self, ev):
        t = time.monotonic() - self.t0
        name = f"f-{len(self.frames):05d}.jpg"
        (self.out / name).write_bytes(base64.b64decode(ev["data"]))
        self.frames.append([round(t, 3), name])
        try:
            self.cdp.send("Page.screencastFrameAck", {"sessionId": ev["sessionId"]})
        except Exception:  # noqa: BLE001 - the page may be closing
            pass

    def stop(self):
        try:
            self.cdp.send("Page.stopScreencast")
        except Exception:  # noqa: BLE001
            pass


class Take:
    """One scene: one or two phones recorded side by side on a shared clock, plus marks."""

    def __init__(self, browser, name: str):
        self.browser, self.name = browser, name
        self.dir = TAKES / name
        shutil.rmtree(self.dir, ignore_errors=True)
        self.dir.mkdir(parents=True)
        self.t0 = None
        self.marks, self.cams, self.ctxs = {}, {}, []

    def phone(self, base: str, lang: str, text: str = "1"):
        ctx = self.browser.new_context(viewport=PHONE, device_scale_factor=2, has_touch=False,
                                       reduced_motion="no-preference", locale="en-SG")
        ctx.add_init_script(TOUCH)
        page = ctx.new_page()
        page.goto(f"{base}/")
        page.evaluate(SETUP, [lang, text])
        self.ctxs.append(ctx)
        return page

    def start(self, **pages):
        self.t0 = time.monotonic()
        for key, page in pages.items():
            self.cams[key] = Cam(page.context, page, self.dir / key, self.t0)
        self.wait(None, 0.3)

    def mark(self, name: str):
        self.marks[name] = round(time.monotonic() - self.t0, 3)
        print(f"  {self.name}: {name} at {self.marks[name]:.1f} s")

    def wait(self, page, s: float):
        # Sleep while letting Playwright deliver screencast frames.
        end = time.monotonic() + s
        any_page = page or self._any_page()
        while time.monotonic() < end:
            any_page.wait_for_timeout(min(50, max(1, int((end - time.monotonic()) * 1000))))

    def _any_page(self):
        for ctx in self.ctxs:
            if ctx.pages:
                return ctx.pages[0]
        raise RuntimeError("no page")

    def save(self):
        self.wait(None, 0.4)
        dur = round(time.monotonic() - self.t0, 3)
        for key, cam in self.cams.items():
            cam.stop()
            (self.dir / key / "meta.json").write_text(json.dumps({"frames": cam.frames, "dur": dur}))
        (self.dir / "marks.json").write_text(json.dumps({"marks": self.marks, "dur": dur, "phones": list(self.cams)}))
        print(f"  {self.name}: {dur:.1f} s, " + ", ".join(f"{k} {len(c.frames)} frames" for k, c in self.cams.items()))
        for ctx in self.ctxs:
            ctx.close()


def tap(take: Take, page, locator, pause: float = 0.35):
    """Move to the element, pause like a finger would, then tap it (the ripple shows)."""
    locator.scroll_into_view_if_needed()
    box = locator.bounding_box()
    page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
    take.wait(page, pause)
    locator.click()


def scroll_to(take: Take, page, locator, block: str = "center", settle: float = 0.9):
    locator.evaluate(f"e => e.scrollIntoView({{behavior: 'smooth', block: '{block}'}})")
    take.wait(page, settle)


def upload(take: Take, page, file: Path):
    """Tap the camera, then hand over the picture, as the phone's camera would. The tap is drawn
    only (a ripple): headless Chrome has no camera to open."""
    button = page.locator(".home-target-btn").first
    if button.count() and button.is_visible():
        box = button.bounding_box()
        x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
        page.mouse.move(x, y)
        take.wait(page, 0.35)
        page.evaluate("([x, y]) => dispatchEvent(new PointerEvent('pointerdown', {clientX: x, clientY: y}))", [x, y])
        take.wait(page, 0.5)
    page.locator("input[type=file][accept='image/*']").first.set_input_files(str(file))


def home(page, base: str):
    page.goto(f"{base}/")
    page.wait_for_url("**/?h=*")
    page.wait_for_load_state("networkidle")
    return page.url


def wait_result(page):
    page.wait_for_selector(".result-done, .sender-saved, .scam-alert", timeout=30000)
    page.wait_for_load_state("networkidle")


# ------------------------------------------------------------------ takes

def take_zh(browser, base):
    """Snap it, Hear it, Check it: Mdm Tan's phone in Chinese with December's HDB letter."""
    take = Take(browser, "zh")
    page = take.phone(base, LANG)
    home(page, base)
    page.wait_for_timeout(800)
    take.start(tan=page)
    take.mark("snap")
    take.wait(page, 2.2)
    upload(take, page, SAMPLES / "letter-1-hdb-arrears.png")
    take.mark("snapped")
    wait_result(page)
    take.wait(page, 1.0)
    take.mark("hear")
    take.wait(page, 1.6)
    listen = page.locator(".dock-main").first
    tap(take, page, listen)
    take.mark("listen")
    take.wait(page, 2.5)
    take.mark("ask")
    tap(take, page, page.get_by_text(ASK[LANG]).first)
    take.wait(page, 0.8)
    chip = page.locator(".chip.ask-q").first
    scroll_to(take, page, chip)
    take.wait(page, 0.6)
    tap(take, page, chip)
    page.wait_for_selector(".answer-a", timeout=30000)
    take.wait(page, 0.3)
    scroll_to(take, page, page.locator(".answer-a").first)
    take.wait(page, 3.0)
    take.mark("check")
    page.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})")
    take.wait(page, 1.2)
    btn = page.locator(".todo-letter").first
    scroll_to(take, page, btn)
    take.wait(page, 0.6)
    tap(take, page, btn)
    take.mark("on_letter")
    take.wait(page, 6.0)
    take.mark("end")
    take.save()


def take_share(browser, base):
    """Share it: Mdm Tan shows a code, Priya types it, Mdm Tan taps Allow, then Priya takes the
    payment and ticks it, and Mdm Tan's phone shows it done."""
    take = Take(browser, "share")
    tan = take.phone(base, LANG)
    url = home(tan, base)
    hid = url.split("h=")[1].split("&")[0]
    tan.evaluate(API, ["PATCH", f"/api/households/{hid}", {"senior_name": "Mdm Tan"}, hid])
    tan.locator("input[type=file][accept='image/*']").first.set_input_files(str(SAMPLES / "letter-1-hdb-arrears.png"))
    wait_result(tan)
    tan.wait_for_timeout(800)

    priya = take.phone(base, "en")
    priya.goto(f"{base}/join")
    priya.wait_for_load_state("networkidle")
    priya.wait_for_timeout(600)

    take.start(tan=tan, priya=priya)
    take.mark("share")
    take.wait(tan, 1.2)
    tap(take, tan, tan.locator(".dock-send").first)
    tan.wait_for_selector(".join-digit", timeout=10000)
    take.wait(tan, 1.0)
    code = "".join(tan.locator(".join-digit").all_inner_texts())
    take.mark("code")
    tap(take, priya, priya.locator("#join-code"))
    for d in code:
        priya.keyboard.type(d)
        take.wait(priya, 0.3)
    tap(take, priya, priya.locator("#join-name"))
    priya.keyboard.type("Priya", delay=90)
    take.wait(priya, 0.4)
    tap(take, priya, priya.locator(".join-form button[type=submit]"))
    tan.wait_for_selector(".join-request", timeout=20000)
    take.wait(tan, 1.2)
    take.mark("allow")
    tap(take, tan, tan.locator(".join-request .btn.primary").first)
    take.wait(tan, 0.6)
    tap(take, tan, tan.locator(".sheet .btn.primary, button", has_text=DONE[LANG]).last)
    priya.wait_for_selector(".next-tick", timeout=20000)
    take.wait(priya, 0.8)
    close = priya.locator(".photo-prompt-close")
    if close.count() and close.first.is_visible():
        tap(take, priya, close.first)
        take.wait(priya, 0.8)
    take.mark("claim")
    row = priya.locator(".letter-row", has_text="Housing").first
    scroll_to(take, priya, row, block="start")
    tap(take, priya, row)
    take.wait(priya, 1.2)
    claim = priya.locator("button:visible", has_text="I'll do it").first
    scroll_to(take, priya, claim)
    tap(take, priya, claim)
    take.wait(priya, 1.8)
    take.mark("tick")
    tick = priya.locator(".letter-card.is-row-open .task-check, .letter-card.is-row-open [role=checkbox], .letter-card.is-row-open input[type=checkbox]").first
    if not tick.count():
        priya.evaluate("window.scrollTo({top: 0, behavior: 'smooth'})")
        take.wait(priya, 0.8)
        tick = priya.locator(".next-tick").first
    tap(take, priya, tick)
    take.wait(priya, 1.5)
    take.wait(priya, 4.5)  # the tick saves once its undo window has passed
    tan.goto(f"{base}/?h={hid}&v=family")
    tan.wait_for_load_state("networkidle")
    take.wait(tan, 0.6)
    close = tan.locator(".photo-prompt-close")
    if close.count() and close.first.is_visible():
        close.first.click()
        take.wait(tan, 0.5)
    row = tan.locator(".letter-row", has_text="Housing").first
    scroll_to(take, tan, row, block="start", settle=0.6)
    tap(take, tan, row)
    take.wait(tan, 0.8)
    take.mark("ticked")
    take.wait(tan, 4.0)
    take.mark("end")
    take.save()


def take_repeat(browser, base):
    """Remember it: November's HDB notice is already in; December's comes in and shows what changed."""
    take = Take(browser, "repeat")
    page = take.phone(base, LANG)
    url = home(page, base)
    page.locator("input[type=file][accept='image/*']").first.set_input_files(str(SAMPLES / "letter-9-hdb-arrears-nov.png"))
    wait_result(page)
    page.goto(url.split("&")[0])
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(800)
    take.start(tan=page)
    take.mark("repeat")
    take.wait(page, 1.5)
    upload(take, page, SAMPLES / "letter-1-hdb-arrears.png")
    page.wait_for_selector(".change-card", timeout=30000)
    page.wait_for_load_state("networkidle")
    take.wait(page, 0.6)
    scroll_to(take, page, page.locator(".change-card").first)
    take.mark("card")
    take.wait(page, 7.0)
    take.mark("end")
    take.save()


def take_scam(browser, base):
    """Spot a scam: the fake MAS text, then the red alert and the 1799 button."""
    take = Take(browser, "scam")
    page = take.phone(base, LANG)
    home(page, base)
    page.wait_for_timeout(800)
    take.start(tan=page)
    take.mark("scam")
    take.wait(page, 1.5)
    upload(take, page, SAMPLES / "letter-3-mas-scam-sms.png")
    page.wait_for_selector(".scam-alert", timeout=30000)
    page.wait_for_load_state("networkidle")
    take.mark("alert")
    take.wait(page, 5.0)
    call = page.locator("a[href^='tel:'], .call-1799").first
    if call.count():
        scroll_to(take, page, call)
        page.mouse.move(*(lambda b: (b["x"] + b["width"] / 2, b["y"] + b["height"] / 2))(call.bounding_box()))
        take.mark("call")
    take.wait(page, 7.0)
    take.mark("end")
    take.save()


ALL = {"zh": take_zh, "share": take_share, "repeat": take_repeat, "scam": take_scam}


def main() -> None:
    names = sys.argv[1:] or list(ALL)
    base, server = serve()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(channel="chrome")
            for n in names:
                print(n)
                ALL[n](browser, base)
            browser.close()
    finally:
        server.should_exit = True


if __name__ == "__main__":
    main()
