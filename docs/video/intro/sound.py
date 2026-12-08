"""Write the intro's soundtrack: 5 seconds, made from scratch with numpy.

Nothing is sampled or downloaded, so there is no music licence to clear.
The cue times match the timings in intro.js; change them together.

    python3 docs/video/intro/sound.py OUT.wav
"""
import sys
import wave

import numpy as np

SR = 48000
DUR = 5.0
N = int(SR * DUR)
rng = np.random.default_rng(2026)


def band(x, lo, hi):
    """Keep lo..hi Hz, with soft edges."""
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    gain = 1 / (1 + (lo / np.maximum(f, 1e-6)) ** 6) / (1 + (f / hi) ** 6)
    return np.fft.irfft(spec * gain, len(x))


def env_points(points):
    """A gain curve from (second, level) points."""
    t = np.arange(N) / SR
    xs, ys = zip(*points)
    return np.interp(t, xs, ys)


def place(bus, sound, at, pan=0.0):
    """Add a mono sound to the stereo bus at `at` seconds. pan: -1 left, 1 right."""
    i = int(at * SR)
    if i >= N:
        return
    sound = sound[: N - i]
    left, right = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    bus[0, i : i + len(sound)] += sound * left
    bus[1, i : i + len(sound)] += sound * right


def pluck(freq, dur=2.6, amp=0.3, bright=1.0):
    """A plucked string: harmonics that die away faster the higher they are."""
    t = np.arange(int(dur * SR)) / SR
    out = np.zeros_like(t)
    for k in range(1, 13):
        f = freq * k * (1 + 0.0004 * k * k)
        if f > 9000:
            break
        out += np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * (bright ** (k - 1)) / k * np.exp(-t * (1.1 + 0.55 * k))
    attack = np.minimum(1, t / 0.004)
    return out * attack * amp


def thump(amp=0.5, dur=0.5):
    t = np.arange(int(dur * SR)) / SR
    freq = 42 + 75 * np.exp(-t * 22)
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 9) * amp


def sweep(dur, f0, f1, amp, rise=0.7):
    """A whoosh: noise through a filter whose pitch slides from f0 to f1."""
    n = int(dur * SR)
    x = rng.standard_normal(n)
    out = np.zeros(n)
    low = bandp = 0.0
    for i in range(n):
        f = f0 * (f1 / f0) ** (i / n)
        g = 2 * np.sin(np.pi * f / SR)
        low += g * bandp
        high = x[i] - low - 0.55 * bandp
        bandp += g * high
        out[i] = bandp
    p = np.arange(n) / n
    shape = np.where(p < rise, (p / rise) ** 2, ((1 - p) / (1 - rise)) ** 1.5)
    return out / (np.abs(out).max() + 1e-9) * shape * amp


def tone(freq, dur, amp, decay=8.0):
    t = np.arange(int(dur * SR)) / SR
    return np.sin(2 * np.pi * freq * t) * np.exp(-t * decay) * np.minimum(1, t / 0.003) * amp


def pad(freqs, start, end, amp, attack=1.5, release=1.5):
    n = int((end - start) * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for f in freqs:
        for detune in (-0.25, 0.25):
            ff = f * (1 + detune / 100)
            out += np.sin(2 * np.pi * ff * t + rng.uniform(0, 6.28)) + 0.3 * np.sin(2 * np.pi * 2 * ff * t)
    shape = np.minimum(1, t / attack) * np.minimum(1, (t[-1] - t) / release)
    return out / (2 * len(freqs)) * shape * (1 + 0.12 * np.sin(2 * np.pi * 0.23 * t)) * amp


def main():
    out_path = sys.argv[1]
    dry = np.zeros((2, N))    # pops and whooshes: no reverb
    music = np.zeros((2, N))  # notes: sent to the reverb

    # A warm D chord sits under the whole thing.
    place(music, pad([146.83, 220.0, 293.66, 369.99], 0.0, DUR, 0.2, 0.7, 1.4), 0.0)
    # 0.2-1.25: the lines gather. Small plucked notes climb and speed up.
    scale = [587.33, 739.99, 880.0, 1174.66, 1479.98]
    at = 0.2
    while at < 1.25:
        p = (at - 0.2) / 1.05
        place(music, pluck(scale[min(4, int(p * 5))], 1.0, 0.04 + 0.05 * p, 0.7), at, rng.uniform(-0.8, 0.8))
        at += 0.12 - 0.06 * p
    # 1.3: Pal pops in.
    place(dry, tone(880.0, 0.1, 0.1, 26), 1.3)
    place(dry, tone(1174.66, 0.2, 0.11, 16), 1.38)
    place(music, thump(0.45), 1.3)
    # 1.8: the wordmark lands on a full chord.
    for f, a in ((146.83, 0.3), (220.0, 0.22), (369.99, 0.2), (587.33, 0.18)):
        place(music, pluck(f, 3.2, a, 0.85), 1.8)
    place(music, thump(0.5), 1.8)
    # 2.2: the highlighter runs under the name.
    place(dry, sweep(0.4, 900, 4500, 0.09, 0.5), 2.2)
    # 2.7: four rising notes for the tagline.
    for i, f in enumerate((293.66, 369.99, 440.0, 587.33)):
        place(music, pluck(f, 3.0, 0.16, 0.8), 2.7 + 0.1 * i, -0.3 + 0.2 * i)

    # A small hall: the notes ring on a little after each hit.
    n_ir = int(1.8 * SR)
    wet = np.zeros((2, N))
    for ch in range(2):
        ir = band(rng.standard_normal(n_ir), 200, 6000) * np.exp(-np.arange(n_ir) / SR * 3.6)
        size = N + n_ir
        wet[ch] = np.fft.irfft(np.fft.rfft(music[ch], size) * np.fft.rfft(ir, size), size)[:N]
    wet /= np.abs(wet).max() + 1e-9

    mix = dry + music + wet * 0.18
    mix *= env_points([(0, 0), (0.05, 1), (4.2, 1), (DUR, 0)])  # no click at the start, a fade at the end
    raw_peak = np.abs(mix).max()
    mix = np.tanh(mix / raw_peak * 1.15)  # a gentle limiter: only the loudest hits are rounded off
    mix *= 0.89 / np.abs(mix).max()
    with wave.open(out_path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix.T * 32767).astype("<i2").tobytes())
    print(f"wrote {out_path}: {DUR:.0f} s, peak before limiting {raw_peak:.2f}")


if __name__ == "__main__":
    main()
