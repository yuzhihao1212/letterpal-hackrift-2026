"""Shared test setup: tests never call Cloud Vision.

OCR is off unless a test turns it on, and a live Vision call fails the test outright, so signing
in with `gcloud auth application-default login` can't make the suite spend or send a photo.
"""

import pytest

from app import ocr


@pytest.fixture(autouse=True)
def _no_live_vision(monkeypatch):
    monkeypatch.setenv("OCR", "off")

    def refuse(*_args, **_kwargs):
        raise AssertionError("a test tried to call Cloud Vision; stub app.ocr.read_text instead")

    monkeypatch.setattr(ocr, "read_text", refuse)
    monkeypatch.setattr(ocr, "_get_session", refuse)


@pytest.fixture(autouse=True)
def _fresh_caps():
    """Each test starts with the spending caps at zero (app/main.py, spend)."""
    from app import main
    main.reset_caps()
    yield
