import pytest

from app.config import Settings
from app.gemini import client_kwargs


def test_gemini_api_by_default():
    s = Settings(gemini_api_key="k", use_vertex=False)
    assert client_kwargs(s) == {"api_key": "k"}


def test_vertex_uses_project_and_location_no_key():
    s = Settings(gemini_api_key="k", use_vertex=True, project="p", vertex_location="asia-southeast1")
    assert client_kwargs(s) == {"vertexai": True, "project": "p", "location": "asia-southeast1"}


def test_missing_settings_fail_loudly():
    with pytest.raises(RuntimeError):
        client_kwargs(Settings(gemini_api_key="", use_vertex=False))
    with pytest.raises(RuntimeError):
        client_kwargs(Settings(use_vertex=True, project=""))
