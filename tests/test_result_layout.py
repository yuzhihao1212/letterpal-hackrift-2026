"""The result page lays out at the largest text size (200%) and in Tamil, without spending.

Opens the HDB bill and the scam SMS from the home page's samples in fake mode (FAKE_GEMINI: every
step answers from the demo cache, no Gemini calls) and runs the layout test's checks on the result:
nothing runs off the screen, no English word splits over two lines (the sender's name included), and
every tap target is 44 px. It also checks that the dock's buttons show their whole label, and that
the sender row keeps the name beside the badge.

Needs Playwright and Google Chrome; skips without them.
"""
import pytest

from tests.test_layout import CHECK, base_url, browser  # noqa: F401  (pytest fixtures)

pytest.importorskip("playwright.sync_api")

SAMPLES = {"hdb": 0, "scam": 2}  # their place in the home page's samples row

# The dock's buttons sit inside the screen and none of their words is cut off.
DOCK = r"""() => {
  const vw = window.innerWidth, problems = [];
  for (const b of document.querySelectorAll('.app-dock .btn')) {
    const r = b.getBoundingClientRect();
    if (r.left < -1 || r.right > vw + 1) problems.push(`dock button off screen: ${b.textContent.trim()}`);
    for (const s of b.querySelectorAll('span')) {
      const q = s.getBoundingClientRect();
      if (s.scrollWidth > s.clientWidth + 1 || q.right > r.right - 4 || q.left < r.left + 4)
        problems.push(`dock label cut off: ${s.textContent.trim()}`);
    }
  }
  return problems;
}"""

# Sender row: the name starts to the right of the badge, level with it, and stays on screen.
SENDER = r"""() => {
  const row = document.querySelector('.sender-row');
  if (!row) return ['no sender row'];
  const a = row.querySelector('.sender-avatar').getBoundingClientRect();
  const n = row.querySelector('.sender-name').getBoundingClientRect();
  const problems = [];
  if (n.left < a.right) problems.push('the name runs under the badge');
  if (n.top > a.bottom) problems.push('the name dropped below the badge');
  if (n.right > window.innerWidth + 1) problems.push('the name runs off the screen');
  return problems;
}"""

CASES = [("en", "2", 320), ("ta", "1", 320), ("ta", "2", 320), ("en", "1", 1280)]


@pytest.mark.parametrize("sample", list(SAMPLES))
@pytest.mark.parametrize("lang,text,width", CASES, ids=["en-200-320", "ta-320", "ta-200-320", "en-1280"])
def test_result_page_lays_out(browser, base_url, monkeypatch, sample, lang, text, width):  # noqa: F811
    monkeypatch.setenv("FAKE_GEMINI", "true")
    context = browser.new_context(viewport={"width": width, "height": 800}, reduced_motion="reduce")
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    try:
        page.goto(f"{base_url}/")
        page.evaluate("""([lang, text]) => { localStorage.clear(); sessionStorage.clear();
            localStorage.setItem('lang', lang); localStorage.setItem('lp_welcomed', '1');
            localStorage.setItem('lp_device', 'own'); localStorage.setItem('lp_text', text);
            localStorage.setItem('lp_terms', JSON.stringify({v: TERMS_VERSION, at: 'test'})); }""", [lang, text])
        page.goto(f"{base_url}/")
        page.wait_for_url("**/?h=*")
        page.wait_for_load_state("networkidle")
        page.click(".home-samples-toggle")
        page.locator(".home-sample-btn").nth(SAMPLES[sample]).click()
        page.wait_for_selector(".sender-saved, .result-done", timeout=20000)
        page.wait_for_load_state("networkidle")
        page.wait_for_timeout(300)
        # The laptop's photo is a button the picture fills edge to edge: no words to keep clear.
        problems = [x for x in page.evaluate(CHECK) if not x.startswith("label touches the edge: button.photo-open")]
        problems += page.evaluate(DOCK)
        if sample != "scam":  # a scam has no sender row: the warning leads
            problems += page.evaluate(SENDER)
        # A scam's plan never has `sections`, so its explanation shows as a paragraph.
        if sample == "scam" and not page.evaluate(ABOUT)["paragraph"]:
            problems.append("no explanation paragraph in About this letter")
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
    assert not problems, "\n".join(problems)


