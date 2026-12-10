// Shared film parts. Every colour, radius and type stack comes from theme.ts (the product's tokens).
// Depth follows brand rule 8: a hard ink offset, never a blurred shadow.
import React, { useId } from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { C, DISPLAY, BODY, EASE, seg, lerp, clamp01, mulberry32 } from './theme';

export const stamp = (n: number, color: string = C.ink) => `${n}px ${n}px 0 ${color}`;

// ---------------------------------------------------------------- backgrounds
export const Paper: React.FC<{ tone?: 'paper' | 'ink' | 'yellow' | 'danger'; children?: React.ReactNode }> = ({
  tone = 'paper',
  children,
}) => {
  const bg = { paper: C.bg, ink: C.ink, yellow: C.hl, danger: C.dangerBg }[tone];
  const glow = {
    paper: 'radial-gradient(1200px 800px at 50% 40%, rgba(255,255,255,0.75), rgba(255,255,255,0) 68%)',
    ink: 'radial-gradient(1200px 800px at 50% 40%, rgba(255,255,255,0.07), rgba(255,255,255,0) 68%)',
    yellow: 'radial-gradient(1200px 800px at 50% 40%, rgba(255,255,255,0.35), rgba(255,255,255,0) 68%)',
    danger: 'radial-gradient(1200px 800px at 50% 40%, rgba(255,255,255,0.7), rgba(255,255,255,0) 68%)',
  }[tone];
  return (
    <AbsoluteFill style={{ backgroundColor: bg, backgroundImage: glow, fontFamily: DISPLAY, color: tone === 'ink' ? C.card : C.ink, overflow: 'hidden' }}>
      {children}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- icons (Lucide outlines, 24 box)
const I: Record<string, React.ReactNode> = {
  check: <path d="M20 6 9 17l-5-5" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  arrowRight: <path d="M5 12h14M12 5l7 7-7 7" />,
  arrowUp: <path d="M12 19V5M5 12l7-7 7 7" />,
  plus: <path d="M5 12h14M12 5v14" />,
  minus: <path d="M5 12h14" />,
  camera: (
    <>
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3" />
    </>
  ),
  userX: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="m17 8 5 5M22 8l-5 5" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  keyOff: (
    <>
      <path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4" />
      <path d="M3 3l18 18" />
    </>
  ),
  shieldCheck: (
    <>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  volume: (
    <>
      <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
      <path d="M16 9a5 5 0 0 1 0 6" />
      <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />
    </>
  ),
  message: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />,
  alert: (
    <>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </>
  ),
  phone: (
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  ),
  mail: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </>
  ),
  file: (
    <>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  history: (
    <>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l4 2" />
    </>
  ),
  languages: (
    <>
      <path d="m5 8 6 6" />
      <path d="m4 14 6-6 2-3" />
      <path d="M2 5h12" />
      <path d="M7 2h1" />
      <path d="m22 22-5-10-5 10" />
      <path d="M14 18h6" />
    </>
  ),
  coin: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
      <path d="M12 18V6" />
    </>
  ),
  building: (
    <>
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
      <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
      <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
      <path d="M10 6h4" />
      <path d="M10 10h4" />
      <path d="M10 14h4" />
      <path d="M10 18h4" />
    </>
  ),
  clipboardCheck: (
    <>
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="m9 14 2 2 4-4" />
    </>
  ),
  eye: (
    <>
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  home: (
    <>
      <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
      <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </>
  ),
  smartphone: (
    <>
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <path d="M12 18h.01" />
    </>
  ),
  ban: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="m4.9 4.9 14.2 14.2" />
    </>
  ),
};

export const Icon: React.FC<{ name: string; size?: number; color?: string; sw?: number; style?: React.CSSProperties }> = ({
  name,
  size = 40,
  color = 'currentColor',
  sw = 2.2,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, ...style }}>
    {I[name]}
  </svg>
);

// ---------------------------------------------------------------- highlighter swipe
// marker-underline-title, re-skinned as the product's yellow highlighter: a fill behind ink (brand rule 2).
// Kept from the card: one fast stroke (10f), varying width, rough edge, slight upslope, close to the word.
const strokePath = (seed: number) => {
  const rand = mulberry32(seed);
  const N = 40;
  const top: string[] = [];
  const bot: string[] = [];
  const wob = Array.from({ length: N + 1 }, () => rand() - 0.5);
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = t * 100;
    const mid = 11.2 - t * 2.2 + Math.sin(t * Math.PI * 1.6 + 0.4) * 0.5 + wob[i] * 0.35;
    const wBase = 14.5 + Math.sin(t * Math.PI) * 2.6 - Math.max(0, t - 0.9) * 40 - Math.max(0, 0.05 - t) * 50;
    const w = Math.max(3, wBase + wob[i] * 0.9);
    top.push(`${x.toFixed(2)},${(mid - w / 2).toFixed(2)}`);
    bot.push(`${x.toFixed(2)},${(mid + w / 2).toFixed(2)}`);
  }
  return `M${top.join('L')}L${bot.reverse().join('L')}Z`;
};

