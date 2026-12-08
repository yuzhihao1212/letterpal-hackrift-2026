"""Render the intro film to PNG frames with headless Chrome.

    .venv/bin/python docs/video/intro/render.py OUT_DIR            # every frame
    .venv/bin/python docs/video/intro/render.py OUT_DIR 1.5 6.2    # stills at those seconds
    .venv/bin/python docs/video/intro/render.py OUT_DIR --range 4 8  # only the frames from 4 s up to 8 s

build.sh turns the frames and the soundtrack into the MP4.
"""
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    args = sys.argv[2:]
    only = None
    if args[:1] == ["--range"]:
        only, args = (float(args[1]), float(args[2])), args[3:]
    stills = [float(a) for a in args]
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
        page.on("console", lambda m: print("console:", m.text) if m.type in ("error", "warning") else None)
        page.on("pageerror", lambda e: print("pageerror:", e))
        page.goto((HERE / "intro.html").as_uri() + "?still")
        page.evaluate("window.introReady")
        info = page.evaluate("({fps: INTRO.FPS, duration: INTRO.DURATION})")
        if stills:
            times = [(f"still-{t:05.2f}.png", t) for t in stills]
        else:
            n = round(info["fps"] * info["duration"])
            times = [(f"f{i:04d}.png", i / info["fps"]) for i in range(n)]
            if only:  # re-render just part of the film
                times = [x for x in times if only[0] <= x[1] < only[1]]
        start = time.time()
        for i, (name, t) in enumerate(times):
            page.evaluate("t => INTRO.renderFrame(t)", t)
            page.screenshot(path=str(out / name), type="png")
            if i % 60 == 59:
                print(f"{i + 1}/{len(times)} frames, {time.time() - start:.0f}s", flush=True)
        browser.close()
    print(f"wrote {len(times)} frames to {out}")


if __name__ == "__main__":
    main()
