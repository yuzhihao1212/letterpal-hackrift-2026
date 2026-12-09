"""The sender badge shows a kind icon (hospital, HDB, CPF…) only for a clear scam check.

Runs senderKind from web/app.js in the browser on every sender name the saved results hold, and
opens two demo samples in fake mode (FAKE_GEMINI: no Gemini calls) to check the badge on the
result. Needs Playwright and Google Chrome; skips without them.
"""
import pytest

from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)

pytest.importorskip("playwright.sync_api")

# Sender names and letter types as the read step returned them in saved eval runs.
NAMES = [
    ("NORTHVIEW GENERAL HOSPITAL", "bill", "hospital"),
    ("Northview Polyclinic", "sms", "sms"),
    ("HOUSING & DEVELOPMENT BOARD", "reminder", "hdb"),
    ("Central Provident Fund Board", "notice", "cpf"),
    ("中央公积金局", "notice", "cpf"),
    ("INLAND REVENUE AUTHORITY OF SINGAPORE", "bill", "tax"),
    ("Green Valley Town Council", "notice", "townCouncil"),
    ("绿谷市镇理事会", "reminder", "townCouncil"),
    ("CITYLIGHT UTILITIES PTE LTD", "bill", "utilities"),
    ("MINISTRY OF FINANCE", "notice", "government"),
    ("gov.sg", "sms", "sms"),
    ("Mr Tan Ah Kow", "other", None),
    ("", "other", None),
]


def _open(browser, base_url, monkeypatch, index):  # noqa: F811
    monkeypatch.setenv("FAKE_GEMINI", "true")
    context = browser.new_context(viewport={"width": 390, "height": 800}, reduced_motion="reduce")
    page = context.new_page()
    page.goto(f"{base_url}/")
    page.evaluate("""() => { localStorage.clear(); sessionStorage.clear();
        localStorage.setItem('lang', 'en'); localStorage.setItem('lp_welcomed', '1');
        localStorage.setItem('lp_device', 'own'); localStorage.setItem('lp_text', '1');
        localStorage.setItem('lp_terms', JSON.stringify({v: TERMS_VERSION, at: 'test'})); }""")
    page.goto(f"{base_url}/")
    page.wait_for_url("**/?h=*")
    page.wait_for_load_state("networkidle")
    if index is not None:
        page.click(".home-samples-toggle")
        page.locator(".home-sample-btn").nth(index).click()
        page.wait_for_selector(".sender-saved, .result-done", timeout=20000)
    return context, page


def test_sender_kind_from_the_name(browser, base_url, monkeypatch):  # noqa: F811
    context, page = _open(browser, base_url, monkeypatch, None)
    try:
        got = page.evaluate("(rows) => rows.map(([n, t]) => senderKind(n, t))", [[n, t] for n, t, _ in NAMES])
    finally:
        context.close()
    assert got == [k for _, _, k in NAMES]


@pytest.mark.parametrize("index,kind", [(0, "hdb"), (1, "hospital")], ids=["hdb", "hospital"])
def test_clear_letter_shows_its_kind_icon(browser, base_url, monkeypatch, index, kind):  # noqa: F811
    context, page = _open(browser, base_url, monkeypatch, index)
    try:
        badge = page.evaluate("""() => { const b = document.querySelector('.sender-avatar');
            return b && {kind: b.dataset.kind || null, icon: !!b.querySelector('svg.duo'), text: b.textContent.trim(),
                          check: !!document.querySelector('.sender-check svg.duo')}; }""")
    finally:
        context.close()
    assert badge == {"kind": kind, "icon": True, "text": "", "check": True}


def test_scam_has_no_badge(browser, base_url, monkeypatch):  # noqa: F811
    context, page = _open(browser, base_url, monkeypatch, 2)
    try:
        assert page.locator(".sender-avatar").count() == 0
    finally:
        context.close()
