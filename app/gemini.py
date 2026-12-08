"""Gemini access: client switch (Gemini API or Vertex AI), JSON calls that ride out a busy model, and speech."""

import base64
import json
import logging
import struct
import time
from typing import Callable, Iterator, TypeVar

from google import genai
from google.genai import errors as genai_errors
from google.genai import types
from pydantic import BaseModel, ValidationError

from app.config import Settings, get_settings
from app.masking import mask_text

log = logging.getLogger("letter.gemini")
M = TypeVar("M", bound=BaseModel)


class LLMError(RuntimeError):
    """A Gemini call failed or never returned valid output."""


def _safe_reason(e: Exception) -> str:
    """Why an answer was rejected, without the rejected values: those can hold letter text,
    and this reason ends up in the logs. Pydantic errors keep only the field and the problem."""
    if isinstance(e, ValidationError):
        parts = [f"{'.'.join(map(str, err['loc'])) or '(root)'}: {err['msg']}"
                 for err in e.errors(include_input=False, include_url=False, include_context=False)]
        text = "; ".join(parts)
    else:
        text = str(e)
    return mask_text(text)[:500]


# A busy or briefly broken model: worth asking again. Anything else (a bad request, a wrong model
# ID, a missing key) fails the same way every time.
BUSY = {429, 500, 502, 503, 504}


def _busy(e: Exception) -> bool:
    return isinstance(e, genai_errors.APIError) and e.code in BUSY and not _spend_capped(e)


def busy(e: Exception) -> bool:
    """Worth asking the same model once more. Speech has no backup model, so it only retries."""
    return _busy(e) or (getattr(e, "status_code", None) in BUSY and not _spend_capped(e))


def _spend_capped(e: Exception) -> bool:
    """429 because the project hit its monthly spending cap (seen 7 Dec 2026). Every model bills to
    the same project, so neither a retry nor the fallback can help: fail at once."""
    return isinstance(e, genai_errors.APIError) and e.code == 429 and "spending cap" in str(e).lower()


def _timed_out(e: Exception) -> bool:
    """A timeout from whichever HTTP library the SDK uses (httpx2 in production, httpx in some
    installs): matched by class name, so app/ doesn't import a library requirements.txt lacks."""
    return isinstance(e, TimeoutError) or any("Timeout" in c.__name__ for c in type(e).__mro__)


def client_kwargs(s: Settings) -> dict:
    if s.use_vertex:
        if not s.project:
            raise RuntimeError("USE_VERTEX=true needs GOOGLE_CLOUD_PROJECT")
        return {"vertexai": True, "project": s.project, "location": s.vertex_location}
    if not s.gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY is not set")
    return {"api_key": s.gemini_api_key}


def make_client(s: Settings | None = None, api_version: str | None = None) -> genai.Client:
    kw = client_kwargs(s or get_settings())
    if api_version:
        kw["http_options"] = types.HttpOptions(api_version=api_version)
    return genai.Client(**kw)


def make_tts_client(s: Settings) -> genai.Client:
    """The TTS model is served through the Interactions API on v1beta (Gemini API only)."""
    return make_client(s) if s.use_vertex else make_client(s, api_version="v1beta")


def playable(data: bytes, mime: str, rate: int = 24000) -> tuple[bytes, str]:
    """Return audio a browser can play: containers pass through, raw PCM is wrapped as WAV."""
    mime = (mime or "").lower()
    if any(k in mime for k in ("wav", "mpeg", "mp3", "ogg")):
        return data, "audio/wav" if "wav" in mime else mime
    for bit in mime.split(";"):
        if bit.strip().startswith("rate="):
            rate = int(bit.split("=")[1])
    return pcm_to_wav(data, rate=rate), "audio/wav"


def inline_schema(model: type[BaseModel]) -> dict:
    """Pydantic JSON schema with $refs inlined, so the model sees one flat schema."""
    schema = model.model_json_schema()
    defs = schema.pop("$defs", {})

    def walk(node):
        if isinstance(node, dict):
            if "$ref" in node:
                return walk(defs[node["$ref"].split("/")[-1]])
            return {k: walk(v) for k, v in node.items()}
        if isinstance(node, list):
            return [walk(v) for v in node]
        return node

    return walk(schema)


