// v2 film kit: camera, light, depth and a 3D hero phone, all grown from the product's own tokens.
// Shot cards these follow (video-shotcraft): crash-zoom-punch (rebound variant: fast in, 3-6% settle; the
// impact-shake variant is kept for the film's three slams), space-camera-moves / exploded-view (UI layers lifted in z),
// element-body-moves / contact-shadow-lift, light-play-moves / sheen (one glass highlight), depth-layer-moves.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, Easing } from 'remotion';
import { C, DISPLAY, EASE, seg, lerp, clamp01, mulberry32 } from './theme';
import { Swipe, Shot, Tap } from './kit';

// ---------------------------------------------------------------- camera
export type Key = { f: number; cx: number; cy: number; z: number; rx?: number; ry?: number; rz?: number; e?: (t: number) => number };
export type Cam = { cx: number; cy: number; z: number; rx: number; ry: number; rz: number };
export const PUNCH = Easing.bezier(0.7, 0, 0.12, 1); // quick in, soft landing
export const REBOUND = Easing.bezier(0.6, 0, 0.2, 1.22); // lands 4-5% long, settles back (crash-zoom-punch, rebound)
export const GLIDE = Easing.bezier(0.45, 0, 0.2, 1);
const LIN = (t: number) => t;

export const camAt = (keys: Key[], f: number): Cam => {
  let a = keys[0];
  let b = keys[keys.length - 1];
  if (f <= a.f) b = a;
  else if (f >= b.f) a = b;
  else
    for (let i = 0; i < keys.length - 1; i++)
      if (f >= keys[i].f && f <= keys[i + 1].f) {
        a = keys[i];
        b = keys[i + 1];
        break;
      }
  const t = a.f === b.f ? 1 : (b.e ?? GLIDE)(clamp01((f - a.f) / (b.f - a.f)));
  return {
    cx: lerp(a.cx, b.cx, t),
    cy: lerp(a.cy, b.cy, t),
    z: a.z * Math.pow(b.z / a.z, t),
    rx: lerp(a.rx ?? 0, b.rx ?? 0, t),
    ry: lerp(a.ry ?? 0, b.ry ?? 0, t),
    rz: lerp(a.rz ?? 0, b.rz ?? 0, t),
  };
};

/** A move ARRIVES at `at` after `dur` frames; between moves the camera keeps a slow push (`push`, default 3%). */
export type Move = { at: number; dur?: number; cx: number; cy: number; z: number; rx?: number; ry?: number; rz?: number; e?: (t: number) => number; push?: number; dry?: number };
export const moves = (ms: Move[], tail = 600): Key[] => {
  const out: Key[] = [];
  const held = (p: Move): Omit<Key, 'f'> => ({ cx: p.cx, cy: p.cy, z: p.z * (1 + (p.push ?? 0.03)), rx: p.rx, ry: (p.ry ?? 0) + (p.dry ?? 1.2), rz: p.rz, e: LIN });
  ms.forEach((m, i) => {
    if (i > 0) out.push({ f: m.at - (m.dur ?? 12), ...held(ms[i - 1]) });
    out.push({ f: m.at, cx: m.cx, cy: m.cy, z: m.z, rx: m.rx, ry: m.ry, rz: m.rz, e: m.e ?? PUNCH });
  });
  const l = ms[ms.length - 1];
  out.push({ f: l.at + tail, ...held(l) });
  return out;
};

export const proj = (c: Cam, wx: number, wy: number): [number, number] => [960 + (wx - c.cx) * c.z, 540 + (wy - c.cy) * c.z];

