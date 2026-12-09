// 04 Check it, on ink (the music drops to its breakdown here, and comes back on "Both Agree").
// A question -> B line-level evidence (push in to the exact line, highlighter + draw-svg-trace)
// -> C two independent reads converge (bezier-source-converge-merge) -> tick (pop-burst-confirm)
// -> D they differ: the app's own "Check" badge instead of a guess.
// The diagram is an illustration of app/pipeline.py; only the phone shows a real screen.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { Paper, Words, Sub, Chip, Phone, Letter, PopBurst, Icon, Swipe, stamp } from '../kit';
import { C, DISPLAY, BODY, EASE, seg, lerp, clamp01 } from '../theme';
import { lb, vf, vb } from '../timeline';

const L = (n: number) => lb('s4', n);
const V = (sec: number) => vb('s4', sec - 0.2);
const F = (sec: number) => vf('s4', sec);

type Pt = [number, number];
const curve = (a: Pt, b: Pt) => {
  const mx = (a[0] + b[0]) / 2;
  return { d: `M${a[0]} ${a[1]} C${mx} ${a[1]} ${mx} ${b[1]} ${b[0]} ${b[1]}`, at: (t: number): Pt => {
    const u = 1 - t;
    const x = u * u * u * a[0] + 3 * u * u * t * mx + 3 * u * t * t * mx + t * t * t * b[0];
    const y = u * u * u * a[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * b[1];
    return [x, y];
  } };
};

const SRC: Pt = [372, 620];
const N1: Pt = [820, 420];
const N2: Pt = [820, 820];
const MERGE: Pt = [1560, 620];
const NW = 600;
const NH = 236;
const IN1 = curve(SRC, [N1[0] - NW / 2, N1[1]]);
const IN2 = curve(SRC, [N2[0] - NW / 2, N2[1]]);
const OUT1 = curve([N1[0] + NW / 2, N1[1]], [MERGE[0] - 150, MERGE[1] - 30]);
const OUT2 = curve([N2[0] + NW / 2, N2[1]], [MERGE[0] - 150, MERGE[1] + 30]);

const Line: React.FC<{ c: { d: string }; at: number; dur?: number; color?: string; fade?: number }> = ({ c, at, dur = 14, color = 'rgba(255,255,255,0.5)', fade }) => {
  const frame = useCurrentFrame();
  const p = seg(frame, at, at + dur, EASE.inOut);
  if (p <= 0) return null;
  return <path d={c.d} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={fade === undefined ? 1 : 1 - seg(frame, fade, fade + 8)} />;
};

// data packets: whole cycles only, offset per line so they never move in step
const Packets: React.FC<{ c: { at: (t: number) => Pt }; from: number; to: number; phase?: number; color?: string }> = ({ c, from, to, phase = 0, color = C.hl }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame > to) return null;
  const cyc = 26;
  return (
    <>
      {[0, 0.5].map((o, i) => {
        const t = (((frame - from) / cyc + o + phase) % 1 + 1) % 1;
        const [x, y] = c.at(t);
        const op = Math.sin(t * Math.PI) * seg(frame, from, from + 6) * (1 - seg(frame, to - 6, to));
        return <circle key={i} cx={x} cy={y} r={9} fill={color} opacity={op} />;
      })}
    </>
  );
};

