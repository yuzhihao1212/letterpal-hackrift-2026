// 05 Share it (v2): a hand-off between two people. Two real phones (fake-mode captures from HEAD, one
// browser each) stand angled toward each other, each with its Pal. The camera goes where the action is:
// the code on Madam Tan's phone, the four digits flying to Priya's, Allow as a decisive tap, Priya's name
// on the step, the step carried across, and the tick coming back as a pulse of light.
// The code 4817 is the one the capture run produced (random per run; keep it in step with share-tan-code.png).
import React from 'react';
import { useCurrentFrame, Easing } from 'remotion';
import { Chip, PopBurst, SeniorPal, MiniPal, stamp } from '../kit';
import { Rig, Backdrop, Phone3D, Title, moves, camAt, proj, arc, REBOUND, GLIDE, Cam } from '../cine';
import { C, DISPLAY, EASE, seg, lerp } from '../theme';
import { vf, vb } from '../timeline';

const V = (sec: number) => vb('s5', sec - 0.2);
const F = (sec: number) => vf('s5', sec);
const T = { x: 600, y: 610, h: 820 };
const PR = { x: 1230, y: 610, h: 820 };
const K = T.h / 844;
const on = (p: { x: number; y: number }, x: number, y: number): [number, number] => [p.x + (x - 195) * K, p.y + (y - 422) * K];

const Ring: React.FC<{ at: number; out: number; x: number; y: number; w: number; h: number }> = ({ at, out, x, y, w, h }) => {
  const frame = useCurrentFrame();
  const p = seg(frame, at, at + 22, Easing.inOut(Easing.cubic));
  const o = 1 - seg(frame, out, out + 6);
  if (p <= 0 || o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'visible', opacity: o }}>
      <rect x={0} y={0} width={w} height={h} rx={14} fill="none" stroke={C.hl} strokeWidth={9} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} strokeLinecap="round" />
      <rect x={0} y={0} width={w} height={h} rx={14} fill="none" stroke={C.ink} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} strokeLinecap="round" />
    </svg>
  );
};

