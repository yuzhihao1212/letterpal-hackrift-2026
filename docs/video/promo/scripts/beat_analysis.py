"""Beat grid for the BGM (video-shotcraft music-beat-sync.md, sections 1-3).
    python beat_analysis.py <bgm.mp3> <out.json>
Fits an even grid to librosa's beat times, scores 0.5x/1x/2x against kick onsets, and lists RMS per bar."""
import json
import sys

import librosa
import numpy as np
from scipy.signal import butter, sosfilt

src, out = sys.argv[1], sys.argv[2]
y, sr = librosa.load(src, sr=None, mono=True)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, tightness=400, units="time")
i = np.arange(len(beats))
A = np.vstack([i, np.ones_like(i)]).T
(T, t0), *_ = np.linalg.lstsq(A, beats, rcond=None)
res = beats - (t0 + i * T)
print(f"BPM={60/T:.3f} t0={t0:.4f}s T={T:.5f}s residual max {np.abs(res).max()*1000:.0f} ms, dur {len(y)/sr:.1f}s")


def band_env(lo, hi):
    sos = butter(4, [lo, hi], btype="band", fs=sr, output="sos")
    env = librosa.onset.onset_strength(y=sosfilt(sos, y), sr=sr)
    return env, librosa.times_like(env, sr=sr)


kick, times = band_env(40, 160)
peaks = librosa.util.peak_pick(kick, pre_max=3, post_max=3, pre_avg=10, post_avg=10, delta=kick.max() * 0.15, wait=5)
kt = times[peaks]
cands = {}
for name, mult in (("0.5x", 2.0), ("1x", 1.0), ("2x", 0.5)):
    TT = T * mult
    n = np.arange(int((len(y) / sr - t0) / TT))
    grid = t0 + n * TT
    d = np.array([np.min(np.abs(kt - g)) for g in grid])
    hit = d < 0.035
    cands[name] = {"T": TT, "match": float(hit.mean()), "mean_abs_ms": float(d[hit].mean() * 1000) if hit.any() else None,
                   "kicks_on_grid": float(np.mean([np.min(np.abs(grid - k)) < 0.035 for k in kt]))}
    print(name, cands[name])
rms = librosa.feature.rms(y=y, frame_length=4096, hop_length=1024)[0]
rt = librosa.times_like(rms, sr=sr, hop_length=1024)
bars = []
nb = int((len(y) / sr - t0) / (4 * T))
for b in range(nb):
    a, e = t0 + b * 4 * T, t0 + (b + 1) * 4 * T
    m = (rt >= a) & (rt < e)
    km = (times >= a) & (times < e)
    bars.append({"bar": b, "t": round(float(a), 3), "rms": round(float(rms[m].mean()), 4), "kick": round(float(kick[km].mean()), 3)})
mx = max(b["rms"] for b in bars)
print("bars (rms rel, kick):")
print(" ".join(f"{b['bar']}:{b['rms']/mx:.2f}/{b['kick']:.1f}" for b in bars))
json.dump({"src": src.split("/")[-1], "bpm": 60 / T, "t0": float(t0), "T": float(T), "residual_max_ms": float(np.abs(res).max() * 1000),
           "beats": [float(b) for b in beats], "candidates": cands, "bars": bars, "kicks": [round(float(k), 4) for k in kt]}, open(out, "w"), indent=1)