export const Swipe: React.FC<{ at: number; dur?: number; seed?: number; color?: string; style?: React.CSSProperties }> = ({
  at,
  dur = 10,
  seed = 77,
  color = C.hl,
  style,
}) => {
  const frame = useCurrentFrame();
  const id = `sw-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const d = seg(frame, at, at + dur);
  const e = 1 - Math.pow(1 - d, 2.2);
  if (d <= 0) return null;
  return (
    <svg viewBox="0 0 100 20" preserveAspectRatio="none" style={{ position: 'absolute', left: '-0.14em', right: '-0.14em', width: 'calc(100% + 0.28em)', bottom: '0.02em', height: '0.82em', zIndex: 0, overflow: 'visible', ...style }}>
      <defs>
        <clipPath id={id}>
          <rect x={0} y={-10} width={e * 102} height={40} />
        </clipPath>
      </defs>
      <path d={strokePath(seed)} fill={color} clipPath={`url(#${id})`} />
    </svg>
  );
};

// ---------------------------------------------------------------- letterpress words
// paper-title-card recipe: word i at +i*4f, 9f, scale 1.28->1 + blur 7->0 + opacity. One highlighted word per line.
export type W = { t: string; hl?: boolean; color?: string };
const toWords = (line: string | W[]): W[] =>
  typeof line === 'string'
    ? line.split(' ').map((t) => (t.startsWith('*') ? { t: t.slice(1).replace(/_/g, ' '), hl: true } : { t: t.replace(/_/g, ' ') }))
    : line;

