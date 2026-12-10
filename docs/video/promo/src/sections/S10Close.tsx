// 10 Close (v2): outro-group-photo-launch as a finale. The film's own screens swirl out of the centre in
// depth and take their places round the wordmark, the lock-up stamps in (slam 3 of 3), one sheen crosses
// it, the tagline rises, and the frame holds clean under a slow push.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { Mark, stamp } from '../kit';
import { Rig, Backdrop, Title, moves, camAt } from '../cine';
import { C, DISPLAY, seg } from '../theme';
import { vf } from '../timeline';

const FLY = Easing.bezier(0.3, 1.25, 0.4, 1);
const CARDS = [
  { src: 'zh-result', x: 150, y: 290, z: 40, rot: -5 },
  { src: 'share-priya-ticked', x: 1770, y: 290, z: 40, rot: 5 },
  { src: 'ms-result', x: 300, y: 640, z: 130, rot: 4 },
  { src: 'zh-scam', x: 1620, y: 640, z: 130, rot: -4 },
  { src: 'zh-repeat-card', x: 96, y: 900, z: -120, rot: -3 },
  { src: 'ta-result', x: 1824, y: 900, z: -120, rot: 3 },
  { src: 'share-tan-code', x: 560, y: 60, z: -380, rot: 3 },
  { src: 'zh-answer', x: 1360, y: 60, z: -380, rot: -3 },
];
const WORDMARK = 'letterpal';
const W = 210;
const H = (W * 844) / 390;

export const S10Close: React.FC = () => {
  const frame = useCurrentFrame();
  const lock = 30;
  const wm = seg(frame, lock - 7, lock, Easing.in(Easing.cubic));
  const tagAt = vf('s10', 1.0);
  const out = seg(frame, 214, 231);
  const keys = moves([
    { at: 0, cx: 960, cy: 560, z: 1.16, rx: 5, ry: -7 },
    { at: lock, dur: 30, cx: 960, cy: 540, z: 1.0, rx: 0, ry: 0, e: Easing.out(Easing.cubic), push: 0.045, dry: 2.5 },
  ]);
  const cam = camAt(keys, frame);
  const sheen = interpolate(frame, [lock + 10, lock + 38], [-30, 130], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) });
  const letters: React.CSSProperties = { fontFamily: DISPLAY, fontSize: 170, fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1, whiteSpace: 'pre', display: 'inline-flex' };
  return (
    <Backdrop tone="dawn" cam={cam}>
      <Rig keys={keys} shakes={[lock]}>
        {CARDS.map((c, i) => {
          const cue = 1 + i * 2;
          const t = seg(frame, cue, cue + 22, FLY);
          const o = seg(frame, cue, cue + 4);
          // swirl out of the centre: polar path round (960, 520)
          const dx = c.x - 960;
          const dy = c.y - 520;
          const r = Math.hypot(dx, dy) * (0.12 + 0.88 * t);
          const a = Math.atan2(dy, dx) + (1 - t) * (i % 2 ? 2.4 : -2.4);
          const fl = Math.sin(frame / 31 + i * 1.7);
          return (
            <div key={i} style={{ position: 'absolute', left: 960 + r * Math.cos(a) - W / 2, top: 520 + r * Math.sin(a) - H / 2 + fl * 7, width: W, height: H, opacity: o, filter: c.z < -200 ? 'blur(2.5px)' : undefined, transform: `translateZ(${c.z + (1 - t) * 500}px) rotateY(${(c.x < 960 ? 16 : -16) + fl * 3}deg) rotate(${c.rot + (1 - t) * (i % 2 ? 40 : -40)}deg)` }}>
              <div style={{ position: 'absolute', left: 18, top: 30, width: W, height: H, borderRadius: 30, background: 'rgba(21,21,15,0.2)', filter: 'blur(22px)' }} />
              <div style={{ width: 390, height: 844, zoom: W / 390, borderRadius: 44, overflow: 'hidden', border: `9px solid ${C.ink}`, boxSizing: 'border-box', boxShadow: stamp(12), background: C.bg }}>
                <Img src={staticFile(`screens/${c.src}.png`)} style={{ width: 372, height: 805, display: 'block' }} />
              </div>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 340, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 40, opacity: seg(frame, lock - 7, lock - 4), transform: `scale(${2.3 - 1.3 * wm})` }}>
            <div style={{ borderRadius: 38, boxShadow: `${stamp(9)}, 0 36px 50px rgba(21,21,15,0.16)` }}>
              <Mark size={164} style={{ display: 'block' }} />
            </div>
            <div style={{ position: 'relative' }}>
              <div style={letters}>{WORDMARK}</div>
              {frame >= lock + 8 && frame <= lock + 40 ? (
                <div style={{ ...letters, position: 'absolute', left: 0, top: 0, color: 'transparent', backgroundImage: `linear-gradient(105deg, rgba(255,214,10,0) ${sheen - 16}%, rgba(255,214,10,0.95) ${sheen}%, rgba(255,214,10,0) ${sheen + 16}%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text' }}>{WORDMARK}</div>
              ) : null}
            </div>
          </div>
          <div style={{ marginTop: 64 }}>
            <Title lines={['So a Letter Becomes a *To-Do,']} at={tagAt} size={72} align="center" />
            <div style={{ marginTop: 8 }}>
              <Title lines={['Not a Worry.']} at={vf('s10', 2.8)} size={72} align="center" />
            </div>
          </div>
        </div>
      </Rig>
      <AbsoluteFill style={{ background: C.bg, opacity: out }} />
    </Backdrop>
  );
};