export const Rig: React.FC<{ keys: Key[]; persp?: number; shakes?: number[]; handheld?: number; blur?: boolean; children: React.ReactNode }> = ({ keys, persp = 1700, shakes = [], handheld = 0, blur = true, children }) => {
  const frame = useCurrentFrame();
  const c = camAt(keys, frame);
  const p = camAt(keys, frame - 1);
  const speed = Math.abs(Math.log(c.z / p.z)) * 900 + Math.hypot(c.cx - p.cx, c.cy - p.cy) * c.z;
  const mb = blur && speed > 16 ? Math.min(9, (speed - 16) * 0.07) : 0;
  let sx = 0;
  let sy = 0;
  for (const s of shakes) {
    const t = frame - s;
    if (t >= 0 && t < 9) {
      const a = 15 * Math.exp(-t / 1.8);
      sx += a * Math.sin(t * 2.9 + 1.1);
      sy += a * Math.cos(t * 3.7 + 0.4);
    }
  }
  const hx = handheld * (Math.sin(frame / 7.3) * 5 + Math.sin(frame / 3.1 + 2) * 2.2);
  const hy = handheld * (Math.cos(frame / 8.9 + 1) * 4 + Math.sin(frame / 4.3) * 1.8);
  const ry = c.ry + Math.sin(frame / 53) * 0.5;
  const rx = c.rx + Math.sin(frame / 41 + 1) * 0.35;
  const rz = c.rz + handheld * Math.sin(frame / 11) * 0.35;
  const z = c.z;
  return (
    <AbsoluteFill style={{ perspective: `${persp * z}px`, perspectiveOrigin: '960px 540px', overflow: 'hidden', filter: mb > 0.4 ? `blur(${mb.toFixed(2)}px)` : undefined, transform: sx || sy || hx || hy ? `translate(${(sx + hx).toFixed(2)}px, ${(sy + hy).toFixed(2)}px)` : undefined }}>
      <div style={{ position: 'absolute', width: 1920, height: 1080, zoom: z, transform: `translate(${960 / z - c.cx}px, ${540 / z - c.cy}px) rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg)`, transformOrigin: `${c.cx}px ${c.cy}px`, transformStyle: 'preserve-3d' }}>{children}</div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- backdrop: paper, window light, brand shapes in depth
const SHAPES = Array.from({ length: 7 }, (_, i) => {
  const r = mulberry32(911 + i * 53);
  return { x: r() * 2200 - 140, y: r() * 1200 - 60, w: 220 + r() * 420, d: 0.06 + r() * 0.3, rot: r() * 40 - 20, yel: i % 3 === 0 };
});
const MOTES = Array.from({ length: 18 }, (_, i) => {
  const r = mulberry32(77 + i * 31);
  return { x: r() * 1920, y: r() * 1080, s: 4 + r() * 9, sp: 0.2 + r() * 0.5, ph: r() * 6.28 };
});
export type Tone = 'warm' | 'ink' | 'cold' | 'danger' | 'dawn';
export const Backdrop: React.FC<{ tone?: Tone; cam?: Cam; opacity?: number; motes?: boolean; lightX?: number; children?: React.ReactNode }> = ({ tone = 'warm', cam, opacity = 1, motes = true, lightX, children }) => {
  const frame = useCurrentFrame();
  const dark = tone === 'ink';
  const base = { warm: C.bg, ink: C.ink, cold: '#e3e6ec', danger: '#f6dedb', dawn: '#f7efd9' }[tone];
  const lx = lightX ?? 34 + Math.sin(frame / 140) * 10;
  const light = {
    warm: `radial-gradient(1100px 820px at ${lx}% 30%, rgba(255,250,228,0.98), rgba(255,250,228,0) 70%), radial-gradient(1300px 900px at 105% 115%, rgba(222,208,170,0.55), rgba(222,208,170,0) 62%)`,
    dawn: `radial-gradient(1200px 900px at ${lx}% 26%, rgba(255,244,196,1), rgba(255,244,196,0) 70%), radial-gradient(1300px 900px at 105% 115%, rgba(232,196,140,0.5), rgba(232,196,140,0) 62%)`,
    ink: `radial-gradient(1200px 820px at ${lx + 12}% 34%, rgba(255,246,214,0.11), rgba(255,246,214,0) 68%), radial-gradient(1100px 800px at 100% 110%, rgba(255,214,10,0.05), rgba(255,214,10,0) 60%)`,
    cold: `radial-gradient(1100px 820px at ${lx}% 30%, rgba(246,249,255,0.9), rgba(246,249,255,0) 70%), radial-gradient(1300px 900px at 105% 115%, rgba(150,160,182,0.45), rgba(150,160,182,0) 62%)`,
    danger: `radial-gradient(1100px 820px at ${lx}% 30%, rgba(255,244,240,0.95), rgba(255,244,240,0) 70%), radial-gradient(1300px 900px at 105% 115%, rgba(179,38,30,0.16), rgba(179,38,30,0) 62%)`,
  }[tone];
  const cz = cam?.z ?? 1;
  const ox = cam ? cam.cx - 960 : 0;
  const oy = cam ? cam.cy - 540 : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: base, backgroundImage: light, fontFamily: DISPLAY, color: dark ? C.card : C.ink, overflow: 'hidden', opacity }}>
      {SHAPES.map((s, i) => {
        const sc = 1 + (cz - 1) * s.d * 1.4;
        const x = 960 + (s.x - 960 - ox * s.d * 2.2) * sc;
        const y = 540 + (s.y - 540 - oy * s.d * 2.2) * sc + Math.sin(frame / 90 + i) * 10;
        const col = s.yel ? (dark ? 'rgba(255,214,10,0.12)' : 'rgba(255,214,10,0.3)') : dark ? 'rgba(255,255,255,0.055)' : 'rgba(21,21,15,0.055)';
        return (
          <div key={i} style={{ position: 'absolute', left: x - s.w / 2, top: y - s.w * 0.35, width: s.w, height: s.w * 0.7, borderRadius: s.w * 0.16, border: `${Math.round(s.w * 0.05)}px solid ${col}`, boxSizing: 'border-box', transform: `rotate(${s.rot + Math.sin(frame / 120 + i * 2) * 3}deg) scale(${sc})`, filter: `blur(${(14 - s.d * 26).toFixed(1)}px)` }} />
        );
      })}
      {motes
        ? MOTES.map((m, i) => (
            <div key={i} style={{ position: 'absolute', left: ((m.x + frame * m.sp * 0.6 - ox * 0.3) % 2000 + 2000) % 2000 - 40, top: m.y + Math.sin(frame / 60 + m.ph) * 26 - oy * 0.2, width: m.s, height: m.s, borderRadius: m.s, background: dark ? 'rgba(255,240,190,0.35)' : 'rgba(255,255,255,0.9)', filter: 'blur(1.5px)', opacity: 0.35 + 0.3 * Math.sin(frame / 37 + m.ph) }} />
          ))
        : null}
      {children}
    </AbsoluteFill>
  );
};

