// 02 Snap it + 03 Hear it (v2). One continuous take, three camera set-ups:
// A  the hero phone orbits in; a punch-in on the camera tile, then THROUGH its black viewfinder
// B  ...and out onto the letter: brackets, shutter, scan (scan-bracket-sweep)
// C  the film's signature: the letter's lines lift off the paper, everything but the two facts falls away,
//    and the amount and the date fly into the Chinese to-do card on the phone, each on the word that says it.
//    Then punch-ins on Listen (voice-waveform-live) and on the ask panel.
import React from 'react';
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { Chip, Letter, Brackets, ScanBeam, Icon, SeniorPal, stamp } from '../kit';
import { Rig, Backdrop, Phone3D, Title, moves, camAt, proj, arc, REBOUND, GLIDE, Cam } from '../cine';
import { C, DISPLAY, BODY, EASE, seg, lerp, mulberry32 } from '../theme';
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

// the letter, cut along its own paragraphs (y ranges in the 1700 x 2400 image); KEY holds the amount and the date
const STRIPS: [number, number][] = [[90, 250], [300, 545], [575, 640], [675, 745], [755, 900], [900, 1015], [1015, 1125], [1130, 1240], [1245, 1300], [1355, 1410], [1455, 1560], [1625, 1680]];
const KEY = 5;
const LW = 760;
const CROP = 1760;
const LK = LW / 1700;
const LH = CROP * LK;
const LX = 560;
const LY = 575;
const P0 = { x: 1330, y: 570, h: 860 };
const P = { x: 1400, y: 570, h: 860 };
const PK = P.h / 844;
const onP = (x: number, y: number): [number, number] => [P.x + (x - 195) * PK, P.y + (y - 422) * PK];

