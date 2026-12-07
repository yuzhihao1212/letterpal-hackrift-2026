from fastapi.testclient import TestClient

from app.main import app


def test_health():
    r = TestClient(app).get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_index_served():
    r = TestClient(app).get("/")
    assert r.status_code == 200
    assert "Letterpal" in r.text


def test_security_headers_on_page_and_api():
    c = TestClient(app)
    page = c.get("/")
    assert "script-src 'self'" in page.headers["content-security-policy"]
    assert page.headers["referrer-policy"] == "no-referrer"
    # The home screen's live camera view needs camera access on our own page;
    # camera=() blocks getUserMedia before the browser ever asks.
    policy = page.headers["permissions-policy"]
    assert "camera=(self)" in policy and "geolocation=()" in policy
    api = c.post("/api/households")
    assert api.headers["cache-control"] == "no-store"


def test_json_logs_on_cloud_run(monkeypatch, capsys):
    import json
    import logging

    from app import logs
    monkeypatch.setenv("K_SERVICE", "letter-to-action")
    logs.setup()
    logging.getLogger("letter.test").info("step=read ms=10 ok")
    line = capsys.readouterr().err.strip().splitlines()[-1]
    assert json.loads(line) == {"severity": "INFO", "message": "step=read ms=10 ok", "logger": "letter.test"}
    monkeypatch.delenv("K_SERVICE")
    logs.setup()


def test_guide_and_terms_serve_the_app_page():
    # "/" is the app; the tour moved to /guide, and the terms and privacy notice live at /terms
    # and /privacy. All four are the same page (web/app.js picks the view from the path), with
    # the same headers.
    c = TestClient(app)
    home = c.get("/")
    for path in ("/guide", "/terms", "/privacy"):
        r = c.get(path)
        assert r.status_code == 200, path
        assert r.text == home.text, path
        assert r.headers["content-type"].startswith("text/html"), path
        assert "script-src 'self'" in r.headers["content-security-policy"], path
        assert r.headers["cache-control"] == "no-cache", path


def test_page_assets_load_from_any_path():
    # /guide and /terms would resolve relative paths against themselves; the page's own files
    # use absolute ones.
    html = TestClient(app).get("/guide").text
    for ref in ("/styles.css", "/app.js", "/player.js", "/voice.js", "/manifest.webmanifest"):
        assert f'"{ref}"' in html, ref
    c = TestClient(app)
    assert c.get("/app.js").status_code == 200
