// 02 Snap it + 03 Hear it, one continuous take: the scan that starts when she takes the photo is still
// running when the narration says "a few seconds later".
// Shot cards: scan-bracket-sweep (viewfinder + beam), voice-waveform-live (Listen), marker-underline-title.
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from 'remotion';
import { Paper, Words, Sub, Chip, Phone, Letter, Brackets, ScanBeam, Icon, SeniorPal, stamp } from '../kit';
import { C, DISPLAY, EASE, seg, lerp, mulberry32 } from '../theme';
import { vf, vb, SHOTS } from '../timeline';

const O3 = SHOTS.s3.from - SHOTS.s2.from;
const V2 = (sec: number) => vb('s2', sec - 0.2);
const V3 = (sec: number) => O3 + vb('s3', sec - 0.2);

// --- voice-waveform-live: value noise per bar, history scrolls left, talk / pause envelope, collapse at the end
const noiseAt = (x: number) => {
  const i = Math.floor(x);
  const fr = x - i;
  const a = mulberry32(i * 7919 + 13)();
  const b = mulberry32((i + 1) * 7919 + 13)();
  const s = fr * fr * (3 - 2 * fr);
  return a + (b - a) * s;
};
const N_BARS = 48;
const Waveform: React.FC<{ at: number; end: number }> = ({ at, end }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || frame > end + 14) return null;
  const span = end - at;
  const talkSeg = (t: number, a: number, b: number) => interpolate(t, [a, a + 5, b - 7, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const envelope = (t: number) => {
    const talk = Math.max(talkSeg(t, 10, span * 0.46), talkSeg(t, span * 0.58, span + 20));
    return talk * (0.55 + 0.45 * noiseAt(t / 4.5 + 200));
  };
  const collapse = interpolate(frame, [end - 12, end], [1, 0.06], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.ease) });
  const inT = seg(f, 0, 14, EASE.land);
  const out = seg(frame, end, end + 10);
  const now = envelope(f);
  return (
    <div style={{ width: 760, height: 190, borderRadius: 95, background: C.card, border: `4px solid ${C.ink}`, boxShadow: stamp(8), display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px', boxSizing: 'border-box', opacity: seg(f, 0, 6) * (1 - out), transform: `scale(${(0.9 + 0.1 * inT) * (1 - out * 0.06)})`, transformOrigin: '0 50%' }}>
      <div style={{ width: 116, height: 116, borderRadius: 58, background: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transform: `scale(${1 + now * 0.07})` }}>
        <Icon name="volume" size={62} color="#fff" sw={2.2} />
      </div>
      <div style={{ flex: 1, height: 150, display: 'flex', alignItems: 'center', gap: 5, overflow: 'hidden' }}>
        {Array.from({ length: N_BARS }).map((_, i) => {
          const sampleT = f - (N_BARS - 1 - i) * 1.6;
          const env = sampleT < 0 ? 0 : envelope(sampleT);
          const center = Math.pow(Math.sin((i / (N_BARS - 1)) * Math.PI), 0.8);
          const jitter = 0.35 + 0.65 * noiseAt(sampleT * 1.7 + i * 0.13);
          const h = Math.max(6, env * center * jitter * 146 * collapse);
          return <div key={i} style={{ flex: 1, height: h, borderRadius: 4, background: C.ink, opacity: 0.45 + (h / 146) * 0.55 }} />;
        })}
      </div>
    </div>
  );
};

const LANGS = [
  { label: '中文', shot: 'zh-result' },
  { label: 'English', shot: 'en-result' },
  { label: 'Melayu', shot: 'ms-result' },
  { label: 'தமிழ்', shot: 'ta-result' },
];

export const S23SnapHear: React.FC = () => {
  const frame = useCurrentFrame();
  const snap = V2(5.8); // "She just takes a photo of the letter"
  const shutter = vf('s2', 6.9);
  const never = V2(7.78); // "and that photo is never kept"
  const scanFrom = never + 8;
  const scanTo = O3 + vf('s3', 0.9); // "A few seconds later"
  const resultAt = scanTo - 6;
  const langAt = (i: number) => V3(2.0) + i * 9; // English, Malay, Tamil, and back to Chinese as she says it
  const payAt = V3(3.63); // "Pay one thousand, two hundred and forty dollars and fifty cents"
  const dateAt = V3(7.05); // "by the nineteenth of December"
  const backAt = V3(8.5);
  const listenAt = V3(9.4); // "She can tap Listen"
  const waveEnd = V3(11.3) + 8;
  const askAt = V3(11.6); // "And if she's not sure, she can just ask"
  const quoteAt = V3(14.06); // "Can I pay a bit at a time?"

  // phone push-in on the answer card while the amount and date are read out
  const push = seg(frame, payAt - 4, payAt + 20, EASE.cam) * (1 - seg(frame, backAt, backAt + 18, EASE.cam));
  const ph = lerp(800, 1260, push);
  const py = lerp(560, 838, push);
  const px = lerp(1400, 1440, push);

  const docT = seg(frame, snap + 8, snap + 24, Easing.out(Easing.cubic));
  const docOut = seg(frame, scanTo + 2, scanTo + 16, EASE.inOut);
  const flash = interpolate(frame, [shutter - 1, shutter + 1, shutter + 9], [0, 0.85, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const LW = 440;
  const LH = (2400 * LW) / 1700;

  const lang = frame < langAt(0) ? 0 : frame < langAt(1) ? 1 : frame < langAt(2) ? 2 : frame < langAt(3) ? 3 : 0;

  return (
    <Paper>
      {/* 02: no account, no password */}
      <div style={{ position: 'absolute', left: 150, top: 250, width: 900 }}>
        <Words lines={['She Opens *Letterpal']} at={6} size={112} out={snap - 6} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, marginTop: 64, alignItems: 'flex-start' }}>
          <Chip at={V2(2.3)} out={snap - 4} icon="userX" size={62}>No Account to Make</Chip>
          <Chip at={V2(3.9)} out={snap - 2} icon="keyOff" size={62}>No Password to Remember</Chip>
        </div>
      </div>

      {/* 02: the photo, then the read */}
      {frame >= snap + 8 && docOut < 1 ? (
        <div style={{ position: 'absolute', left: 420 - LW / 2, top: 640 - LH / 2, width: LW, height: LH, opacity: Math.min(1, docT * 3) * (1 - docOut), transform: `translateX(${-docOut * 220}px) scale(${0.86 + 0.14 * docT})` }}>
          <Letter src="letters/letter-1-hdb-arrears.png" x={LW / 2} y={LH / 2} w={LW} />
          <ScanBeam from={scanFrom} to={scanTo} w={LW} h={LH} passes={5} />
          <Brackets at={snap + 20} w={LW} h={LH} arm={70} sw={7} pad={22} />
          <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: flash, borderRadius: 6 }} />
        </div>
      ) : null}
      <div style={{ position: 'absolute', left: 150, top: 150, width: 1040 }}>
        <Words lines={['Just Snap a *Photo']} at={snap + 4} size={88} out={never - 4} />
        <Words lines={['The Photo Is *Never_Kept']} at={never} size={88} out={scanTo - 2} style={{ position: 'absolute', left: 0, top: 0, width: 1040 }} />
      </div>
      <div style={{ position: 'absolute', left: 720, top: 590 }}>
        <Chip at={never + 16} out={scanTo - 2} icon="shieldCheck" size={44} tone="ink">Read, Then Gone</Chip>
      </div>

      {/* 03: what to do, in her language */}
      <div style={{ position: 'absolute', left: 150, top: 250, width: 1000 }}>
        <Words lines={['What to Do,', 'in *Her_Language']} at={scanTo + 4} size={112} out={payAt - 8} />
        <div style={{ display: 'flex', gap: 22, marginTop: 56 }}>
          {LANGS.map((l, i) => {
            const at = scanTo + 14 + i * 3;
            const t = seg(frame, at, at + 12, EASE.land);
            const o = seg(frame, at, at + 5) * (1 - seg(frame, payAt - 8, payAt - 2));
            const on = lang === i;
            return (
              <div key={i} style={{ padding: '18px 34px', borderRadius: 999, border: `3px solid ${C.ink}`, background: on ? C.hl : C.card, boxShadow: stamp(on ? 6 : 3), fontFamily: DISPLAY, fontWeight: 700, fontSize: 46, opacity: o, transform: `translateY(${(1 - t) * 30 - (on ? 6 : 0)}px)` }}>
                {l.label}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 150, top: 300, width: 1000 }}>
        <Sub at={payAt} out={backAt - 4} size={52} color={C.muted}>What to Do</Sub>
        <Words lines={['Pay *$1,240.50']} at={payAt + 6} size={156} out={backAt - 4} style={{ marginTop: 10 }} />
        <Words lines={['By 19 December']} at={dateAt} size={104} out={backAt - 4} style={{ marginTop: 26 }} />
      </div>

      {/* 03: listen */}
      <div style={{ position: 'absolute', left: 150, top: 250, width: 1000 }}>
        <Words lines={['Tap *Listen,', 'Hear It Read Aloud']} at={listenAt - 6} size={104} out={askAt - 8} />
      </div>
      <div style={{ position: 'absolute', left: 150, top: 590 }}>
        <Waveform at={listenAt + 6} end={waveEnd} />
      </div>

      {/* 03: ask */}
      <div style={{ position: 'absolute', left: 150, top: 220, width: 1040 }}>
        <Words lines={['Not Sure? Just *Ask']} at={askAt} size={104} />
        {(() => {
          const at = quoteAt - 4;
          const t = seg(frame, at, at + 16, EASE.land);
          return (
            <div style={{ position: 'relative', marginTop: 70, width: 900, padding: '44px 54px', borderRadius: 44, borderBottomLeftRadius: 8, background: C.card, border: `4px solid ${C.ink}`, boxShadow: stamp(9), opacity: seg(frame, at, at + 5), transform: `translateY(${(1 - t) * 50}px) scale(${0.9 + 0.1 * t})`, transformOrigin: '0 100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: C.muted, fontFamily: DISPLAY, fontWeight: 700, fontSize: 36 }}>
                <Icon name="message" size={40} /> She Asks
              </div>
              <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 80, lineHeight: 1.12, letterSpacing: '-0.02em', marginTop: 14 }}>“Can I Pay a Bit at a Time?”</div>
            </div>
          );
        })()}
        <div style={{ marginTop: 44 }}>
          <Chip at={O3 + vf('s3', 15.3)} icon="file" size={44} tone="yellow">The Answer Quotes Her Letter</Chip>
        </div>
      </div>

      {/* Madam Tan stays in the corner of her own story; she steps aside while the letter is scanned */}
      {(() => {
        const vis = seg(frame, 10, 26, EASE.land) * (1 - seg(frame, snap - 4, snap + 6)) + seg(frame, scanTo + 8, scanTo + 24, EASE.land);
        if (vis <= 0) return null;
        return (
          <div style={{ position: 'absolute', left: 150, top: 852, opacity: Math.min(1, vis * 2), transform: `translateY(${(1 - Math.min(1, vis)) * 120}px)` }}>
            <SeniorPal size={200} bob={Math.sin(frame / 9) * 2.2} />
          </div>
        );
      })()}

      <Phone
        x={px}
        y={py}
        h={ph}
        enter={0}
        shots={[
          { src: 'zh-home', at: 0 },
          { src: 'zh-result', at: resultAt, mode: 'up' },
          { src: 'en-result', at: langAt(0), mode: 'cut' },
          { src: 'ms-result', at: langAt(1), mode: 'cut' },
          { src: 'ta-result', at: langAt(2), mode: 'cut' },
          { src: 'zh-result', at: langAt(3), mode: 'cut' },
          { src: 'zh-listening', at: listenAt + 3 },
          { src: 'zh-ask', at: askAt + 4, mode: 'up' },
          { src: 'zh-answer', at: quoteAt + 14, mode: 'up' },
        ]}
        taps={[
          { at: snap, x: 195, y: 281 },
          { at: listenAt, x: 124, y: 727 },
          { at: quoteAt + 10, x: 195, y: 297 },
        ]}
      />
    </Paper>
  );
};