STREAM_RATE = 24000  # streamed TTS is headerless 16-bit mono PCM at 24 kHz (Gemini TTS docs)


def wav_to_pcm(wav: bytes) -> tuple[bytes, int]:
    """Raw PCM frames and sample rate from a 16-bit mono WAV."""
    import io
    import wave
    with wave.open(io.BytesIO(wav)) as w:
        return w.readframes(w.getnframes()), w.getframerate()


def pcm_to_wav(pcm: bytes, rate: int = 24000, channels: int = 1, bits: int = 16) -> bytes:
    byte_rate = rate * channels * bits // 8
    header = struct.pack(
        "<4sI4s4sIHHIIHH4sI", b"RIFF", 36 + len(pcm), b"WAVE", b"fmt ", 16, 1, channels,
        rate, byte_rate, channels * bits // 8, bits, b"data", len(pcm),
    )
    return header + pcm


class LLM:
    """Thin wrapper so the app (and tests) depend on two methods, not the SDK."""

    def __init__(self, client: genai.Client, settings: Settings, tts_client: genai.Client | None = None):
        self.client = client
        self.s = settings
        self.tts_client = tts_client or client
        # (step, model) for every answer that came from the fallback model, oldest first. The evals
        # read it to tell which letters a different model read.
        self.fallbacks: list[tuple[str, str]] = []

    def _generate(self, step: str, model: str, contents: list, config: types.GenerateContentConfig):
        """One answer, riding out a busy model. On 429 or 5xx: wait retry_wait_s and ask the same
        model once more. Still busy, or timed out: ask the fallback model once (a timeout isn't
        retried on the same model, so a slow night costs at most two timeouts, not three)."""
        fallback = self.s.fallback_model if self.s.fallback_model and self.s.fallback_model != model else ""
        tries = [model, model, fallback] if fallback else [model, model]
        last: Exception | None = None
        for i, m in enumerate(tries):
            if i == 1:
                if not _busy(last):
                    continue  # timed out: don't wait another full timeout on the same model
                time.sleep(self.s.retry_wait_s)
            try:
                resp = self.client.models.generate_content(model=m, contents=contents, config=config)
            except Exception as e:  # network, quota, timeout, bad model ID
                log.warning("step=%s model=%s try=%d api_error=%s status=%s",
                            step, m, i + 1, type(e).__name__, getattr(e, "code", "-"))
                if _spend_capped(e):
                    raise LLMError(f"{step} call failed: spending cap reached") from e
                if not (_busy(e) or _timed_out(e)):
                    raise LLMError(f"{step} call failed: {type(e).__name__}") from e
                last = e
                continue
            if m != model:
                self.fallbacks.append((step, m))
                log.warning("step=%s answered by fallback model=%s", step, m)
            return resp, m
        code = getattr(last, "code", None)
        raise LLMError(f"{step} call failed: {type(last).__name__}{f' {code}' if code else ''}") from last

    def _config(self, **kw) -> types.GenerateContentConfig:
        return types.GenerateContentConfig(
            http_options=types.HttpOptions(timeout=int(self.s.gemini_timeout_s * 1000)), **kw
        )

    def json(
        self, *, step: str, model: str, contents: list, schema: type[M], thinking: str,
        system: str, check: Callable[[M], str | None] | None = None, answered_by: list[str] | None = None,
    ) -> M:
        """Call the model for JSON matching `schema`. One retry with the error sent back when the answer
        is invalid; a busy model is handled in _generate. `answered_by`, if given, gets the model whose
        answer was returned: per call, so it stays right while other requests share this LLM."""
        if not model:
            raise LLMError(f"No model configured for step '{step}'")
        config = self._config(
            system_instruction=system,
            response_mime_type="application/json",
            response_json_schema=inline_schema(schema),
            thinking_config=types.ThinkingConfig(thinking_level=thinking.upper()),
        )
        attempt_contents = list(contents)
        last_error = ""
        for attempt in (1, 2):
            t0 = time.perf_counter()
            resp, used = self._generate(step, model, attempt_contents, config)
            ms = round((time.perf_counter() - t0) * 1000)
            try:
                result = schema.model_validate(json.loads(resp.text or ""))
                problem = check(result) if check else None
                if problem:
                    raise ValueError(problem)
                log.info("step=%s attempt=%d ms=%d ok", step, attempt, ms)
                if answered_by is not None:
                    answered_by.append(used)
                return result
            except (ValidationError, ValueError, json.JSONDecodeError) as e:
                last_error = _safe_reason(e)
                log.warning("step=%s attempt=%d ms=%d invalid", step, attempt, ms)
                # The model gets the full error back; it already has the letter.
                attempt_contents = list(contents) + [
                    f"Your previous answer was rejected: {str(e)[:500]}\nReturn corrected JSON only."
                ]
        raise LLMError(f"{step} returned invalid output twice: {last_error}")

    def speech_raw(self, text: str) -> tuple[bytes, str, int]:
        """One TTS call; raises the SDK's own error. Returns (audio, mime type, sample rate)."""
        if self.s.use_vertex:
            config = self._config(
                response_modalities=["AUDIO"],
                speech_config=types.SpeechConfig(
                    voice_config=types.VoiceConfig(
                        prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=self.s.tts_voice)
                    )
                ),
            )
            resp = self.tts_client.models.generate_content(model=self.s.tts_model, contents=text, config=config)
            part = resp.candidates[0].content.parts[0].inline_data
            return part.data, part.mime_type or "", 24000
        out = self.tts_client.interactions.create(
            model=self.s.tts_model,
            input=[{"type": "user_input", "content": [{"type": "text", "text": text}]}],
            response_format={"type": "audio"},
            generation_config={"speech_config": [{"voice": self.s.tts_voice}]},
            timeout=self.s.gemini_timeout_s,
        )
        audio = out.output_audio
        if audio is None or not audio.data:
            raise RuntimeError("no audio in the response")
        data = base64.b64decode(audio.data) if isinstance(audio.data, str) else audio.data
        return data, audio.mime_type or "", audio.sample_rate or 24000

    def speech_stream(self, text: str) -> Iterator[bytes]:
        """Speech as raw 16-bit mono PCM pieces at STREAM_RATE, as Gemini makes them.

        Errors surface when the first piece is pulled, so callers should pull it before
        committing to a streamed response. Gemini API only (the Interactions API)."""
        if self.s.use_vertex:
            raise LLMError("streaming speech isn't set up for Vertex AI")
        events = self.tts_client.interactions.create(
            model=self.s.tts_model,
            input=[{"type": "user_input", "content": [{"type": "text", "text": text}]}],
            response_format={"type": "audio"},
            generation_config={"speech_config": [{"voice": self.s.tts_voice}]},
            stream=True,
            timeout=self.s.gemini_timeout_s,
        )
        for ev in events:
            delta = getattr(ev, "delta", None)
            if getattr(ev, "event_type", "") == "step.delta" and getattr(delta, "type", "") == "audio" and delta.data:
                yield base64.b64decode(delta.data) if isinstance(delta.data, str) else delta.data

    def speech(self, text: str) -> tuple[bytes, str]:
        """Text to speech. Returns (audio bytes, mime type) the browser can play."""
        t0 = time.perf_counter()
        for attempt in (1, 2):
            try:
                data, mime, rate = self.speech_raw(text)
                break
            except Exception as e:
                log.warning("step=speech try=%d api_error=%s", attempt, type(e).__name__)
                if attempt == 1 and busy(e):  # a busy model: wait and ask once more
                    time.sleep(self.s.retry_wait_s)
                    continue
                raise LLMError(f"speech call failed: {type(e).__name__}") from e
        log.info("step=speech ms=%d mime=%s", round((time.perf_counter() - t0) * 1000), mime)
        return playable(data, mime, rate)
