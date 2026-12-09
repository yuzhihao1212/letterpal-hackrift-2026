"""Every entry screen lays out at phone, tablet, laptop and very wide widths.

On 6 Dec the start page's button and terms line were squeezed to a few pixels on windows
about 1500 px and wider: a max-width on the dock plus the page's side padding left no room,
and "Agree and continue" broke one letter per line. A check at one laptop width missed it.
This opens each screen in headless Chrome at seven widths and fails when:

- the page scrolls sideways, or a visible control or text block runs off the screen;
- a word breaks across lines (English pages only; Chinese and Tamil wrap anywhere);
- a button is narrower or shorter than a 44 px tap target (24 px for the guide's tour dots).

English also runs at the largest text size (200%) on a small phone and a laptop, Tamil on the
small phone; a button's words must also stay clear of its border.

Needs Playwright and Google Chrome (`pip install -r requirements-dev.txt`); skips without them.
It makes no Gemini calls: none of these screens reads a letter.
"""
import socket
import threading
import time

import pytest

sync_api = pytest.importorskip("playwright.sync_api")

VIEWPORTS = [(320, 640), (375, 812), (768, 1024), (1024, 768), (1280, 800), (1600, 900), (2560, 1440)]

# Runs in the page; returns a list of problems as strings.
CHECK = r"""
() => {
  const problems = [];
  const vw = window.innerWidth;
  const shown = (n) => {
    if (n.closest('[aria-hidden="true"], [hidden], .sr-only')) return false;
    const cs = getComputedStyle(n);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
    const r = n.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const name = (n) => (n.tagName.toLowerCase() + (n.className && typeof n.className === "string" ? "." + n.className.trim().split(/\s+/).join(".") : "") +
    ' "' + (n.textContent || "").trim().slice(0, 30) + '"');

  const sw = document.scrollingElement.scrollWidth;
  if (sw > vw + 1) problems.push(`page scrolls sideways: ${sw}px wide in a ${vw}px window`);

  const blocks = [...document.querySelectorAll("#app a, #app button, #app h1, #app h2, #app h3, #app p, #app label, #app li")].filter(shown);
  for (const n of blocks) {
    const r = n.getBoundingClientRect();
    if (r.right > vw + 1 || r.left < -1) problems.push(`off screen (${Math.round(r.left)}..${Math.round(r.right)}): ${name(n)}`);
  }

  // 44 px everywhere, except the guide's tour dots: a second way to move through a page that also
  // scrolls, held to the WCAG 2.5.8 minimum of 24 px (they are 44 x 30; see docs/decision-log.md).
  for (const n of blocks.filter((n) => n.matches("button, a.btn, a.guide-btn"))) {
    const r = n.getBoundingClientRect();
    const min = n.matches(".tour-dot") ? 24 : 44;
    if (r.width < min || r.height < min) problems.push(`tap target ${Math.round(r.width)}x${Math.round(r.height)}: ${name(n)}`);
    // Its words must stay inside, clear of the border.
    for (const c of n.children) {
      if (!shown(c) || c.matches("svg")) continue;
      const q = c.getBoundingClientRect();
      if (q.right > r.right - 4 || q.left < r.left + 4) problems.push(`label touches the edge: ${name(n)}`);
    }
  }

  // A word split over two lines, in any visible text on the screen. Only on English text: other
  // scripts may wrap anywhere.
  const words = /[A-Za-z][A-Za-z'’]{1,19}/g;
  const walker = document.createTreeWalker(document.getElementById("app"), NodeFilter.SHOW_TEXT);
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    const n = t.parentElement;
    if (!n || !shown(n)) continue;
    const langOf = (n.closest("[lang]") || document.documentElement).getAttribute("lang") || "";
    if (!langOf.startsWith("en")) continue;
    if (/@|:\/\//.test(t.data)) continue; // an email or web address has no spaces, so it may wrap anywhere
    for (const m of t.data.matchAll(words)) {
      const range = document.createRange();
      range.setStart(t, m.index);
      range.setEnd(t, m.index + m[0].length);
      const tops = new Set([...range.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top)));
      if (tops.size > 1) { problems.push(`"${m[0]}" breaks across lines in ${name(n)}`); break; }
    }
  }
  return [...new Set(problems)];
}
"""


