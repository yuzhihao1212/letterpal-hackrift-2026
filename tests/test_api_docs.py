"""The API explorer (/docs, /redoc, /openapi.json) is off unless API_DOCS is on, so the live app
doesn't publish a map of every route. The routes all need a key; the map just helps a prober."""
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import app, docs_options


def test_docs_are_off_in_the_app():
    c = TestClient(app)
    for path in ("/docs", "/redoc", "/openapi.json"):
        assert c.get(path).status_code == 404, path
    assert c.get("/health").status_code == 200


def test_api_docs_setting(monkeypatch):
    monkeypatch.delenv("API_DOCS", raising=False)
    off = TestClient(FastAPI(**docs_options(Settings())))
    assert off.get("/openapi.json").status_code == 404
    monkeypatch.setenv("API_DOCS", "true")
    on = TestClient(FastAPI(**docs_options(Settings())))
    assert on.get("/openapi.json").status_code == 200
    assert on.get("/docs").status_code == 200
