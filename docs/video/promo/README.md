# Letterpal Demo Film (Remotion)

A 2:45 product film, 1920x1080 at 30 fps. One timeline, three renders:

| File | Sound |
|---|---|
| `out/letterpal-demo-voice.mp4` | music + SFX + voice |
| `out/letterpal-demo.mp4` | music + SFX, no voice |
| `out/letterpal-demo-nobgm.mp4` | SFX only (optional, for a custom mix) |

`CUES.md` has the section timecodes, the voice timecodes and the feature checklist.

## Re-render

```bash
cd docs/video/promo || exit 1
npm install
npx remotion render src/index.ts LetterpalDemo out/letterpal-demo-voice.mp4 --props=props-voice.json
npx remotion render src/index.ts LetterpalDemo out/letterpal-demo.mp4
npx remotion render src/index.ts LetterpalDemo out/letterpal-demo-nobgm.mp4 --props=props-nobgm.json
```

`npm run dev` opens Remotion Studio for scrubbing. One frame: `npx remotion still src/index.ts LetterpalDemo out/qa/f.png --frame=2032`.

## Where Things Live

- `src/timeline.ts`: section lengths in beats, voice clip offsets, the music edit. Change timing here only.
- `src/Main.tsx`: section order, wipes, the SFX table, music level and ducking, the `bgm` and `voice` props.
- `src/sections/`: one file per narration section (2 and 3 share a file, since the scan runs across the cut).
- `src/workbench.ts`: the video-shotcraft workbench manifest, built from the same tables.
- `src/kit.tsx`, `src/theme.ts`: shared parts and the product's own tokens (paper, ink, one yellow, hard offsets).
- `public/screens/`: app captures. `public/letters/`: sample letters from `samples/`. `public/audio/`: music, SFX, voice.

## Screens: Fake Mode, Committed Code

Every phone screen is a real capture of the app at committed `HEAD`, run in fake mode. Capturing and rendering make no Gemini, Vision or TTS call.

```bash
mkdir -p /tmp/letterpal-head && git archive HEAD | tar -x -C /tmp/letterpal-head
cd /tmp/letterpal-head || exit 1
/path/to/repo/.venv/bin/python /path/to/repo/docs/video/promo/scripts/capture.py /path/to/repo/docs/video/promo/public/screens
```

The script sets `FAKE_GEMINI=true`, an empty API key and the in-memory store, then drives Chrome at 390x844, 3x. The family code is random per run: after re-capturing `share`, update the four digits in `src/sections/S5Share.tsx` to match `share-tan-code.png`.

## Voice

`public/audio/vo/sNN.wav` are the recorded clips, one per narration section (Gemini TTS, voice Sulafat, made once outside this project; rendering only plays the files). `sNN.norm.wav` are the same clips at about -16 LUFS:

```bash
ffmpeg -i s01.wav -af "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000" -ac 1 s01.norm.wav
```

To swap in a new recording, replace the clip, re-run that line, and update its `dur` in `VO` (`src/timeline.ts`). If a clip grows by more than about a second, add beats to that section in `BEATS`. Cues inside a section are written as seconds into the clip (`vb('s4', 14.5)`), so re-check them against the new take with `ffmpeg -af silencedetect=noise=-33dB:d=0.09`.

## Music

`public/audio/bgm.mp3` is `bgm-tech-house.mp3` from the video-shotcraft skill's audio library, 124.005 BPM. `scripts/beat_analysis.py` produced `analysis/beat_data.json`. Cuts sit on beats; the edit list `MUSIC` in `timeline.ts` moves the breakdown under "Check It", the bass return under "+$413.50", the peak under "Tested" and the outro under the wordmark.

## What Is Illustration, Not Capture

- The two-reads diagram in section 4, including the "Unclear" read. The yellow "Check" badge is the app's own label (`checkField`); the diagram shows the rule in `app/pipeline.py`, not a screen.
- Madam Tan is the brand's senior Pal figure. No photos of people appear.
- Charts (87,000, the test results, the testers, 3 cents, the pilot path) are drawn in Remotion from the figures in `README.md` and `docs/07-submission.md`.
