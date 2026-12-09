// brand-ink-open, re-skinned: the ink lines of the mark draw themselves, the wordmark presses in letter by
// letter, the Chinese name types in, a full second of stillness, then lift and go.
import React from 'react';
import { interpolate, useCurrentFrame, Easing } from 'remotion';
import { Paper, Mark } from '../kit';
import { C, DISPLAY, seg } from '../theme';

const WORDMARK = 'letterpal';
const KICKER = '来信好办';

export const S0Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const tile = seg(frame, 0, 12, Easing.bezier(0.34, 1.4, 0.44, 1));
  const draw = seg(frame, 2, 20, Easing.bezier(0.3, 0, 0.2, 1));
  const kickStart = 44;
  const kickChars = Math.floor(Math.max(0, frame - kickStart) / 3);
  const brandOut = seg(frame, 104, 111, Easing.bezier(0.4, 0, 0.5, 1));
  return (
    <Paper>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 1 - brandOut, transform: `translateY(${-brandOut * 40}px) scale(${1 - brandOut * 0.12})` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 44 }}>
          <div style={{ transform: `scale(${0.6 + 0.4 * tile})`, opacity: seg(frame, 0, 5), borderRadius: 40, boxShadow: `9px 9px 0 ${C.ink}` }}>
            <Mark size={172} draw={draw} style={{ display: 'block' }} />
          </div>
          <div style={{ fontFamily: DISPLAY, fontSize: 176, fontWeight: 800, color: C.ink, letterSpacing: '-0.035em', lineHeight: 1, whiteSpace: 'pre', display: 'inline-flex', alignItems: 'flex-end' }}>
            {WORDMARK.split('').map((ch, i) => {
              const delay = 10 + i * 3;
              const t = interpolate(frame, [delay, delay + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.2, 0.7, 0.25, 1) });
              const gc = delay + 12;
              const glint = interpolate(frame, [gc - 4, gc, gc + 4], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
              return (
                <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: t, transform: `scale(${1.6 - 0.6 * t})`, transformOrigin: 'center bottom', filter: t < 1 ? `blur(${(1 - t) * 6}px)` : undefined }}>
                  {ch}
                  <span style={{ position: 'absolute', left: '50%', bottom: -4, transform: 'translateX(-50%)', width: `${glint * 100}%`, height: 8, background: C.hl, opacity: glint, borderRadius: 4 }} />
                </span>
              );
            })}
          </div>
        </div>
        <div style={{ fontFamily: DISPLAY, fontSize: 60, fontWeight: 700, letterSpacing: '0.3em', color: C.muted, marginTop: 44, height: 72, display: 'flex', alignItems: 'center' }}>
          <span style={{ whiteSpace: 'pre' }}>{KICKER.slice(0, kickChars)}</span>
          <span style={{ display: 'inline-block', width: 22, height: 52, marginLeft: 6, background: C.hl, opacity: frame >= kickStart && frame < 96 && (frame < kickStart + 12 || Math.floor((frame - kickStart) / 6) % 2 === 0) ? 1 : 0 }} />
        </div>
      </div>
    </Paper>
  );
};
