import json
from types import SimpleNamespace

import pytest

from app.config import Settings
import base64

from google.genai import errors as genai_errors

from app.gemini import LLM, LLMError, inline_schema, pcm_to_wav, playable, wav_to_pcm
from app.schemas import LetterExtraction
from tests.fixtures import HDB_READ


class FakeModels:
    def __init__(self, replies):
        self.replies = list(replies)
        self.calls = []
        self.models = []

    def generate_content(self, *, model, contents, config):
        self.calls.append(contents)
        self.models.append(model)
        reply = self.replies.pop(0)
        if isinstance(reply, Exception):
            raise reply
        return SimpleNamespace(text=reply)


def llm(replies, fallback="fb"):
    models = FakeModels(replies)
    return LLM(SimpleNamespace(models=models), Settings(gemini_api_key="k", retry_wait_s=0, fallback_model=fallback)), models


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
    l, models = llm([ValueError("bad request")])
    with pytest.raises(LLMError):
        call(l)
    assert models.models == ["m"]  # not a busy model: asked once, no retry, no fallback


def busy(code=503):
    return genai_errors.ServerError(code, {"error": {"code": code, "message": "high demand", "status": "UNAVAILABLE"}})


GOOD = json.dumps(HDB_READ["extraction"])


def test_a_busy_model_is_asked_once_more():
    l, models = llm([busy(), GOOD])
    assert call(l).amount.value == 1240.5
    assert models.models == ["m", "m"] and l.fallbacks == []


def test_still_busy_goes_to_the_fallback_model_and_is_noted():
    l, models = llm([busy(), busy(502), GOOD])
    assert call(l).amount.value == 1240.5
    assert models.models == ["m", "m", "fb"]
    assert l.fallbacks == [("read", "fb")]


def test_rate_limit_counts_as_busy():
    l, models = llm([genai_errors.ClientError(429, {"error": {"code": 429, "message": "slow down"}}), GOOD])
    assert call(l).amount.value == 1240.5 and models.models == ["m", "m"]


def test_a_timeout_skips_the_same_model_and_asks_the_fallback():
    l, models = llm([TimeoutError("slow"), GOOD])
    assert call(l).amount.value == 1240.5
    assert models.models == ["m", "fb"]


def test_everyone_busy_fails_with_the_status_and_no_more_calls():
    l, models = llm([busy(), busy(), busy()])
    with pytest.raises(LLMError, match="503"):
        call(l)
    assert models.models == ["m", "m", "fb"]


def test_no_fallback_set_means_two_tries_only():
    l, models = llm([busy(), busy()], fallback="")
    with pytest.raises(LLMError):
        call(l)
    assert models.models == ["m", "m"]


def test_an_invalid_fallback_answer_is_still_retried_with_the_error():
    l, models = llm([busy(), busy(), "{bad", GOOD])
    assert call(l).amount.value == 1240.5
    assert models.models == ["m", "m", "fb", "m"]  # the second attempt starts again with the main model
    assert "rejected" in models.calls[-1][-1]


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


def test_a_spending_cap_fails_at_once_without_retry_or_fallback():
    capped = genai_errors.ClientError(429, {"error": {"code": 429, "status": "RESOURCE_EXHAUSTED", "message":
        "Your project is temporarily rate-limited to prevent exceeding its monthly spending cap."}})
    l, models = llm([capped])
    with pytest.raises(LLMError, match="spending cap"):
        call(l)
    assert models.models == ["m"]


def test_a_timeout_from_the_sdks_http_library_counts_as_a_timeout():
    class ReadTimeout(Exception):  # httpx2's timeout is not a TimeoutError subclass
        pass

    l, models = llm([ReadTimeout("slow"), GOOD])
    assert call(l).amount.value == 1240.5
    assert models.models == ["m", "fb"]


def call_noting(l):
    used: list[str] = []
    l.json(step="read", model="m", contents=["x"], schema=LetterExtraction, thinking="low", system="s",
           answered_by=used)
    return used


def test_answered_by_names_the_main_model_when_it_answers():
    l, _ = llm([busy(), GOOD])
    assert call_noting(l) == ["m"]


def test_answered_by_names_the_fallback_model_when_it_answers():
    l, _ = llm([busy(), busy(), GOOD])
    assert call_noting(l) == ["fb"]


def test_answered_by_names_the_model_whose_answer_was_kept():
    l, _ = llm([busy(), busy(), "{bad", GOOD])  # the fallback's answer was rejected; the main model's kept
    assert call_noting(l) == ["m"]


# ---- read_letter: a read by the fallback model gets every fact marked for a person to check ----

def read_with(replies):
    from app.pipeline import read_letter
    models = FakeModels(replies)
    s = Settings(gemini_api_key="k", retry_wait_s=0, extract_model="m", fallback_model="fb")
    return read_letter(LLM(SimpleNamespace(models=models), s), s, b"png", "image/png")


def test_a_fallback_read_flags_every_fact():
    r = read_with([busy(), busy(), GOOD])
    x = r["extraction"]
    filled = [n for n in ("sender", "amount", "deadline", "required_action", "reference_no") if x[n]["value"] is not None]
    assert filled and r["low_confidence"] == filled
    assert all(x[n]["confidence"] <= 0.5 for n in filled)
    assert any("backup model fb" in n for n in r["check_notes"])


def test_a_main_model_read_is_not_flagged_for_the_fallback():
    r = read_with([busy(), GOOD])
    assert r["low_confidence"] == []
    assert not any("backup model" in n for n in r["check_notes"])


class ReplyingTTS:
    """The TTS route (Interactions API): each reply is an error to raise or WAV bytes to return."""
    def __init__(self, replies):
        self.replies, self.calls = list(replies), 0

    def create(self, **_):
        self.calls += 1
        reply = self.replies.pop(0)
        if isinstance(reply, Exception):
            raise reply
        return SimpleNamespace(output_audio=SimpleNamespace(data=reply, mime_type="audio/wav", sample_rate=24000))


def speaker(replies):
    tts = ReplyingTTS(replies)
    l = LLM(SimpleNamespace(models=None), Settings(gemini_api_key="k", retry_wait_s=0),
            tts_client=SimpleNamespace(interactions=tts))
    return l, tts


WAV = pcm_to_wav(b"\x01\x00" * 8, rate=24000)


def test_busy_speech_is_asked_once_more():
    l, tts = speaker([genai_errors.APIError(503, {"error": {"message": "overloaded"}}), WAV])
    assert l.speech("hello")[1] == "audio/wav"
    assert tts.calls == 2


def test_speech_still_busy_gives_up_after_two():
    busy = genai_errors.APIError(503, {"error": {"message": "overloaded"}})
    l, tts = speaker([busy, busy])
    with pytest.raises(LLMError):
        l.speech("hello")
    assert tts.calls == 2


def test_a_bad_speech_request_isnt_retried():
    l, tts = speaker([genai_errors.APIError(400, {"error": {"message": "bad"}})])
    with pytest.raises(LLMError):
        l.speech("hello")
    assert tts.calls == 1