export const Words: React.FC<{
  lines: (string | W[])[];
  at: number;
  size?: number;
  weight?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
  stagger?: number;
  lineGap?: number;
  out?: number; // frame to leave
  hlColor?: string;
  hlInk?: string;
  block?: boolean; // full-height band, for dark grounds where ink text must stay inside the yellow
  style?: React.CSSProperties;
}> = ({ lines, at, size = 84, weight = 800, color, align = 'left', stagger = 4, lineGap = 1.12, out, hlColor = C.hl, hlInk = C.ink, block = false, style }) => {
  const frame = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - seg(frame, out, out + 7, EASE.inOut);
  if (frame < at - 1 || o <= 0) return null;
  let n = 0;
  const total = lines.reduce((s, l) => s + toWords(l).length, 0);
  return (
    <div style={{ fontFamily: DISPLAY, fontSize: size, fontWeight: weight, lineHeight: lineGap, letterSpacing: '-0.022em', color, textAlign: align, opacity: o, transform: `translateY(${-(1 - o) * 26}px)`, ...style }}>
      {lines.map((line, li) => (
        <div key={li} style={{ display: 'flex', flexWrap: 'wrap', columnGap: '0.26em', justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start' }}>
          {toWords(line).map((w, wi) => {
            const i = n++;
            const d = at + i * stagger;
            const t = seg(frame, d, d + 9, EASE.press);
            return (
              <span key={wi} style={{ position: 'relative', display: 'inline-block', opacity: t, transform: `scale(${1.28 - 0.28 * t})`, filter: t < 1 ? `blur(${(1 - t) * 7}px)` : undefined, color: w.hl ? hlInk : w.color, whiteSpace: 'pre' }}>
                {w.hl ? <Swipe at={block ? d : at + total * stagger + 6} seed={31 + i * 7} color={hlColor} style={block ? { height: '1.42em', bottom: '-0.2em' } : undefined} /> : null}
                <span style={{ position: 'relative', zIndex: 1 }}>{w.t}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** small supporting line: fades up */
export const Sub: React.FC<{ at: number; out?: number; size?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  at,
  out,
  size = 38,
  color = C.muted,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const t = seg(frame, at, at + 12, EASE.out);
  const o = out === undefined ? 1 : 1 - seg(frame, out, out + 7);
  if (t <= 0 || o <= 0) return null;
  return (
    <div style={{ fontFamily: BODY, fontSize: size, fontWeight: 600, color, opacity: t * o, transform: `translateY(${(1 - t) * 18}px)`, lineHeight: 1.25, ...style }}>{children}</div>
  );
};

// ---------------------------------------------------------------- chip
export const Chip: React.FC<{
  at: number;
  out?: number;
  icon?: string;
  children: React.ReactNode;
  size?: number;
  tone?: 'card' | 'ink' | 'yellow' | 'danger' | 'ok';
  style?: React.CSSProperties;
}> = ({ at, out, icon, children, size = 40, tone = 'card', style }) => {
  const frame = useCurrentFrame();
  const t = seg(frame, at, at + 14, EASE.land);
  const o = seg(frame, at, at + 5) * (out === undefined ? 1 : 1 - seg(frame, out, out + 6));
  if (o <= 0) return null;
  const bg = { card: C.card, ink: C.ink, yellow: C.hl, danger: C.danger, ok: C.ok }[tone];
  const fg = tone === 'ink' || tone === 'danger' || tone === 'ok' ? '#fff' : C.ink;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.36, padding: `${size * 0.36}px ${size * 0.62}px`, borderRadius: 999, background: bg, color: fg, border: `3px solid ${C.ink}`, boxShadow: stamp(5), fontFamily: DISPLAY, fontWeight: 700, fontSize: size, lineHeight: 1.1, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - t) * 34}px) scale(${0.86 + 0.14 * t})`, ...style }}>
      {icon ? <Icon name={icon} size={size * 1.02} sw={2.4} /> : null}
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- phone
// Real captures of the app (fake mode, committed HEAD), 390 x 844 CSS px at 3x, laid out with CSS zoom so
// they rasterise at the size they are shown (aesthetic rule Q2).
export type Shot = { src: string; at: number; mode?: 'fade' | 'up' | 'cut' };
export type Tap = { at: number; x: number; y: number };

export const Phone: React.FC<{
  x: number; // centre, world px
  y: number;
  h?: number; // screen height on stage
  shots: Shot[];
  taps?: Tap[];
  enter?: number;
  exit?: number;
  rot?: number;
  onDark?: boolean;
  from?: 'bottom' | 'left' | 'right';
  children?: React.ReactNode; // overlays in the screen's CSS px space
}> = ({ x, y, h = 800, shots, taps = [], enter = 0, exit, rot = 0, onDark = false, from = 'bottom', children }) => {
  const frame = useCurrentFrame();
  const k = h / 844;
  const bez = 13;
  const W = 390 + bez * 2;
  const H = 844 + bez * 2;
  const t = seg(frame, enter, enter + 20, EASE.land);
  const o = seg(frame, enter, enter + 6);
  const ex = exit === undefined ? 0 : seg(frame, exit, exit + 12, EASE.inOut);
  if (o <= 0 || ex >= 1) return null;
  const dx = from === 'left' ? -(1 - t) * 260 : from === 'right' ? (1 - t) * 260 : 0;
  const dy = from === 'bottom' ? (1 - t) * 200 : 0;
  return (
    <div style={{ position: 'absolute', left: x - (W * k) / 2, top: y - (H * k) / 2, width: W * k, height: H * k, opacity: o * (1 - ex), transform: `translate(${dx}px, ${dy + ex * 120}px) rotate(${rot + (1 - t) * (from === 'bottom' ? 3 : 0)}deg)` }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, zoom: k, borderRadius: 58, background: onDark ? '#2a2a22' : C.ink, boxShadow: stamp(10, onDark ? C.hl : 'rgba(21,21,15,0.9)') }}>
        <div style={{ position: 'absolute', left: bez, top: bez, width: 390, height: 844, borderRadius: 46, overflow: 'hidden', background: C.bg }}>
          {shots.map((s, i) => {
            if (frame < s.at) return null;
            const next = shots[i + 1];
            if (next && frame > next.at + 8) return null;
            const p = s.mode === 'cut' || i === 0 ? 1 : seg(frame, s.at, s.at + 6, EASE.out);
            const up = s.mode === 'up' ? (1 - seg(frame, s.at, s.at + 12, EASE.out)) * 70 : 0;
            return <Img key={i} src={staticFile(`screens/${s.src}.png`)} style={{ position: 'absolute', left: 0, top: up, width: 390, height: 844, opacity: p }} />;
          })}
          {children}
          {taps.map((tp, i) => {
            const d = frame - tp.at;
            if (d < -6 || d > 20) return null;
            const pre = seg(frame, tp.at - 6, tp.at);
            const r = seg(frame, tp.at, tp.at + 18, Easing.out(Easing.cubic));
            return (
              <div key={i} style={{ position: 'absolute', left: tp.x - 34, top: tp.y - 34, width: 68, height: 68, borderRadius: 34, background: 'rgba(21,21,15,0.26)', boxShadow: 'inset 0 0 0 2.5px rgba(255,255,255,0.8)', transform: `scale(${d < 0 ? 0.5 * pre : 0.5 + r * 0.9})`, opacity: d < 0 ? pre * 0.7 : 0.7 * (1 - r) }} />
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- 2.5D camera over a 1920x1080 world
// PageCam's 3D branch (assets/lib/PageCam.tsx) with DOM children instead of one texture: magnification is
// CSS zoom, so text and captures rasterise at the enlarged size; rotations pivot on the focal point.
export type CamKey = { f: number; cx: number; cy: number; zoom: number; rotX?: number; rotY?: number; rotZ?: number };
export const WorldCam: React.FC<{ keys: CamKey[]; persp?: number; children: React.ReactNode; ease?: (t: number) => number }> = ({
  keys,
  persp = 1600,
  children,
  ease = EASE.cam,
}) => {
  const frame = useCurrentFrame();
  let a = keys[0];
  let b = keys[keys.length - 1];
  if (frame <= keys[0].f) b = keys[0];
  else if (frame >= b.f) a = b;
  else
    for (let i = 0; i < keys.length - 1; i++) {
      if (frame >= keys[i].f && frame <= keys[i + 1].f) {
        a = keys[i];
        b = keys[i + 1];
        break;
      }
    }
  const t = a.f === b.f ? 1 : ease(clamp01((frame - a.f) / (b.f - a.f)));
  const cx = lerp(a.cx, b.cx, t);
  const cy = lerp(a.cy, b.cy, t);
  const zoom = lerp(a.zoom, b.zoom, t);
  const rotX = lerp(a.rotX ?? 0, b.rotX ?? 0, t);
  const rotY = lerp(a.rotY ?? 0, b.rotY ?? 0, t);
  const rotZ = lerp(a.rotZ ?? 0, b.rotZ ?? 0, t);
  return (
    <AbsoluteFill style={{ perspective: `${persp * zoom}px`, perspectiveOrigin: '960px 540px', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 1920, height: 1080, zoom, transform: `translate(${960 / zoom - cx}px, ${540 / zoom - cy}px) rotateY(${rotY}deg) rotateX(${rotX}deg) rotateZ(${rotZ}deg)`, transformOrigin: `${cx}px ${cy}px`, transformStyle: 'preserve-3d' }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- odometer (odometer-digit-roll)
// Each digit is a 0-9 strip; digit i starts braking at start+20+i*7, 16f out-cubic to target +0.5 row, 6f back.
// Ghost copies while it spins; a darken + 1.035 pulse when the last digit locks. Rolls the true digits.
const SPIN = 0.85;
export const odoLock = (start: number, digits: number) => start + 20 + (digits - 1) * 7 + 22;
export const Odometer: React.FC<{
  value: string;
  at: number;
  size?: number;
  color?: string;
  weight?: number;
  quick?: boolean;
  style?: React.CSSProperties;
}> = ({ value, at, size = 190, color = C.ink, weight = 800, quick = false, style }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  const ROW = size * 1.1;
  const DW = size * 0.64;
  const chars = value.split('');
  const digitIdx: number[] = [];
  chars.forEach((ch, i) => {
    if (ch >= '0' && ch <= '9') digitIdx.push(i);
  });
  const lead = quick ? 6 : 20;
  const gap = quick ? 4 : 7;
  const posAt = (ff: number, i: number, d: number) => {
    const s = lead + i * gap;
    const p0 = SPIN * s;
    const T = Math.ceil((p0 + 6 - d) / 10) * 10 + d;
    if (ff < s) return SPIN * Math.max(ff, 0);
    if (ff < s + 16) return interpolate(ff, [s, s + 16], [p0, T + 0.5], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
    if (ff < s + 22) return interpolate(ff, [s + 16, s + 22], [T + 0.5, T], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
    return T;
  };
  const lock = lead + (digitIdx.length - 1) * gap + 22;
  const pulse = interpolate(f, [lock, lock + 4, lock + 8], [1, 1.035, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const appear = seg(f, 0, 6);
  if (f < 0) return null;
  const cell: React.CSSProperties = { height: ROW, lineHeight: `${ROW}px`, textAlign: 'center', fontSize: size, fontWeight: weight, fontVariantNumeric: 'tabular-nums', color };
  return (
    <div style={{ display: 'inline-flex', fontFamily: DISPLAY, letterSpacing: 0, transform: `scale(${pulse})`, opacity: appear, ...style }}>
      {chars.map((ch, ci) => {
        const di = digitIdx.indexOf(ci);
        if (di < 0) return <div key={ci} style={{ ...cell, padding: `0 ${size * 0.02}px` }}>{ch}</div>;
        const d = Number(ch);
        const pos = posAt(f, di, d);
        const speed = Math.abs(pos - posAt(f - 1, di, d));
        const gate = clamp01((speed - 0.06) / 0.44);
        const strip = (dy: number, op: number, key: string) => (
          <div key={key} style={{ position: 'absolute', left: 0, top: 0, width: DW, transform: `translateY(${-(pos % 10) * ROW + dy}px)`, opacity: op }}>
            {Array.from({ length: 21 }).map((_, k) => (
              <div key={k} style={{ ...cell, width: DW }}>{k % 10}</div>
            ))}
          </div>
        );
        return (
          <div key={ci} style={{ position: 'relative', width: DW, height: ROW, overflow: 'hidden' }}>
            {gate > 0.001 ? strip(ROW * 0.5, 0.25 * gate, 'g1') : null}
            {gate > 0.001 ? strip(-ROW * 0.5, 0.12 * gate, 'g2') : null}
            {strip(0, 1, 'm')}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- pop-burst-confirm (icon-performance-moves A)
// Anticipation 0.6x held 3f -> 1.35x overshoot -> settle; the tick draws in 8f; 10 radial dashes and one ring
// fire on the release frame.
export const PopBurst: React.FC<{ at: number; x: number; y: number; size?: number; fill?: string; ring?: string; stroke?: string; icon?: 'check' | 'bang' }> = ({
  at,
  x,
  y,
  size = 300,
  fill = C.ok,
  ring = C.hl,
  stroke = '#fff',
  icon = 'check',
}) => {
  const frame = useCurrentFrame();
  const f = frame - at + 7; // release frame lands on `at`
  const POP = 7;
  if (f < 0) return null;
  const k = size / 480;
  const scale = (() => {
    if (f <= 3) return interpolate(f, [0, 3], [0, 0.6], { easing: Easing.out(Easing.quad) });
    if (f <= POP) return 0.6;
    if (f <= POP + 6) return interpolate(f, [POP, POP + 6], [0.6, 1.35], { easing: Easing.out(Easing.cubic) });
    return interpolate(f, [POP + 6, POP + 17], [1.35, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) });
  })();
  const checkT = seg(f, POP, POP + 8, Easing.out(Easing.cubic));
  const pt = seg(f, POP, POP + 14);
  const pDist = (210 + 190 * Easing.out(Easing.cubic)(pt)) * k;
  const pLen = 46 * (1 - pt) * k;
  const rt = seg(f, POP, POP + 20);
  const ringR = (200 + 300 * Easing.out(Easing.cubic)(rt)) * k;
  const R = 700 * k;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0 }}>
      {rt > 0 && rt < 1 ? (
        <svg width={R * 2} height={R * 2} style={{ position: 'absolute', left: -R, top: -R }}>
          <circle cx={R} cy={R} r={ringR} fill="none" stroke={ring} strokeWidth={(16 - 12 * rt) * k} opacity={0.9 * (1 - rt)} />
        </svg>
      ) : null}
      {pt > 0 && pt < 1 ? (
        <svg width={R * 2} height={R * 2} style={{ position: 'absolute', left: -R, top: -R }}>
          {Array.from({ length: 10 }).map((_, i) => {
            const ang = ((i * 36 + 9 * Math.sin(i * 7.31)) * Math.PI) / 180;
            return (
              <line key={i} x1={R + Math.cos(ang) * pDist} y1={R + Math.sin(ang) * pDist} x2={R + Math.cos(ang) * (pDist + pLen)} y2={R + Math.sin(ang) * (pDist + pLen)} stroke={i % 5 < 2 ? ring : fill} strokeWidth={12 * k} strokeLinecap="round" opacity={1 - pt} />
            );
          })}
        </svg>
      ) : null}
      <svg width={size} height={size} viewBox="0 0 480 480" style={{ position: 'absolute', left: -size / 2, top: -size / 2, transform: `scale(${scale})`, transformOrigin: '50% 50%' }}>
        <circle cx={248} cy={248} r={190} fill={C.ink} />
        <circle cx={240} cy={240} r={190} fill={fill} stroke={C.ink} strokeWidth={16} />
        {icon === 'check' && checkT > 0 ? (
          <path d="M 150 245 L 215 310 L 340 175" fill="none" stroke={stroke} strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - checkT} />
        ) : null}
        {icon === 'bang' && checkT > 0 ? (
          <>
            <path d="M 240 135 L 240 270" fill="none" stroke={stroke} strokeWidth={40} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - checkT} />
            <circle cx={240} cy={335} r={22 * checkT} fill={stroke} />
          </>
        ) : null}
      </svg>
    </div>
  );
};

// ---------------------------------------------------------------- brand wipe
// The app's own page-leave move (wipeTo in web/app.js): one band sweeps across in under a second and the
// scene changes under it. Yellow by default; ink when the next scene is dark.
export const Wipe: React.FC<{ at: number; color?: string; dir?: 1 | -1 }> = ({ at, color = C.hl, dir = 1 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < -9 || f > 9) return null;
  const p = interpolate(f, [-9, 0, 9], [-1, 0, 1], { easing: Easing.bezier(0.5, 0, 0.5, 1) });
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: -700, top: -200, width: 3320, height: 1480, background: color, transform: `translateX(${p * dir * 3400}px) skewX(${-12 * dir}deg)` }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- chapter tag (top-left)
export const ChapterTag: React.FC<{ n: string; title: string; from: number; to: number; onDark?: boolean; hide?: [number, number][] }> = ({ n, title, from, to, onDark, hide = [] }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  const t = seg(frame, from + 8, from + 22, EASE.out);
  let o = t * (1 - seg(frame, to - 10, to - 3));
  for (const [a, b] of hide) o *= 1 - Math.min(seg(frame, a - 8, a - 2), 1 - seg(frame, b + 2, b + 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 64, top: 52, display: 'flex', alignItems: 'center', gap: 16, fontFamily: DISPLAY, opacity: o, transform: `translateX(${(1 - t) * -24}px)` }}>
      <div style={{ padding: '6px 16px', borderRadius: 999, background: C.hl, color: C.ink, fontWeight: 800, fontSize: 30, border: `3px solid ${C.ink}` }}>{n}</div>
      <div style={{ fontWeight: 700, fontSize: 34, color: onDark ? C.card : C.ink, letterSpacing: '-0.01em' }}>{title}</div>
    </div>
  );
};

// ---------------------------------------------------------------- the letter as an object
export const Letter: React.FC<{
  src: string;
  x: number; // centre
  y: number;
  w: number; // shown width
  iw?: number;
  ih?: number;
  rot?: number;
  children?: React.ReactNode; // overlays in image px
  style?: React.CSSProperties;
  crop?: number; // shown height in image px (from the top)
}> = ({ src, x, y, w, iw = 1700, ih = 2400, rot = 0, children, style, crop }) => {
  const k = w / iw;
  const hh = crop ?? ih;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - (hh * k) / 2, width: w, height: hh * k, transform: `rotate(${rot}deg)`, ...style }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: iw, height: hh, zoom: k, background: '#fff', boxShadow: `${stamp(Math.round(9 / k))}, 0 0 0 ${Math.round(3 / k)}px ${C.ink}`, overflow: 'hidden', borderRadius: Math.round(6 / k) }}>
        <Img src={staticFile(src)} style={{ position: 'absolute', left: 0, top: 0, width: iw, height: ih }} />
        {children}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- viewfinder brackets + scan beam (scan-bracket-sweep)
// Brackets land one after another (8px inward); the beam is a 2.5px line with a trailing gradient that always
// hangs behind the motion, clipped to the document; the document itself never moves.
export const Brackets: React.FC<{ at: number; w: number; h: number; color?: string; arm?: number; sw?: number; pad?: number; out?: number }> = ({
  at,
  w,
  h,
  color = C.ink,
  arm = 64,
  sw = 6,
  pad = 18,
  out,
}) => {
  const frame = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - seg(frame, out, out + 8);
  const B = `${sw}px solid ${color}`;
  const corners: { pos: React.CSSProperties; dx: number; dy: number }[] = [
    { pos: { left: -pad, top: -pad, borderLeft: B, borderTop: B }, dx: 1, dy: 1 },
    { pos: { right: -pad, top: -pad, borderRight: B, borderTop: B }, dx: -1, dy: 1 },
    { pos: { right: -pad, bottom: -pad, borderRight: B, borderBottom: B }, dx: -1, dy: -1 },
    { pos: { left: -pad, bottom: -pad, borderLeft: B, borderBottom: B }, dx: 1, dy: -1 },
  ];
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, pointerEvents: 'none', opacity: o }}>
      {corners.map((c, i) => {
        const p = seg(frame, at + i * 3.3, at + i * 3.3 + 8.25, Easing.out(Easing.cubic));
        return <div key={i} style={{ position: 'absolute', width: arm, height: arm, boxSizing: 'content-box', opacity: p, transform: `translate(${(1 - p) * 16 * c.dx}px, ${(1 - p) * 16 * c.dy}px)`, ...c.pos }} />;
      })}
    </div>
  );
};

export const ScanBeam: React.FC<{ from: number; to: number; w: number; h: number; passes?: number; color?: string; radius?: number; thick?: number; trail?: number }> = ({
  from,
  to,
  w,
  h,
  passes = 5,
  color = '21,21,15',
  radius = 6,
  thick = 5,
  trail = 150,
}) => {
  const frame = useCurrentFrame();
  const sp = seg(frame, from, to);
  if (frame < from - 4 || frame > to + 8) return null;
  const raw = sp * passes;
  const pi = Math.min(passes - 1, Math.floor(raw));
  const local = clamp01((raw - pi) / 0.88);
  const dir = pi % 2 === 0 ? 1 : -1;
  const prog = 0.5 - Math.cos(Math.PI * local) / 2;
  const y = dir > 0 ? prog * h : h - prog * h;
  const op = seg(frame, from - 3, from + 3) * (1 - seg(frame, to, to + 7));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, borderRadius: radius, overflow: 'hidden', pointerEvents: 'none', opacity: op }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 0, transform: `translateY(${y.toFixed(2)}px)` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, height: trail, top: dir > 0 ? -trail : thick, background: dir > 0 ? `linear-gradient(180deg, rgba(${color},0), rgba(${color},.42))` : `linear-gradient(180deg, rgba(${color},.42), rgba(${color},0))` }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: thick, background: `rgb(${color})` }} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- Pal (the brand's own figures, drawn from web/brand/*.svg geometry)
export const SeniorPal: React.FC<{ size?: number; style?: React.CSSProperties; bob?: number }> = ({ size = 360, style, bob = 0 }) => (
  <svg width={size} height={size * (150 / 180)} viewBox="6 82 180 150" style={style}>
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 222 L186 222" stroke={C.hl} strokeWidth="14" />
      <g stroke={C.ink} strokeWidth="7">
        <path d="M80 183 L77 208 L66 208" />
        <path d="M120 183 L123 208 L134 208" />
        <path d="M40 150 Q27 158 24 172" />
        <path d="M24 162 L24 210 M24 162 Q24 152 33 154" />
        <path d={`M160 150 Q172 ${160 + bob} 178 ${168 + bob}`} />
      </g>
    </g>
    <g transform={`translate(0 ${-bob * 0.4})`}>
      <rect x="40" y="100" width="120" height="83" rx="20" fill={C.hl} stroke={C.ink} strokeWidth="7" />
      <path d="M63 123 Q100 163 137 123" fill="none" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
    </g>
  </svg>
);

export const MiniPal: React.FC<{ size?: number; fill?: string; style?: React.CSSProperties }> = ({ size = 40, fill = C.hl, style }) => (
  <svg width={size} height={size * (29 / 42)} viewBox="8.5 16.5 47 34" style={style}>
    <rect x="11" y="19" width="42" height="29" rx="7" fill={fill} stroke={C.ink} strokeWidth="4.5" />
    <path d="M19 27 Q32 41 45 27" fill="none" stroke={C.ink} strokeWidth="4.5" strokeLinecap="round" />
  </svg>
);

export const Mark: React.FC<{ size?: number; draw?: number; style?: React.CSSProperties }> = ({ size = 120, draw = 1, style }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={style}>
    <rect width="64" height="64" rx="15" fill={C.hl} />
    <rect x="11" y="19" width="42" height="29" rx="7" fill="none" stroke={C.ink} strokeWidth="4.5" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp01(draw * 1.6)} />
    <path d="M19 27 Q32 41 45 27" fill="none" stroke={C.ink} strokeWidth="4.5" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp01(draw * 1.6 - 0.6)} />
  </svg>
);