# The soft step between setup stages (softStep) and Pal packing the choices at the end of setup
# (readyPal) have finished: measure after them.
SETTLED = ("() => !document.getAnimations().some((a) => a.id === 'soft-step' || a.id === 'ready-pal')"
           " && !softBusy && !document.querySelector('.ready')")


def _free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


@pytest.fixture(scope="module")
def base_url():
    import uvicorn

    from app.main import app

    port = _free_port()
    server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=port, log_level="warning"))
    thread = threading.Thread(target=server.run, daemon=True)
    thread.start()
    for _ in range(100):
        if server.started:
            break
        time.sleep(0.05)
    yield f"http://127.0.0.1:{port}"
    server.should_exit = True
    thread.join(timeout=5)


@pytest.fixture(scope="module")
def browser():
    with sync_api.sync_playwright() as pw:
        try:
            b = pw.chromium.launch(channel="chrome")
        except Exception as e:  # no Google Chrome here
            pytest.skip(f"Google Chrome not available for Playwright: {e}")
        yield b
        b.close()


def _screens(page, base: str, lang: str, text: str = "1"):
    """Opens each entry screen in turn; yields its name once it has settled."""
    def settle():
        page.wait_for_load_state("networkidle")
        page.wait_for_function(SETTLED)
        page.wait_for_timeout(250)

    page.goto(f"{base}/")
    page.evaluate("""([lang, text]) => { localStorage.clear(); sessionStorage.clear();
                    localStorage.setItem('lang', lang); localStorage.setItem('lp_welcomed', '1');
                    if (text !== '1') localStorage.setItem('lp_text', text); }""", [lang, text])
    page.goto(f"{base}/"); settle(); yield "welcome"
    # Each setup step needs the one before it: a language for the agree page, the terms for the rest.
    page.evaluate("sessionStorage.setItem('lp_lang_picked', '1')")
    page.goto(f"{base}/?setup=1"); settle(); yield "setup step 1"
    page.evaluate("sessionStorage.setItem('lp_terms', JSON.stringify({v: TERMS_VERSION, at: 'test'}))")
    for step in (2, 3):
        page.goto(f"{base}/?setup={step}"); settle(); yield f"setup step {step}"
    page.goto(f"{base}/terms"); settle(); yield "terms"
    page.evaluate("""() => { localStorage.setItem('lp_terms', sessionStorage.getItem('lp_terms'));
                     localStorage.setItem('lp_device', 'own'); }""")
    page.goto(f"{base}/"); settle()
    page.wait_for_url("**/?h=*"); settle(); yield "home"
    home = page.url
    page.goto(home + "&v=family"); settle(); yield "family"
    page.goto(home + "&v=settings"); settle(); yield "settings"
    if lang == "en":
        page.goto(f"{base}/guide"); settle(); yield "guide"


# (language, text size): Tamil has the longest words; "2" is the largest text size (200%).
CASES = [("en", "1"), ("ta", "1"), ("en", "2"), ("ta", "2")]


@pytest.mark.parametrize("width,height", VIEWPORTS, ids=[f"{w}x{h}" for w, h in VIEWPORTS])
@pytest.mark.parametrize("lang,text", CASES, ids=["en", "ta", "en-200", "ta-200"])
def test_entry_screens_lay_out(browser, base_url, width, height, lang, text):
    if lang == "ta" and width not in (320, 1600):
        pytest.skip("Tamil, the longest words, is checked at the narrowest and a wide width")
    if text != "1" and width not in ((320, 1280) if lang == "en" else (320,)):
        pytest.skip("The largest text size: English on a small phone and a laptop, Tamil on the small phone")
    context = browser.new_context(viewport={"width": width, "height": height})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    found = {}
    try:
        for screen in _screens(page, base_url, lang, text):
            problems = page.evaluate(CHECK)
            if problems:
                found[screen] = problems
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
    assert not found, "\n".join(f"{s}: {p}" for s, ps in found.items() for p in ps)