/** Whole-film finishing: paper tooth (static, so it costs almost nothing to encode) and a soft vignette. */
export const Finish: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <AbsoluteFill style={{ background: 'radial-gradient(125% 125% at 50% 46%, rgba(21,21,15,0) 58%, rgba(21,21,15,0.24) 100%)' }} />
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile('art/grain.png')})`, opacity: 0.07, mixBlendMode: 'overlay' }} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 3D hero phone
export type Lift = { rect: [number, number, number, number]; src: string; at: number; out: number; z?: number; r?: number; ring?: boolean; over?: React.ReactNode };
const BEZ = 13;
const PW = 390 + BEZ * 2;
const PH = 844 + BEZ * 2;
export type PhonePose = { x: number; y: number; h: number };
/** world rect of a screen rect [x,y,w,h] (CSS px of the capture) on an upright phone */
export const onScreen = (p: PhonePose, r: [number, number, number, number]) => {
  const k = p.h / 844;
  return { cx: p.x + (r[0] + r[2] / 2 - 195) * k, cy: p.y + (r[1] + r[3] / 2 - 422) * k, w: r[2] * k, h: r[3] * k };
};

export const Phone3D: React.FC<{
  x: number;
  y: number;
  h?: number;
  ry?: number;
  rx?: number;
  rz?: number;
  shots: Shot[];
  taps?: (Tap & { big?: boolean })[];
  enter?: number;
  exit?: number;
  from?: 'bottom' | 'left' | 'right' | 'none';
  onDark?: boolean;
  lifts?: Lift[];
  float?: number;
  children?: React.ReactNode;
}> = ({ x, y, h = 860, ry = 0, rx = 0, rz = 0, shots, taps = [], enter = 0, exit, from = 'bottom', onDark = false, lifts = [], float = 1, children }) => {
  const frame = useCurrentFrame();
  const k = h / 844;
  const t = from === 'none' ? 1 : seg(frame, enter, enter + 26, EASE.out);
  const o = from === 'none' ? 1 : seg(frame, enter, enter + 6);
  const ex = exit === undefined ? 0 : seg(frame, exit, exit + 14, EASE.inOut);
  if (o <= 0 || ex >= 1) return null;
  const dx = from === 'left' ? -(1 - t) * 520 : from === 'right' ? (1 - t) * 520 : 0;
  const dy = (from === 'bottom' ? (1 - t) * 420 : 0) + ex * 200 + Math.sin(frame / 37 + x * 0.01) * 6 * float;
  const RY = ry + (from === 'right' ? -(1 - t) * 38 : from === 'left' ? (1 - t) * 38 : (1 - t) * 24) + Math.sin(frame / 49 + x * 0.013) * 1.6 * float;
  const RX = rx + (from === 'bottom' ? (1 - t) * 16 : 0) + Math.cos(frame / 43 + x * 0.02) * 1.1 * float;
  const liftAmt = lifts.map((l) => seg(frame, l.at, l.at + 14, EASE.out) * (1 - seg(frame, l.out, l.out + 12, EASE.inOut)));
  const maxL = Math.max(0, ...liftAmt);
  const gp = 50 + RY * 2.4 + Math.sin(frame / 66 + x * 0.01) * 34;
  const edge = onDark ? '#55554a' : '#3b3b33';
  const slab: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: PW, height: PH, borderRadius: 60 };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: o * (1 - ex), transformStyle: 'preserve-3d', transform: `translate(${dx}px, ${dy}px) rotateY(${RY}deg) rotateX(${RX}deg) rotateZ(${rz}deg)` }}>
      <div style={{ position: 'absolute', left: (-PW * k) / 2, top: (-PH * k) / 2, width: PW, height: PH, zoom: k, transformStyle: 'preserve-3d' }}>
        <div style={{ ...slab, left: 26, top: 44, background: onDark ? 'rgba(0,0,0,0.7)' : 'rgba(21,21,15,0.38)', filter: 'blur(34px)', transform: 'translateZ(-70px)' }} />
        <div style={{ ...slab, background: onDark ? C.hl : 'rgba(21,21,15,0.92)', transform: onDark ? 'translateZ(-22px) translate(7px, 7px)' : 'translateZ(-23px) translate(13px, 13px)' }} />
        {[6, 5, 4, 3, 2, 1].map((i) => (
          <div key={i} style={{ ...slab, background: i === 6 ? '#0c0c08' : edge, transform: `translateZ(${-i * 3.4}px)` }} />
        ))}
        <div style={{ ...slab, background: onDark ? '#26261f' : C.ink, boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.14)' }}>
          <div style={{ position: 'absolute', left: BEZ, top: BEZ, width: 390, height: 844, borderRadius: 46, overflow: 'hidden', background: C.bg }}>
            {shots.map((s, i) => {
              if (frame < s.at) return null;
              const next = shots[i + 1];
              if (next && frame > next.at + 12) return null;
              const p = s.mode === 'cut' || i === 0 ? 1 : seg(frame, s.at, s.at + 6, EASE.out);
              const up = s.mode === 'up' ? (1 - seg(frame, s.at, s.at + 12, EASE.out)) * 70 : 0;
              return <Img key={i} src={staticFile(`screens/${s.src}.png`)} style={{ position: 'absolute', left: 0, top: up, width: 390, height: 844, opacity: p }} />;
            })}
            {children}
            {maxL > 0 ? <div style={{ position: 'absolute', inset: 0, background: `rgba(21,21,15,${0.34 * maxL})` }} /> : null}
            {taps.map((tp, i) => {
              const d = frame - tp.at;
              if (d < -6 || d > 22) return null;
              const pre = seg(frame, tp.at - 6, tp.at);
              const r = seg(frame, tp.at, tp.at + 20, Easing.out(Easing.cubic));
              const S = tp.big ? 110 : 68;
              return (
                <React.Fragment key={i}>
                  <div style={{ position: 'absolute', left: tp.x - S / 2, top: tp.y - S / 2, width: S, height: S, borderRadius: S, background: 'rgba(21,21,15,0.28)', boxShadow: 'inset 0 0 0 2.5px rgba(255,255,255,0.85)', transform: `scale(${d < 0 ? 0.5 * pre : 0.5 + r * 0.9})`, opacity: d < 0 ? pre * 0.75 : 0.75 * (1 - r) }} />
                  {tp.big && d >= 0 ? <div style={{ position: 'absolute', left: tp.x - S, top: tp.y - S, width: S * 2, height: S * 2, borderRadius: S, border: `5px solid ${C.hl}`, boxSizing: 'border-box', transform: `scale(${0.3 + r * 1.5})`, opacity: 1 - r }} /> : null}
                </React.Fragment>
              );
            })}
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(112deg, rgba(255,255,255,0) 32%, rgba(255,255,255,0.15) 47%, rgba(255,255,255,0.03) 54%, rgba(255,255,255,0) 68%)', backgroundSize: '300% 100%', backgroundPosition: `${gp}% 0` }} />
          </div>
        </div>
        {lifts.map((l, i) => {
          const L = liftAmt[i];
          if (L <= 0) return null;
          const [lx, ly, lw, lh] = l.rect;
          return (
            <div key={i} style={{ position: 'absolute', left: BEZ + lx, top: BEZ + ly, width: lw, height: lh, borderRadius: l.r ?? 18, backgroundImage: `url(${staticFile(`screens/${l.src}.png`)})`, backgroundSize: '390px 844px', backgroundPosition: `${-lx}px ${-ly}px`, transform: `translateZ(${L * (l.z ?? 70)}px)`, boxShadow: `${5 * L}px ${5 * L}px 0 rgba(21,21,15,${0.9 * L}), 0 ${22 * L}px ${44 * L}px rgba(21,21,15,${0.4 * L})${l.ring ? `, 0 0 0 ${4 * L}px ${C.hl}` : ''}` }}>
              {l.over}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- type: words rise out of a mask (no fades)
export const Title: React.FC<{
  lines: string[];
  at: number;
  out?: number;
  size?: number;
  weight?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
  stagger?: number;
  hlColor?: string;
  hlInk?: string;
  block?: boolean;
  lineGap?: number;
  style?: React.CSSProperties;
}> = ({ lines, at, out, size = 96, weight = 800, color, align = 'left', stagger = 3, hlColor = C.hl, hlInk = C.ink, block = false, lineGap = 1.1, style }) => {
  const frame = useCurrentFrame();
  const o = out === undefined ? 0 : seg(frame, out, out + 9, EASE.inOut);
  if (frame < at - 1 || o >= 1) return null;
  let n = 0;
  return (
    <div style={{ fontFamily: DISPLAY, fontSize: size, fontWeight: weight, lineHeight: lineGap, letterSpacing: '-0.024em', color, textAlign: align, ...style }}>
      {lines.map((line, li) => (
        <div key={li} style={{ display: 'flex', flexWrap: 'wrap', columnGap: '0.25em', justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start' }}>
          {line.split(' ').map((raw, wi) => {
            const hl = raw.startsWith('*');
            const text = (hl ? raw.slice(1) : raw).replace(/_/g, ' ');
            const d = at + n++ * stagger;
            const t = seg(frame, d, d + 15, EASE.out);
            return (
              <span key={wi} style={{ position: 'relative', display: 'inline-block', whiteSpace: 'pre', color: hl ? hlInk : undefined }}>
                {hl && o < 0.5 ? <Swipe at={d + 9} seed={31 + n * 7} color={hlColor} style={block ? { height: '1.36em', bottom: '-0.16em' } : undefined} /> : null}
                <span style={{ position: 'relative', zIndex: 1, display: 'inline-block', overflow: 'hidden', padding: '0.08em 0.06em 0.16em', margin: '-0.08em -0.06em -0.16em', verticalAlign: 'top' }}>
                  <span style={{ display: 'inline-block', transform: `translateY(${(1 - t) * 112 - o * 112}%)` }}>{text}</span>
                </span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** point on an arc from a to b (t 0..1), bulging by `bulge` px (negative = upwards) */
export const arc = (a: [number, number], b: [number, number], t: number, bulge = -160): [number, number] => {
  const u = 1 - t;
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2 + bulge;
  return [u * u * a[0] + 2 * u * t * mx + t * t * b[0], u * u * a[1] + 2 * u * t * my + t * t * b[1]];
};
