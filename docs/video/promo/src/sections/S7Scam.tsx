// 07 Spot a scam (v2): threat, then calm. Red is the product's scam colour (brand rule 2), used here only.
// Cold light and a handheld drift while the fake MAS text is read; a red scan pins a number on each
// warning sign (scanline-annotate-focus); "Looks Like a Scam" stamps in (slam 2 of 3) and the camera whips
// to the app's own alert; the light warms back; then three clean beats and the helpline number, large.
// The SMS is samples/letter-3 (a made-up message); the phone is the app's alert in fake mode.
import React from 'react';
import { useCurrentFrame, Easing } from 'remotion';
import { Chip, Letter, Icon, stamp } from '../kit';
import { Rig, Backdrop, Phone3D, Title, moves, camAt, REBOUND, GLIDE } from '../cine';
import { C, DISPLAY, BODY, EASE, seg } from '../theme';
import { vf, vb, lb } from '../timeline';

const V = (sec: number) => vb('s7', sec - 0.2);
const F = (sec: number) => vf('s7', sec);
const SW = 520;
const CROP = 1150;
const SH = (CROP * SW) / 840;
const SX = 520;
const SY = 600;
const P = { x: 1500, y: 590, h: 820 };

const Slam: React.FC<{ at: number; out: number; children: React.ReactNode; rot?: number }> = ({ at, out, children, rot = -2 }) => {
  const frame = useCurrentFrame();
  const t = seg(frame, at, at + 7, Easing.out(Easing.cubic));
  const o = seg(frame, at, at + 3) * (1 - seg(frame, out, out + 6));
  if (o <= 0) return null;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 26, padding: '16px 46px 16px 30px', background: C.danger, color: '#fff', border: `5px solid ${C.ink}`, borderRadius: 28, boxShadow: `${stamp(11)}, 0 30px 50px rgba(21,21,15,0.2)`, fontFamily: DISPLAY, fontWeight: 800, fontSize: 124, letterSpacing: '-0.02em', lineHeight: 1.1, whiteSpace: 'nowrap', opacity: o, transform: `scale(${1.5 - 0.5 * t}) rotate(${rot}deg)`, transformOrigin: '20% 50%' }}>
      <Icon name="ban" size={104} sw={2.8} />
      {children}
    </div>
  );
};

