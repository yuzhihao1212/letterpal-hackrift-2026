// 01 Who it helps (v2). Madam Tan is the brand's own senior Pal (web/brand/household.svg): no stock faces.
// A: the camera pulls out of the yellow of the mark and finds her standing alone.
// B: the HDB letter (samples/letter-1, marked SPECIMEN) drops through a mail slot and lands with weight;
//    the camera goes to the letter, into its formal English, then back to her.
// C: match cut on her yellow body to one yellow Pal in a field of them, in perspective; the camera pulls
//    back and 87,000 locks on the odometer (label first, number still when it is spoken).
import React from 'react';
import { AbsoluteFill, useCurrentFrame, Easing } from 'remotion';
import { Chip, Letter, SeniorPal, MiniPal, Odometer, Sub } from '../kit';
import { Rig, Backdrop, Title, moves, camAt, REBOUND, GLIDE } from '../cine';
import { C, EASE, seg, lerp } from '../theme';
import { vf, vb } from '../timeline';

const V = (sec: number) => vb('s1', sec - 0.2); // a touch ahead of the word

// a field of Pals on a ground plane, drawn far to near (deterministic)
const HZ = 470;
const ME = { r: 1, c: -2 };
const FIELD = (() => {
  const out: { x: number; y: number; s: number; me: boolean; d: number; ph: number }[] = [];
  for (let r = 15; r >= 0; r--) {
    const s = 1 / (1 + 0.3 * r);
    const n = Math.ceil(1920 / (210 * s) / 2) + 1;
    for (let c = -n; c <= n; c++) {
      const x = 960 + (c + (r % 2 ? 0.5 : 0)) * 210 * s;
      const y = HZ + 470 * s;
      out.push({ x, y, s, me: r === ME.r && c === ME.c, d: 0, ph: (r * 7 + c * 13) % 11 });
    }
  }
  const me = out.find((p) => p.me)!;
  out.forEach((p) => (p.d = Math.hypot(p.x - me.x, (p.y - me.y) * 2.4)));
  return { list: out, me };
})();

