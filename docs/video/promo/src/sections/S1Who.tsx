// 01 Who it helps. Madam Tan is the brand's own senior Pal (web/brand/household.svg): no stock faces.
// A: she stands alone -> B: the HDB letter (samples/letter-1, marked SPECIMEN) lands beside her
// -> C: 87,000 on the odometer, one yellow Pal among many.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, Easing } from 'remotion';
import { Paper, Words, Sub, Chip, Letter, SeniorPal, MiniPal, Odometer, WorldCam, Wipe } from '../kit';
import { C, DISPLAY, EASE, seg } from '../theme';
import { lb, vf, vb } from '../timeline';

const V = (sec: number) => vb('s1', sec - 0.2); // a touch ahead of the word

const COLS = 15;
const ROWS = 7;
const FIELD = Array.from({ length: COLS * ROWS }, (_, i) => {
  const c = i % COLS;
  const r = Math.floor(i / COLS);
  const x = 96 + c * 123.4;
  const y = 120 + r * 140;
  return { x, y, c, r, d: Math.hypot(x - 960, y - 540) };
}).filter((p) => !(Math.abs(p.x - 960) < 560 && Math.abs(p.y - 540) < 250) && !(p.r === 0 && p.c < 4));

export const S1Who: React.FC = () => {
  const frame = useCurrentFrame();
  const letterAt = V(4.0); // "...a letter came from HDB."
  const cut = V(9.95); // "And she's far from alone."
  const odoAt = vf('s1', 13.7) - 70; // the last digit locks as she finishes "eighty-seven thousand"
  const palIn = seg(frame, 0, 18, EASE.land);
  const bob = Math.sin(frame / 9) * 2.2;
  const lt = seg(frame, letterAt, letterAt + 22, EASE.land);
  const look = seg(frame, letterAt + 10, letterAt + 30, EASE.out);
  return (
    <Paper>
      {frame < cut + 2 ? (
        <WorldCam
          keys={[
            { f: 0, cx: 960, cy: 540, zoom: 1.04, rotY: -5, rotX: 2 },
            { f: letterAt, cx: 960, cy: 540, zoom: 1, rotY: 0, rotX: 0 },
            { f: letterAt + 60, cx: 980, cy: 545, zoom: 1.03, rotY: 3, rotX: 1 },
            { f: cut, cx: 1010, cy: 550, zoom: 1.08, rotY: 5, rotX: 1.5 },
          ]}
        >
          <div style={{ position: 'absolute', left: 250, top: 420, opacity: seg(frame, 0, 6), transform: `translateY(${(1 - palIn) * 160}px) rotate(${look * 3}deg)`, transformOrigin: '50% 100%' }}>
            <SeniorPal size={470} bob={bob} />
          </div>
          <div style={{ position: 'absolute', left: 820, top: 300, width: 1000 }}>
            <Words lines={['Madam Tan, *78']} at={V(0.3)} size={132} stagger={13} out={letterAt - 8} />
            <Words lines={['Lives on Her Own']} at={V(2.4)} size={96} color={C.muted} out={letterAt - 8} style={{ marginTop: 22 }} />
          </div>
          <div style={{ opacity: seg(frame, letterAt, letterAt + 5), transform: `translate(${(1 - lt) * 520}px, ${(1 - lt) * -420}px) rotate(${(1 - lt) * 16}deg)` }}>
            <Letter src="letters/letter-1-hdb-arrears.png" x={1290} y={600} w={620} rot={3.5} crop={2060} />
          </div>
          <div style={{ position: 'absolute', left: 1060, top: 96 }}>
            <Chip at={V(5.1)} icon="mail" size={44}>A Letter from HDB</Chip>
          </div>
          <div style={{ position: 'absolute', left: 1500, top: 300 }}>
            <Chip at={V(6.7)} tone="ink" icon="file" size={44} style={{ transform: undefined }}>Formal English</Chip>
          </div>
          <div style={{ position: 'absolute', left: 170, top: 290 }}>
            <Chip at={V(8.3)} tone="yellow" icon="languages" size={48}>She Reads Chinese · 中文</Chip>
          </div>
        </WorldCam>
      ) : (
        <AbsoluteFill>
          {FIELD.map((p, i) => {
            const me = p.c === 2 && p.r === 4;
            const at = cut + 4 + p.d / 46;
            const t = seg(frame, at, at + 12, EASE.land);
            return (
              <div key={i} style={{ position: 'absolute', left: p.x - 42, top: p.y - 30, opacity: seg(frame, at, at + 4) * (me ? 1 : 0.9), transform: `scale(${0.3 + 0.7 * t})` }}>
                <MiniPal size={84} fill={me ? C.hl : C.card} />
              </div>
            );
          })}
          <div style={{ position: 'absolute', left: 0, right: 0, top: 318, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Words lines={['Seniors in Singapore *Living_Alone']} at={cut + 10} size={64} align="center" />
            <Odometer value="87,000" at={odoAt} size={250} style={{ marginTop: 6 }} />
            <Sub at={V(15.5)} size={36} style={{ marginTop: 0 }}>
              MOH, 2024 · No One at Home to Help with the Mail
            </Sub>
          </div>
        </AbsoluteFill>
      )}
      <Wipe at={cut} />
    </Paper>
  );
};
