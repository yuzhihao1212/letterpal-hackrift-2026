"""Music under the demo video, made in code (no licence questions). Soft and upbeat.

    python3 music.py <length_s> <end_card_s> <out.wav>

96 bpm in F: F - C/E - Dm - Bb, one chord a bar. A warm pad and a gentle plucked arpeggio from
the first bar, a round bass from bar 2, a soft kick, rim and shaker from bar 3. Every 16th bar
drops the drums for a breath. It resolves on an F chord with bells at the end card. Starts at 0 s
of its own file: the video puts it straight after the 5-second intro, which has its own sound.
Adapted from the OpsisAI demo's music (INF2002), slower, softer and in a warmer key.
"""
import sys
import wave

import numpy as np

TOTAL, END_AT, OUT = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3]
SR = 48000
BEAT = 60 / 96
BAR = 4 * BEAT
N = int((TOTAL + 0.3) * SR)
L = np.zeros(N)
R = np.zeros(N)
rng = np.random.default_rng(7)


def midi(m): return 440.0 * 2 ** ((m - 69) / 12)


def add(sig, start, pan=0.0, gain=1.0):
    i = int(round(start * SR))
    if i >= N or i + len(sig) <= 0:
        return
    if i < 0:
        sig, i = sig[-i:], 0
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.cos((pan + 1) * np.pi / 4)
    R[i:i + len(sig)] += sig * np.sin((pan + 1) * np.pi / 4)


def tt(sec): return np.arange(int(sec * SR)) / SR


def env(n, a, r):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na:
        e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr) ** 1.6
    return e


def smooth(x, k): return np.convolve(x, np.ones(k) / k, mode="same")


def pad_voice(f, sec):
    t = tt(sec)
    s = sum(np.sin(2 * np.pi * f * d * t + rng.uniform(0, 6)) for d in (0.996, 1.0, 1.005)) / 3
    s += 0.12 * np.sin(2 * np.pi * 2 * f * t)
    return s * (1 + 0.06 * np.sin(2 * np.pi * 0.25 * t))


def pluck(f, sec=0.8):  # a soft, marimba-ish pluck
    t = tt(sec)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 12) + 0.08 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 25)
    return s * np.exp(-t * 4.2) * np.minimum(1, t * 300)


def bell(f, sec=3.5):
    t = tt(sec)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 3)) * np.exp(-t * 1.3) * np.minimum(1, t * 400)


def kick():
    t = tt(0.3)
    f = 50 + 55 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12)


def rim():
    t = tt(0.08)
    n = rng.normal(0, 1, len(t))
    n = n - smooth(n, 6)
    return (0.5 * n + np.sin(2 * np.pi * 1700 * t)) * np.exp(-t * 60)


def shaker():
    t = tt(0.06)
    n = rng.normal(0, 1, len(t))
    n = n - smooth(n, 4)
    return n * np.exp(-t * 75) * np.minimum(1, t * 900)


def bass_note(f, sec):
    t = tt(sec)
    s = np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 2 * f * t)
    return s * np.exp(-t * 2.6) * np.minimum(1, t * 250)


CHORDS = [(41, [65, 69, 72, 77]), (40, [64, 67, 72, 76]), (38, [62, 65, 69, 74]), (46, [62, 65, 70, 74])]  # F, C/E, Dm, Bb
ARP = [0, 2, 1, 3, 2, 1, 3, 2]
BASS = [(0, 0, 1.0), (1.5, 0, 0.55), (2.0, 7, 0.75), (3.0, 12, 0.6)]
n_bars = max(1, int(END_AT // BAR))
for b in range(n_bars):
    s = b * BAR
    root, tones = CHORDS[b % 4]
    breath = (b % 16) == 15
    for k, m in enumerate(tones):
        add(pad_voice(midi(m), BAR + 0.6) * env(int((BAR + 0.6) * SR), 0.35, 0.6), s, pan=(-0.35, 0.15, -0.1, 0.35)[k], gain=0.03)
    for e in range(8):
        if breath and e % 2:
            continue
        m = tones[ARP[e]] + 12
        when = s + e * BEAT / 2 + rng.normal(0, 0.003)
        vel = 1.0 if e % 2 == 0 else 0.7
        add(pluck(midi(m)), when, pan=0.35 if e % 2 else -0.35, gain=0.036 * vel)
        add(pluck(midi(m)), when + 0.75 * BEAT, pan=0.0, gain=0.01 * vel)  # a soft echo
    if b >= 1 and not breath:
        for beat, iv, vel in BASS:
            add(bass_note(midi(root - 12 + iv), 0.5), s + beat * BEAT, gain=0.075 * vel)
    if b >= 2 and not breath:
        for q in (0, 2.5):
            add(kick(), s + q * BEAT, gain=0.12)
        for q in (1, 3):
            add(rim(), s + q * BEAT, pan=0.1, gain=0.035)
        for x in range(8):
            add(shaker(), s + x * BEAT / 2 + rng.normal(0, 0.002), pan=0.3, gain=0.022 * (1.0, 0.55)[x % 2])

# The end: an F chord with bells under the end card.
end_start = n_bars * BAR
tail = max(1.0, TOTAL - end_start + 0.3)
for k, m in enumerate((29, 41, 53, 57, 60, 65, 69)):
    add(pad_voice(midi(m), tail) * env(int(tail * SR), 0.05, min(2.8, tail * 0.6)), end_start, pan=(0, -0.4, -0.2, 0.0, 0.2, 0.4, 0.1)[k], gain=0.04)
add(kick(), end_start, gain=0.2)
for m, d, g, pan in ((77, 0.0, 0.07, -0.2), (81, 0.18, 0.05, 0.25), (84, 0.36, 0.04, 0.0)):
    add(bell(midi(m), 4), end_start + d, pan=pan, gain=g)

# A soft room.
irn = int(1.6 * SR)
ti = np.arange(irn) / SR
for ch in (L, R):
    ir = rng.normal(0, 1, irn) * np.exp(-ti * 3.6)
    ir[: int(0.01 * SR)] = 0
    size = 1 << int(np.ceil(np.log2(N + irn)))
    wet = np.fft.irfft(np.fft.rfft(ch, size) * np.fft.rfft(ir, size), size)[:N]
    ch += 0.2 * wet / np.max(np.abs(wet)) * np.max(np.abs(ch))

fi, fo = int(1.2 * SR), int(1.5 * SR)
for ch in (L, R):
    ch[:fi] *= np.linspace(0, 1, fi)
    ch[-fo:] *= np.linspace(1, 0, fo) ** 2
peak = max(np.max(np.abs(L)), np.max(np.abs(R)))
data = (np.stack([L, R], axis=1) / peak * 0.8 * 32767).astype("<i2")
with wave.open(OUT, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(data.tobytes())
print("wrote", OUT, f"{N / SR:.1f} s; {n_bars} bars; end chord at {end_start:.2f} s")
