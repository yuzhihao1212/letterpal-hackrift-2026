"""Find the film frames where something passes under the chapter chip (top-left corner).

Run on a render made with the chip off:
  npx remotion render src/index.ts LetterpalDemo out/qa/scan.mp4 --props=out/qa/props-scan.json --scale=0.34 --muted
  python3 scripts/chip_scan.py out/qa/scan.mp4
(props-scan.json is {"bgm":false,"voice":false,"chip":false}). Prints the ranges for CHIP_HIDE in src/Main.tsx.
"""
import subprocess, sys
import numpy as np

SRC = sys.argv[1]
# (start, length, title, dark) from src/timeline.ts
SECTIONS = [(116, 581, 'Who It Helps', 0), (697, 348, 'Snap It', 0), (1045, 523, 'Hear It', 0), (1568, 580, 'Check It', 1), (2148, 494, 'Share It', 0),
            (2642, 435, 'Remember It', 0), (3077, 639, 'Spot a Scam', 0), (3716, 639, 'Tested', 1), (4355, 377, "What's Next", 0)]
W, H = 652, 366
K = W / 1920
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', SRC, '-vf', f'crop={int(420*K)}:{int(124*K)}:0:0,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
cw, ch = int(420 * K), int(124 * K)
frames = np.frombuffer(raw, np.uint8).reshape(-1, ch, cw)
out = []
for start, length, title, dark in SECTIONS:
    x0, x1 = int(48 * K), int((64 + 66 + 16 + 20 * len(title) + 16) * K)
    y0, y1 = int(40 * K), int(112 * K)
    flags = []
    for f in range(start + 8, start + length - 3):
        r = frames[f, y0:y1, x0:x1].astype(int)
        n = r.size
        if dark:
            hit = (r > 110).sum() / n > 0.006
        else:
            # ink, or pure white paper/cards (the backdrop never reaches either), or a hard edge
            edge = np.abs(np.diff(r, axis=1)).max() if r.shape[1] > 1 else 0
            hit = (r < 105).sum() / n > 0.004 or (r > 251).sum() / n > 0.02 or edge > 60
        flags.append(hit)
    flags = np.array(flags)
    idx = np.nonzero(flags)[0]
    if not len(idx):
        continue
    runs, a, b = [], idx[0], idx[0]
    for i in idx[1:]:
        if i - b > 30:  # gaps shorter than a second stay hidden
            runs.append((a, b)); a = i
        b = i
    runs.append((a, b))
    for a, b in runs:
        out.append((max(start + 8, start + 8 + a - 3), min(start + length, start + 8 + b + 3), title))
for a, b, t in out:
    print(f'  [{a}, {b}], // {t}: {a/30:.1f}-{b/30:.1f} s')