// a numbered pin on a phrase of the message (rect in the 840 px image)
const Pin: React.FC<{ at: number; n: number; r: [number, number, number, number] }> = ({ at, n, r }) => {
  const frame = useCurrentFrame();
  const p = seg(frame, at, at + 8, Easing.out(Easing.cubic));
  const k = seg(frame, at + 3, at + 13, EASE.land);
  if (p <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: r[0], top: r[1], width: r[2] * p, height: r[3], borderRadius: 10, border: `7px solid ${C.danger}`, boxSizing: 'border-box', background: 'rgba(179,38,30,0.12)' }} />
      <div style={{ position: 'absolute', left: r[0] + r[2] - 26, top: r[1] - 40, width: 70, height: 70, borderRadius: 35, background: C.danger, border: `6px solid ${C.ink}`, boxSizing: 'border-box', color: '#fff', fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${k})` }}>{n}</div>
    </>
  );
};

export const S7Scam: React.FC = () => {
  const frame = useCurrentFrame();
  const scan = F(2.6);
  const spot = V(4.95); // "Letterpal spots the warning signs"
  const one = V(7.63); // "one clear message"
  const reply = vb('s7', 9.7); // "Don't reply."
  const pay = vb('s7', 10.95); // "Don't pay."
  const call = V(12.2); // "Call the ScamShield helpline"
  const tap = F(13.0);
  const rules = V(15.91); // "Our safety rules..."
  const lockAt = V(17.99) + 14;

  const keys = moves([
    { at: 0, cx: 760, cy: 600, z: 1.06, rz: -1.5 },
    { at: 70, dur: 50, cx: 590, cy: 560, z: 1.5, rz: 1, e: GLIDE, push: 0.07 },
    { at: spot + 34, dur: 14, cx: 1305, cy: 452, z: 1.9, rz: 0, e: GLIDE, push: 0.035 },
    { at: reply - 2, dur: 14, cx: 1150, cy: 590, z: 1.12, e: GLIDE, push: 0.05 },
    { at: tap - 2, dur: 10, cx: 1222, cy: 736, z: 1.7, e: REBOUND, push: 0.03 },
    { at: rules + 6, dur: 14, cx: 900, cy: 1650, z: 1.15, e: GLIDE, push: 0.05 },
  ]);
  const cam = camAt(keys, frame);
  const calm = seg(frame, one - 12, one + 22, EASE.inOut);
  const cold = seg(frame, 0, 24) * (1 - calm);
  const red = seg(frame, spot - 1, spot + 5) * (1 - calm);
  const beam = seg(frame, scan, spot - 4, Easing.inOut(Easing.quad));
  const stampT = seg(frame, spot - 5, spot, Easing.in(Easing.cubic));
  const lockT = seg(frame, lockAt, lockAt + 7, Easing.in(Easing.cubic));

  return (
    <Backdrop cam={cam}>
      <Backdrop tone="cold" cam={cam} opacity={cold} motes={false} />
      <Backdrop tone="danger" cam={cam} opacity={red} motes={false} />
      <Rig keys={keys} handheld={1 - seg(frame, spot + 6, spot + 30)} shakes={[spot]}>
        {/* the message */}
        <div style={{ position: 'absolute', left: SX - SW / 2, top: SY - SH / 2, width: SW, height: SH, transformStyle: 'preserve-3d', opacity: seg(frame, 2, 8) * (1 - seg(frame, spot + 26, spot + 36)), transform: `translate(${-seg(frame, spot + 24, spot + 38, EASE.inOut) * 200}px, ${(1 - seg(frame, 2, 26, EASE.out)) * 200}px) rotateY(8deg) rotateZ(-2.5deg)` }}>
          <div style={{ position: 'absolute', left: 26, top: 44, width: SW, height: SH, background: 'rgba(21,21,15,0.36)', filter: 'blur(34px)', transform: 'translateZ(-50px)' }} />
          <Letter src="letters/letter-3-mas-scam-sms.png" x={SW / 2} y={SH / 2} w={SW} iw={840} ih={1720} crop={CROP}>
            {frame >= scan - 3 && frame < spot + 6 ? (
              <div style={{ position: 'absolute', left: 0, top: beam * CROP, width: 840, height: 0, opacity: seg(frame, scan - 3, scan + 3) * (1 - seg(frame, spot - 4, spot + 4)) }}>
                <div style={{ position: 'absolute', left: 0, top: -260, width: 840, height: 260, background: 'linear-gradient(180deg, rgba(179,38,30,0), rgba(179,38,30,0.4))' }} />
                <div style={{ position: 'absolute', left: 0, top: 0, width: 840, height: 9, background: C.danger, boxShadow: '0 0 40px 10px rgba(179,38,30,0.6)' }} />
              </div>
            ) : null}
            <Pin at={scan + (spot - 4 - scan) * 0.38} n={1} r={[50, 392, 250, 56]} />
            <Pin at={scan + (spot - 4 - scan) * 0.55} n={2} r={[50, 574, 530, 100]} />
            <Pin at={scan + (spot - 4 - scan) * 0.76} n={3} r={[50, 810, 410, 98]} />
          </Letter>
          <div style={{ position: 'absolute', left: -50, top: SH * 0.72, padding: '10px 28px', background: C.danger, color: '#fff', border: `5px solid ${C.ink}`, borderRadius: 20, boxShadow: stamp(8), fontFamily: DISPLAY, fontWeight: 800, fontSize: 60, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', opacity: seg(frame, spot - 5, spot - 2), transform: `translateZ(${(1 - stampT) * 500 + 30}px) scale(${2.2 - 1.2 * stampT}) rotate(-7deg)` }}>
            <Icon name="alert" size={58} sw={2.8} /> Looks Like a Scam
          </div>
        </div>

        <Phone3D
          {...P}
          ry={-12 + 9 * seg(frame, spot + 20, spot + 36, EASE.inOut)}
          rx={2}
          enter={spot - 2}
          from="right"
          shots={[
            { src: 'zh-scam', at: 0 },
            { src: 'zh-scam-call', at: tap + 4 },
          ]}
          taps={[{ at: tap, x: 163, y: 727, big: true }]}
          lifts={[
            { rect: [16, 77, 358, 336], src: 'zh-scam', at: spot + 32, out: reply - 12, z: 42, r: 20 },
            { rect: [16, 699, 294, 56], src: 'zh-scam-call', at: tap + 5, out: rules - 6, z: 40, r: 16 },
          ]}
        />

        {/* the rule, as a picture: + works, - is locked (a second set-up, below the first) */}
        <div style={{ position: 'absolute', left: 0, top: 1260, width: 1920, height: 1080 }}>
          <div style={{ position: 'absolute', left: 200, top: 190, width: 1000 }}>
            <Title lines={['Our Safety Rules']} at={rules + 2} size={88} />
            {[
              { at: V(16.5), icon: 'plus', bg: C.ok, text: 'Can Add a Warning', sub: 'Code Raises Its Own Scam Alert' },
              { at: V(17.99), icon: 'minus', bg: C.card, text: 'Can Never Remove One', sub: 'The Model Cannot Talk Its Way Past It', locked: true },
            ].map((r, i) => {
              const t = seg(frame, r.at, r.at + 14, EASE.land);
              const shake = r.locked && frame > r.at + 16 ? Math.sin((frame - r.at - 16) * 1.8) * 9 * (1 - seg(frame, r.at + 16, r.at + 32)) : 0;
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 34, marginTop: 50, opacity: seg(frame, r.at, r.at + 5), transform: `translateX(${(1 - t) * 80 + shake}px)` }}>
                  <div style={{ position: 'relative', width: 140, height: 140, borderRadius: 32, background: r.bg, border: `5px solid ${C.ink}`, boxShadow: stamp(8), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon name={r.icon} size={92} color={r.locked ? C.ink : '#fff'} sw={3.2} />
                    {r.locked ? (
                      <svg width={140} height={140} style={{ position: 'absolute', left: 0, top: 0 }}>
                        <line x1={24} y1={116} x2={24 + 92 * seg(frame, r.at + 14, r.at + 22)} y2={116 - 92 * seg(frame, r.at + 14, r.at + 22)} stroke={C.danger} strokeWidth={13} strokeLinecap="round" />
                      </svg>
                    ) : null}
                  </div>
                  <div>
                    <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 76, letterSpacing: '-0.02em', lineHeight: 1.08 }}>{r.text}</div>
                    <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 36, color: C.muted, marginTop: 6 }}>{r.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>
          {/* the padlock closes on the second rule */}
          <div style={{ position: 'absolute', left: 1330, top: 250, width: 380, height: 470, opacity: seg(frame, rules + 8, rules + 14), transform: `translateY(${(1 - seg(frame, rules + 8, rules + 26, EASE.land)) * 120}px) rotate(${4 + (frame >= lockAt + 7 ? Math.sin((frame - lockAt - 7) * 1.4) * 3 * Math.exp(-(frame - lockAt - 7) / 6) : 0)}deg)` }}>
            <svg width={380} height={470} viewBox="0 0 380 470" style={{ overflow: 'visible' }}>
              <g transform={`translate(0 ${-58 * (1 - lockT)})`}>
                <path d="M100 240 V150 a90 90 0 0 1 180 0 V240" fill="none" stroke={C.ink} strokeWidth={34} strokeLinecap="round" />
              </g>
              <rect x={42} y={222} width={316} height={236} rx={44} fill={C.ink} />
              <rect x={30} y={210} width={316} height={236} rx={44} fill={lockT >= 1 ? C.danger : C.hl} stroke={C.ink} strokeWidth={10} />
              <circle cx={188} cy={310} r={26} fill={C.ink} />
              <rect x={177} y={318} width={22} height={62} rx={10} fill={C.ink} />
            </svg>
          </div>
        </div>
      </Rig>

      {/* captions that stay still (screen space) */}
      <div style={{ position: 'absolute', left: 1300, top: 330, width: 600 }}>
        <Title lines={['A Text,', '“From *MAS”']} at={10} size={96} out={spot - 4} />
      </div>
      <div style={{ position: 'absolute', left: 110, top: 300, width: 720 }}>
        <Title lines={['Scam Signs,', '*Caught_at_Once']} at={spot + 32} size={96} out={one - 6} hlColor={C.danger} hlInk="#fff" block />
        <Title lines={['One Message.', '*No_Jargon.']} at={one} size={100} out={reply - 8} style={{ position: 'absolute', left: 0, top: 0, width: 720 }} />
      </div>
      <div style={{ position: 'absolute', left: 110, top: 280, width: 900 }}>
        <div>
          <Slam at={reply} out={call - 6}>Don’t Reply</Slam>
        </div>
        <div style={{ marginTop: 50, marginLeft: 60 }}>
          <Slam at={pay} out={call - 5} rot={2}>Don’t Pay</Slam>
        </div>
      </div>
      {frame >= call - 2 && frame < rules + 6 ? (
        <div style={{ position: 'absolute', left: 110, top: 240, width: 900, opacity: 1 - seg(frame, rules - 6, rules), transform: `translateY(${-seg(frame, rules - 6, rules) * 40}px)` }}>
          <Title lines={['Call *ScamShield']} at={call} size={104} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 40 }}>
            <div style={{ width: 150, height: 150, borderRadius: 75, flexShrink: 0, background: C.danger, border: `5px solid ${C.ink}`, boxShadow: stamp(9), display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: seg(frame, call + 10, call + 16), transform: `scale(${0.6 + 0.4 * seg(frame, call + 10, call + 24, EASE.land)})` }}>
              <Icon name="phone" size={80} color="#fff" sw={2.4} />
            </div>
            {'1799'.split('').map((d, i) => {
              const at = F(13.95) + i * lb('s7', 0.5);
              const t = seg(frame, at, at + 9, EASE.land);
              return (
                <div key={i} style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 250, lineHeight: 1, fontVariantNumeric: 'tabular-nums', opacity: seg(frame, at, at + 3), transform: `translateY(${(1 - t) * 60}px) scale(${1.3 - 0.3 * t})` }}>
                  {d}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </Backdrop>
  );
};
