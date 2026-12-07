import json
from types import SimpleNamespace

from app.config import Settings
from scripts import preflight
from tests.fixtures import HDB_PLAN, HDB_READ

class FakeInteractions:
    def create(self, **kw):
        self.kw = kw
        return SimpleNamespace(output_audio=SimpleNamespace(data=b"RIFF....", mime_type="audio/wav", sample_rate=24000))


class FakeModels:
    def __init__(self, names, broken=()):
        self.names, self.broken, self.configs = names, set(broken), {}

    def list(self):
        return [SimpleNamespace(name=f"models/{n}") for n in self.names]

    def generate_content(self, *, model, contents, config):
        self.configs[model] = config
        if model in self.broken:
            raise ValueError(f"404 models/{model} is not found")
        body = HDB_READ["extraction"] if model == "read-m" else HDB_PLAN
        return SimpleNamespace(text=json.dumps(body))


def run(models, **kw):
    s = Settings(gemini_api_key="k", extract_model="read-m", plan_model="plan-m", tts_model="x-tts", **kw)
    lines = []
    tts = SimpleNamespace(interactions=FakeInteractions())
    code = preflight.run(SimpleNamespace(models=models), s, out=lines.append, tts_client=tts)
    return code, "\n".join(lines)


def test_all_pass_and_sends_real_schema_and_thinking():
    models = FakeModels(["read-m", "plan-m", "x-tts"])
    code, out = run(models)
    assert code == 0 and out.count("PASS") == 4 and "output valid" in out  # read, plan, speech, fallback
    cfg = models.configs["read-m"]
    assert "sender" in json.dumps(cfg.response_json_schema)
    assert cfg.thinking_config.thinking_level.value == "LOW"
    assert models.configs["plan-m"].thinking_config.thinking_level.value == "LOW"
    assert "audio/wav" in out


def test_wrong_id_shows_error_and_close_matches():
    models = FakeModels(["gemini-4-hydrogen", "plan-m", "x-tts"], broken={"read-m"})
    code, out = run(models)
    assert code == 1
    assert "FAIL  read" in out and "is not found" in out
    assert "Close matches" in out


def test_near_matches_by_family():
    names = ["gemini-4-hydrogen", "gemini-4-neon", "gemini-3.8-flash-tts", "imagen-5"]
    assert preflight.near("gemini-4-hydrogn", names) == ["gemini-4-hydrogen", "gemini-4-neon"]
    assert preflight.near("gemini-3.8-tts", names) == ["gemini-3.8-flash-tts"]