// the four digits leave Madam Tan's screen and land in Priya's code field
const Digits: React.FC<{ cam: Cam; lift: number; fly: number }> = ({ cam, lift, fly }) => {
  const frame = useCurrentFrame();
  if (frame < lift || frame > fly + 30) return null;
  return (
    <>
      {'4817'.split('').map((d, i) => {
        const up = seg(frame, lift + i * 3, lift + i * 3 + 12, EASE.land);
        const t = seg(frame, fly + i * 2, fly + i * 2 + 17, Easing.inOut(Easing.cubic));
        const a = proj(cam, ...on(T, 99 + i * 64, 558 - up * 26));
        const b = proj(cam, ...on(PR, 58 + i * 24.5, 221));
        const [x, y] = arc(a, b, t, -230 - i * 24);
        const s = cam.z * K * lerp(1.0 + up * 0.22, 0.42, t);
        const gone = seg(frame, fly + i * 2 + 16, fly + i * 2 + 21);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: 56, height: 64, marginLeft: -28, marginTop: -32, borderRadius: 12, background: C.hl, border: `3px solid ${C.ink}`, boxSizing: 'border-box', boxShadow: `${3 + up * 3}px ${3 + up * 3}px 0 ${C.ink}, 0 ${up * 16}px ${up * 22}px rgba(21,21,15,0.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, fontVariantNumeric: 'tabular-nums', transform: `scale(${s}) rotate(${Math.sin(t * Math.PI) * (i % 2 ? 14 : -14)}deg)`, opacity: seg(frame, lift + i * 3, lift + i * 3 + 3) * (1 - gone) }}>
            {d}
          </div>
        );
      })}
    </>
  );
};

export const S5Share: React.FC = () => {
  const frame = useCurrentFrame();
  const code = V(2.76); // "She types in a four-number code"
  const allow = V(4.67); // "and Madam Tan taps Allow"
  const take = V(6.97); // "Now Priya can take on the payment"
  const name = V(9.32); // "Her name shows on that step"
  const tick = V(11.04); // "and once it's paid..."
  const seen = V(12.32); // "the whole family sees it ticked off"
  const done = vb('s5', 13.2);
  const fly = F(3.7) - 16;
  const carry = name + 34;

  const WIDE = { cx: 915, cy: 590, z: 0.86 };
  const keys = moves([
    { at: 0, cx: 915, cy: 620, z: 1.02, ry: 3 },
    { at: 34, dur: 34, ...WIDE, ry: 0, e: EASE.out, push: 0.03 },
    { at: code + 1, dur: 10, cx: 479, cy: 712, z: 2.4, e: REBOUND, push: 0.03 },
    { at: F(3.7) + 4, dur: 20, cx: 1375, cy: 510, z: 1.9, e: GLIDE, push: 0.03 },
    { at: allow + 5, dur: 12, cx: 450, cy: 760, z: 2.2, e: GLIDE, push: 0.04 },
    { at: take + 6, dur: 16, cx: 1490, cy: 640, z: 1.3, e: GLIDE, push: 0.03 },
    { at: F(8.4) - 2, dur: 10, cx: 1352, cy: 880, z: 2.0, e: REBOUND, push: 0.02 },
    { at: name + 4, dur: 13, cx: 1330, cy: 632, z: 2.2, e: GLIDE, push: 0.03 },
    { at: tick + 2, dur: 18, ...WIDE, ry: 0, e: GLIDE, push: 0.035 },
    { at: done + 2, dur: 10, cx: 915, cy: 600, z: 0.95, e: REBOUND, push: 0.04 },
  ]);
  const cam = camAt(keys, frame);
  const wide = 1 - Math.min(1, Math.abs(Math.log(cam.z / WIDE.z)) * 3);
  const hop = (at: number) => Math.sin(seg(frame, at, at + 16) * Math.PI) * -46;

  // the claimed step, carried from Priya's phone to Madam Tan's
  const carryT = seg(frame, carry, carry + 22, Easing.inOut(Easing.cubic));
  const cA = proj(cam, ...on(PR, 195, 427));
  const cB = proj(cam, ...on(T, 195, 440));
  const [cx, cy] = arc(cA, cB, carryT, -150);
  // the tick, coming back as a pulse
  const pulseT = seg(frame, F(11.7) + 4, seen + 4, Easing.inOut(Easing.cubic));
  const pA = proj(cam, ...on(PR, 45, 527));
  const pB = proj(cam, ...on(T, 34, 412));
  const [px, py] = arc(pA, pB, pulseT, -210);

  return (
    <Backdrop cam={cam}>
      <Rig keys={keys}>
        {/* the two people (they step back while the camera is close on a screen) */}
        <div style={{ opacity: Math.max(0, wide * 1.6 - 0.6) }}>
        <div style={{ position: 'absolute', left: 60, top: 640, transform: `translateY(${hop(done) + (1 - seg(frame, 2, 20, EASE.land)) * 200}px) rotate(${Math.sin(frame / 17) * 1.5}deg)`, transformOrigin: '50% 100%' }}>
          <SeniorPal size={300} bob={Math.sin(frame / 9) * 2.2} />
        </div>
        <div style={{ position: 'absolute', left: 78, top: 540 }}>
          <Chip at={6} size={36}>Madam Tan</Chip>
        </div>
        <div style={{ position: 'absolute', left: 1500, top: 706, opacity: seg(frame, F(0.9), F(0.9) + 6), transform: `translateY(${hop(done + 4) + (1 - seg(frame, F(0.9), F(0.9) + 18, EASE.land)) * 200 + Math.sin(frame / 8) * 4}px)` }}>
          <MiniPal size={210} fill={C.faceLilac} />
          <div style={{ width: 150, height: 12, borderRadius: 6, background: C.hl, margin: '18px auto 0' }} />
        </div>
        <div style={{ position: 'absolute', left: 1470, top: 600 }}>
          <Chip at={F(1.0)} size={32} tone="yellow">Priya · Daughter-in-Law</Chip>
        </div>
        </div>

        <Phone3D
          {...T}
          ry={lerp(15, 4, 1 - wide)}
          rx={2}
          enter={0}
          shots={[
            { src: 'share-tan-code', at: 0 },
            { src: 'share-tan-allow', at: allow - 6 },
            { src: 'share-tan-allowed', at: F(5.9) + 4 },
            { src: 'share-tan-family', at: take + 8, mode: 'up' },
            { src: 'share-tan-ticked-2', at: seen + 4, mode: 'up' },
          ]}
          taps={[{ at: F(5.9), x: 275, y: 700, big: true }]}
          lifts={[{ rect: [20, 604, 350, 140], src: 'share-tan-allow', at: allow + 2, out: F(5.9) + 2, z: 44, r: 20 }]}
        >
          <Ring at={seen + 12} out={9999} x={22} y={382} w={346} h={98} />
        </Phone3D>
        <Phone3D
          {...PR}
          ry={lerp(-15, -4, 1 - wide)}
          rx={2}
          enter={F(0.9)}
          from="right"
          shots={[
            { src: 'share-priya-join-empty', at: 0 },
            { src: 'share-priya-join', at: F(3.7) },
            { src: 'share-priya-family', at: F(6.5), mode: 'up' },
            { src: 'share-priya-open', at: take + 2, mode: 'up' },
            { src: 'share-priya-claimed', at: F(8.4) + 4, mode: 'up' },
            { src: 'share-priya-ticked', at: F(11.7) + 4 },
          ]}
          taps={[
            { at: F(4.3), x: 195, y: 400 },
            { at: F(8.4), x: 230, y: 745, big: true },
            { at: F(11.7), x: 45, y: 418, big: true },
          ]}
          lifts={[{ rect: [16, 394, 358, 66], src: 'share-priya-claimed', at: name, out: carry + 4, z: 50, r: 14, ring: true }]}
        />
      </Rig>

      <Digits cam={cam} lift={code + 8} fly={fly} />

      {carryT > 0 && carryT < 1 ? (
        <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%, -50%) scale(${lerp(1.1, 0.8, carryT)}) rotate(${Math.sin(carryT * Math.PI) * -6}deg)`, display: 'flex', alignItems: 'center', gap: 14, padding: '14px 24px', borderRadius: 18, background: C.card, border: `4px solid ${C.ink}`, boxShadow: `${stamp(7)}, 0 24px 36px rgba(21,21,15,0.22)`, fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, whiteSpace: 'nowrap' }}>
          <span style={{ width: 52, height: 52, borderRadius: 26, background: C.faceLilac, border: `3px solid ${C.ink}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>P</span>
          Priya · Pay $1,240.50
        </div>
      ) : null}
      {pulseT > 0 && pulseT < 1 ? (
        <>
          {[0, 1, 2, 3, 4].map((i) => {
            const tt = Math.max(0, pulseT - i * 0.035);
            const [qx, qy] = arc(pA, pB, tt, -210);
            return <div key={i} style={{ position: 'absolute', left: qx - 22 + i * 3, top: qy - 22 + i * 3, width: 44 - i * 6, height: 44 - i * 6, borderRadius: 30, background: i === 0 ? C.ok : C.hl, border: i === 0 ? `4px solid ${C.ink}` : undefined, opacity: i === 0 ? 1 : 0.7 - i * 0.14, boxShadow: i === 0 ? '0 0 40px 12px rgba(255,214,10,0.7)' : undefined }} />;
          })}
          <div style={{ position: 'absolute', left: px, top: py, width: 0, height: 0 }} />
        </>
      ) : null}
      <PopBurst at={done} x={proj(cam, 915, 600)[0]} y={proj(cam, 915, 560)[1]} size={210} />

      {/* captions (screen space): top centre on the wide shots, beside the subject on the close ones */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 48 }}>
        <Title lines={['Family Can *Help']} at={8} out={code - 8} size={92} align="center" />
        <Title lines={['Paid.']} at={tick + 6} out={seen - 4} size={92} align="center" style={{ position: 'absolute', left: 0, right: 0, top: 0 }} />
        <Title lines={['Done. And *Everyone_Sees']} at={seen} size={92} align="center" style={{ position: 'absolute', left: 0, right: 0, top: 0 }} />
      </div>
      <div style={{ position: 'absolute', left: 110, top: 300, width: 640 }}>
        <Title lines={['A *4-Number', 'Code']} at={code} out={fly + 2} size={112} />
        <Title lines={['She Decides:', '*Allow']} at={allow + 2} out={take - 6} size={112} style={{ position: 'absolute', left: 0, top: 0, width: 640 }} />
      </div>
      <div style={{ position: 'absolute', left: 1180, top: 300, width: 700 }}>
        <Title lines={['Priya:', '*“I’ll_Do_It”']} at={take + 4} out={name - 8} size={108} />
        <Title lines={['*Priya’s_Name', 'on the Step']} at={name + 2} out={name + 30} size={96} style={{ position: 'absolute', left: 40, top: 0, width: 680 }} />
      </div>
    </Backdrop>
  );
};
