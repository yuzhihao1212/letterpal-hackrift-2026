// 09 What's next (v2): the cost as three one-cent coins, then the pilot as a path with a staff checkpoint;
// the camera travels along the path stop by stop, then pulls back to show the whole plan.
// Sources: README.md (about US$0.03 a letter at list prices, 5 Dec 2026; Cloud Vision not in that figure)
// and docs/07-submission.md (shadow-mode pilot with an Active Ageing Centre; no organisation has agreed yet).
import React from 'react';
import { AbsoluteFill, useCurrentFrame, Easing } from 'remotion';
import { Words, Sub, Icon, MiniPal, SeniorPal, stamp } from '../kit';
import { Rig, Backdrop, Title, moves, camAt, REBOUND, GLIDE } from '../cine';
import { C, DISPLAY, BODY, EASE, seg } from '../theme';
import { lb, vf, vb } from '../timeline';

const V = (sec: number) => vb('s9', sec - 0.2);
const F = (sec: number) => vf('s9', sec);

const Stop: React.FC<{ at: number; x: number; icon?: string; title: string; sub: string; gate?: boolean; tickAt?: number; children?: React.ReactNode }> = ({ at, x, icon, title, sub, gate, tickAt, children }) => {
  const frame = useCurrentFrame();
  const t = seg(frame, at, at + 14, EASE.land);
  const k = tickAt === undefined ? 0 : seg(frame, tickAt, tickAt + 10, EASE.land);
  return (
    <div style={{ position: 'absolute', left: x - 230, top: 470, width: 460, textAlign: 'center', opacity: seg(frame, at, at + 5), transform: `translateY(${(1 - t) * 40}px)` }}>
      <div style={{ position: 'relative', width: 190, height: 190, margin: '0 auto', borderRadius: gate ? 44 : 95, background: gate ? C.hl : C.card, border: `5px solid ${C.ink}`, boxShadow: stamp(9), display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.7 + 0.3 * t})` }}>
        {children ?? <Icon name={icon!} size={104} sw={2} />}
        {tickAt !== undefined ? (
          <div style={{ position: 'absolute', right: -22, top: -22, width: 78, height: 78, borderRadius: 39, background: C.ok, border: `4px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${k})` }}>
            <Icon name="check" size={48} color="#fff" sw={3.6} />
          </div>
        ) : null}
      </div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 48, letterSpacing: '-0.02em', marginTop: 34, lineHeight: 1.1 }}>{title}</div>
      <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 32, color: C.muted, marginTop: 8 }}>{sub}</div>
    </div>
  );
};

export const S9Next: React.FC = () => {
  const frame = useCurrentFrame();
  const next = V(2.87); // "Next, ..."
  const aOut = seg(frame, next - 8, next, EASE.inOut);
  const X = [400, 960, 1520];
  const line1 = seg(frame, V(5.6), V(6.9), EASE.inOut);
  const line2 = seg(frame, V(8.3), V(9.2), EASE.inOut);
  const keys = moves([
    { at: 0, cx: 800, cy: 480, z: 1.25 },
    { at: F(1.0) - 2, dur: 14, cx: 960, cy: 540, z: 1.0, e: REBOUND, push: 0.05 },
    { at: next + 4, dur: 12, cx: 960, cy: 560, z: 1.0, e: GLIDE, push: 0.03 },
    { at: V(4.9) + 4, dur: 16, cx: 560, cy: 600, z: 1.38, e: GLIDE, push: 0.03 },
    { at: V(6.8) + 4, dur: 30, cx: 960, cy: 600, z: 1.38, e: GLIDE, push: 0.03 },
    { at: V(8.9) + 6, dur: 26, cx: 1360, cy: 600, z: 1.38, e: GLIDE, push: 0.03 },
    { at: F(9.6) + 18, dur: 18, cx: 960, cy: 575, z: 1.0, e: GLIDE, push: 0.04 },
  ]);
  const cam = camAt(keys, frame);
  return (
    <Backdrop cam={cam}>
      <Rig keys={keys}>
      {/* cost */}
      {aOut < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - aOut, transform: `translateY(${-aOut * 40}px)` }}>
          <div style={{ position: 'absolute', left: 250, top: 300, width: 900 }}>
            <Sub at={4} size={56} color={C.muted}>Cost to Read One Letter</Sub>
            <Words lines={['About *3_Cents']} at={F(1.0)} size={190} style={{ marginTop: 10 }} />
            <Sub at={F(2.0)} size={36} style={{ marginTop: 26 }}>US$0.03 at List Prices · Measured 5 Dec 2026, Before the Cloud Vision Check</Sub>
          </div>
          {[0, 1, 2].map((i) => {
            const at = vb('s9', 1.3) + lb('s9', i * 0.5);
            const t = seg(frame, at, at + 12, Easing.out(Easing.bounce));
            return (
              <div key={i} style={{ position: 'absolute', left: 1330, top: 640 - i * 78, width: 300, height: 110, opacity: seg(frame, at, at + 3), transform: `translateY(${(1 - t) * -420}px)` }}>
                <div style={{ position: 'absolute', left: 0, top: 22, width: 300, height: 88, borderRadius: '50%', background: C.ink }} />
                <div style={{ position: 'absolute', left: 0, top: 0, width: 300, height: 88, boxSizing: 'border-box', borderRadius: '50%', background: C.hl, border: `5px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontWeight: 800, fontSize: 46 }}>1¢</div>
              </div>
            );
          })}
        </AbsoluteFill>
      ) : null}

      {/* the pilot path */}
      {frame >= next - 2 ? (
        <AbsoluteFill>
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
            <line opacity={line1 > 0 ? 1 : 0} x1={X[0] + 120} y1={565} x2={X[0] + 120 + (X[1] - X[0] - 240) * line1} y2={565} stroke={C.ink} strokeWidth={8} strokeLinecap="round" strokeDasharray="2 22" />
            <line opacity={line2 > 0 ? 1 : 0} x1={X[1] + 120} y1={565} x2={X[1] + 120 + (X[2] - X[1] - 240) * line2} y2={565} stroke={C.ink} strokeWidth={8} strokeLinecap="round" strokeDasharray="2 22" />
          </svg>
          {/* the path's three places, ghosted, so the plan has a shape before each stop arrives */}
          {X.map((x, i) => {
            const at = next + 6 + i * 5;
            const t = seg(frame, at, at + 14, EASE.land);
            const gone = seg(frame, [V(4.9), V(6.8), V(8.9)][i], [V(4.9), V(6.8), V(8.9)][i] + 6);
            return <div key={i} style={{ position: 'absolute', left: x - 95, top: 470, width: 190, height: 190, boxSizing: 'border-box', borderRadius: i === 1 ? 44 : 95, border: `5px dashed ${C.ink}`, opacity: 0.22 * seg(frame, at, at + 6) * (1 - gone), transform: `scale(${0.7 + 0.3 * t})` }} />;
          })}
          <Stop at={V(4.9)} x={X[0]} title="Letterpal Reads" sub="Alongside the Usual Help">
            <MiniPal size={120} />
          </Stop>
          <Stop at={V(6.8)} x={X[1]} icon="clipboardCheck" title="Staff Check Each Answer" sub="Graded Before It Counts" gate tickAt={V(8.2)} />
          <Stop at={V(8.9)} x={X[2]} title="Then Seniors Rely on It" sub="Only After the Checks">
            <SeniorPal size={150} />
          </Stop>
        </AbsoluteFill>
      ) : null}
      </Rig>
      {/* headline and footnote stay put (screen space) while the camera travels */}
      {frame >= next - 2 ? (
        <>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Sub at={next} size={48} color={C.muted}>Next Step · A Shadow Pilot</Sub>
            <div style={{ marginTop: 8 }}>
              <Title lines={['With an *Active_Ageing_Centre']} at={V(4.3)} size={96} align="center" />
            </div>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 940, textAlign: 'center' }}>
            <Sub at={F(9.6)} size={36}>Proposed Plan · No Centre Has Agreed Yet</Sub>
          </div>
        </>
      ) : null}
    </Backdrop>
  );
};
