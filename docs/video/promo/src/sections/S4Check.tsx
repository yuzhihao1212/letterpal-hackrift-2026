// 04 Check it (v2), on ink. The music drops to its breakdown here and comes back on the lock.
// A  the question, pushed through the frame
// B  line-level evidence: her own paragraph lifts off the sheet, a punch-in to the exact line
//    (highlighter + draw-svg-trace), then a two-shot with the app's "on the letter" screen
// C  whip-pan to the sheet lying in 3D. Two scan passes in two colours (Gemini, then Cloud Vision), each
//    pulls its own copy of the amount and the date (bezier-source-converge-merge); the two amounts converge
//    and LOCK on "agree" (slam 1 of 3: crash-zoom-punch impact + pop-burst-confirm)
// D  Vision's copy comes back unclear: the lock refuses and splits, yellow "Check" (the app's own label).
// The diagram illustrates app/pipeline.py; only the phone shows a real screen.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { Chip, Letter, PopBurst, Icon, Sub, stamp } from '../kit';
import { Rig, Backdrop, Phone3D, Title, moves, camAt, arc, REBOUND, GLIDE } from '../cine';
import { C, DISPLAY, BODY, EASE, seg, lerp } from '../theme';
import { lb, vf, vb } from '../timeline';

const L = (n: number) => lb('s4', n);
const V = (sec: number) => vb('s4', sec - 0.2);
const F = (sec: number) => vf('s4', sec);
const GEM = '#a88cf5'; // lilac family (faceLilac, deepened for ink)
const VIS = '#4fb6dc'; // sky family (faceSky, deepened for ink)
const OX = 2600; // scene C lives to the right of scene B; the camera whip-pans across

type Pt = [number, number];
const curve = (a: Pt, b: Pt) => {
  const mx = (a[0] + b[0]) / 2;
  return {
    d: `M${a[0]} ${a[1]} C${mx} ${a[1]} ${mx} ${b[1]} ${b[0]} ${b[1]}`,
    at: (t: number): Pt => {
      const u = 1 - t;
      return [u * u * u * a[0] + 3 * u * u * t * mx + 3 * u * t * t * mx + t * t * t * b[0], u * u * u * a[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * b[1]];
    },
  };
};
const SRC: Pt = [560, 600];
const N1: Pt = [1010, 400];
const N2: Pt = [1010, 866];
const MERGE: Pt = [1590, 600];
const NW = 560;
const NH = 224;
const IN1 = curve(SRC, [N1[0] - NW / 2, N1[1]]);
const IN2 = curve(SRC, [N2[0] - NW / 2, N2[1]]);
const OUT1 = curve([N1[0] + NW / 2, N1[1] + 44], [MERGE[0] - 150, MERGE[1]]);
const OUT2 = curve([N2[0] + NW / 2, N2[1] + 44], [MERGE[0] + 150, MERGE[1]]);

const Line: React.FC<{ c: { d: string }; at: number; color: string }> = ({ c, at, color }) => {
  const frame = useCurrentFrame();
  const p = seg(frame, at, at + 14, EASE.inOut);
  if (p <= 0) return null;
  return <path d={c.d} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.75} />;
};
const Packets: React.FC<{ c: { at: (t: number) => Pt }; from: number; to: number; phase?: number; color: string }> = ({ c, from, to, phase = 0, color }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame > to) return null;
  return (
    <>
      {[0, 0.5].map((o, i) => {
        const t = ((((frame - from) / 26 + o + phase) % 1) + 1) % 1;
        const [x, y] = c.at(t);
        return <circle key={i} cx={x} cy={y} r={9} fill={color} opacity={Math.sin(t * Math.PI) * seg(frame, from, from + 6) * (1 - seg(frame, to - 6, to))} />;
      })}
    </>
  );
};

const factStyle = (color: string, bad = false): React.CSSProperties => ({ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 18px', borderRadius: 14, background: bad ? C.hl : C.card, border: `4px solid ${bad ? C.ink : color}`, color: C.ink, fontFamily: DISPLAY, fontWeight: 800, fontSize: 36, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' });

