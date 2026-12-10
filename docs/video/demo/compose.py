"""Builds the demo video from a recorded voice-over, the app takes and the deck.

    python3 docs/video/demo/compose.py <voice.m4a> [--photo <hdb-letter.jpg>] [--plan]

1. Finds the speech in the voice-over. Pauses of 1.3 s or more split it into chunks; each of the
   script's 10 sections is matched to the chunk (or run of chunks) whose length fits its words,
   later takes winning, so a stumbled first try is dropped.
2. Rebuilds the voice with tighter pauses, and times every sentence from the pauses inside it.
3. Draws each section at 1920x1080, 30 fps: the phone takes (record.py), slides from the deck PDF,
   the letter photo and an end card. App actions are lined up with the sentence that names them.
4. Puts the 5-second intro first and mixes the intro sound, the music (music.py, dipped under the
   voice) and the voice.

--plan prints the timing and stops. Needs ffmpeg, pdftoppm, numpy and Pillow (system python3).
"""
import argparse
import json
import math
import re
import subprocess
import sys
import wave
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
TAKES = HERE / "takes"
BUILD = HERE / "build"
INTRO = ROOT / "docs/video/letterpal-intro.mp4"
PDF = ROOT / "docs/pitch/letterpal-hackrift.pdf"
SCRIPT = ROOT / "docs/video/narration-script.md"
URL = "letterpal-n64wsjkiaa-as.a.run.app"

W, H, FPS, SR = 1920, 1080, 30, 48000
INTRO_S = 5.0
LEAD = 0.5          # voice starts this long after the intro
GAP = 0.9           # silence between sections
MAX_PAUSE = 0.55    # longest pause kept inside a section
END_HOLD = 3.2      # end card after the last word
MAX_LEN = 179.0
XF = 0.35           # crossfade between sections
SW, SH = 1664, 936  # slides sit at this size, captions in the band below
SY = 22

INK, MUTED, PAPER, HL, WHITE = (21, 21, 15), (74, 73, 66), (243, 241, 234), (255, 214, 10), (255, 255, 255)
FONT = "/System/Library/Fonts/Supplemental/Arial.ttf"
FONT_B = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"

# What each section shows. anchors: sentence index -> (take mark, offset s): that sentence starts as
# the app reaches that moment. cuts: take time ranges dropped (waits). Sentences count from 0.
SECTIONS = [
    {"title": "Who it helps", "kind": "who", "slide_at": 4, "page": 2, "focus": (0.57, 0.3)},
    {"title": "Snap it", "kind": "phone", "take": "zh", "from": "snap", "to": "hear", "anchors": {2: ("snapped", -1.0)}},
    {"title": "Hear it", "kind": "phone", "take": "zh", "from": "hear", "to": "check",
     "anchors": {2: ("listen", -0.5), 3: ("ask", -0.2)}},
    {"title": "Check it", "kind": "phone", "take": "zh", "from": "check", "to": "end",
     "anchors": {1: ("on_letter", -0.6)}},
    {"title": "Share it", "kind": "two", "take": "share", "from": "share", "to": "end",
     "anchors": {1: ("code", -0.2), 2: ("claim", 0.0), 3: ("tick", -1.5)},
     "cuts": [("allow", 1.4, "claim", -0.8), ("tick", 2.2, "ticked", -1.6)]},
    {"title": "Remember it", "kind": "phone", "take": "repeat", "from": "repeat", "to": "end", "anchors": {2: ("card", -0.4)}},
    {"title": "Spot a scam", "kind": "phone", "take": "scam", "from": "scam", "to": "end",
     "anchors": {1: ("alert", -0.3), 4: ("call", -0.3)}},
    {"title": "Tested", "kind": "slide", "page": 11, "focus": (0.25, 0.55)},
    {"title": "What's next", "kind": "slide", "page": 13, "focus": (0.5, 0.55)},
    {"title": "Close", "kind": "end"},
]


def run(*a, **k):
    return subprocess.run(a, check=True, **k)


# ------------------------------------------------------------------ script

