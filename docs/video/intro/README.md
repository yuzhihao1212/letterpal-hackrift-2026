# Intro (5 seconds)

`docs/video/letterpal-intro.mp4` opens the demo video. Loose ink lines fly in and draw an envelope, the envelope turns out to be Pal, then the "letterpal" wordmark lands, the highlighter runs under it and the tagline fades up: "So a letter becomes a to-do, not a worry." It has its own sound and needs no narration.

| Seconds | What happens |
|---|---|
| 0.1–1.3 | Lines appear and gather into the envelope |
| 1.3 | Pal pops in |
| 1.8 | "letterpal" lands |
| 2.2 | The highlighter runs under the name |
| 2.7–5 | The tagline fades up and holds |

Everything is drawn in code, so there's no footage or stock music to license. The fonts are macOS system fonts, and Pal is `web/brand/mascot-wave.svg`.

## Files

- `intro.html`, `intro.js`: the film, drawn on one canvas. Each frame depends only on the time, so it renders the same every run. Open `intro.html` in Chrome to watch it loop, or add `?t=1.4` to hold one moment.
- `sound.py`: the soundtrack (plucked notes, a pop, a chord), made with numpy.
- `render.py`: steps headless Chrome through the 150 frames.
- `build.sh`: runs all of it and writes the MP4. Takes under a minute.

```bash
docs/video/intro/build.sh
```

Change a timing in `intro.js` and its cue in `sound.py` together.