const Reader: React.FC<{ at: number; x: number; y: number; logo: string; name: string; does: string; factsAt: number; unclearAt?: number }> = ({ at, x, y, logo, name, does, factsAt, unclearAt }) => {
  const frame = useCurrentFrame();
  const t = seg(frame, at, at + 16, EASE.land);
  const o = seg(frame, at, at + 5);
  if (o <= 0) return null;
  const unclear = unclearAt !== undefined && frame >= unclearAt;
  const shake = unclearAt !== undefined ? Math.sin((frame - unclearAt) * 1.9) * 7 * (1 - seg(frame, unclearAt, unclearAt + 12)) * (frame >= unclearAt ? 1 : 0) : 0;
  const fact = (i: number, label: string, value: string, bad: boolean) => {
    const fa = factsAt + i * 8;
    const ft = seg(frame, fa, fa + 10, EASE.land);
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 18px', borderRadius: 14, background: bad ? C.hl : C.bg, border: `3px solid ${C.ink}`, fontFamily: DISPLAY, fontWeight: 800, fontSize: 36, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', opacity: seg(frame, fa, fa + 4), transform: `scale(${0.8 + 0.2 * ft}) translateX(${bad ? shake : 0}px)` }}>
        {bad ? (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Icon name="eye" size={36} sw={2.6} /> Unclear
          </span>
        ) : (
          value
        )}
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: x - NW / 2, top: y - NH / 2, width: NW, height: NH, boxSizing: 'border-box', borderRadius: 30, background: C.card, color: C.ink, boxShadow: stamp(9, 'rgba(255,255,255,0.22)'), padding: '26px 30px', opacity: o, transform: `translateX(${(1 - t) * -70}px) scale(${0.92 + 0.08 * t})` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <Img src={staticFile(logo)} style={{ width: 82, height: 82, objectFit: 'contain' }} />
        <div>
          <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 46, letterSpacing: '-0.02em', lineHeight: 1.05 }}>{name}</div>
          <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 32, color: C.muted, marginTop: 4 }}>{does}</div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 14, marginTop: 24 }}>
        {fact(0, 'Amount', '$1,240.50', unclear)}
        {fact(1, 'Date', '19 Dec 2026', false)}
      </div>
    </div>
  );
};