# Phase 2: a plan with `sections` shows three labelled rows in About this letter instead of the
# paragraph. Stand-in text written for this test (not model output), in a copy of the demo cache.
HDB_KEY = "61e0d6392c"  # the HDB bill's demo cache entry (prefix)
STAND_IN = {
    "en": {"how_to_pay": "Pay by AXS, internet banking or at any HDB Branch. Quote HDB/AR/2026/0481273.",
           "if_ignored": "HDB may take further action under the terms of your housing loan.",
           "if_hard": "Talk to your HDB Branch about a payment plan. ComCare may help, and the agency decides."},
    "ta": {"how_to_pay": "AXS, இணைய வங்கி அல்லது HDB கிளையில் பணம் கட்டலாம். HDB/AR/2026/0481273 என்ற எண்ணைக் குறிப்பிடுங்கள்.",
           "if_ignored": "உங்கள் வீட்டுக் கடன் விதிகளின்படி HDB மேல் நடவடிக்கை எடுக்கலாம்.",
           "if_hard": "கட்டணத் திட்டம் பற்றி உங்கள் HDB கிளையிடம் பேசுங்கள். ComCare உதவக்கூடும்; நிறுவனம் முடிவு செய்யும்."},
}


@pytest.fixture
def cache_with_sections(tmp_path, monkeypatch):
    import json
    import shutil

    from app import demo_cache

    for f in demo_cache.CACHE_DIR.glob("*.json"):
        shutil.copy(f, tmp_path / f.name)
    path = next(tmp_path.glob(f"{HDB_KEY}*.json"))
    entry = json.loads(path.read_text(encoding="utf-8"))
    for lang, rows in STAND_IN.items():
        entry["plans"][lang]["plan"]["sections"] = rows
    path.write_text(json.dumps(entry, ensure_ascii=False), encoding="utf-8")
    monkeypatch.setattr(demo_cache, "CACHE_DIR", tmp_path)


ABOUT = r"""() => ({
  rows: [...document.querySelectorAll('.about-card .about-row .about-label')].map((n) => n.textContent),
  paragraph: !!document.querySelector('.about-card .about-text'),
})"""


@pytest.mark.parametrize("lang,text,width", [("en", "2", 320), ("ta", "1", 320), ("ta", "2", 320)],
                         ids=["en-200-320", "ta-320", "ta-200-320"])
def test_section_rows_lay_out(browser, base_url, monkeypatch, cache_with_sections, lang, text, width):  # noqa: F811
    monkeypatch.setenv("FAKE_GEMINI", "true")
    context = browser.new_context(viewport={"width": width, "height": 800}, reduced_motion="reduce")
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    try:
        page.goto(f"{base_url}/")
        page.evaluate("""([lang, text]) => { localStorage.clear(); sessionStorage.clear();
            localStorage.setItem('lang', lang); localStorage.setItem('lp_welcomed', '1');
            localStorage.setItem('lp_device', 'own'); localStorage.setItem('lp_text', text);
            localStorage.setItem('lp_terms', JSON.stringify({v: TERMS_VERSION, at: 'test'})); }""", [lang, text])
        page.goto(f"{base_url}/")
        page.wait_for_url("**/?h=*")
        page.wait_for_load_state("networkidle")
        page.click(".home-samples-toggle")
        page.locator(".home-sample-btn").nth(SAMPLES["hdb"]).click()
        page.wait_for_selector(".sender-saved, .result-done", timeout=20000)
        page.wait_for_load_state("networkidle")
        page.wait_for_timeout(300)
        for summary in page.locator(".result-fold summary").all():  # About this letter starts folded
            summary.click()
        about = page.evaluate(ABOUT)
        problems = [x for x in page.evaluate(CHECK) if not x.startswith("label touches the edge: button.photo-open")]
        problems += page.evaluate(DOCK) + page.evaluate(SENDER)
        labels = page.evaluate("() => [t('reference'), t('howToPay'), t('ifIgnored'), t('ifHard')]")
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
    assert about == {"rows": labels, "paragraph": False}
    assert not problems, "\n".join(problems)
