// Design tokens lifted from the product (web/styles.css :root, docs/brand.md) and the beat grid
// measured from the BGM (analysis/beat_data.json). One source of truth for the whole film.
import { Easing } from 'remotion';

export const FPS = 30;

// --- beat grid: bgm-tech-house.mp3, 124.005 BPM, first downbeat at 0.2653 s (analysis/beat_data.json)
export const BEAT_INT = 0.4838524260667193; // seconds per beat
export const SOURCE_BEAT0 = 0.26529594799661105; // first downbeat in the source file, seconds
export const MUSIC_BAR0 = 6; // film frame 0 sits on source bar 6 (two intro bars, bass drops on film bar 2)
export const MUSIC_START_SEC = SOURCE_BEAT0 + MUSIC_BAR0 * 4 * BEAT_INT;
export const OUTRO_SOURCE_BAR = 123.5; // the close jumps to the track's own no-bass outro (bar 124 lands on film bar 88)
/** beats -> frames (film beat 0 = frame 0) */
export const bf = (n: number) => Math.round(n * BEAT_INT * FPS);

// --- colour tokens (web/styles.css)
export const C = {
  bg: '#f3f1ea',
  card: '#ffffff',
  ink: '#15150f',
  muted: '#4a4942',
  line: 'rgba(21,21,15,0.12)',
  hl: '#ffd60a',
  hlSoft: '#fff1a6',
  ok: '#16704a',
  okBg: '#e1efe7',
  okInk: '#0d5537',
  danger: '#b3261e',
  dangerBg: '#fbe9e7',
  dangerText: '#8a1c15',
  infoBg: '#e7edf7',
  accent: '#1340a8',
  faceSky: '#cde3ee',
  faceLilac: '#ddd3f0',
  facePeach: '#f3d8cb',
  faceSand: '#eadfc8',
};

// --- type: the product's own stacks
export const DISPLAY =
  'ui-rounded, "SF Pro Rounded", -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", "Noto Sans Tamil", "Segoe UI", Roboto, sans-serif';
export const BODY =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Noto Sans SC", "Noto Sans Tamil", "Segoe UI", Roboto, sans-serif';

// --- motion tokens: "friendly, sure of itself" (pipeline.md brand->motion table, between
// "approachable" and "energetic"): ~18-24f moves, a small real overshoot where something lands.
export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  land: Easing.bezier(0.34, 1.4, 0.44, 1), // y1 > 1: a real overshoot (outro-group-photo card)
  press: Easing.bezier(0.2, 0.75, 0.3, 1), // letterpress words (paper-title-card)
  cam: Easing.bezier(0.33, 0, 0.15, 1), // PageCam default
  inOut: Easing.bezier(0.45, 0, 0.3, 1),
};

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** progress of f through [a,b], clamped, eased */
export const seg = (f: number, a: number, b: number, ease: (t: number) => number = (t) => t) =>
  ease(clamp01((f - a) / (b - a)));

export const mulberry32 = (a: number) => () => {
  let t = (a += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
