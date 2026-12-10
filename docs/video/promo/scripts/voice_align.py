"""Fit a recorded narration clip to the film's voice timing.

For one section: find the phrases in the recording (split at pauses), find where each phrase sits in the
reference clip the picture was cut to (DTW over MFCCs), and write a plan: each phrase's start in the output,
and a tempo (never slower than recorded) when it would otherwise run into the next one.

    python3 align.py <user.wav> <ref.wav> <max_len_s> <out.json>
"""
import json
import subprocess
import sys

import numpy as np

SR = 16000
HOP = 0.02


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def frames(y, win=0.04):
    n, h = int(win * SR), int(HOP * SR)
    k = 1 + max(0, (len(y) - n) // h)
    idx = np.arange(n)[None, :] + h * np.arange(k)[:, None]
    return y[idx] * np.hanning(n)[None, :]


def mfcc(y, n_mel=32, n_c=13):
    f = frames(np.append(y[0], y[1:] - 0.97 * y[:-1]))
    spec = np.abs(np.fft.rfft(f, axis=1)) ** 2
    nfft = f.shape[1]
    hz = np.linspace(0, SR / 2, spec.shape[1])
    mel = lambda x: 2595 * np.log10(1 + x / 700)
    pts = np.linspace(mel(80), mel(7600), n_mel + 2)
    centres = 700 * (10 ** (pts / 2595) - 1)
    fb = np.zeros((n_mel, spec.shape[1]))
    for m in range(n_mel):
        lo, c, hi = centres[m], centres[m + 1], centres[m + 2]
        fb[m] = np.clip(np.minimum((hz - lo) / (c - lo), (hi - hz) / (hi - c)), 0, None)
    logmel = np.log(spec @ fb.T + 1e-8)
    n = np.arange(n_mel)
    dct = np.cos(np.pi / n_mel * (n[None, :] + 0.5) * np.arange(n_c)[:, None])
    c = logmel @ dct.T
    c = c[:, 1:]  # drop energy: two voices at two levels
    c = (c - c.mean(0)) / (c.std(0) + 1e-6)
    rms = 10 * np.log10((f ** 2).mean(1) + 1e-10)
    return c, rms


def phrases(rms, min_sil=0.22, min_len=0.18):
    peak = np.percentile(rms, 95)
    thr = peak - 30
    on = rms > thr
    segs, start = [], None
    for i, v in enumerate(on):
        if v and start is None:
            start = i
        if not v and start is not None:
            segs.append([start, i]); start = None
    if start is not None:
        segs.append([start, len(on)])
    merged = []
    for s in segs:
        if merged and (s[0] - merged[-1][1]) * HOP < min_sil:
            merged[-1][1] = s[1]
        else:
            merged.append(s)
    out = []
    for a, b in merged:
        if (b - a) * HOP >= min_len:
            out.append((a * HOP, b * HOP, float(rms[a:b].mean() - peak)))
    return out


def dtw(a, b):
    # cosine distance, steps (1,1) (1,0) (0,1)
    an = a / (np.linalg.norm(a, axis=1, keepdims=True) + 1e-9)
    bn = b / (np.linalg.norm(b, axis=1, keepdims=True) + 1e-9)
    d = 1 - an @ bn.T
    n, m = d.shape
    acc = np.full((n + 1, m + 1), np.inf)
    acc[0, 0] = 0
    for i in range(1, n + 1):
        row = acc[i - 1]
        best = np.minimum(row[1:], row[:-1])
        cur = acc[i]
        di = d[i - 1]
        for j in range(1, m + 1):
            cur[j] = di[j - 1] + min(best[j - 1], cur[j - 1])
    i, j, path = n, m, []
    while i > 0 and j > 0:
        path.append((i - 1, j - 1))
        k = int(np.argmin([acc[i - 1, j - 1], acc[i - 1, j], acc[i, j - 1]]))
        if k == 0: i, j = i - 1, j - 1
        elif k == 1: i -= 1
        else: j -= 1
    path.reverse()
    return np.array(path), acc[n, m] / (n + m)


def main():
    user, ref, max_len, out = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
    yu, yr = load(user), load(ref)
    cu, ru = mfcc(yu)
    cr, rr = mfcc(yr)
    pu = [p for p in phrases(ru, min_len=0.06) if p[2] > -25]  # drop taps and clicks: far quieter than speech
    pr = phrases(rr)
    u0, u1 = pu[0][0], pu[-1][1]
    r0, r1 = pr[0][0], pr[-1][1]
    ia, ib = int(u0 / HOP), int(u1 / HOP)
    ja, jb = int(r0 / HOP), int(r1 / HOP)
    path, cost = dtw(cu[ia:ib], cr[ja:jb])
    ui = (path[:, 0] + ia) * HOP
    ri = (path[:, 1] + ja) * HOP
    to_ref = lambda t: float(np.interp(t, ui, ri))
    # how many of the recording's pauses land on a pause in the reference: a check on the alignment
    quiet = rr < (np.percentile(rr, 95) - 25)
    hits = 0
    for k in range(len(pu) - 1):
        mid = to_ref((pu[k][1] + pu[k + 1][0]) / 2)
        w = quiet[max(0, int(mid / HOP) - 12): int(mid / HOP) + 13]
        hits += bool(w.any())
    targets = [to_ref(p[0]) for p in pu]
    ref_end = r1
    plan = None
    for cap in (1.0, 1.04, 1.08, 1.12, 1.16, 1.2, 1.25):
        pos, items, late = 0.0, [], 0.0
        for k, (a, b, lvl) in enumerate(pu):
            start = max(targets[k] - r0, pos)
            nxt = (targets[k + 1] - r0) if k + 1 < len(pu) else max(ref_end - r0, start + 0.5)
            gap = min(0.3, max(0.1, (pu[k + 1][0] - b) if k + 1 < len(pu) else 0.1))
            slot = max(0.2, nxt - start - gap)
            tempo = min(cap, max(0.94 if b - a > 2.5 else 1.0, (b - a) / slot))  # a long phrase may ease a little
            length = (b - a) / tempo
            late = max(late, start - (targets[k] - r0))
            items.append(dict(src_start=round(a, 3), src_end=round(b, 3), out_start=round(start, 3), tempo=round(tempo, 3),
                              out_end=round(start + length, 3), ref_target=round(targets[k] - r0, 3)))
            pos = start + length + gap
        end = items[-1]['out_end']
        plan = dict(cap=cap, end=round(end, 3), max_late=round(late, 3), items=items)
        if end <= max_len and late <= 0.9:
            break
    res = dict(user_speech=round(u1 - u0, 2), ref_speech=round(r1 - r0, 2), ref_lead=round(r0, 3), n_user=len(pu), n_ref=len(pr),
               dtw_cost=round(float(cost), 3), pause_hits=f'{hits}/{len(pu) - 1}', max_len=max_len, **plan)
    json.dump(res, open(out, 'w'), indent=1)
    print(json.dumps({k: v for k, v in res.items() if k != 'items'}))
    for it in items:
        print('   ', it)


main()