const Reader: React.FC<{ at: number; x: number; y: number; logo: string; name: string; does: string; factsAt: number; unclearAt?: number; color: string; hideAmount?: [number, number] }> = ({ at, x, y, logo, name, does, factsAt, unclearAt, color, hideAmount }) => {
  const frame = useCurrentFrame();
  const t = seg(frame, at, at + 18, EASE.land);
  const o = seg(frame, at, at + 5);
  if (o <= 0) return null;
  const unclear = unclearAt !== undefined && frame >= unclearAt;
  const shake = unclearAt !== undefined && frame >= unclearAt ? Math.sin((frame - unclearAt) * 1.9) * 7 * (1 - seg(frame, unclearAt, unclearAt + 12)) : 0;
  const fact = (i: number, value: string, bad: boolean) => {
    const fa = factsAt + i * 8;
    const ft = seg(frame, fa, fa + 10, EASE.land);
    const gone = i === 0 && hideAmount && frame >= hideAmount[0] && frame < hideAmount[1];
    return (
      <div style={{ ...factStyle(color, bad), opacity: seg(frame, fa, fa + 4) * (gone ? 0.25 : 1), transform: `scale(${0.8 + 0.2 * ft}) translateX(${bad ? shake : 0}px)` }}>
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
    <div style={{ position: 'absolute', left: x - NW / 2, top: y - NH / 2, width: NW, height: NH, boxSizing: 'border-box', borderRadius: 30, background: C.card, color: C.ink, borderTop: `12px solid ${color}`, boxShadow: `${stamp(10, color)}, 0 40px 70px rgba(0,0,0,0.5)`, padding: '18px 30px', opacity: o, transform: `translateX(${(1 - t) * -90}px) translateZ(${40 * t}px) scale(${0.9 + 0.1 * t})` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <Img src={staticFile(logo)} style={{ width: 76, height: 76, objectFit: 'contain' }} />
        <div>
          <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 44, letterSpacing: '-0.02em', lineHeight: 1.05 }}>{name}</div>
          <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 30, color: C.muted, marginTop: 4 }}>{does}</div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 14, marginTop: 20 }}>
        {fact(0, '$1,240.50', unclear)}
        {fact(1, '19 Dec 2026', false)}
      </div>
    </div>
  );
};

// one scan pass, drawn in the letter's own pixel space (1700 wide)
const Pass: React.FC<{ from: number; to: number; color: string }> = ({ from, to, color }) => {
  const frame = useCurrentFrame();
  const hit = from + (to - from) * 0.53;
  const mark = seg(frame, hit, hit + 5);
  const p = seg(frame, from, to, Easing.inOut(Easing.quad));
  const op = seg(frame, from - 2, from + 4) * (1 - seg(frame, to, to + 10));
  return (
    <>
      {mark > 0 ? <div style={{ position: 'absolute', left: 632, top: 900, width: 462, height: 76, borderRadius: 10, border: `10px solid ${color}`, boxSizing: 'border-box', opacity: mark }} /> : null}
      {op > 0 ? (
        <>
          <div style={{ position: 'absolute', left: 0, top: p * 1760 - 460, width: 1700, height: 460, background: `linear-gradient(180deg, ${color}00, ${color}99)`, opacity: op }} />
          <div style={{ position: 'absolute', left: 0, top: p * 1760, width: 1700, height: 26, background: color, boxShadow: `0 0 90px 30px ${color}`, opacity: op }} />
        </>
      ) : null}
    </>
  );
};