@pytest.mark.parametrize("motion", ["no-preference", "reduce"])
def test_setup_double_tap_moves_one_step(browser, base_url, motion):
    """A second tap while a setup step moves does nothing, and focus lands on the new question."""
    context = browser.new_context(viewport={"width": 375, "height": 812}, reduced_motion=motion)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))

    def tap_twice(selector):
        box = page.locator(selector).first.bounding_box()
        x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
        page.mouse.click(x, y)
        page.wait_for_timeout(60)
        page.mouse.click(x, y)
        page.wait_for_function(SETTLED)
        return page.evaluate("[location.search, document.activeElement.tagName]")

    try:
        page.goto(f"{base_url}/")
        page.evaluate("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('lang', 'en')")
        page.goto(f"{base_url}/")
        page.wait_for_function(SETTLED)
        assert tap_twice(".setup-lang") == ["?setup=1", "H1"]
        page.evaluate("sessionStorage.setItem('lp_terms', JSON.stringify({v: TERMS_VERSION, at: 'test'}))")
        page.goto(f"{base_url}/?setup=2")
        page.wait_for_function(SETTLED)
        assert tap_twice(".dock-main") == ["?setup=3", "H1"]
        assert tap_twice(".header-back") == ["?setup=2", "H1"]
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def _at_last_setup_step(page, base_url):
    page.goto(f"{base_url}/")
    page.evaluate("""() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('lang', 'en');
                     localStorage.setItem('lp_welcomed', '1'); sessionStorage.setItem('lp_lang_picked', '1');
                     sessionStorage.setItem('lp_text', '1.3');  // what the size step saves on a first visit
                     sessionStorage.setItem('lp_terms', JSON.stringify({v: TERMS_VERSION, at: 'test'})); }""")
    page.goto(f"{base_url}/?setup=3")
    page.wait_for_function(SETTLED)


@pytest.mark.parametrize("motion", ["no-preference", "reduce"])
@pytest.mark.parametrize("width,height", [(375, 812), (1280, 800)], ids=["phone", "laptop"])
def test_setup_ends_with_a_ready_checklist(browser, base_url, motion, width, height):
    """The last setup answer shows the getting-ready checklist (the choices, then "Opening your
    letters"), then Home, with focus and one announcement only once it has finished."""
    context = browser.new_context(viewport={"width": width, "height": height}, reduced_motion=motion)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    try:
        _at_last_setup_step(page, base_url)
        page.click(".setup-choice")
        page.wait_for_selector(".ready")
        assert page.locator(".ready-line").all_inner_texts() == [
            "Language: English", "Large text", "Remembering this phone", "Opening your letters"]
        page.wait_for_function(SETTLED, timeout=8000)
        page.wait_for_function("() => document.querySelector('[role=\"status\"]').textContent !== ''")  # announce() waits 60 ms
        state = page.evaluate("""() => [/[?&]h=/.test(location.search), document.activeElement.tagName,
                                 document.querySelector('[role="status"]').textContent, document.getElementById('app').inert]""")
        assert state == [True, "H1", "Letterpal is ready", False]
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"


def test_setup_ready_pal_waits_and_retries(browser, base_url):
    """If the household can't be made, Pal stops with Try again instead of moving on."""
    context = browser.new_context(viewport={"width": 375, "height": 812})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    down = lambda route: (route.fulfill(status=503, content_type="application/json", body='{"detail": "down"}')
                          if route.request.method == "POST" else route.continue_())
    try:
        _at_last_setup_step(page, base_url)
        page.route("**/api/households", down)
        page.click(".setup-choice")
        page.wait_for_selector(".ready-fail:not([hidden])", timeout=8000)
        assert page.evaluate("document.activeElement.textContent") == "Try again"
        assert not page.evaluate("/[?&]h=/.test(location.search)")
        page.unroute("**/api/households", down)
        page.keyboard.press("Enter")
        page.wait_for_function(SETTLED, timeout=8000)
        assert page.evaluate("[/[?&]h=/.test(location.search), document.activeElement.tagName]") == [True, "H1"]
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
