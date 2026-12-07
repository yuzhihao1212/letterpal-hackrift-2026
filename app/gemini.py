"""Gemini access: client switch (Gemini API or Vertex AI), JSON calls with one retry, and speech."""

import base64
import json
import logging
import struct
import time
from typing import Callable, Iterator, TypeVar

from google import genai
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

    def _config(self, **kw) -> types.GenerateContentConfig:
        return types.GenerateContentConfig(
            http_options=types.HttpOptions(timeout=int(self.s.gemini_timeout_s * 1000)), **kw
        )

    def json(
        self, *, step: str, model: str, contents: list, schema: type[M], thinking: str,
        system: str, check: Callable[[M], str | None] | None = None,
    ) -> M:
        """Call the model for JSON matching `schema`. One retry with the error sent back."""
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
            try:
                resp = self.client.models.generate_content(model=model, contents=attempt_contents, config=config)
            except Exception as e:  # network, quota, timeout, bad model ID
                log.warning("step=%s attempt=%d api_error=%s", step, attempt, type(e).__name__)
                raise LLMError(f"{step} call failed: {type(e).__name__}") from e
            ms = round((time.perf_counter() - t0) * 1000)
            try:
                result = schema.model_validate(json.loads(resp.text or ""))
                problem = check(result) if check else None
                if problem:
                    raise ValueError(problem)
                log.info("step=%s attempt=%d ms=%d ok", step, attempt, ms)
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
        try:
            data, mime, rate = self.speech_raw(text)
        except Exception as e:
            log.warning("step=speech api_error=%s", type(e).__name__)
            raise LLMError(f"speech call failed: {type(e).__name__}") from e
        log.info("step=speech ms=%d mime=%s", round((time.perf_counter() - t0) * 1000), mime)
        return playable(data, mime, rate)