export const S4Check: React.FC = () => {
  const frame = useCurrentFrame();
  const bAt = F(2.1); // "Every amount and every date..."
  const cAt = F(6.45); // "Gemini reads the letter..."
  const r1 = V(6.8);
  const r2 = V(8.4);
  const f1 = F(7.7);
  const f2 = F(9.9);
  const agree = L(32); // the groove comes back here, as she finishes "...when the two agree"
  const flip = F(15.0) + 14; // "If they don't..."
  const check = vb('s4', 16.4); // "...check"

  const keys = moves([
    { at: 0, cx: 960, cy: 620, z: 0.97, ry: -4, push: 0.04 },
    { at: F(2.8) - 1, dur: 11, cx: 660, cy: 700, z: 1.6, ry: 0, e: REBOUND, push: 0.03 },
    { at: F(4.0) - 2, dur: 14, cx: 1000, cy: 690, z: 1.12, ry: -3, e: GLIDE, push: 0.04 },
    { at: cAt + 8, dur: 14, cx: OX + 650, cy: 510, z: 1.25, ry: 4, e: GLIDE, push: 0.02 },
    { at: r2 + 14, dur: 18, cx: OX + 650, cy: 710, z: 1.25, ry: 4, e: GLIDE, push: 0.02 },
    { at: F(10.6) + 14, dur: 22, cx: OX + 960, cy: 590, z: 0.98, ry: 0, e: GLIDE, push: 0.05, dry: 3 },
    // the crash-in keeps both reader cards whole (their names must never be cut by the frame edge)
    { at: agree, dur: 8, cx: OX + 1370, cy: 632, z: 1.3, ry: 0, e: Easing.in(Easing.quad), push: 0.03, dry: 1.2 },
    { at: check + 2, dur: 7, cx: OX + 1375, cy: 634, z: 1.34, e: REBOUND, push: 0.015, dry: 0.8 },
  ]);
  const cam = camAt(keys, frame);

  // A: the question, pushed through the frame
  const qOut = seg(frame, bAt - 9, bAt + 3, Easing.in(Easing.cubic));
  // B
  const CK = 1100 / 1700;
  const blockIn = seg(frame, bAt, bAt + 20, EASE.out);
  const trace = seg(frame, F(4.2), F(5.3), Easing.inOut(Easing.cubic));
  const closeFlash = interpolate(frame, [F(5.3), F(5.3) + 2, F(5.3) + 8], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const inB = frame >= bAt - 2 && frame < cAt + 12;
  const inC = frame >= cAt - 8;

  // D: the lock
  const locked = frame >= agree;
  const hit = interpolate(frame, [agree, agree + 2, agree + 10], [1.3, 1.12, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const strain = seg(frame, flip + 8, check, Easing.in(Easing.quad)) * 12 + (frame > flip + 8 && frame < check ? Math.sin(frame * 2.3) * 3 : 0);
  const split = frame >= check ? 78 + 46 * Math.exp(-(frame - check) * 0.22) * Math.cos((frame - check) * 0.9) : strain;
  const flipT = seg(frame, flip, flip + 10, EASE.inOut);
  const unclear = flipT >= 0.5;
  const half = (side: -1 | 1): React.CSSProperties => ({ position: 'absolute', left: MERGE[0] + side * (150 + split / 2) - 146, top: MERGE[1] - 52, width: 292, height: 104, boxSizing: 'border-box', borderRadius: side < 0 ? '26px 8px 8px 26px' : '8px 26px 26px 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontFamily: DISPLAY, fontWeight: 800, fontSize: 52, fontVariantNumeric: 'tabular-nums', color: C.ink, whiteSpace: 'nowrap' });

  const travel = (c: { at: (t: number) => Pt }, color: string) => {
    const liftT = seg(frame, F(11.6), F(11.6) + 14, EASE.land);
    if (liftT <= 0 || frame >= agree) return null;
    const t = seg(frame, agree - 24, agree, Easing.in(Easing.cubic));
    const [x, y] = c.at(t);
    return (
      <div style={{ position: 'absolute', left: x + (1 - t) * 36, top: y - liftT * 6 + Math.sin(frame / 7 + x) * 4 * (1 - t), transform: `translate(-50%, -50%) translateZ(${60 * liftT}px) scale(${lerp(0.9, 1, liftT) + t * 0.42})`, opacity: liftT, ...factStyle(color), boxShadow: `0 ${18 * liftT}px 30px rgba(0,0,0,0.5)` }}>$1,240.50</div>
    );
  };

  return (
    <Backdrop tone="ink" cam={cam}>
      <Rig keys={keys} shakes={[agree]}>
        {/* B: line-level evidence */}
        {inB ? (
          <>
            <Letter src="letters/letter-1-hdb-arrears.png" x={640} y={660} w={620} crop={1760} style={{ opacity: 0.3 * seg(frame, bAt, bAt + 8), filter: 'blur(3px)', transform: 'rotate(-4deg) translateZ(-160px)' }} />
            <div style={{ position: 'absolute', left: 90, top: 506, width: 1100, height: 388, opacity: seg(frame, bAt, bAt + 6), transformStyle: 'preserve-3d', transform: `translateZ(${blockIn * 60}px) rotateY(${lerp(10, 2, blockIn)}deg) rotateX(${lerp(14, 2, blockIn)}deg) scale(${0.62 + 0.38 * blockIn})` }}>
              <div style={{ position: 'absolute', left: 30, top: 50, width: 1100, height: 388, background: 'rgba(0,0,0,0.6)', filter: 'blur(40px)', transform: 'translateZ(-60px)' }} />
              <div style={{ position: 'absolute', inset: 0, borderRadius: 14, background: '#fff', overflow: 'hidden', boxShadow: stamp(12, C.hl) }}>
                <div style={{ position: 'absolute', left: 0, top: 0, width: 1700, height: 600, zoom: CK }}>
                  <Img src={staticFile('letters/letter-1-hdb-arrears.png')} style={{ position: 'absolute', left: 0, top: -670, width: 1700, height: 2400 }} />
                  <div style={{ position: 'absolute', left: 646, top: 240, width: 142, height: 58, mixBlendMode: 'multiply' }}>
                    <div style={{ position: 'absolute', inset: 0, background: C.hl, borderRadius: 6, transformOrigin: '0 50%', transform: `scaleX(${seg(frame, F(2.8), F(2.8) + 10, Easing.out(Easing.quad))})` }} />
                  </div>
                  <div style={{ position: 'absolute', left: 788, top: 240, width: 292, height: 58, mixBlendMode: 'multiply' }}>
                    <div style={{ position: 'absolute', inset: 0, background: C.hl, borderRadius: 6, transformOrigin: '0 50%', transform: `scaleX(${seg(frame, F(3.5), F(3.5) + 12, Easing.out(Easing.quad))})` }} />
                  </div>
                  <svg style={{ position: 'absolute', left: 636, top: 222, width: 458, height: 94, overflow: 'visible' }}>
                    <rect x={3} y={3} width={452} height={88} rx={14} fill="none" stroke={C.ink} strokeWidth={5 + closeFlash * 3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - trace} strokeLinecap="round" />
                    {trace > 0 && trace < 1 ? <rect x={3} y={3} width={452} height={88} rx={14} fill="none" stroke={C.danger} strokeWidth={9} pathLength={1} strokeDasharray="0.03 1" strokeDashoffset={-(trace - 0.03)} strokeLinecap="round" /> : null}
                  </svg>
                </div>
              </div>
            </div>
            <Phone3D
              x={1570}
              y={650}
              h={760}
              ry={-16}
              rx={2}
              enter={bAt + 4}
              exit={cAt - 4}
              onDark
              from="right"
              shots={[
                { src: 'zh-result', at: 0 },
                { src: 'zh-on-letter', at: F(4.0) + 4, mode: 'up' },
              ]}
              taps={[{ at: F(4.0), x: 274, y: 353, big: true }]}
            />
          </>
        ) : null}

        {/* C + D: two independent reads */}
        {inC ? (
          <div style={{ position: 'absolute', left: OX, top: 0, width: 1920, height: 1080, transformStyle: 'preserve-3d' }}>
            <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
              <Line c={IN1} at={r1 + 6} color={GEM} />
              <Line c={IN2} at={r2 + 6} color={VIS} />
              <Line c={OUT1} at={F(10.0)} color={GEM} />
              <Line c={OUT2} at={F(10.6)} color={VIS} />
              <Packets c={IN1} from={r1 + 12} to={agree - 30} color={GEM} />
              <Packets c={IN2} from={r2 + 12} to={agree - 30} phase={0.13} color={VIS} />
            </svg>
            {/* the sheet, lying in 3D */}
            <div style={{ position: 'absolute', left: 150, top: 372, width: 460, height: 476, transformStyle: 'preserve-3d', transform: 'rotateX(50deg) rotateZ(-17deg)' }}>
              <div style={{ position: 'absolute', left: 40, top: 60, width: 460, height: 476, background: 'rgba(0,0,0,0.7)', filter: 'blur(36px)', transform: 'translateZ(-50px)' }} />
              <Letter src="letters/letter-1-hdb-arrears.png" x={230} y={238} w={460} crop={1760}>
                <div style={{ position: 'absolute', left: 640, top: 908, width: 446, height: 60, background: C.hl, borderRadius: 6, mixBlendMode: 'multiply' }} />
                <Pass from={r1 + 4} to={f1 + 2} color={GEM} />
                <Pass from={r2 + 6} to={f2 + 2} color={VIS} />
              </Letter>
            </div>
            <Reader at={r1} x={N1[0]} y={N1[1]} logo="art/gemini-sparkle.png" name="Gemini" does="Reads the Letter" factsAt={f1} color={GEM} hideAmount={[F(11.6), agree]} />
            <Reader at={r2} x={N2[0]} y={N2[1]} logo="art/cloud-vision.svg" name="Google Cloud Vision" does="A Second Read, Separately" factsAt={f2} unclearAt={flip + 2} color={VIS} hideAmount={[F(11.6), agree]} />

            {travel(OUT1, GEM)}
            {travel(OUT2, VIS)}

            {locked ? (
              <div style={{ transform: `scale(${hit})`, transformOrigin: `${MERGE[0]}px ${MERGE[1]}px` }}>
                {frame < check ? <div style={{ position: 'absolute', left: MERGE[0] - 26 - split / 2, top: MERGE[1] - 16, width: 52 + split, height: 32, background: unclear ? C.hl : C.ok, border: `4px solid ${C.ink}`, boxSizing: 'border-box', borderRadius: 10, opacity: 1 - seg(frame, check - 2, check) }} /> : null}
                <div style={{ ...half(-1), background: C.card, border: `5px solid ${GEM}`, boxShadow: stamp(8, GEM) }}>$1,240.50</div>
                <div style={{ ...half(1), background: unclear ? C.hl : C.card, border: `5px solid ${unclear ? C.ink : VIS}`, boxShadow: stamp(8, unclear ? C.card : VIS), transform: `scaleY(${Math.abs(Math.cos(flipT * Math.PI))}) translateX(${frame >= flip && frame < flip + 16 ? Math.sin((frame - flip) * 1.9) * 6 * (1 - seg(frame, flip, flip + 16)) : 0}px)` }}>
                  {unclear ? (
                    <>
                      <Icon name="eye" size={50} sw={2.6} /> Unclear
                    </>
                  ) : (
                    '$1,240.50'
                  )}
                </div>
              </div>
            ) : null}
            {frame < check ? (
              <div style={{ opacity: 1 - seg(frame, flip, flip + 8), transform: `scale(${1 - seg(frame, flip, flip + 8) * 0.4})`, transformOrigin: `${MERGE[0]}px ${MERGE[1] - 190}px` }}>
                <PopBurst at={agree + 1} x={MERGE[0]} y={MERGE[1] - 190} size={230} />
              </div>
            ) : null}
            <PopBurst at={check} x={MERGE[0]} y={MERGE[1] - 190} size={230} fill={C.hl} ring={C.card} stroke={C.ink} icon="bang" />
            <div style={{ position: 'absolute', left: MERGE[0] - 380, top: MERGE[1] + 90, width: 840 }}>
              <Title lines={['Both Agree? *Trusted']} at={agree - 9} out={flip + 2} size={70} color={C.card} align="center" block />
              <Title lines={['They Differ? *Check_It']} at={flip + 9} size={70} color={C.card} align="center" block style={{ position: 'absolute', left: 0, top: 0, width: 840 }} />
            </div>
            <div style={{ position: 'absolute', left: MERGE[0] - 300, top: MERGE[1] + 186, width: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <Chip at={check + 8} tone="yellow" icon="alert" size={44}>Check · 请核对</Chip>
              <Sub at={check + 18} size={34} color="rgba(255,255,255,0.8)">Never a Guess</Sub>
            </div>
          </div>
        ) : null}
      </Rig>

      {/* captions in screen space */}
      {frame < bAt + 4 ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: 1 - seg(frame, bAt - 3, bAt + 3), transform: `scale(${1 + qOut * 5})`, filter: qOut > 0.05 ? `blur(${qOut * 10}px)` : undefined }}>
          <Title lines={['But Did It Get It', '*Right?']} at={6} stagger={3} size={150} align="center" color={C.card} block />
        </AbsoluteFill>
      ) : null}
      <div style={{ position: 'absolute', left: 110, top: 916, width: 1500 }}>
        <Title lines={['Each Fact Shows Its *Exact_Line']} at={bAt + 6} out={cAt - 6} size={78} color={C.card} block />
      </div>
      <div style={{ position: 'absolute', left: 110, top: 190 }}>
        <Chip at={F(5.4)} out={cAt - 6} icon="file" tone="yellow" size={42}>Shown on Her Own Letter</Chip>
      </div>
      <div style={{ position: 'absolute', left: 110, top: 120, width: 1400 }}>
        <Title lines={['Read Twice, *Independently']} at={cAt + 12} out={agree - 16} size={72} color={C.card} block />
      </div>
    </Backdrop>
  );
};
