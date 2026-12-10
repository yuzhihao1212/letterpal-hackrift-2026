// 00 Intro (v2). brand-ink-open, re-skinned, now with a camera: the mark draws itself, the wordmark presses in
// letter by letter, one sheen crosses it (light-play-moves / sheen), the Chinese name types in, a second of
// near-stillness under a slow push, then the camera goes INTO the yellow of the mark and the story opens.
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from 'remotion';
import { Mark } from '../kit';
import { Backdrop, Rig, moves, camAt } from '../cine';
import { C, DISPLAY, seg } from '../theme';

const WORDMARK = 'letterpal';
const KICKER = '来信好办';

export const S0Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const tile = seg(frame, 0, 12, Easing.bezier(0.34, 1.4, 0.44, 1));
  const draw = seg(frame, 2, 20, Easing.bezier(0.3, 0, 0.2, 1));
  const kickStart = 44;
  const kickChars = Math.floor(Math.max(0, frame - kickStart) / 3);
  const keys = moves([
    { at: 0, cx: 960, cy: 540, z: 0.9, ry: -5, rx: 3 },
    { at: 46, dur: 46, cx: 960, cy: 540, z: 1.0, ry: 0, rx: 0, e: Easing.out(Easing.cubic), push: 0.05, dry: 3 },
    { at: 116, dur: 13, cx: 494, cy: 512, z: 13, e: Easing.in(Easing.cubic) },
  ]);
  const cam = camAt(keys, frame);
  const sheen = interpolate(frame, [40, 72], [-30, 130], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) });
  const letters: React.CSSProperties = { fontFamily: DISPLAY, fontSize: 176, fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1, whiteSpace: 'pre', display: 'inline-flex', alignItems: 'flex-end' };
  return (
    <Backdrop tone="dawn" cam={cam}>
      <Rig keys={keys}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 44 }}>
            <div style={{ transform: `scale(${0.6 + 0.4 * tile})`, opacity: seg(frame, 0, 5), borderRadius: 40, boxShadow: `9px 9px 0 ${C.ink}, 0 40px 60px rgba(21,21,15,0.16)` }}>
              <Mark size={172} draw={draw} style={{ display: 'block' }} />
            </div>
            <div style={{ position: 'relative' }}>
              <div style={{ ...letters, color: C.ink }}>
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
              {frame >= 40 && frame <= 74 ? (
                <div style={{ ...letters, position: 'absolute', left: 0, top: 0, color: 'transparent', backgroundImage: `linear-gradient(105deg, rgba(255,255,255,0) ${sheen - 16}%, rgba(255,255,255,0.75) ${sheen}%, rgba(255,255,255,0) ${sheen + 16}%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text' }}>{WORDMARK}</div>
              ) : null}
            </div>
          </div>
          <div style={{ fontFamily: DISPLAY, fontSize: 60, fontWeight: 700, letterSpacing: '0.3em', color: C.muted, marginTop: 44, height: 72, display: 'flex', alignItems: 'center' }}>
            <span style={{ whiteSpace: 'pre' }}>{KICKER.slice(0, kickChars)}</span>
            <span style={{ display: 'inline-block', width: 22, height: 52, marginLeft: 6, background: C.hl, opacity: frame >= kickStart && frame < 96 && (frame < kickStart + 12 || Math.floor((frame - kickStart) / 6) % 2 === 0) ? 1 : 0 }} />
          </div>
        </div>
      </Rig>
      <AbsoluteFill style={{ background: C.hl, opacity: seg(frame, 109, 115) }} />
    </Backdrop>
  );
};