// a fact lifted from the letter: hovers, then flies into the to-do card
const Fact: React.FC<{ cam: Cam; text: string; origin: [number, number]; hover: [number, number]; target: [number, number]; show: number; fly: number }> = ({ cam, text, origin, hover, target, show, fly }) => {
  const frame = useCurrentFrame();
  if (frame < show || frame > fly + 5) return null;
  const rise = seg(frame, show, show + 22, EASE.out);
  const hw: [number, number] = [lerp(origin[0], hover[0], rise), lerp(origin[1], hover[1], rise) + Math.sin(frame / 9 + hover[0]) * 7 * rise];
  const a = proj(cam, hw[0], hw[1]);
  const b = proj(cam, target[0], target[1]);
  const t = seg(frame, fly - 15, fly, Easing.inOut(Easing.cubic));
  const [x, y] = arc(a, b, t, -190);
  const sc = lerp(lerp(0.5, 1, rise), 0.62, t);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${sc}) rotate(${(1 - t) * -3 + Math.sin(t * Math.PI) * 8}deg)`, opacity: seg(frame, show, show + 5) * (1 - seg(frame, fly, fly + 4)), padding: '10px 26px', borderRadius: 18, background: C.card, border: `4px solid ${C.ink}`, boxShadow: `${stamp(7)}, 0 26px 40px rgba(21,21,15,0.22)`, fontFamily: DISPLAY, fontWeight: 800, fontSize: 64, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
      <span style={{ background: `linear-gradient(transparent 46%, ${C.hl} 46%, ${C.hl} 92%, transparent 92%)`, padding: '0 6px' }}>{text}</span>
    </div>
  );
};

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
  const through = snap + 10; // the cut hidden inside the black viewfinder
  const liftAt = scanTo - 8;
  const fallAt = scanTo + 6;

  const keysA = moves([
    { at: 0, cx: 1210, cy: 560, z: 1.34, ry: -9 },
    { at: 40, dur: 40, cx: 960, cy: 560, z: 1.0, ry: 0, e: EASE.out, push: 0.07, dry: 4 },
    { at: snap - 2, dur: 10, cx: P0.x, cy: 440, z: 2.2, e: REBOUND, push: 0 },
    { at: through, dur: 9, cx: P0.x, cy: 428, z: 9.5, e: Easing.in(Easing.cubic) },
  ]);
  const keysB = moves([
    { at: through, cx: LX, cy: 500, z: 2.7 },
    { at: through + 15, dur: 15, cx: 960, cy: 560, z: 1.0, ry: -3, e: EASE.out, push: 0.06, dry: 5 },
    { at: scanTo + 20, dur: 24, cx: 1010, cy: 560, z: 1.0, ry: 3, e: GLIDE, push: 0.03 },
    { at: payAt + 2, dur: 11, cx: 1228, cy: 452, z: 2.45, ry: 0, e: REBOUND, push: 0.04, dry: 2.5 },
    { at: backAt + 10, dur: 14, cx: 1180, cy: 620, z: 1.25, ry: 3, e: GLIDE, push: 0.01 },
    { at: listenAt - 1, dur: 9, cx: 1132, cy: 831, z: 2.5, e: REBOUND, push: 0.035, dry: 2 },
    { at: askAt + 10, dur: 16, cx: 1205, cy: 470, z: 1.9, e: GLIDE, push: 0.02 },
    { at: quoteAt + 32, dur: 18, cx: 1200, cy: 528, z: 2.0, e: GLIDE, push: 0.04 },
  ]);
  const inA = frame < through;
  const keys = inA ? keysA : keysB;
  const cam = camAt(keys, frame);
  const veil = interpolate(frame, [through - 5, through, through + 7], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const flash = interpolate(frame, [shutter - 1, shutter + 1, shutter + 9], [0, 0.9, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const paperOut = seg(frame, fallAt + 6, fallAt + 26, EASE.inOut);
  const lifting = frame >= liftAt;
  const lang = frame < langAt(0) ? 0 : frame < langAt(1) ? 1 : frame < langAt(2) ? 2 : frame < langAt(3) ? 3 : 0;
  const flat = Math.max(seg(frame, payAt - 9, payAt + 2, EASE.inOut) * (1 - seg(frame, backAt, backAt + 14, EASE.inOut)), seg(frame, listenAt - 10, listenAt, EASE.inOut));
  const hlBar = (at: number): React.CSSProperties => ({ position: 'absolute', background: C.hl, borderRadius: 5, mixBlendMode: 'multiply', transformOrigin: '0 50%', transform: `scaleX(${seg(frame, at, at + 9, Easing.out(Easing.quad))})` });

  return (
    <Backdrop cam={cam}>
      <Rig keys={keys}>
        {inA ? (
          <>
            <div style={{ position: 'absolute', left: 150, top: 250, width: 900 }}>
              <Title lines={['She Opens', '*Letterpal']} at={8} size={128} out={snap - 14} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 30, marginTop: 60, alignItems: 'flex-start' }}>
                <Chip at={V2(2.3)} out={snap - 12} icon="userX" size={62}>No Account to Make</Chip>
                <Chip at={V2(3.9)} out={snap - 10} icon="keyOff" size={62}>No Password to Remember</Chip>
              </div>
            </div>
            <Phone3D {...P0} ry={lerp(-26, -7, seg(frame, 0, snap - 12, EASE.out))} rx={3} enter={0} from="right" shots={[{ src: 'zh-home', at: 0 }]} taps={[{ at: snap, x: 195, y: 281, big: true }]} />
          </>
        ) : (
          <>
            {/* B: the letter under the camera */}
            {paperOut < 1 ? (
              <div style={{ position: 'absolute', left: LX - LW / 2, top: LY - LH / 2, width: LW, height: LH, transformStyle: 'preserve-3d', transform: `rotateX(${4 + paperOut * 30}deg) rotateZ(-1.5deg) translateY(${paperOut * 160}px) scale(${1 - paperOut * 0.1})`, opacity: 1 - paperOut }}>
                <div style={{ position: 'absolute', left: 22, top: 34, width: LW, height: LH, background: 'rgba(21,21,15,0.3)', filter: 'blur(30px)', transform: 'translateZ(-40px)' }} />
                {!lifting ? (
                  <Letter src="letters/letter-1-hdb-arrears.png" x={LW / 2} y={LH / 2} w={LW} crop={CROP} />
                ) : (
                  <div style={{ position: 'absolute', left: 0, top: 0, width: 1700, height: CROP, zoom: LK, background: '#fff', boxShadow: `${stamp(26)}, 0 0 0 9px ${C.ink}`, borderRadius: 17, transformStyle: 'preserve-3d' }}>
                    {STRIPS.map(([y0, y1], i) => {
                      const d = Math.abs(i - KEY);
                      const L = seg(frame, liftAt + d * 1.4, liftAt + d * 1.4 + 13, EASE.out);
                      const isKey = i === KEY;
                      const fall = isKey ? seg(frame, fallAt + 4, fallAt + 16) : seg(frame, fallAt + i * 1.1, fallAt + i * 1.1 + 17, Easing.in(Easing.cubic));
                      if (fall >= 1) return null;
                      return (
                        <div key={i} style={{ position: 'absolute', left: 0, top: y0, width: 1700, height: y1 - y0, backgroundImage: `url(${staticFile('letters/letter-1-hdb-arrears.png')})`, backgroundSize: '1700px 2400px', backgroundPosition: `0 ${-y0}px`, backgroundColor: '#fff', boxShadow: `0 ${30 * L}px ${50 * L}px rgba(21,21,15,${0.2 * L})`, transform: `translateZ(${L * (isKey ? 330 : 150 + (i % 3) * 40)}px) translateY(${isKey ? 0 : fall * 1100}px) rotateZ(${isKey ? 0 : fall * (i % 2 ? 9 : -9)}deg)`, opacity: 1 - fall }}>
                          {isKey ? <div style={{ position: 'absolute', left: 640, top: 8, width: 446, height: 62, background: C.hl, borderRadius: 8, mixBlendMode: 'multiply', transformOrigin: '0 50%', transform: `scaleX(${seg(frame, liftAt + 8, liftAt + 20, Easing.out(Easing.quad))})` }} /> : null}
                        </div>
                      );
                    })}
                  </div>
                )}
                {!lifting || frame < liftAt + 6 ? <ScanBeam from={scanFrom} to={scanTo - 6} w={LW} h={LH} passes={5} /> : null}
                <Brackets at={through + 12} w={LW} h={LH} arm={70} sw={7} pad={22} out={liftAt - 4} />
                <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: flash, borderRadius: 6 }} />
              </div>
            ) : null}
            <div style={{ position: 'absolute', left: 1070, top: 300, width: 820 }}>
              <Title lines={['Just Snap', 'a *Photo']} at={through + 10} size={132} out={never - 6} />
              <Title lines={['The Photo Is', '*Never_Kept']} at={never} size={124} out={scanTo - 8} style={{ position: 'absolute', left: 0, top: 0, width: 860 }} />
              <div style={{ position: 'absolute', left: 0, top: 330 }}>
                <Chip at={never + 16} out={scanTo - 8} icon="shieldCheck" size={50} tone="ink">Read, Then Gone</Chip>
              </div>
            </div>

            {/* C: what to do, in her language */}
            <div style={{ position: 'absolute', left: 150, top: 220, width: 900 }}>
              <Title lines={['What to Do,', 'in *Her_Language']} at={scanTo + 24} size={108} out={payAt - 12} />
              <div style={{ display: 'flex', gap: 20, marginTop: 50 }}>
                {LANGS.map((l, i) => {
                  const at = scanTo + 30 + i * 3;
                  const t = seg(frame, at, at + 12, EASE.land);
                  const o = seg(frame, at, at + 5) * (1 - seg(frame, payAt - 12, payAt - 6));
                  const on = lang === i;
                  return (
                    <div key={i} style={{ padding: '16px 30px', borderRadius: 999, border: `3px solid ${C.ink}`, background: on ? C.hl : C.card, boxShadow: stamp(on ? 6 : 3), fontFamily: DISPLAY, fontWeight: 700, fontSize: 44, opacity: o, transform: `translateY(${(1 - t) * 30 - (on ? 6 : 0)}px)` }}>
                      {l.label}
                    </div>
                  );
                })}
              </div>
            </div>
            <Phone3D
              {...P}
              ry={lerp(-15, -3, flat)}
              rx={lerp(3, 0.5, flat)}
              float={1 - flat * 0.7}
              enter={resultAt - 4}
              from="right"
              shots={[
                { src: 'zh-result', at: resultAt },
                { src: 'en-result', at: langAt(0), mode: 'cut' },
                { src: 'ms-result', at: langAt(1), mode: 'cut' },
                { src: 'ta-result', at: langAt(2), mode: 'cut' },
                { src: 'zh-result', at: langAt(3), mode: 'cut' },
                { src: 'zh-listening', at: listenAt + 3 },
                { src: 'zh-ask', at: askAt + 4, mode: 'up' },
                { src: 'zh-answer', at: quoteAt + 14, mode: 'up' },
              ]}
              taps={[
                { at: listenAt, x: 124, y: 727, big: true },
                { at: quoteAt + 10, x: 195, y: 297 },
              ]}
              lifts={[
                {
                  rect: [16, 206, 358, 192],
                  src: 'zh-result',
                  at: payAt - 2,
                  out: backAt - 2,
                  z: 46,
                  r: 22,
                  over: (
                    <>
                      <div style={{ ...hlBar(payAt + 2), left: 14, top: 38, width: 204, height: 44 }} />
                      <div style={{ ...hlBar(dateAt + 2), left: 14, top: 84, width: 296, height: 30 }} />
                    </>
                  ),
                },
                { rect: [16, 699, 217, 56], src: 'zh-listening', at: listenAt + 4, out: waveEnd - 4, z: 40, r: 16 },
              ]}
            />
          </>
        )}
      </Rig>

      {/* the two facts, lifted from the letter and carried to the card */}
      {!inA ? (
        <>
          <Fact cam={cam} text="$1,240.50" origin={[LX - LW / 2 + 717 * LK, LY - LH / 2 + 939 * LK]} hover={[400, 740]} target={onP(130, 266)} show={fallAt + 2} fly={payAt + 2} />
          <Fact cam={cam} text="19 December 2026" origin={[LX - LW / 2 + 934 * LK, LY - LH / 2 + 939 * LK]} hover={[560, 880]} target={onP(175, 302)} show={fallAt + 6} fly={dateAt + 2} />
        </>
      ) : null}

      {/* captions that stay still while the camera works (screen space) */}
      <div style={{ position: 'absolute', left: 110, top: 290, width: 800 }}>
        <Title lines={['What to Do']} at={payAt - 2} out={backAt - 4} size={54} weight={700} color={C.muted} />
        <Title lines={['Pay *$1,240.50']} at={payAt + 3} out={backAt - 3} size={100} style={{ marginTop: 14 }} />
        <Title lines={['By 19 December']} at={dateAt + 2} out={backAt - 2} size={88} style={{ marginTop: 26 }} />
      </div>
      <div style={{ position: 'absolute', left: 110, top: 240, width: 860 }}>
        <Title lines={['Tap *Listen,', 'Hear It Read Aloud']} at={listenAt - 6} size={98} out={askAt - 8} />
      </div>
      <div style={{ position: 'absolute', left: 110, top: 560 }}>
        <Waveform at={listenAt + 6} end={waveEnd} />
      </div>
      <div style={{ position: 'absolute', left: 110, top: 200, width: 880 }}>
        <Title lines={['Not Sure?', 'Just *Ask']} at={askAt} size={108} />
        {(() => {
          const at = quoteAt - 4;
          const t = seg(frame, at, at + 16, EASE.land);
          return (
            <div style={{ position: 'relative', marginTop: 56, width: 750, padding: '36px 44px', borderRadius: 44, borderBottomLeftRadius: 8, background: C.card, border: `4px solid ${C.ink}`, boxShadow: `${stamp(9)}, 0 30px 50px rgba(21,21,15,0.16)`, opacity: seg(frame, at, at + 5), transform: `translateY(${(1 - t) * 50}px) scale(${0.9 + 0.1 * t})`, transformOrigin: '0 100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: C.muted, fontFamily: DISPLAY, fontWeight: 700, fontSize: 34 }}>
                <Icon name="message" size={38} /> She Asks
              </div>
              <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 70, lineHeight: 1.12, letterSpacing: '-0.02em', marginTop: 12 }}>“Can I Pay a Bit at a Time?”</div>
            </div>
          );
        })()}
        <div style={{ marginTop: 40 }}>
          <Chip at={O3 + vf('s3', 15.3)} icon="file" size={42} tone="yellow">The Answer Quotes Her Letter</Chip>
        </div>
      </div>
      {(() => {
        const vis = seg(frame, askAt + 6, askAt + 24, EASE.land);
        if (vis <= 0) return null;
        return (
          <div style={{ position: 'absolute', left: 700, top: 196, opacity: Math.min(1, vis * 2), transform: `translateY(${(1 - vis) * 80}px) rotate(${Math.sin(frame / 14) * 2}deg)`, transformOrigin: '50% 100%' }}>
            <SeniorPal size={220} bob={Math.sin(frame / 9) * 2.2} />
          </div>
        );
      })()}
      <AbsoluteFill style={{ background: C.ink, opacity: veil }} />
    </Backdrop>
  );
};
