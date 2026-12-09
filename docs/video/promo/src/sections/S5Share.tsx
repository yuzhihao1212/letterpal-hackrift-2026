// 05 Share it: two real phones side by side (both captured in fake mode from HEAD, one browser each).
// Left: Madam Tan (Chinese). Right: Priya (English). The code 4817 is the one the capture run produced (it is random per run; keep it in step with share-tan-code.png).
import React from 'react';
import { useCurrentFrame, Easing } from 'remotion';
import { Paper, Words, Chip, Phone, PopBurst, stamp } from '../kit';
import { C, DISPLAY, EASE, seg } from '../theme';
import { vf, vb } from '../timeline';

const V = (sec: number) => vb('s5', sec - 0.2);
const F = (sec: number) => vf('s5', sec);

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

export const S5Share: React.FC = () => {
  const frame = useCurrentFrame();
  const code = V(2.76); // "She types in a four-number code"
  const allow = V(4.67); // "and Madam Tan taps Allow"
  const take = V(6.97); // "Now Priya can take on the payment"
  const name = V(9.32); // "Her name shows on that step"
  const tick = V(11.04); // "and once it's paid..."
  const seen = V(12.32); // "the whole family sees it ticked off"
  const TX = 1100;
  const PX = 1580;
  return (
    <Paper>
      <div style={{ position: 'absolute', left: 110, top: 290, width: 800 }}>
        <Words lines={['Family Can', '*Help']} at={5} size={112} out={code - 5} />
      </div>
      <div style={{ position: 'absolute', left: 110, top: 290, width: 800 }}>
        <Words lines={['A *4-Number', 'Code']} at={code} size={112} out={allow - 5} />
        <div style={{ display: 'flex', gap: 20, marginTop: 50 }}>
          {'4817'.split('').map((d, i) => {
            const at = code + 10 + i * 5;
            const t = seg(frame, at, at + 12, EASE.land);
            const o = seg(frame, at, at + 4) * (1 - seg(frame, allow - 6, allow));
            return (
              <div key={i} style={{ width: 120, height: 150, borderRadius: 22, background: C.card, border: `4px solid ${C.ink}`, boxShadow: stamp(7), display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontWeight: 800, fontSize: 104, fontVariantNumeric: 'tabular-nums', opacity: o, transform: `translateY(${(1 - t) * 44}px) rotate(${(1 - t) * -8}deg)` }}>
                {d}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 110, top: 290, width: 800 }}>
        <Words lines={['She Decides:', '*Allow']} at={allow} size={112} out={take - 5} />
      </div>
      <div style={{ position: 'absolute', left: 110, top: 290, width: 800 }}>
        <Words lines={['Priya:', '*“I’ll_Do_It”']} at={take} size={112} out={name - 5} />
      </div>
      <div style={{ position: 'absolute', left: 110, top: 290, width: 800 }}>
        <Words lines={['*Priya’s_Name', 'on the Step']} at={name} size={112} out={tick - 5} />
      </div>
      <div style={{ position: 'absolute', left: 110, top: 290, width: 820 }}>
        <Words lines={['Paid.']} at={tick} size={112} out={seen - 5} />
      </div>
      <div style={{ position: 'absolute', left: 110, top: 290, width: 820 }}>
        <Words lines={['Done. And', '*Everyone_Sees']} at={seen} size={104} />
      </div>

      <div style={{ position: 'absolute', left: TX - 150, top: 84, width: 300, display: 'flex', justifyContent: 'center' }}>
        <Chip at={4} size={36}>Madam Tan</Chip>
      </div>
      <div style={{ position: 'absolute', left: PX - 150, top: 84, width: 300, display: 'flex', justifyContent: 'center' }}>
        <Chip at={F(1.0)} size={36} tone="yellow">Priya · Daughter-in-Law</Chip>
      </div>

      <Phone
        x={TX}
        y={610}
        h={800}
        enter={0}
        shots={[
          { src: 'share-tan-code', at: 0 },
          { src: 'share-tan-allow', at: allow - 6 },
          { src: 'share-tan-allowed', at: F(5.9) + 4 },
          { src: 'share-tan-family', at: take + 8, mode: 'up' },
          { src: 'share-tan-ticked-2', at: seen + 4, mode: 'up' },
        ]}
        taps={[{ at: F(5.9), x: 275, y: 700 }]}
      >
        <Ring at={code + 4} out={allow - 8} x={63} y={518} w={264} h={80} />
        <Ring at={seen + 14} out={9999} x={22} y={382} w={346} h={98} />
      </Phone>
      <Phone
        x={PX}
        y={610}
        h={800}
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
          { at: F(8.4), x: 195, y: 700 },
          { at: F(11.7), x: 45, y: 418 },
        ]}
      >
        <Ring at={name} out={F(11.7) - 2} x={26} y={392} w={320} h={66} />
      </Phone>
      <PopBurst at={vb('s5', 13.2)} x={470} y={760} size={200} />
    </Paper>
  );
};
