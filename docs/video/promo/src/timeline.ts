// The one timeline, shared by the voiced and the unvoiced render.
// Sections are in beats so every cut sits on the music. Each section is sized to hold its voice clip
// (public/audio/vo/sNN.wav) with about 0.6 s of lead-in and 1.3 to 2 s of tail. Cues inside a section are
// written as "seconds into the voice clip" and snapped to the nearest half beat, so the picture follows
// the sentence and still lands on the grid. SFX, music edits and the cue sheet all derive from here.
import { bf, BEAT_INT, FPS, SOURCE_BEAT0 } from './theme';

export type SectionKey = 'intro' | 's1' | 's2' | 's3' | 's4' | 's5' | 's6' | 's7' | 's8' | 's9' | 's10';

// [start beat, end beat]
export const BEATS: Record<SectionKey, [number, number]> = {
  intro: [0, 8],
  s1: [8, 48], // Who it helps      voice 17.45 s
  s2: [48, 72], // Snap it           voice  9.40 s
  s3: [72, 108], // Hear it          voice 15.37 s
  s4: [108, 148], // Check it        voice 17.02 s   music breakdown; comes back on beat 140 = "agree"
  s5: [148, 182], // Share it        voice 14.10 s
  s6: [182, 212], // Remember it     voice 12.62 s   bass returns on beat 206 = "+$413.50"
  s7: [212, 256], // Spot a scam     voice 19.38 s
  s8: [256, 300], // Tested          voice 19.42 s   the track's peak section
  s9: [300, 326], // What's next     voice 10.52 s
  s10: [326, 342], // Close          voice  3.63 s
};

export const SHOTS = Object.fromEntries(
  (Object.keys(BEATS) as SectionKey[]).map((k) => [k, { from: bf(BEATS[k][0]), to: bf(BEATS[k][1]) }]),
) as Record<SectionKey, { from: number; to: number }>;

export const TOTAL_FRAMES = bf(342);

/** local frame of beat n inside a section */
export const lb = (k: SectionKey, n: number) => bf(BEATS[k][0] + n) - bf(BEATS[k][0]);

// ---- voice
export const VO: { key: SectionKey; file: string; dur: number; lead: number }[] = [
  { key: 's1', file: 's01', dur: 17.45, lead: 0.6 },
  { key: 's2', file: 's02', dur: 9.4, lead: 0.6 },
  { key: 's3', file: 's03', dur: 15.37, lead: 0.6 },
  { key: 's4', file: 's04', dur: 17.02, lead: 0.6 },
  { key: 's5', file: 's05', dur: 14.1, lead: 0.6 },
  { key: 's6', file: 's06', dur: 12.62, lead: 0.6 },
  { key: 's7', file: 's07', dur: 19.38, lead: 0.6 },
  { key: 's8', file: 's08', dur: 19.42, lead: 0.6 },
  { key: 's9', file: 's09', dur: 10.52, lead: 0.6 },
  { key: 's10', file: 's10', dur: 3.63, lead: 1.2 },
];
// A second voice set: Yu's own recording (public/audio/vo-yu/sNN.norm.wav). Each spoken phrase was placed at the
// time the reference clip says it (scripts/voice_align.py, scripts/voice_assemble.py), so the picture cues above
// still hold. Only the clip length and the music ducking read these lengths.
export const VO_DUR: Record<string, Record<string, number>> = {
  yu: {s01: 17.71, s02: 9.69, s03: 15.81, s04: 17.49, s05: 13.95, s06: 12.97, s07: 19.83, s08: 20.35, s09: 10.73, s10: 4.37},
};
const LEAD = Object.fromEntries(VO.map((v) => [v.key, v.lead])) as Record<string, number>;
/** film frame where a section's voice clip starts */
export const voStart = (k: SectionKey) => SHOTS[k].from + Math.round(LEAD[k] * FPS);
/** local frame at which the voice is `sec` seconds into the section's clip */
export const vf = (k: SectionKey, sec: number) => Math.round((LEAD[k] + sec) * FPS);
/** the same moment, snapped to the nearest half beat of the film grid (local frame) */
export const vb = (k: SectionKey, sec: number, div = 2) => {
  const abs = (voStart(k) + sec * FPS) / FPS;
  const beat = Math.round((abs / BEAT_INT) * div) / div;
  return bf(beat) - SHOTS[k].from;
};

// ---- music edit: [film beat, source beat]. Every jump sits on a section cut, under the wipe.
// Source structure (bars of 4 from the first downbeat): 8 = bass in, 36-43 = breakdown, 44 = groove back,
// 62 = bass back, 84 = peak, 124 = outro.
export const MUSIC: [number, number][] = [
  [0, 24], // bar 6: two bars of intro, bass lands on s1
  [108, 144], // s4 opens on the breakdown; the groove returns on film beat 140
  [182, 224], // bass returns on film beat 206
  [256, 336], // s8 rides the peak
  [326, 494], // half a bar, then the outro downbeat under the wordmark
];
export const srcSec = (srcBeat: number) => SOURCE_BEAT0 + srcBeat * BEAT_INT;

export const CHAPTERS: { key: SectionKey; n: string; title: string }[] = [
  { key: 's1', n: '01', title: 'Who It Helps' },
  { key: 's2', n: '02', title: 'Snap It' },
  { key: 's3', n: '03', title: 'Hear It' },
  { key: 's4', n: '04', title: 'Check It' },
  { key: 's5', n: '05', title: 'Share It' },
  { key: 's6', n: '06', title: 'Remember It' },
  { key: 's7', n: '07', title: 'Spot a Scam' },
  { key: 's8', n: '08', title: 'Tested' },
  { key: 's9', n: '09', title: "What's Next" },
];
