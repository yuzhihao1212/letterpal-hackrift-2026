import json
from types import SimpleNamespace

import pytest

from app.config import Settings
import base64

from app.gemini import LLM, LLMError, inline_schema, pcm_to_wav, playable, wav_to_pcm
from app.schemas import LetterExtraction
from tests.fixtures import HDB_READ


class FakeModels:
    def __init__(self, replies):
        self.replies = list(replies)
        self.calls = []

    def generate_content(self, *, model, contents, config):
        self.calls.append(contents)
        reply = self.replies.pop(0)
        if isinstance(reply, Exception):
            raise reply
        return SimpleNamespace(text=reply)


def llm(replies):
    models = FakeModels(replies)
    return LLM(SimpleNamespace(models=models), Settings(gemini_api_key="k")), models


def call(l):
    return l.json(step="read", model="m", contents=["x"], schema=LetterExtraction, thinking="low", system="s")


def test_schema_has_no_refs():
    assert "$ref" not in json.dumps(inline_schema(LetterExtraction))


def test_valid_first_time():
    l, models = llm([json.dumps(HDB_READ["extraction"])])
    assert call(l).amount.value == 1240.5
    assert len(models.calls) == 1


def test_retries_once_with_error_then_succeeds():
    l, models = llm(["{not json", json.dumps(HDB_READ["extraction"])])
    assert call(l).sender.value.startswith("Housing")
    assert "rejected" in models.calls[1][-1]


def test_gives_up_after_two_bad_answers():
    l, _ = llm(["{}", "{}"])
    with pytest.raises(LLMError):
        call(l)


def test_api_error_becomes_llm_error():
    l, _ = llm([TimeoutError("slow")])
    with pytest.raises(LLMError):
        call(l)


def test_missing_model_id_fails_before_calling():
    l, models = llm([])
    with pytest.raises(LLMError):
        l.json(step="read", model="", contents=[], schema=LetterExtraction, thinking="low", system="s")
    assert models.calls == []


def test_pcm_wrapped_as_wav():
    wav = pcm_to_wav(b"\x00\x00" * 10, rate=24000)
    assert wav[:4] == b"RIFF" and wav[8:12] == b"WAVE" and len(wav) == 44 + 20


class FakeInteractions:
    def __init__(self, audio=None, error=None):
        self.audio, self.error, self.kw = audio, error, None

    def create(self, **kw):
        self.kw = kw
        if self.error:
            raise self.error
        return SimpleNamespace(output_audio=self.audio)


def tts_llm(**kw):
    fake = FakeInteractions(**kw)
    s = Settings(gemini_api_key="k", tts_voice="Aoede", tts_model="tts-m")
    return LLM(SimpleNamespace(), s, tts_client=SimpleNamespace(interactions=fake)), fake


def test_speech_uses_interactions_and_passes_wav_through():
    wav = pcm_to_wav(b"\x00\x00" * 4)
    l, fake = tts_llm(audio=SimpleNamespace(data=base64.b64encode(wav).decode(), mime_type="audio/wav", sample_rate=24000))
    assert l.speech("hi") == (wav, "audio/wav")
    assert fake.kw["model"] == "tts-m"
    assert fake.kw["generation_config"] == {"speech_config": [{"voice": "Aoede"}]}
    assert fake.kw["response_format"] == {"type": "audio"}


def test_raw_pcm_is_wrapped_at_its_rate():
    data, mime = playable(b"\x00\x00" * 4, "audio/l16;rate=16000")
    assert mime == "audio/wav" and data[:4] == b"RIFF"
    assert int.from_bytes(data[24:28], "little") == 16000


def test_speech_errors_become_llm_error():
    l, _ = tts_llm(error=TimeoutError("slow"))
    with pytest.raises(LLMError):
        l.speech("hi")
    l, _ = tts_llm(audio=None)
    with pytest.raises(LLMError):
        l.speech("hi")


def test_speech_stream_yields_decoded_audio_deltas_only():
    def ev(kind, dtype, data=None):
        return SimpleNamespace(event_type=kind, delta=SimpleNamespace(type=dtype, data=data))
    events = [ev("step.start", None), ev("step.delta", "audio", base64.b64encode(b"\x01\x00").decode()),
              ev("step.delta", "text", "hi"), ev("step.delta", "audio", base64.b64encode(b"\x02\x00").decode()),
              ev("step.delta", "audio", "")]
    l, fake = tts_llm()
    fake.create = lambda **kw: (fake.kw.update(kw) if fake.kw else setattr(fake, "kw", kw)) or iter(events)
    assert list(l.speech_stream("hi")) == [b"\x01\x00", b"\x02\x00"]
    assert fake.kw["stream"] is True and fake.kw["model"] == "tts-m"
    assert wav_to_pcm(pcm_to_wav(b"\x01\x00" * 3, rate=24000)) == (b"\x01\x00" * 3, 24000)


def test_rejected_values_stay_out_of_the_error():
    bad = json.loads(json.dumps(HDB_READ["extraction"]))
    bad["amount"]["value"] = "S1234567A Tan Ah Kow"
    l, models = llm([json.dumps(bad), json.dumps(bad)])
    with pytest.raises(LLMError) as err:
        call(l)
    assert "amount.value" in str(err.value)
    assert "Tan Ah Kow" not in str(err.value) and "1234567" not in str(err.value)
    assert "Tan Ah Kow" in models.calls[1][-1]  # the model still sees what it got wrong
