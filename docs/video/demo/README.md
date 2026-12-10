# Demo video (3 minutes max)

Voice first, then the picture is cut to fit it. The script is [`../narration-script.md`](../narration-script.md): 10 sections, read with 2 seconds of silence between them.

| File | What it does |
|---|---|
| `record.py` | Drives the app in fake mode (no Gemini, Vision or TTS calls) at phone size and records each scene frame by frame, with named marks: `takes/<take>/`. |
| `music.py` | Soft, upbeat music made in code (no licence), resolving on the end card. |
| `compose.py` | Splits the voice-over at the pauses (keeping the last take of each section), tightens the gaps, times every sentence, lines app actions up with the sentence that names them, draws 1920x1080 frames (phones, deck slides, the letter photo, an end card), and mixes the intro sound, music and voice. |

```bash
PYTHONPATH=. .venv/bin/python docs/video/demo/record.py
```

```bash
python3 docs/video/demo/compose.py voiceover.m4a --plan
```

```bash
python3 docs/video/demo/compose.py voiceover.m4a --photo <photo of the printed HDB letter>
```

`--plan` prints which part of the recording went to each section, the timing of every sentence and how fast each take plays. The video lands in `build/letterpal-demo.mp4`. `takes/`, `build/` and voice files stay out of git; so does the letter photo, which is passed by path.

The app footage is fake mode: real screens of the app, with answers replayed from saved Gemini results in `samples/cache`.
