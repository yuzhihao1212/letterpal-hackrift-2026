from app import demo_cache


def test_save_and_load_marks_cached(tmp_path, monkeypatch):
    monkeypatch.setattr(demo_cache, "CACHE_DIR", tmp_path)
    img = b"fake image bytes"
    assert demo_cache.load(img) is None
    demo_cache.save(img, {"extraction": {"x": 1}, "cached": True})
    assert demo_cache.load(img) == {"extraction": {"x": 1}, "cached": True}
