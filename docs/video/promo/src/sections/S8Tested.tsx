// 08 Tested, on ink. Every figure is rebuilt as its own kind of graphic (unit grid, ring, photo tiles,
// shields, five figures) and then files into a results strip, label first.
// Sources: README.md (8 Dec eval: 120 of 120; 12 scam runs flagged, 0 of 48 genuine called a scam),
// docs/07-submission.md (40 of 40 Malay + Tamil, 10 of 10 phone photos, five testers aged 50 to 79).
import React from 'react';
import { AbsoluteFill, useCurrentFrame, Easing, interpolate } from 'remotion';
import { Paper, Words, Sub, Icon, MiniPal, PopBurst, Odometer, stamp } from '../kit';
import { C, DISPLAY, BODY, EASE, seg, clamp01 } from '../theme';
import { lb, vf, vb } from '../timeline';

const V = (sec: number) => vb('s8', sec - 0.2);
const WHITE70 = 'rgba(255,255,255,0.72)';

const Hero: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  if (frame < from - 1 || frame > to + 8) return null;
  const o = seg(frame, from, from + 6) * (1 - seg(frame, to - 2, to + 6));
  const out = seg(frame, to - 2, to + 6, EASE.inOut);
  return <AbsoluteFill style={{ opacity: o, transform: `translateY(${out * 60}px) scale(${1 - out * 0.08})` }}>{children}</AbsoluteFill>;
};

const Label: React.FC<{ at: number; label: string; children: React.ReactNode; detail?: string; left?: number; top?: number }> = ({ at, label, children, detail, left = 150, top = 250 }) => {
  const frame = useCurrentFrame();
  const t = seg(frame, at, at + 12, EASE.out);
  return (
    <div style={{ position: 'absolute', left, top, width: 860 }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 46, whiteSpace: 'nowrap', color: C.hl, opacity: t, transform: `translateY(${(1 - t) * 18}px)` }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 22, color: C.card, marginTop: 4 }}>{children}</div>
      {detail ? (
        <Sub at={at + 30} size={34} color={WHITE70} style={{ marginTop: 6, whiteSpace: 'nowrap' }}>
          {detail}
        </Sub>
      ) : null}
    </div>
  );
};
const Of: React.FC<{ at: number; n: string }> = ({ at, n }) => {
  const frame = useCurrentFrame();
  return <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 92, color: WHITE70, opacity: seg(frame, at, at + 8) }}>of {n}</span>;
};

const STRIP = [
  { at: V(6.0), label: 'English + Chinese', v: '120 of 120' },
  { at: V(8.23), label: 'Malay + Tamil', v: '40 of 40' },
  { at: V(11.44), label: 'Phone Photos', v: '10 of 10' },
  { at: V(13.23), label: 'Scam Runs Flagged', v: '12 of 12' },
];

