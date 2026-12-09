// video-shotcraft workbench manifest (references/workbench.md, sections 2 and 3).
// Every table is imported from Main.tsx / timeline.ts: the render and this list read the same data.
import { Main, SECTIONS, WIPES, SFX } from './Main';
import { SHOTS, TOTAL_FRAMES, MUSIC, VO, CHAPTERS, voStart, srcSec } from './timeline';
import { C, FPS, bf } from './theme';
import { Wipe } from './kit';

const TITLES: Record<string, string> = Object.fromEntries(CHAPTERS.map((c) => [c.key, `${c.n} ${c.title}`]));

export const WORKBENCH = {
  name: 'Letterpal · Demo Film',
  fps: FPS,
  width: 1920,
  height: 1080,
  total: TOTAL_FRAMES,
  background: C.bg,
  shots: SECTIONS.map((s) => ({
    id: s.key,
    label: s.key === 'intro' ? '00 Intro' : s.key === 's2' ? '02 Snap It + 03 Hear It' : s.key === 's10' ? '10 Close' : TITLES[s.key],
    from: SHOTS[s.key].from,
    duration: SHOTS[s.to ?? s.key].to - SHOTS[s.key].from,
    component: s.C,
  })),
  transitions: WIPES.map((w, i) => ({
    id: `wipe-${i}`,
    label: 'Brand Wipe',
    from: w.at - 9,
    duration: 19,
    component: Wipe,
    props: { at: 9, color: w.color ?? C.hl, dir: w.dir ?? 1 },
    schema: [{ type: 'color', key: 'color', label: 'Band colour', default: C.hl }],
    cardId: 'brand-wipe',
    cardName: 'Brand Wipe',
  })),
  captions: [],
  overlays: [],
  sfx: SFX.map((s) => ({ from: Math.max(0, Math.round(s.f)), duration: s.d ?? 60, src: `audio/sfx/${s.src}.mp3`, volume: s.v })),
  bgm: MUSIC.map(([filmBeat, srcBeat], i) => ({
    from: bf(filmBeat),
    duration: (i + 1 < MUSIC.length ? bf(MUSIC[i + 1][0]) : TOTAL_FRAMES) - bf(filmBeat),
    src: 'audio/bgm.mp3',
    startFrom: Math.round(srcSec(srcBeat) * FPS),
    volume: 0.3,
  })),
  voice: VO.map((v) => ({ from: voStart(v.key), duration: Math.ceil(v.dur * FPS), src: `audio/vo/${v.file}.norm.wav`, volume: 1 })),
  original: Main,
};
