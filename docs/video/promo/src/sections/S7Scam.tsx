// 07 Spot a scam. Red is the product's scam colour (brand rule 2), used here and nowhere else in the film.
// The SMS is samples/letter-3 (a made-up message); the phone is the app's own alert in fake mode.
import React from 'react';
import { useCurrentFrame, Easing, interpolate } from 'remotion';
import { Paper, Words, Sub, Chip, Phone, Letter, ScanBeam, Icon, stamp } from '../kit';
import { C, DISPLAY, BODY, EASE, seg } from '../theme';
import { vf, vb, lb } from '../timeline';

const V = (sec: number) => vb('s7', sec - 0.2);
const F = (sec: number) => vf('s7', sec);

const Slam: React.FC<{ at: number; out: number; children: React.ReactNode; rot?: number }> = ({ at, out, children, rot = -2 }) => {
  const frame = useCurrentFrame();
  const t = seg(frame, at, at + 7, Easing.out(Easing.cubic));
  const o = seg(frame, at, at + 3) * (1 - seg(frame, out, out + 6));
  if (o <= 0) return null;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 24, padding: '14px 40px 14px 28px', background: C.danger, color: '#fff', border: `5px solid ${C.ink}`, borderRadius: 26, boxShadow: stamp(10), fontFamily: DISPLAY, fontWeight: 800, fontSize: 100, letterSpacing: '-0.02em', lineHeight: 1.1, whiteSpace: 'nowrap', opacity: o, transform: `scale(${1.35 - 0.35 * t}) rotate(${rot}deg)`, transformOrigin: '20% 50%' }}>
      <Icon name="ban" size={84} sw={2.8} />
      {children}
    </div>
  );
};