export const S8Tested: React.FC = () => {
  const frame = useCurrentFrame();
  const a = V(2.04); // "...all one hundred and twenty test runs right in English and Chinese"
  const b = V(6.0); // "and all forty in Malay and Tamil"
  const c = V(8.23); // "ten out of ten phone photos"
  const d = V(11.44); // "it caught every scam we tried"
  const e = V(13.23); // "We also had five people..."
  const peak = vb('s8', 13.6);
  const easy = V(17.58); // "and all five found it easy to use"
  return (
    <Paper tone="ink">
      <Hero from={0} to={a}>
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Words lines={['Tested on the *Live_App']} at={6} size={138} align="center" color={C.card} block />
        </AbsoluteFill>
      </Hero>

      {/* 120 of 120: one square per test run */}
      <Hero from={a} to={b}>
        <Label at={a + 2} label="English + Chinese · Test Runs Right" detail="20 Letters × 3 Runs × 2 Languages · 8 Dec 2026" left={130}>
          <Odometer value="120" at={a + 8} size={250} color={C.card} quick />
          <Of at={a + 36} n="120" />
        </Label>
        <div style={{ position: 'absolute', left: 1040, top: 236, width: 15 * 50, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {Array.from({ length: 120 }).map((_, i) => {
            const at = a + 8 + i * 0.5;
            const t = seg(frame, at, at + 7, EASE.land);
            return <div key={i} style={{ width: 40, height: 40, borderRadius: 10, background: t > 0 ? C.hl : 'rgba(255,255,255,0.1)', transform: `scale(${t > 0 ? 0.5 + 0.5 * t : 1})` }} />;
          })}
        </div>
      </Hero>

      {/* 40 of 40: a ring that closes */}
      <Hero from={b} to={c}>
        <Label at={b + 2} label="Malay + Tamil · Test Runs Right" detail="20 Letters × 2 Languages · 10 Dec 2026">
          <Odometer value="40" at={b + 6} size={250} color={C.card} quick />
          <Of at={b + 30} n="40" />
        </Label>
        {(() => {
          const p = seg(frame, b + 6, b + 36, Easing.inOut(Easing.cubic));
          const R = 190;
          return (
            <svg width={520} height={520} style={{ position: 'absolute', left: 1150, top: 200 }}>
              <circle cx={260} cy={260} r={R} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={46} />
              <circle cx={260} cy={260} r={R} fill="none" stroke={C.hl} strokeWidth={46} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform="rotate(-90 260 260)" />
              <text x={260} y={250} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={76} fill={C.card}>Melayu</text>
              <text x={260} y={330} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={76} fill={C.card}>தமிழ்</text>
            </svg>
          );
        })()}
      </Hero>

      {/* 10 of 10: ten photos, each stamped */}
      <Hero from={c} to={d}>
        <Label at={c + 2} label="Phone Photos · Read Correctly" detail="Real Camera Shots of Printed Sample Letters">
          <Odometer value="10" at={c + 6} size={250} color={C.card} quick />
          <Of at={c + 30} n="10" />
        </Label>
        <div style={{ position: 'absolute', left: 1040, top: 240, width: 5 * 150, display: 'flex', flexWrap: 'wrap', gap: 22 }}>
          {Array.from({ length: 10 }).map((_, i) => {
            const at = c + 6 + i * 4;
            const t = seg(frame, at, at + 10, EASE.land);
            const k = seg(frame, at + 8, at + 16, EASE.land);
            return (
              <div key={i} style={{ position: 'relative', width: 128, height: 164, borderRadius: 16, background: C.card, opacity: seg(frame, at, at + 4), transform: `translateY(${(1 - t) * 40}px) rotate(${((i * 37) % 9) - 4}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="file" size={72} color={C.ink} sw={1.8} />
                <div style={{ position: 'absolute', right: -14, bottom: -14, width: 58, height: 58, borderRadius: 29, background: C.ok, border: `4px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${k})` }}>
                  <Icon name="check" size={36} color="#fff" sw={3.6} />
                </div>
              </div>
            );
          })}
        </div>
      </Hero>

      {/* every scam caught: twelve shields */}
      <Hero from={d} to={e}>
        <Label at={d + 2} label="Every Scam We Tried · Caught" detail="And 0 of 48 Genuine Runs Called a Scam">
          <Odometer value="12" at={d + 6} size={250} color={C.card} quick />
          <Of at={d + 30} n="12" />
        </Label>
        <div style={{ position: 'absolute', left: 1040, top: 250, width: 4 * 180, display: 'flex', flexWrap: 'wrap', gap: 26 }}>
          {Array.from({ length: 12 }).map((_, i) => {
            const at = d + 5 + i * 2.2;
            const t = seg(frame, at, at + 10, EASE.land);
            return (
              <div key={i} style={{ width: 150, height: 150, borderRadius: 28, background: C.danger, border: `4px solid ${C.card}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: seg(frame, at, at + 4), transform: `scale(${0.5 + 0.5 * t})` }}>
                <Icon name="shieldCheck" size={92} color="#fff" sw={2.2} />
              </div>
            );
          })}
        </div>
      </Hero>

      {/* five real people */}
      {frame >= e ? (
        <AbsoluteFill>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center' }}>
            <Words lines={['Then, Real People']} at={e + 4} size={84} color={C.card} align="center" out={easy - 6} />
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 160, display: 'flex', justifyContent: 'center' }}>
            <Words lines={['*5_of_5 Said: Easy']} at={easy} size={108} color={C.card} align="center" block />
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 360, display: 'flex', justifyContent: 'center', gap: 70 }}>
            {['50s', '50s', '50s', '60s', '70s'].map((age, i) => {
              const at = peak + lb('s8', i * 0.5);
              const t = seg(frame, at, at + 14, EASE.land);
              const k = seg(frame, easy + 4 + i * 3, easy + 14 + i * 3, EASE.land);
              const fills = [C.hl, C.faceSky, C.facePeach, C.faceLilac, C.faceSand];
              return (
                <div key={i} style={{ position: 'relative', width: 210, textAlign: 'center', opacity: seg(frame, at, at + 4), transform: `translateY(${(1 - t) * 120}px)` }}>
                  <div style={{ display: 'flex', justifyContent: 'center', transform: `translateY(${Math.sin((frame + i * 9) / 8) * 4}px)` }}>
                    <MiniPal size={200} fill={fills[i]} />
                  </div>
                  <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 50, color: C.card, marginTop: 16 }}>{age}</div>
                  <div style={{ position: 'absolute', right: -6, top: -22, width: 70, height: 70, borderRadius: 35, background: C.ok, border: `4px solid ${C.card}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${k})` }}>
                    <Icon name="check" size={44} color="#fff" sw={3.6} />
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center' }}>
            <Sub at={V(15.11)} size={44} color={WHITE70}>Testers Aged 50 to 79 · 9 and 10 Dec 2026</Sub>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* results strip: label, then number */}
      <div style={{ position: 'absolute', left: 110, right: 110, bottom: 70, display: 'flex', gap: 24 }}>
        {STRIP.map((s, i) => {
          const t = seg(frame, s.at, s.at + 14, EASE.land);
          if (frame < s.at) return <div key={i} style={{ flex: 1 }} />;
          return (
            <div key={i} style={{ flex: 1, height: 150, boxSizing: 'border-box', borderRadius: 24, background: 'rgba(255,255,255,0.08)', border: '3px solid rgba(255,255,255,0.25)', padding: '18px 26px', opacity: seg(frame, s.at, s.at + 6), transform: `translateY(${(1 - t) * 50}px)` }}>
              <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 32, color: C.hl }}>{s.label}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: DISPLAY, fontWeight: 800, fontSize: 50, whiteSpace: 'nowrap', color: C.card, fontVariantNumeric: 'tabular-nums', lineHeight: 1.3 }}>
                {s.v}
                <Icon name="check" size={40} color={C.hl} sw={3.4} />
              </div>
            </div>
          );
        })}
      </div>
    </Paper>
  );
};