export const S1Who: React.FC = () => {
  const frame = useCurrentFrame();
  const letterAt = V(4.0); // "...a letter came from HDB."
  const cut = V(9.95); // "And she's far from alone."
  const odoAt = vf('s1', 13.7) - 70; // the last digit locks as she finishes "eighty-seven thousand"
  const bob = Math.sin(frame / 9) * 2.2;
  const land = letterAt + 15;
  const fall = seg(frame, letterAt, land, Easing.in(Easing.quad));
  const settle = frame >= land ? Math.exp(-(frame - land) / 5) * Math.cos((frame - land) * 0.9) : 0;
  const look = seg(frame, letterAt + 6, letterAt + 26, EASE.out);
  const flap = Math.sin(seg(frame, letterAt - 6, letterAt + 20) * Math.PI);

  const keys = moves([
    { at: 0, cx: 495, cy: 572, z: 3.6 },
    { at: 22, dur: 22, cx: 960, cy: 540, z: 1.0, ry: -3, e: Easing.out(Easing.cubic), push: 0.045 },
    { at: V(5.1), dur: 16, cx: 1180, cy: 530, z: 1.3, ry: 2, e: GLIDE, push: 0.04 },
    { at: V(6.7) - 1, dur: 10, cx: 1290, cy: 500, z: 2.0, e: REBOUND, push: 0.03 },
    { at: V(8.3) - 1, dur: 13, cx: 640, cy: 560, z: 1.45, ry: -2, e: GLIDE, push: 0.04 },
    { at: cut, dur: 9, cx: 495, cy: 572, z: 5.2, e: Easing.in(Easing.cubic) },
  ]);
  const cam = camAt(keys, frame);

  // C: pull back from the one yellow Pal
  const pull = seg(frame, cut, cut + 30, Easing.out(Easing.cubic));
  const fs = lerp(7, 1.05, pull) - seg(frame, cut + 30, 581) * 0.05;

  return (
    <Backdrop tone="dawn" cam={frame < cut ? cam : undefined}>
      {frame < cut + 1 ? (
        <Rig keys={keys}>
          <div style={{ position: 'absolute', left: 250, top: 420, transform: `rotate(${look * 3}deg)`, transformOrigin: '50% 100%' }}>
            <div style={{ position: 'absolute', left: 60, top: 372, width: 360, height: 30, borderRadius: 20, background: 'rgba(21,21,15,0.14)', filter: 'blur(12px)' }} />
            <SeniorPal size={470} bob={bob} />
          </div>
          <div style={{ position: 'absolute', left: 830, top: 330, width: 1000 }}>
            <Title lines={['Madam Tan, *78']} at={V(0.3)} size={136} out={letterAt - 8} />
            <div style={{ marginTop: 18 }}>
              <Title lines={['Lives on Her Own']} at={V(2.4)} size={92} color={C.muted} out={letterAt - 7} />
            </div>
          </div>

          {frame >= letterAt ? (
            <div style={{ position: 'absolute', left: 0, top: 0, transformStyle: 'preserve-3d' }}>
              <div style={{ position: 'absolute', left: 1290 - 300 + 30, top: 962, width: 600, height: 34, borderRadius: 30, background: 'rgba(21,21,15,0.26)', filter: `blur(${22 - fall * 10}px)`, opacity: fall * 0.9, transform: `scaleX(${0.5 + fall * 0.5})` }} />
              <div style={{ transformOrigin: '1290px 976px', transform: `translateY(${(1 - fall) * -900 + settle * -16}px) rotate(${(1 - fall) * -9}deg) scaleY(${1 - Math.max(0, settle) * 0.02})` }}>
                <Letter src="letters/letter-1-hdb-arrears.png" x={1290} y={600} w={620} rot={3.5} crop={2060} />
              </div>
            </div>
          ) : null}
          {/* the mail slot, drawn over the letter so the letter comes out from under it */}
          <div style={{ position: 'absolute', left: 940, top: 4, width: 700, height: 74, zIndex: 3, borderRadius: 18, background: C.ink, opacity: seg(frame, letterAt - 12, letterAt - 6) * (1 - seg(frame, land + 20, land + 34)), transform: `translateY(${-(1 - seg(frame, letterAt - 12, letterAt - 2, EASE.land)) * 60}px)` }}>
            <div style={{ position: 'absolute', left: 14, right: 14, bottom: 8, height: 22, borderRadius: 8, background: C.hl, transformOrigin: '50% 0%', transform: `rotateX(${flap * 70}deg)` }} />
          </div>
          <div style={{ position: 'absolute', left: 930, top: 150 }}>
            <Chip at={V(5.1)} icon="mail" size={44}>A Letter from HDB</Chip>
          </div>
          <div style={{ position: 'absolute', left: 900, top: 318 }}>
            <Chip at={V(6.7)} tone="ink" icon="file" size={40}>Formal English</Chip>
          </div>
          <div style={{ position: 'absolute', left: 200, top: 300 }}>
            <Chip at={V(8.3)} tone="yellow" icon="languages" size={48}>She Reads Chinese · 中文</Chip>
          </div>
        </Rig>
      ) : (
        <AbsoluteFill>
          <AbsoluteFill style={{ transformOrigin: `${FIELD.me.x}px ${FIELD.me.y}px`, transform: `scale(${fs})`, filter: pull < 1 ? `blur(${(1 - pull) * 5}px)` : undefined }}>
            {FIELD.list.map((p, i) => {
              const at = cut + 5 + p.d / 34;
              const t = p.me ? 1 : seg(frame, at, at + 12, EASE.land);
              if (t <= 0) return null;
              const size = 150 * p.s;
              const hop = p.me ? Math.abs(Math.sin((frame - cut) / 7)) * -10 * seg(frame, cut + 30, cut + 40) : Math.sin(frame / 9 + p.ph) * 3 * p.s;
              const fog = Math.min(1, (p.s - 0.16) / 0.3);
              return (
                <div key={i} style={{ position: 'absolute', left: p.x - size / 2, top: p.y - size * 0.69 + hop, opacity: p.me ? 1 : 0.35 + 0.65 * fog, transform: `scale(${(0.3 + 0.7 * t) * (p.me ? 1.3 : 1)})`, transformOrigin: '50% 100%', zIndex: p.me ? 2 : undefined }}>
                  <MiniPal size={size} fill={p.me ? C.hl : C.card} />
                </div>
              );
            })}
          </AbsoluteFill>
          <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(250,242,214,0) 0%, rgba(250,242,214,0) ${HZ - 30}px, rgba(250,242,214,0.92) ${HZ + 40}px, rgba(250,242,214,0) ${HZ + 170}px)`, opacity: seg(frame, cut + 4, cut + 16) }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 64, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Title lines={['Seniors in Singapore *Living_Alone']} at={cut + 12} size={64} align="center" />
            <Odometer value="87,000" at={odoAt} size={250} style={{ marginTop: 6 }} />
            <Sub at={V(15.5)} size={36} style={{ marginTop: 0 }}>
              MOH, 2024 · No One at Home to Help with the Mail
            </Sub>
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: C.hl, opacity: frame < 12 ? 1 - seg(frame, 0, 9) : seg(frame, cut - 5, cut) * (1 - seg(frame, cut + 1, cut + 8)) }} />
    </Backdrop>
  );
};