export const S7Scam: React.FC = () => {
  const frame = useCurrentFrame();
  const spot = V(4.95); // "Letterpal spots the warning signs"
  const one = V(7.63); // "one clear message"
  const reply = vb('s7', 9.7); // "Don't reply."
  const pay = vb('s7', 10.95); // "Don't pay."
  const call = V(12.2); // "Call the ScamShield helpline"
  const rules = V(15.91); // "Our safety rules..."
  const SW = 380;
  const SH = (1720 * SW) / 840;
  const sms = seg(frame, 2, 22, EASE.land);
  const red = seg(frame, spot - 4, spot + 10);
  return (
    <Paper>
      <div style={{ position: 'absolute', inset: 0, background: C.dangerBg, opacity: red * (1 - seg(frame, rules - 6, rules + 8)) }} />
      <div style={{ position: 'absolute', left: 330 - SW / 2, top: 600 - SH / 2, width: SW, height: SH, opacity: seg(frame, 2, 8), transform: `translateY(${(1 - sms) * 140}px) rotate(${-3 + (1 - sms) * -6}deg)` }}>
        <Letter src="letters/letter-3-mas-scam-sms.png" x={SW / 2} y={SH / 2} w={SW} iw={840} ih={1720} />
        <ScanBeam from={F(2.6)} to={spot + 4} w={SW} h={SH} passes={3} color="179,38,30" />
        {(() => {
          const at = spot + 2;
          const t = seg(frame, at, at + 8, Easing.out(Easing.cubic));
          return (
            <div style={{ position: 'absolute', left: -40, top: SH * 0.66, padding: '8px 22px', background: C.danger, color: '#fff', border: `5px solid ${C.ink}`, borderRadius: 18, boxShadow: stamp(7), fontFamily: DISPLAY, fontWeight: 800, fontSize: 48, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', opacity: seg(frame, at, at + 3), transform: `scale(${1.7 - 0.7 * t}) rotate(-7deg)` }}>
              <Icon name="alert" size={46} sw={2.8} /> Looks Like a Scam
            </div>
          );
        })()}
      </div>

      <div style={{ position: 'absolute', left: 640, top: 300, width: 760 }}>
        <Words lines={['A Text,', '“From *MAS”']} at={8} size={112} out={spot - 5} />
      </div>
      <div style={{ position: 'absolute', left: 640, top: 300, width: 760 }}>
        <Words lines={['Scam Signs,', '*Caught_at_Once']} at={spot} size={96} out={one - 5} hlColor={C.danger} hlInk="#fff" block />
      </div>
      <div style={{ position: 'absolute', left: 640, top: 300, width: 760 }}>
        <Words lines={['One Message.', '*No_Jargon.']} at={one} size={96} out={reply - 5} />
      </div>
      <div style={{ position: 'absolute', left: 640, top: 270, width: 800 }}>
        <div>
          <Slam at={reply} out={call - 6}>Don’t Reply</Slam>
        </div>
        <div style={{ marginTop: 44, marginLeft: 50 }}>
          <Slam at={pay} out={call - 5} rot={2}>Don’t Pay</Slam>
        </div>
      </div>
      {/* the helpline, number keyed in on the half beats */}
      {frame >= call - 2 && frame < rules + 4 ? (
        <div style={{ position: 'absolute', left: 640, top: 250, width: 760, opacity: 1 - seg(frame, rules - 6, rules) }}>
          <Words lines={['Call *ScamShield']} at={call} size={96} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 44 }}>
            <div style={{ width: 124, height: 124, borderRadius: 62, flexShrink: 0, background: C.danger, border: `5px solid ${C.ink}`, boxShadow: stamp(8), display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: seg(frame, call + 10, call + 16), transform: `scale(${0.6 + 0.4 * seg(frame, call + 10, call + 24, EASE.land)})` }}>
              <Icon name="phone" size={66} color="#fff" sw={2.4} />
            </div>
            {'1799'.split('').map((d, i) => {
              const at = F(13.95) + i * lb('s7', 0.5);
              const t = seg(frame, at, at + 9, EASE.land);
              return (
                <div key={i} style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 196, lineHeight: 1, fontVariantNumeric: 'tabular-nums', opacity: seg(frame, at, at + 3), transform: `translateY(${(1 - t) * 50}px) scale(${1.25 - 0.25 * t})` }}>
                  {d}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
      {/* the rule, as a picture: + works, - is locked */}
      {frame >= rules - 2 ? (
        <div style={{ position: 'absolute', left: 640, top: 210, width: 800 }}>
          <Words lines={['Our Safety Rules']} at={rules} size={76} />
          {[
            { at: V(16.5), icon: 'plus', bg: C.ok, text: 'Can Add a Warning', sub: 'Code Raises Its Own Scam Alert' },
            { at: V(17.99), icon: 'minus', bg: C.card, text: 'Can Never Remove One', sub: 'The Model Cannot Talk Its Way Past It', locked: true },
          ].map((r, i) => {
            const t = seg(frame, r.at, r.at + 14, EASE.land);
            const shake = r.locked ? Math.sin((frame - r.at - 16) * 1.8) * 9 * (frame > r.at + 16 ? 1 - seg(frame, r.at + 16, r.at + 32) : 0) : 0;
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 44, opacity: seg(frame, r.at, r.at + 5), transform: `translateX(${(1 - t) * 60 + shake}px)` }}>
                <div style={{ position: 'relative', width: 128, height: 128, borderRadius: 30, background: r.bg, border: `5px solid ${C.ink}`, boxShadow: stamp(7), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon name={r.icon} size={84} color={r.locked ? C.ink : '#fff'} sw={3.2} />
                  {r.locked ? (
                    <svg width={128} height={128} style={{ position: 'absolute', left: 0, top: 0 }}>
                      <line x1={22} y1={106} x2={22 + 84 * seg(frame, r.at + 14, r.at + 22)} y2={106 - 84 * seg(frame, r.at + 14, r.at + 22)} stroke={C.danger} strokeWidth={12} strokeLinecap="round" />
                    </svg>
                  ) : null}
                </div>
                <div>
                  <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 68, letterSpacing: '-0.02em', lineHeight: 1.08 }}>{r.text}</div>
                  <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 34, color: C.muted, marginTop: 6 }}>{r.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      <Phone
        x={1640}
        y={590}
        h={780}
        enter={spot - 12}
        from="right"
        shots={[
          { src: 'zh-scam', at: 0 },
          { src: 'zh-scam-call', at: F(13.0) + 4 },
        ]}
        taps={[{ at: F(13.0), x: 163, y: 727 }]}
      />
    </Paper>
  );
};
