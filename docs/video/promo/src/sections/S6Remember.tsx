// 06 Remember it: the November letter, then December's on top. The comparison is rebuilt as two bars
// (label first, then the figure); the difference lands on the beat where the bass comes back.
// Figures: $827.00, $1,240.50 and $413.50 are the ones the app shows on its repeat-letter card.
import React from 'react';
import { useCurrentFrame, Easing } from 'remotion';
import { Paper, Words, Sub, Chip, Phone, Letter, Odometer, Icon, stamp } from '../kit';
import { C, DISPLAY, BODY, EASE, seg } from '../theme';
import { vf, vb } from '../timeline';

const V = (sec: number) => vb('s6', sec - 0.2);
const DEC = V(1.2); // "HDB writes again"

export const S6Remember: React.FC = () => {
  const frame = useCurrentFrame();
  const recog = V(3.92); // "Letterpal recognises it"
  const second = V(5.68); // "...the second letter about it"
  const bars = V(8.0); // "and that the amount has gone up by..."
  const up = vb('s6', 11.1, 1); // bass returns under the figure
  const nov = seg(frame, 2, 22, EASE.land);
  const dec = seg(frame, DEC, DEC + 22, EASE.land);
  const W = 700;
  const novW = (827 / 1240.5) * W;
  const g1 = seg(frame, bars + 6, bars + 22, EASE.out);
  const g2 = seg(frame, bars + 20, bars + 40, EASE.out);
  const g3 = seg(frame, up - 6, up + 2, Easing.out(Easing.cubic));
  const row = (label: string, value: string, w: number, grow: number, at: number, extra?: React.ReactNode) => (
    <div style={{ marginBottom: 26, opacity: seg(frame, at, at + 6) }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', width: W, fontFamily: DISPLAY }}>
        <span style={{ fontSize: 38, fontWeight: 700, color: C.muted }}>{label}</span>
        <span style={{ fontSize: 60, fontWeight: 800, fontVariantNumeric: 'tabular-nums', opacity: seg(frame, at + 10, at + 18) }}>{value}</span>
      </div>
      <div style={{ position: 'relative', height: 58, width: W, marginTop: 8 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, height: 58, width: w * grow, background: C.ink, borderRadius: 12 }} />
        {extra}
      </div>
    </div>
  );
  return (
    <Paper>
      {/* the two letters */}
      <div style={{ opacity: seg(frame, 2, 8), transform: `translate(${(1 - nov) * -300}px, ${(1 - nov) * 80}px) rotate(${(1 - nov) * -10}deg)` }}>
        <Letter src="letters/letter-9-hdb-arrears-nov.png" x={300} y={600} w={400} rot={-5} crop={2060} />
      </div>
      <div style={{ opacity: seg(frame, DEC, DEC + 6), transform: `translate(${(1 - dec) * 200}px, ${(1 - dec) * -500}px) rotate(${(1 - dec) * 14}deg)` }}>
        <Letter src="letters/letter-1-hdb-arrears.png" x={400} y={650} w={400} rot={4} crop={2060} />
      </div>
      <div style={{ position: 'absolute', left: 110, top: 236 }}>
        <Chip at={14} size={36} icon="mail">November</Chip>
      </div>
      <div style={{ position: 'absolute', left: 400, top: 180 }}>
        <Chip at={DEC + 16} size={36} icon="mail" tone="yellow">December</Chip>
      </div>

      <div style={{ position: 'absolute', left: 700, top: 300, width: 700 }}>
        <Words lines={['One Month On,', '*Another_Letter']} at={8} size={84} out={recog - 5} />
      </div>
      <div style={{ position: 'absolute', left: 700, top: 300, width: 700 }}>
        <Words lines={['It *Remembers', 'the First One']} at={recog} size={96} out={second - 5} />
      </div>
      <div style={{ position: 'absolute', left: 700, top: 300, width: 700 }}>
        <Words lines={['Letter *No._2,', 'Same Bill']} at={second} size={96} out={bars - 5} />
      </div>

      {/* the comparison */}
      {frame >= bars ? (
        <div style={{ position: 'absolute', left: 700, top: 180, width: W }}>
          <Words lines={['Same Bill, *Bigger_Amount']} at={bars} size={62} style={{ marginBottom: 30 }} />
          {row('November Letter', '$827.00', novW, g1, bars + 6)}
          {row(
            'December Letter',
            '$1,240.50',
            novW,
            g2,
            bars + 20,
            <div style={{ position: 'absolute', left: novW, top: 0, height: 58, width: (W - novW) * g3, background: C.hl, border: `4px solid ${C.ink}`, boxSizing: 'border-box', borderRadius: '0 12px 12px 0' }} />,
          )}
          <div style={{ marginTop: 26, opacity: seg(frame, up - 46, up - 38) }}>
            <div style={{ fontFamily: DISPLAY, fontSize: 38, fontWeight: 700, color: C.muted, marginBottom: 10 }}>Gone Up By</div>
            <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 30px 4px 18px', background: C.hl, border: `5px solid ${C.ink}`, borderRadius: 26, boxShadow: stamp(9), transform: `scale(${0.8 + 0.2 * seg(frame, up - 6, up + 6, EASE.land)})`, transformOrigin: '0 50%' }}>
              <Icon name="arrowUp" size={88} sw={3} />
              <span style={{ fontFamily: DISPLAY, fontSize: 124, fontWeight: 800, lineHeight: 1.2 }}>$</span>
              <Odometer value="413.50" at={up - 42} size={124} quick />
            </div>
          </div>
        </div>
      ) : null}

      <Phone
        x={1640}
        y={590}
        h={780}
        enter={recog - 14}
        from="right"
        shots={[
          { src: 'zh-repeat-top', at: 0 },
          { src: 'zh-repeat-card', at: second - 4, mode: 'up' },
        ]}
      />
    </Paper>
  );
};