def script_sections():
    s = SCRIPT.read_text().split("## Script", 1)[1]
    secs = re.findall(r"\*\*\d+ · [^*]+\*\*\n(.+?)(?=\n\n|\Z)", s, re.S)
    assert len(secs) == len(SECTIONS), f"script has {len(secs)} sections, expected {len(SECTIONS)}"
    return [" ".join(t.split()) for t in secs]


def sentences(text):
    out, cur, i = [], "", 0
    while i < len(text):
        cur += text[i]
        if text[i] in ".?!":
            while i + 1 < len(text) and text[i + 1] in "\"”'":
                i += 1
                cur += text[i]
            if i + 1 >= len(text) or text[i + 1] == " ":
                out.append(cur.strip())
                cur = ""
        i += 1
    if cur.strip():
        out.append(cur.strip())
    return out


# ------------------------------------------------------------------ voice

def load_voice(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"])
    return np.frombuffer(raw, "<i2").astype(np.float32) / 32768


def speech_runs(x, min_gap, start=0, end=None):
    """(start, end) seconds of speech in x[start:end], split at silences of at least min_gap."""
    hop = SR // 100
    seg = x[start:end]
    n = len(seg) // hop
    rms = np.sqrt(np.mean(seg[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms)
    full = 20 * np.log10(np.sqrt(np.mean(x[: len(x) // hop * hop].reshape(-1, hop) ** 2, axis=1) + 1e-12))
    thr = max(np.percentile(full, 10) + 10, np.percentile(full, 95) - 32)
    on = db > thr
    runs, i = [], 0
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j]:
                j += 1
            runs.append([i, j])
            i = j
        else:
            i += 1
    merged = []
    for a, b in runs:
        if merged and (a - merged[-1][1]) / 100 < min_gap:
            merged[-1][1] = b
        else:
            merged.append([a, b])
    t0 = start / SR
    return [(t0 + a / 100, t0 + b / 100) for a, b in merged if (b - a) >= 12]


def match_sections(chunks, texts):
    """Pick, for each section in order, a run of 1-3 consecutive chunks; skipped chunks are retakes."""
    chars = [len(t) for t in texts]
    rate = sum(b - a for a, b in chunks) / sum(chars)
    exp = [c * rate for c in chars]
    n, K = len(chunks), len(texts)
    INF = 1e9
    best = [[INF] * (n + 1) for _ in range(K + 1)]
    back = [[None] * (n + 1) for _ in range(K + 1)]
    best[0][0] = 0
    for k in range(K):
        for j in range(n + 1):
            if best[k][j] >= INF:
                continue
            for a in range(j, n):
                skip = sum(0.6 for _ in range(j, a))
                for b in range(a, min(a + 3, n)):
                    dur = chunks[b][1] - chunks[a][0]
                    cost = best[k][j] + skip + 3 * abs(math.log(dur / exp[k])) + 0.35 * (b - a) - 0.002 * a
                    if cost < best[k + 1][b + 1]:
                        best[k + 1][b + 1] = cost
                        back[k + 1][b + 1] = (j, a, b)
    j = min(range(n + 1), key=lambda j: best[K][j] + 0.6 * (n - j))
    picks = []
    for k in range(K, 0, -1):
        pj, a, b = back[k][j]
        picks.append((a, b))
        j = pj
    picks.reverse()
    return picks, exp


def plan_voice(x, texts):
    chunks = speech_runs(x, 1.3)
    picks, exp = match_sections(chunks, texts)
    secs = []
    for k, (a, b) in enumerate(picks):
        s0, s1 = chunks[a][0], chunks[b][1]
        subs = speech_runs(x, 0.28, int(s0 * SR), int(s1 * SR) + 1)
        secs.append({"src": (s0, s1), "subs": subs, "chunks": (a, b), "exp": exp[k]})
    return chunks, secs


def sentence_starts(sub, sents):
    """Start time of each sentence, as an offset into the section's sub-runs."""
    if len(sub) == len(sents):
        return [s[0] for s in sub]
    total = sub[-1][1] - sub[0][0]
    chars = [len(s) for s in sents]
    cum = np.cumsum([0] + chars[:-1]) / sum(chars)
    starts = [s[0] for s in sub]
    out, used = [], set()
    for c in cum:
        target = sub[0][0] + c * total
        near = min((abs(s - target), s) for s in starts if s not in used and (not out or s > out[-1]))if any(s not in used and (not out or s > out[-1]) for s in starts) else None
        if near and near[0] < 0.9:
            out.append(near[1])
            used.add(near[1])
        else:
            out.append(max(target, out[-1] + 0.5) if out else target)
    return out


def build_voice(x, secs, texts):
    """The new voice track on the video's clock, plus each section's span and sentence times."""
    pieces = []  # (src_start, src_end, dst_start)
    t = INTRO_S + LEAD
    for k, sec in enumerate(secs):
        subs = sec["subs"]
        sents = sentences(texts[k])
        starts_src = sentence_starts(subs, sents)
        mapping = []  # src time -> dst time, at each sub start
        sec_start = t
        prev_end = None
        for (a, b) in subs:
            a2, b2 = max(sec["src"][0], a - 0.08), b + 0.15
            if prev_end is not None:
                t += min(MAX_PAUSE, max(0.12, a2 - prev_end))
            pieces.append((a2, b2, t))
            mapping.append((a2, b2, t))
            t += b2 - a2
            prev_end = b2

        def to_dst(s):
            for a2, b2, d in mapping:
                if s <= b2:
                    return d + max(0, s - a2)
            return mapping[-1][2] + (mapping[-1][1] - mapping[-1][0])
        sec["sent"] = list(zip(sents, [to_dst(s) for s in starts_src]))
        sec["span"] = (sec_start, t)
        t += GAP
    return pieces, t - GAP


def write_voice(x, pieces, length, path, speed):
    out = np.zeros(int((length + 1) * SR), np.float32)
    for a, b, d in pieces:
        seg = x[int(a * SR): int(b * SR)].copy()
        f = min(len(seg), int(0.01 * SR))
        if f:
            seg[:f] *= np.linspace(0, 1, f)
            seg[-f:] *= np.linspace(1, 0, f)
        i = int(d * SR)
        out[i: i + len(seg)] += seg[: len(out) - i]
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(out, -1, 1) * 32767).astype("<i2").tobytes())


# ------------------------------------------------------------------ pictures

def font(size, bold=False):
    return _font(size, bold)


@lru_cache(maxsize=32)
def _font(size, bold):
    return ImageFont.truetype(FONT_B if bold else FONT, size)


def wrap(draw, text, f, width):
    words, lines, cur = text.split(), [], ""
    for w_ in words:
        test = (cur + " " + w_).strip()
        if draw.textlength(test, font=f) <= width:
            cur = test
        else:
            lines.append(cur)
            cur = w_
    if cur:
        lines.append(cur)
    return lines


@lru_cache(maxsize=64)
def text_panel(text, width, size):
    f = font(size, True)
    d = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    lines = wrap(d, text, f, width)
    lh = int(size * 1.28)
    im = Image.new("RGBA", (width, lh * len(lines) + 10), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for i, ln in enumerate(lines):
        d.text((0, i * lh), ln, font=f, fill=INK)
    return im


@lru_cache(maxsize=64)
def caption_pill(text):
    f = font(38, True)
    d = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    lines = wrap(d, text, f, 1480)
    lh = 50
    w = int(max(d.textlength(ln, font=f) for ln in lines)) + 64
    h = lh * len(lines) + 34
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), radius=24, fill=(21, 21, 15, 228))
    for i, ln in enumerate(lines):
        tw = d.textlength(ln, font=f)
        d.text(((w - tw) / 2, 15 + i * lh), ln, font=f, fill=WHITE)
    return im


@lru_cache(maxsize=16)
def chip(num, title):
    f = font(30, True)
    d = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    tw = int(d.textlength(title, font=f))
    im = Image.new("RGBA", (tw + 92, 56), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse((0, 2, 52, 54), fill=HL)
    nt = str(num)
    d.text((26 - d.textlength(nt, font=f) / 2, 10), nt, font=f, fill=INK)
    d.text((70, 10), title, font=f, fill=MUTED)
    return im


@lru_cache(maxsize=4)
def phone_chrome(screen_h):
    sw = round(screen_h * 780 / 1688)
    pad, r = 14, round(screen_h * 0.07)
    ow, oh = sw + 2 * pad, screen_h + 2 * pad
    shadow = Image.new("RGBA", (ow + 120, oh + 120), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((60, 80, 60 + ow, 80 + oh), radius=r + pad, fill=(21, 21, 15, 70))
    shadow = shadow.filter(ImageFilter.GaussianBlur(26))
    body = Image.new("RGBA", (ow, oh), (0, 0, 0, 0))
    ImageDraw.Draw(body).rounded_rectangle((0, 0, ow - 1, oh - 1), radius=r + pad, fill=INK)
    mask = Image.new("L", (sw, screen_h), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, sw - 1, screen_h - 1), radius=r, fill=255)
    return shadow, body, mask, (sw, screen_h), pad


class TakeFrames:
    def __init__(self, name):
        self.dir = TAKES / name
        m = json.loads((self.dir / "marks.json").read_text())
        self.marks, self.phones = m["marks"], m["phones"]
        self.frames = {p: json.loads((self.dir / p / "meta.json").read_text())["frames"] for p in self.phones}
        self.times = {p: np.array([f[0] for f in fr]) for p, fr in self.frames.items()}

    def frame(self, phone, t):
        i = max(0, int(np.searchsorted(self.times[phone], t, side="right")) - 1)
        return self.dir / phone / self.frames[phone][i][1]


@lru_cache(maxsize=96)
def screen_img(path, size, zoom_key=None):
    im = Image.open(path).convert("RGB")
    if zoom_key:
        (cx, cy), z = zoom_key
        w, h = im.size
        cw, ch = w / z, h / z
        x0 = min(max(0, cx - cw / 2), w - cw)
        y0 = min(max(0, cy - ch / 2), h - ch)
        im = im.crop((round(x0), round(y0), round(x0 + cw), round(y0 + ch)))
    return im.resize(size, Image.LANCZOS)


def paste_phone(canvas, img_path, cx, cy, screen_h, zoom=None):
    shadow, body, mask, size, pad = phone_chrome(screen_h)
    ow, oh = body.size
    x, y = round(cx - ow / 2), round(cy - oh / 2)
    canvas.alpha_composite(shadow, (x - 60, y - 60))
    canvas.alpha_composite(body, (x, y))
    scr = screen_img(img_path, size, zoom)
    canvas.paste(scr, (x + pad, y + pad), mask)


@lru_cache(maxsize=8)
def slide_img(page):
    out = BUILD / f"slide-{page}.png"
    if not out.exists():
        run("pdftoppm", "-png", "-r", "220", "-f", str(page), "-l", str(page), "-singlefile",
            "-scale-to-x", str(SW * 5 // 4), "-scale-to-y", str(SH * 5 // 4), str(PDF), str(out.with_suffix("")))
    return Image.open(out).convert("RGB")


def kenburns(src, p, focus, z1=1.06, out=(W, H)):
    """src zoomed from 1 to z1 towards focus (0-1 coords), as p goes 0 to 1."""
    e = p * p * (3 - 2 * p)
    z = 1 + (z1 - 1) * e
    w, h = src.size
    cw, ch = w / z, h / z
    x0 = (w - cw) * focus[0]
    y0 = (h - ch) * focus[1]
    return src.resize(out, Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch))


@lru_cache(maxsize=2)
def photo_img(path):
    im = Image.open(path)
    from PIL import ImageOps
    im = ImageOps.exif_transpose(im).convert("RGB")
    if im.width > im.height:
        im = im.rotate(-90, expand=True)
    im.thumbnail((1600, 2200))
    return im


@lru_cache(maxsize=1)
def end_card():
    p = BUILD / "intro-last.png"
    if not p.exists():
        run("ffmpeg", "-v", "error", "-y", "-sseof", "-0.05", "-i", str(INTRO), "-frames:v", "1", "-update", "1", str(p))
    im = Image.open(p).convert("RGBA")
    d = ImageDraw.Draw(im)
    f = font(36, False)
    t = f"Try it: {URL}"
    d.text(((W - d.textlength(t, font=f)) / 2, 950), t, font=f, fill=MUTED)
    return im


# ------------------------------------------------------------------ time maps

class Warp:
    """Video time -> take time for one section: plays at 1x and holds, or speeds up to keep up."""

    def __init__(self, take, cfg, span, sent):
        m = dict(take.marks)
        self.cuts = []
        for c in cfg.get("cuts", []):
            a, b = m[c[0]] + c[1], m[c[2]] + c[3]
            if b > a:
                self.cuts.append((a, b))
        pts = [(span[0], m[cfg["from"]])]
        for idx, (mark, off) in sorted(cfg.get("anchors", {}).items()):
            if idx < len(sent):
                pts.append((sent[idx][1], m[mark] + off))
        pts.append((span[1], m[cfg["to"]]))
        self.pts = [(v, self.eff(tk)) for v, tk in pts]
        self.speeds = []
        for (v0, k0), (v1, k1) in zip(self.pts, self.pts[1:]):
            self.speeds.append(round((k1 - k0) / max(0.01, v1 - v0), 2))

    def eff(self, t):  # raw take time -> time with the cuts removed
        for a, b in self.cuts:
            if t > b:
                t -= b - a
            elif t > a:
                t = a
        return t

    def raw(self, e):
        for a, b in self.cuts:
            if e > a:
                e += b - a
        return e

    def __call__(self, v):
        pts = self.pts
        if v <= pts[0][0]:
            return self.raw(pts[0][1])
        for (v0, k0), (v1, k1) in zip(pts, pts[1:]):
            if v <= v1:
                dk, dv = k1 - k0, v1 - v0
                if dk <= dv:
                    return self.raw(k0 + min(v - v0, dk))
                return self.raw(k0 + (v - v0) * dk / dv)
        return self.raw(pts[-1][1])


# ------------------------------------------------------------------ drawing

def current_sentence(sent, t):
    cur = sent[0][0]
    for s, st in sent:
        if t >= st - 0.05:
            cur = s
    return cur


def draw_section(k, t, ctx):
    cfg, sec = SECTIONS[k], ctx["secs"][k]
    span = ctx["vspan"][k]
    canvas = Image.new("RGBA", (W, H), PAPER + (255,))
    sent = sec["sent"]
    line = current_sentence(sent, t)
    kind = cfg["kind"]
    if kind in ("phone", "two"):
        take, warp = ctx["takes"][cfg["take"]], ctx["warps"][k]
        tk = warp(t)
        zoom = None
        if cfg.get("zoom"):
            mark, delay, centre, z = cfg["zoom"]
            z0 = take.marks[mark] + delay
            if tk > z0:
                p = min(1, (tk - z0) / 0.8)
                p = p * p * (3 - 2 * p)
                zz = 1 + (z - 1) * p
                zoom = (centre, round(zz, 3))
        if kind == "phone":
            paste_phone(canvas, take.frame("tan", tk), 620, 540, 968, zoom)
            x0, width, size = 1070, 760, 50
        else:
            d = ImageDraw.Draw(canvas)
            for (who, label, cx) in (("tan", "Madam Tan", 420), ("priya", "Priya", 930)):
                paste_phone(canvas, take.frame(who, tk), cx, 575, 880)
                f = font(30, True)
                d.text((cx - d.textlength(label, font=f) / 2, 42), label, font=f, fill=MUTED)
            x0, width, size = 1270, 580, 44
        canvas.alpha_composite(chip(k + 1, cfg["title"]), (x0, 250))
        canvas.alpha_composite(text_panel(line, width, size), (x0, 340))
    elif kind == "who":
        split = sent[cfg["slide_at"]][1] if len(sent) > cfg["slide_at"] else span[1]
        if t < split:
            ph = photo_img(ctx["photo"]) if ctx["photo"] else None
            if ph:
                p = (t - span[0]) / max(0.1, split - span[0])
                h = 1000
                img = kenburns(ph, min(1, p), (0.5, 0.35), 1.10, (round(h * ph.width / ph.height), h))
                sh = Image.new("RGBA", (img.width + 100, img.height + 100), (0, 0, 0, 0))
                ImageDraw.Draw(sh).rectangle((50, 60, 50 + img.width, 60 + img.height), fill=(21, 21, 15, 60))
                sh = sh.filter(ImageFilter.GaussianBlur(20))
                x = (W - img.width) // 2
                canvas.alpha_composite(sh, (x - 50, 40 - 50))
                canvas.paste(img, (x, 40))
            else:
                canvas = slide_img(1).resize((W, H)).convert("RGBA")
        else:
            p = (t - split) / max(0.1, span[1] - split)
            canvas = Image.new("RGBA", (W, H), PAPER + (255,))
            canvas.paste(kenburns(slide_img(cfg["page"]), min(1, p), cfg["focus"], 1.12, (SW, SH)), ((W - SW) // 2, SY))
            if t - split < XF:
                prev = draw_who_photo_only(ctx, span, split, split - 0.001)
                canvas = Image.blend(prev, canvas, (t - split) / XF)
        pill = caption_pill(line)
        canvas.alpha_composite(pill, ((W - pill.width) // 2, H - pill.height - 36))
    elif kind == "slide":
        p = (t - span[0]) / max(0.1, span[1] - span[0])
        canvas.paste(kenburns(slide_img(cfg["page"]), min(1, p), cfg["focus"], 1.07, (SW, SH)), ((W - SW) // 2, SY))
        pill = caption_pill(line)
        canvas.alpha_composite(pill, ((W - pill.width) // 2, H - pill.height - 14))
    elif kind == "end":
        canvas = end_card().copy()
    return canvas


def draw_who_photo_only(ctx, span, split, t):
    saved = SECTIONS[0]["slide_at"]
    sec = ctx["secs"][0]
    sent = sec["sent"]
    sec["sent"] = sent  # unchanged; draw the photo half at time t
    canvas = Image.new("RGBA", (W, H), PAPER + (255,))
    ph = photo_img(ctx["photo"]) if ctx["photo"] else None
    if ph:
        h = 1000
        img = kenburns(ph, 1, (0.5, 0.35), 1.10, (round(h * ph.width / ph.height), h))
        x = (W - img.width) // 2
        canvas.paste(img, (x, 40))
    else:
        canvas = slide_img(1).resize((W, H)).convert("RGBA")
    _ = saved
    return canvas


def frame_at(t, ctx):
    vs = ctx["vspan"]
    k = next((i for i, (a, b) in enumerate(vs) if t < b), len(vs) - 1)
    im = draw_section(k, t, ctx)
    if k > 0 and t - vs[k][0] < XF:
        prev = draw_section(k - 1, t, ctx)
        im = Image.blend(prev, im, (t - vs[k][0]) / XF)
    return im.convert("RGB")


# ------------------------------------------------------------------ main

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("voice")
    ap.add_argument("--photo", default="")
    ap.add_argument("--plan", action="store_true")
    ap.add_argument("--out", default=str(BUILD / "letterpal-demo.mp4"))
    ap.add_argument("--only", default="", help="render only this time range, e.g. 20-40 (for checks)")
    a = ap.parse_args()
    BUILD.mkdir(exist_ok=True)

    texts = script_sections()
    x = load_voice(a.voice)
    chunks, secs = plan_voice(x, texts)
    pieces, voice_end = build_voice(x, secs, texts)
    total = voice_end + END_HOLD
    print(f"voice: {len(x) / SR:.1f} s recorded, {len(chunks)} chunks; video {total:.1f} s")
    for k, s in enumerate(secs):
        a_, b_ = s["chunks"]
        print(f"  {k + 1:2} {SECTIONS[k]['title']:<13} chunks {a_ + 1}-{b_ + 1}  {s['src'][0]:6.1f}-{s['src'][1]:6.1f}  "
              f"{s['src'][1] - s['src'][0]:5.1f} s (expected {s['exp']:4.1f})  {len(s['subs'])} pieces / {len(s['sent'])} sentences"
              f"  -> {s['span'][0]:6.1f}-{s['span'][1]:6.1f}")
    used = {i for s in secs for i in range(s["chunks"][0], s["chunks"][1] + 1)}
    dropped = [f"{c[0]:.1f}-{c[1]:.1f}" for i, c in enumerate(chunks) if i not in used]
    if dropped:
        print("  dropped (retakes or noise):", ", ".join(dropped))
    if total > MAX_LEN:
        print(f"WARNING: {total:.1f} s is over {MAX_LEN} s")

    # Each section's picture runs from just before its first word to just before the next one's.
    vspan = []
    for k, s in enumerate(secs):
        start = INTRO_S if k == 0 else s["span"][0] - GAP / 2
        end = secs[k + 1]["span"][0] - GAP / 2 if k + 1 < len(secs) else total
        vspan.append((start, end))
    takes = {n: TakeFrames(n) for n in {c["take"] for c in SECTIONS if "take" in c}}
    warps = {}
    for k, cfg in enumerate(SECTIONS):
        if "take" in cfg:
            warps[k] = Warp(takes[cfg["take"]], cfg, vspan[k], secs[k]["sent"])
            print(f"  {k + 1:2} {cfg['title']:<13} take speeds {warps[k].speeds}")
    if a.plan:
        for k, s in enumerate(secs):
            for sent, st in s["sent"]:
                print(f"     {st:6.1f}  {sent[:70]}")
        return

    ctx = {"secs": secs, "vspan": vspan, "takes": takes, "warps": warps, "photo": a.photo}
    voice_wav = BUILD / "voice.wav"
    write_voice(x, pieces, total, voice_wav, 1.0)
    music_wav = BUILD / "music.wav"
    run(sys.executable, str(HERE / "music.py"), f"{total - INTRO_S:.2f}", f"{vspan[-1][0] - INTRO_S:.2f}", str(music_wav))

    t_from, t_to = INTRO_S, total
    if a.only:
        t_from, t_to = (float(v) for v in a.only.split("-"))
    body = BUILD / "body.mp4"
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                            "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                            "-pix_fmt", "yuv420p", str(body)], stdin=subprocess.PIPE)
    n = int(round((t_to - t_from) * FPS))
    for i in range(n):
        t = t_from + i / FPS
        enc.stdin.write(frame_at(t, ctx).tobytes())
        if i % (FPS * 10) == 0:
            print(f"  frame {t:6.1f} s", flush=True)
    enc.stdin.close()
    enc.wait()
    if a.only:
        print("wrote", body)
        return

    out = Path(a.out)
    fc = (
        f"[0:v]fps={FPS},format=yuv420p[iv];[1:v]format=yuv420p[bv];[iv][bv]concat=n=2:v=1:a=0[v];"
        f"[3:a]aresample={SR},aformat=channel_layouts=stereo,highpass=f=80,"
        f"acompressor=threshold=-20dB:ratio=3:attack=5:release=150,loudnorm=I=-16:TP=-2[vo];"
        f"[vo]asplit=2[vo1][vo2];"
        f"[2:a]aresample={SR},adelay={int(INTRO_S * 1000)}|{int(INTRO_S * 1000)},volume=0.55[mus];"
        f"[mus][vo2]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=600[musd];"
        f"[0:a]aresample={SR},atrim=0:{INTRO_S},volume=0.9[ia];"
        f"[ia][musd][vo1]amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.95,atrim=0:{total:.2f}[a]"
    )
    run("ffmpeg", "-v", "error", "-y", "-i", str(INTRO), "-i", str(body), "-i", str(music_wav), "-i", str(voice_wav),
        "-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
        "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(out))
    print("wrote", out)


if __name__ == "__main__":
    main()
