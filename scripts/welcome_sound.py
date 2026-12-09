"""Mix setup step 1's welcome: a short startup chime, then her language's spoken hello over its tail.

    python3 scripts/welcome_sound.py          # needs numpy and ffmpeg, as the video intro does

Reads the voice-only takes in scripts/sounds/hello-xx-voice.mp3 (recorded by
`.venv/bin/python -m scripts.setup_voice hello`) and writes web/setup/hello-xx.mp3, the file
step 1 plays. The chime is made from the same notes as the demo video's intro
(docs/video/intro/sound.py): a soft pop, four rising plucked notes on D major and a warm chord,
so the app and the video sound like one brand. Nothing is sampled, so there is no music licence.

Each clip waits LEAD_S before the chime (a phone can swallow the very start), and the chord is
turned about 12 dB down while the voice speaks, so the words stay clear. Run it again after
re-recording a voice take.
"""
import importlib.util
import subprocess
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
TAKES = ROOT / "scripts" / "sounds"
OUT = ROOT / "web" / "setup"
LANGS = ("en", "zh", "ms", "ta")
LEAD_S = 0.25   # silence before the chime
VOICE_AT = 0.85  # the voice file starts this long after the chime (it has its own 0.25 s lead)

_spec = importlib.util.spec_from_file_location("intro_sound", ROOT / "docs" / "video" / "intro" / "sound.py")
snd = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(snd)
SR = snd.SR


def _load(path: Path) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, "<f4").astype(float)


def _put(bus: np.ndarray, x: np.ndarray, at: float) -> None:
    i = int(at * SR)
    x = x[: max(0, len(bus) - i)]
    bus[i : i + len(x)] += x


def _reverb(x: np.ndarray, amount: float = 0.16) -> np.ndarray:
    n_ir = int(1.6 * SR)
    rng = np.random.default_rng(7)
    ir = snd.band(rng.standard_normal(n_ir), 200, 6000) * np.exp(-np.arange(n_ir) / SR * 3.8)
    size = len(x) + n_ir
    wet = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[: len(x)]
    return x + wet / (np.abs(wet).max() + 1e-9) * np.abs(x).max() * amount


def _speaking(v: np.ndarray, n: int, at: float) -> np.ndarray:
    """1 while the voice speaks (smoothed over 0.25 s), for turning the chord down under it."""
    k = int(0.25 * SR)
    level = np.convolve(np.abs(v), np.ones(k) / k, "same")
    on = np.convolve((level > 0.02 * np.abs(v).max()).astype(float), np.ones(k) / k, "same")
    out = np.zeros(n)
    _put(out, on, at)
    return np.clip(out, 0, 1)


def chime(n: int, at: float) -> np.ndarray:
    m = np.zeros(n)
    _put(m, snd.tone(880.0, 0.12, 0.065, 24), at)
    _put(m, snd.thump(0.16), at)
    for i, f in enumerate((293.66, 369.99, 440.0, 587.33)):
        _put(m, snd.pluck(f, 2.2, 0.095, 0.8), at + 0.10 + 0.09 * i)
    _put(m, snd.pluck(1174.66, 2.0, 0.07, 0.7), at + 0.50)
    _put(m, snd.pad([146.83, 220.0, 293.66, 369.99], 0, 2.2, 0.09, 0.25, 1.6), at + 0.45)
    return _reverb(m)


def mix(lang: str) -> Path:
    v = _load(TAKES / f"hello-{lang}-voice.mp3")
    v = v / np.abs(v).max() * 0.8
    v_at = LEAD_S + VOICE_AT
    n = int((v_at + len(v) / SR + 0.6) * SR)
    m = chime(n, LEAD_S) * (1 - 0.75 * _speaking(v, n, v_at))
    m *= np.minimum(1, (n - np.arange(n)) / (0.5 * SR))  # fade the chord out at the end
    bus = m.copy()
    _put(bus, v, v_at)
    bus = np.tanh(bus * 1.05)
    bus *= 0.85 / np.abs(bus).max()
    out = OUT / f"hello-{lang}.mp3"
    wav = out.with_suffix(".wav")
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((bus * 32767).astype("<i2").tobytes())
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-ac", "1", "-b:a", "64k", str(out)], check=True)
    wav.unlink()
    print(f"{out.relative_to(ROOT)}  {n / SR:.1f} s  {out.stat().st_size // 1024} KB")
    return out


if __name__ == "__main__":
    for lang in LANGS:
        mix(lang)
