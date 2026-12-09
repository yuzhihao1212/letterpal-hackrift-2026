// 10 Close: outro-group-photo-launch. The film's own screens fly back in and take their places round the
// wordmark, the camera settles (tilt 4deg -> 0, 1.06 -> 1), then a long, still sign-off.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { Paper, Words, Mark, stamp } from '../kit';
import { C, DISPLAY, seg } from '../theme';
import { vf } from '../timeline';

const FLY = Easing.bezier(0.34, 1.4, 0.44, 1);
const CARDS = [
  { src: 'zh-result', x: 150, y: 270, rot: -5, from: [-500, -300] },
  { src: 'share-priya-ticked', x: 1770, y: 270, rot: 5, from: [500, -300] },
  { src: 'zh-on-letter', x: 318, y: 575, rot: 4, from: [-500, 200] },
  { src: 'zh-scam', x: 1602, y: 575, rot: -4, from: [500, 200] },
  { src: 'zh-repeat-card', x: 130, y: 860, rot: -3, from: [-600, 400] },
  { src: 'ta-result', x: 1790, y: 860, rot: 3, from: [600, 400] },
];
const WORDMARK = 'letterpal';

export const S10Close: React.FC = () => {
  const frame = useCurrentFrame();
  const crane = seg(frame, 0, 40, Easing.out(Easing.cubic));
  const push = interpolate(frame, [40, 232], [0, 0.03], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const wmAt = 22;
  const recede = seg(frame, wmAt, wmAt + 20);
  const tagAt = vf('s10', 1.0);
  const out = seg(frame, 214, 231);
  const W = 200;
  return (
    <Paper>
      <AbsoluteFill style={{ perspective: 1800 }}>
        <AbsoluteFill style={{ transform: `rotateX(${4 * (1 - crane)}deg) scale(${1.06 - 0.06 * crane + push})`, transformOrigin: '50% 60%' }}>
          {CARDS.map((c, i) => {
            const cue = 4 + i * 3;
            const t = seg(frame, cue, cue + 12, FLY);
            const o = seg(frame, cue, cue + 4) * (1 - recede * 0.14);
            return (
              <div key={i} style={{ position: 'absolute', left: c.x - W / 2, top: c.y - (W * 844) / 390 / 2, width: W, height: (W * 844) / 390, opacity: o, transform: `translate(${(1 - t) * c.from[0]}px, ${(1 - t) * c.from[1]}px) rotate(${c.rot * (2 - t)}deg) scale(${1.12 - 0.12 * t})` }}>
                <div style={{ width: 390, height: 844, zoom: W / 390, borderRadius: 44, overflow: 'hidden', border: `9px solid ${C.ink}`, boxSizing: 'border-box', boxShadow: stamp(14), background: C.bg }}>
                  <Img src={staticFile(`screens/${c.src}.png`)} style={{ width: 372, height: 805, display: 'block' }} />
                </div>
              </div>
            );
          })}
          <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
              <div style={{ borderRadius: 38, boxShadow: stamp(9), opacity: seg(frame, wmAt - 6, wmAt), transform: `scale(${0.6 + 0.4 * seg(frame, wmAt - 6, wmAt + 8, FLY)})` }}>
                <Mark size={164} style={{ display: 'block' }} />
              </div>
              <div style={{ fontFamily: DISPLAY, fontSize: 170, fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1, whiteSpace: 'pre', display: 'inline-flex' }}>
                {WORDMARK.split('').map((ch, i) => {
                  const d = wmAt + i * 1.8;
                  const t = seg(frame, d, d + 8, Easing.bezier(0.2, 0.7, 0.25, 1));
                  return (
                    <span key={i} style={{ display: 'inline-block', opacity: t, transform: `scale(${1.5 - 0.5 * t})`, transformOrigin: 'center bottom', filter: t < 1 ? `blur(${(1 - t) * 6}px)` : undefined }}>
                      {ch}
                    </span>
                  );
                })}
              </div>
            </div>
            <div style={{ marginTop: 60 }}>
              <Words lines={['So a Letter Becomes a *To-Do,']} at={tagAt} size={68} align="center" stagger={5} />
              <Words lines={['Not a Worry.']} at={vf('s10', 2.8)} size={68} align="center" stagger={5} style={{ marginTop: 6 }} />
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: C.bg, opacity: out }} />
    </Paper>
  );
};