// a fact leaves its reader and travels to the meeting point
const Token: React.FC<{ c: { at: (t: number) => Pt }; from: number; to: number; text: string; bad?: boolean; stop?: number }> = ({ c, from, to, text, bad, stop = 1 }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame > to + 14) return null;
  const p = seg(frame, from, to, Easing.inOut(Easing.cubic)) * stop;
  const [x, y] = c.at(p);
  const shrink = stop < 1 ? 1 : interpolate(p, [0, 0.75, 1], [1, 0.42, 0], { extrapolateRight: 'clamp' });
  const hold = stop < 1 ? 1 - seg(frame, to + 6, to + 14) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${shrink})`, opacity: seg(frame, from, from + 4) * hold, padding: '10px 22px', borderRadius: 16, background: bad ? C.hl : C.card, color: C.ink, border: `3px solid ${C.ink}`, fontFamily: DISPLAY, fontWeight: 800, fontSize: 38, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{text}</div>
  );
};

export const S4Check: React.FC = () => {
  const frame = useCurrentFrame();
  const bAt = F(2.1); // "Every amount and every date..."
  const cAt = F(6.45); // "Gemini reads the letter..."
  const agree = L(32); // the groove comes back here, as she finishes "...when the two agree"
  const dAt = F(15.0); // "If they don't..."
  const check = vb('s4', 16.4); // "...check"

  // B: the letter, then a push in to the exact line
  const CW = 1010;
  const CH = 530;
  const push = seg(frame, bAt + 4, bAt + 34, EASE.cam);
  const z = lerp(0.62, 1.22, push);
  const cx = lerp(860, 868, push);
  const cy = lerp(880, 938, push);
  const bIn = seg(frame, bAt, bAt + 18, EASE.land);
  const bOut = seg(frame, cAt - 4, cAt + 10, EASE.inOut);
  const trace = seg(frame, F(4.2), F(5.3), Easing.inOut(Easing.cubic));
  const closeFlash = interpolate(frame, [F(5.3), F(5.3) + 2, F(5.3) + 8], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const qOut = seg(frame, bAt - 5, bAt + 3, EASE.inOut);
  return (
    <Paper tone="ink">
      {/* A: the question */}
      {frame < bAt + 4 ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: 1 - qOut, transform: `scale(${1 + qOut * 0.06})`, filter: qOut > 0 ? `blur(${qOut * 8}px)` : undefined }}>
          <Words lines={['But Did It Get It', '*Right?']} at={6} stagger={3} size={138} align="center" color={C.card} block />
        </AbsoluteFill>
      ) : null}

      {/* B: line-level evidence */}
      {frame >= bAt && bOut < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - bOut, filter: bOut > 0 ? `blur(${bOut * 8}px)` : undefined }}>
          <div style={{ position: 'absolute', left: 110, top: 150, width: 1100 }}>
            <Words lines={['Each Fact Shows', 'Its *Exact_Line']} at={bAt + 2} size={88} color={C.card} block />
          </div>
          <div style={{ position: 'absolute', left: 110, top: 400, width: CW, height: CH, perspective: 1800, opacity: seg(frame, bAt, bAt + 6), transform: `translateY(${(1 - bIn) * 90}px)` }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 14, background: '#fff', overflow: 'hidden', boxShadow: stamp(10, 'rgba(255,255,255,0.22)'), transform: `rotateY(${lerp(7, 2.5, push)}deg) rotateX(${lerp(3, 1, push)}deg)`, transformOrigin: '50% 50%' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, width: 1700, height: 2400, zoom: z, transform: `translate(${CW / 2 / z - cx}px, ${CH / 2 / z - cy}px)` }}>
                <Img src={staticFile('letters/letter-1-hdb-arrears.png')} style={{ position: 'absolute', left: 0, top: 0, width: 1700, height: 2400 }} />
                {/* highlighter over the amount, then the date (multiply keeps the print readable) */}
                <div style={{ position: 'absolute', left: 646, top: 910, width: 142, height: 58, mixBlendMode: 'multiply' }}>
                  <div style={{ position: 'absolute', inset: 0, background: C.hl, borderRadius: 6, transformOrigin: '0 50%', transform: `scaleX(${seg(frame, F(2.8), F(2.8) + 10, Easing.out(Easing.quad))})` }} />
                </div>
                <div style={{ position: 'absolute', left: 788, top: 910, width: 292, height: 58, mixBlendMode: 'multiply' }}>
                  <div style={{ position: 'absolute', inset: 0, background: C.hl, borderRadius: 6, transformOrigin: '0 50%', transform: `scaleX(${seg(frame, F(3.5), F(3.5) + 12, Easing.out(Easing.quad))})` }} />
                </div>
                {/* draw-svg-trace: one pen line closes round both facts */}
                <svg style={{ position: 'absolute', left: 636, top: 892, width: 458, height: 94, overflow: 'visible' }}>
                  <rect x={3} y={3} width={452} height={88} rx={14} fill="none" stroke={C.ink} strokeWidth={5 + closeFlash * 3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - trace} strokeLinecap="round" />
                  {trace > 0 && trace < 1 ? <rect x={3} y={3} width={452} height={88} rx={14} fill="none" stroke={C.danger} strokeWidth={9} pathLength={1} strokeDasharray="0.03 1" strokeDashoffset={-(trace - 0.03)} strokeLinecap="round" /> : null}
                </svg>
              </div>
            </div>
          </div>
          <div style={{ position: 'absolute', left: 110, top: 962 }}>
            <Chip at={F(5.4)} icon="file" tone="yellow" size={40}>Shown on Her Own Letter</Chip>
          </div>
          <Phone
            x={1540}
            y={560}
            h={820}
            enter={bAt + 2}
            onDark
            from="right"
            shots={[
              { src: 'zh-result', at: 0 },
              { src: 'zh-on-letter', at: F(4.0) + 4, mode: 'up' },
            ]}
            taps={[{ at: F(4.0), x: 274, y: 353 }]}
          />
        </AbsoluteFill>
      ) : null}

      {/* C + D: two independent reads */}
      {frame >= cAt ? (
        <AbsoluteFill style={{ opacity: seg(frame, cAt + 2, cAt + 12), filter: frame < cAt + 14 ? `blur(${(1 - seg(frame, cAt + 2, cAt + 14)) * 8}px)` : undefined }}>
          <div style={{ position: 'absolute', left: 110, top: 138, width: 1700 }}>
            <Words lines={['Read Twice, *Independently']} at={cAt + 6} size={88} color={C.card} block out={agree - 10} />
            <Words lines={['Both Agree? *Trusted']} at={agree - 4} size={88} color={C.card} block out={dAt - 6} style={{ position: 'absolute', left: 0, top: 0, width: 1700 }} />
            <Words lines={['They Differ? *Check_It']} at={dAt + 2} size={88} color={C.card} block style={{ position: 'absolute', left: 0, top: 0, width: 1700 }} />
          </div>
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
            <Line c={IN1} at={cAt + 12} />
            <Line c={IN2} at={V(8.27)} />
            <Line c={OUT1} at={F(10.0)} />
            <Line c={OUT2} at={F(10.6)} />
            <Packets c={IN1} from={cAt + 26} to={agree - 4} />
            <Packets c={IN2} from={V(8.27) + 14} to={agree - 4} phase={0.13} />
          </svg>
          <div style={{ opacity: seg(frame, cAt + 4, cAt + 10) }}>
            <Letter src="letters/letter-1-hdb-arrears.png" x={236} y={620} w={250} rot={-3} crop={2060} />
          </div>
          <Reader at={V(6.8)} x={N1[0]} y={N1[1]} logo="art/gemini-sparkle.png" name="Gemini" does="Reads the Letter" factsAt={F(7.7)} />
          <Reader at={V(8.4)} x={N2[0]} y={N2[1]} logo="art/cloud-vision.svg" name="Google Cloud Vision" does="A Second Read, Separately" factsAt={F(9.9)} unclearAt={dAt + 4} />

          {/* agree: both facts travel in and become one tick */}
          <Token c={OUT1} from={agree - 26} to={agree - 4} text="$1,240.50" />
          <Token c={OUT2} from={agree - 26} to={agree - 4} text="$1,240.50" />
          {frame < dAt + 8 ? (
            <div style={{ opacity: 1 - seg(frame, dAt, dAt + 8), transform: `scale(${1 - seg(frame, dAt, dAt + 8) * 0.3})`, transformOrigin: `${MERGE[0]}px ${MERGE[1]}px` }}>
              <PopBurst at={agree} x={MERGE[0]} y={MERGE[1]} size={330} />
              <div style={{ position: 'absolute', left: MERGE[0] - 200, top: MERGE[1] + 196, width: 400, display: 'flex', justifyContent: 'center' }}>
                <Chip at={agree + 14} tone="ok" icon="shieldCheck" size={46}>Trusted</Chip>
              </div>
            </div>
          ) : null}

          {/* differ: the facts stop short of each other, and the app's Check badge comes up */}
          <Token c={OUT1} from={dAt + 8} to={check - 4} text="$1,240.50" stop={0.86} />
          <Token c={OUT2} from={dAt + 8} to={check - 4} text="Unclear" bad stop={0.86} />
          <PopBurst at={check} x={MERGE[0]} y={MERGE[1]} size={330} fill={C.hl} ring={C.card} stroke={C.ink} icon="bang" />
          <div style={{ position: 'absolute', left: MERGE[0] - 250, top: MERGE[1] + 196, width: 500, display: 'flex', justifyContent: 'center' }}>
            <Chip at={check + 12} tone="yellow" icon="alert" size={46}>Check · 请核对</Chip>
          </div>
          <div style={{ position: 'absolute', left: MERGE[0] - 260, top: MERGE[1] + 300, width: 520, textAlign: 'center' }}>
            <Sub at={check + 20} size={34} color="rgba(255,255,255,0.78)">Never a Guess</Sub>
          </div>
        </AbsoluteFill>
      ) : null}
    </Paper>
  );
};
