from app import schemes


def test_unchecked_entries_hidden():
    assert "hdb_arrears" not in schemes.catalogue()


def test_all_urls_are_https_official():
    for s in schemes.catalogue().values():
        assert s["url"].startswith("https://")


def test_resolve_drops_unknown_and_limits():
    out = schemes.resolve(["made_up", "medifund", "medifund", "chas", "comcare"])
    assert [s["id"] for s in out] == ["medifund", "chas"]


def test_prompt_block_has_no_urls():
    assert "http" not in schemes.prompt_block()
