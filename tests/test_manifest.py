"""The home-screen manifest: on a household page its start address carries the key, the language
and the text size, so the icon opens those letters (an iPhone home-screen app has its own,
empty storage). Anything else in the request is left out."""

from urllib.parse import parse_qs, urlsplit

from fastapi.testclient import TestClient

import app.main as main

client = TestClient(main.app)


def start(**params):
    r = client.get("/manifest.webmanifest", params=params)
    assert r.status_code == 200
    assert r.headers["content-type"].startswith("application/manifest+json")
    assert r.headers["cache-control"] == "no-store"
    body = r.json()
    assert body["short_name"] == "Letterpal" and body["display"] == "standalone"
    url = urlsplit(body["start_url"])
    return url.path, {k: v[0] for k, v in parse_qs(url.query).items()}


def test_without_a_key_it_opens_the_start_page():
    assert start() == ("/", {})


def test_a_household_page_opens_its_own_letters_in_its_language_and_size():
    assert start(h="cVzw1kKtdzSIfVGl", l="zh", t="1.3") == ("/", {"h": "cVzw1kKtdzSIfVGl", "l": "zh", "t": "1.3"})
    assert start(h="m.LDEJyxXWdc0Ri9-s_GPcOkXE") == ("/", {"h": "m.LDEJyxXWdc0Ri9-s_GPcOkXE"})


def test_only_a_key_a_language_and_a_size_get_through():
    assert start(h="abc/../x", l="zh") == ("/", {})  # not a key: the plain start page
    assert start(h="abc", l="fr", t="9") == ("/", {"h": "abc"})
    assert start(h="abc", l="zh", t="1.3", v="settings", evil="<script>") == ("/", {"h": "abc", "l": "zh", "t": "1.3"})
