# Letterpal Demo Film (Remotion)

A 2:45 product film, 1920x1080 at 30 fps. One timeline, three renders:

| File | Sound |
|---|---|
| `out/letterpal-demo-voice.mp4` | music + SFX + voice |
| `out/letterpal-demo-voice-yu.mp4` | music + SFX + Yu's own voice (music about 3 dB lower under it) |
| `out/letterpal-demo.mp4` | music + SFX, no voice |
| `out/letterpal-demo-nobgm.mp4` | SFX only (optional, for a custom mix) |

`CUES.md` has the section timecodes, the voice timecodes, the feature checklist and the camera move in each section.

This is v2 of the picture (10 Dec 2026): a 3D phone, a keyframed camera in every section, lifted UI cards and a paper finish. Story, timing, voice, music and every number are v1's. The v1 renders are kept in `out/v1/`.

## Re-render

The camera never rests in v2, so a straight render is large (about 125 MB at CRF 17). Render one master, then encode the two deliverables from it; the picture is the same in both, so the second only needs its sound.

```bash
cd docs/video/promo || exit 1
npm install
mkdir -p out/v2
npx remotion render src/index.ts LetterpalDemo out/v2/master-voice.mp4 --props=props-voice.json --crf=17
npx remotion render src/index.ts LetterpalDemo out/v2/audio-music.wav
ffmpeg -y -i out/v2/master-voice.mp4 -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart out/letterpal-demo-voice.mp4
ffmpeg -y -i out/letterpal-demo-voice.mp4 -i out/v2/audio-music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -movflags +faststart out/letterpal-demo.mp4
```

A full render takes about 3 minutes on the laptop it was made on. For the SFX-only mix, render `out/v2/audio-sfx.wav` with `--props=props-nobgm.json` and mux it the same way.

`npm run dev` opens Remotion Studio for scrubbing. One frame: `npx remotion still src/index.ts LetterpalDemo out/qa/f.png --frame=2032`. A sheet of half-size stills: `node scripts/stills.mjs s4 2032 2050 2078` writes `out/qa/v2/s4-sheet.jpg`.

## Where Things Live

- `src/timeline.ts`: section lengths in beats, voice clip offsets, the music edit. Change timing here only.
- `src/Main.tsx`: section order, wipes, the SFX table, music level and ducking, the `bgm` and `voice` props.
- `src/sections/`: one file per narration section (2 and 3 share a file, since the scan runs across the cut).
- `src/workbench.ts`: the video-shotcraft workbench manifest, built from the same tables.
- `src/kit.tsx`, `src/theme.ts`: shared parts and the product's own tokens (paper, ink, one yellow, hard offsets).
- `src/cine.tsx`: the v2 kit. `Rig` and `moves()` (the camera: each move arrives on its frame, a slow push in between, blur on fast moves, the impact shake), `Phone3D` (the phone with thickness, shadow and lifted cards), `Backdrop` (light, drifting brand shapes), `Title` (masked word reveals), `Finish` (vignette and a still paper grain from `public/art/grain.png`; still, so it costs few bits).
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

`public/audio/vo-yu/sNN.norm.wav` are Yu's own recording of the same ten sections, with each phrase placed at the Sulafat clip's timing so the picture still fits (`scripts/voice_align.py` makes the plan, `scripts/voice_assemble.py` cuts and levels). To rebuild that film's sound and put it on the picture:

```bash
npx remotion render src/index.ts LetterpalDemo out/v2/audio-voice-yu.wav --props=props-voice-yu.json
ffmpeg -y -i out/letterpal-demo-voice.mp4 -i out/v2/audio-voice-yu.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -movflags +faststart out/letterpal-demo-voice-yu.mp4
```

`public/audio/vo/sNN.wav` are the recorded clips, one per narration section (Gemini TTS, voice Sulafat, made once outside this project; rendering only plays the files). `sNN.norm.wav` are the same clips at about -16 LUFS:

```bash
ffmpeg -i s01.wav -af "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000" -ac 1 s01.norm.wav
```

To swap in a new recording, replace the clip, re-run that line, and update its `dur` in `VO` (`src/timeline.ts`). If a clip grows by more than about a second, add beats to that section in `BEATS`. Cues inside a section are written as seconds into the clip (`vb('s4', 14.5)`), so re-check them against the new take with `ffmpeg -af silencedetect=noise=-33dB:d=0.09`.

## Music

`public/audio/bgm.mp3` is `bgm-tech-house.mp3` from the video-shotcraft skill's audio library, 124.005 BPM. `scripts/beat_analysis.py` produced `analysis/beat_data.json`. Cuts sit on beats; the edit list `MUSIC` in `timeline.ts` moves the breakdown under "Check It", the bass return under "+$413.50", the peak under "Tested" and the outro under the wordmark.

## v2 Rules

- Whole-frame impacts: three in the film (the lock in section 4, the scam stamp, the end lock-up). Element punch-ins are not impacts.
- A figure the voice is saying is still, or under a slow push, when it is spoken. Captions that must be read sit in screen space, outside the camera.
- No capture is shown above about 0.8x its native pixels (captures are 3x; the closest macro is about 2.4x CSS size).
- Nothing is random: every motion is a function of the frame.
- The chapter chip is never half-covered: it fades out for the frame ranges in `CHIP_HIDE` (`src/Main.tsx`). After moving a camera or an object near the top-left corner, re-run the scan: render with `{"bgm":false,"voice":false,"chip":false}` at `--scale=0.34 --muted`, then `python3 scripts/chip_scan.py <that file>` prints the ranges.
- Product names and labels are never cut by the frame edge during a hold.

## What Is Illustration, Not Capture

- The lines lifting off the letter in section 3, and the amount and date flying into the to-do card: a picture of what the app does, built from the real letter image and the real result screen.
- The mail slot in section 1, the flying code digits, the carried step and the light pulse in section 5, and the numbered pins on the scam text in section 7 (the three phrases are the letter's own words; the app's alert lists its own reasons).
- The two-reads diagram in section 4, including the two coloured scans and the "Unclear" read. The yellow "Check" badge is the app's own label (`checkField`); the diagram shows the rule in `app/pipeline.py`, not a screen.
- Madam Tan is the brand's senior Pal figure. No photos of people appear.
- Charts (87,000, the test results, the testers, 3 cents, the pilot path) are drawn in Remotion from the figures in `README.md` and `docs/07-submission.md`.
