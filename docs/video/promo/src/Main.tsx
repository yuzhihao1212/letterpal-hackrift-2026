// The film: sections on the beat grid, brand wipes on the cuts, then sound.
// Audio is declarative: one SFX table (frames written relative to sections or voice moments), the music
// edit from timeline.MUSIC, and the voice clips at their section offsets. `bgm` and `voice` are inputProps.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, interpolate } from 'remotion';
import { SHOTS, CHAPTERS, SectionKey, TOTAL_FRAMES, MUSIC, VO, VO_DUR, srcSec, voStart, vf, vb, lb } from './timeline';
import { C, FPS, bf } from './theme';
import { ChapterTag, Wipe, odoLock } from './kit';
import { Finish } from './cine';
import { S0Intro } from './sections/S0Intro';
import { S1Who } from './sections/S1Who';
import { S23SnapHear } from './sections/S23SnapHear';
import { S4Check } from './sections/S4Check';
import { S5Share } from './sections/S5Share';
import { S6Remember } from './sections/S6Remember';
import { S7Scam } from './sections/S7Scam';
import { S8Tested } from './sections/S8Tested';
import { S9Next } from './sections/S9Next';
import { S10Close } from './sections/S10Close';

export const SECTIONS: { key: SectionKey; C: React.FC; to?: SectionKey }[] = [
  { key: 'intro', C: S0Intro },
  { key: 's1', C: S1Who },
  { key: 's2', C: S23SnapHear, to: 's3' },
  { key: 's4', C: S4Check },
  { key: 's5', C: S5Share },
  { key: 's6', C: S6Remember },
  { key: 's7', C: S7Scam },
  { key: 's8', C: S8Tested },
  { key: 's9', C: S9Next },
  { key: 's10', C: S10Close },
];

// Film-frame ranges where something passes under the chapter chip's corner: the chip fades out for them,
// so it is never half-covered. Found by scripts/chip_scan.py on a render with `chip: false`.
export const CHIP_HIDE: [number, number][] = [
  [320, 367], // Who It Helps: macro on the letter
  [889, 901], // Snap It: through the camera tile
  [2030, 2147], // Check It: the lock and the Check shot (the Gemini card sits in this corner)
  [2264, 2302], // Share It: the code flies across
  [2358, 2483], // Share It: Allow, and Priya's step
  [2698, 2708], // Remember It: December's letter falls past
  [2975, 3076], // Remember It: settle on the difference
  [3256, 3266], // Spot a Scam: whip to the alert
];

// cuts that get the brand wipe (ink when the next scene is dark)
export const WIPES: { at: number; color?: string; dir?: 1 | -1 }[] = [
  { at: SHOTS.s2.from },
  { at: SHOTS.s4.from, color: C.ink },
  { at: SHOTS.s5.from, dir: -1 },
  { at: SHOTS.s6.from },
  { at: SHOTS.s7.from, dir: -1 },
  { at: SHOTS.s8.from, color: C.ink },
  { at: SHOTS.s9.from, dir: -1 },
  { at: SHOTS.s10.from },
];

// ---------------------------------------------------------------- SFX
// f = film frame; v = volume without voice; vv = volume when the voice is on (defaults to 0.6 * v, so
// nothing masks a word); d = frames to play (needed for long samples).
type Sfx = { f: number; src: string; v: number; vv?: number; d?: number };
const S = SHOTS;
const at = (k: SectionKey, sec: number) => S[k].from + vf(k, sec);
const atb = (k: SectionKey, sec: number) => S[k].from + vb(k, sec - 0.2);
const O3 = S.s3.from;
export const SFX: Sfx[] = [
  // intro
  { f: 2, src: 'marker-pen-line', v: 0.4 },
  { f: 12, src: 'sweep-short', v: 0.3 },
  { f: S.intro.to - 14, src: 'air-woosh-quick', v: 0.35, d: 40 },
  // s1
  { f: S.s1.from + 2, src: 'pop', v: 0.4 },
  { f: atb('s1', 4.0), src: 'paper-slide', v: 0.5, vv: 0.35 },
  { f: atb('s1', 6.7), src: 'switch-tap', v: 0.3 },
  { f: atb('s1', 8.3), src: 'switch-tap', v: 0.3 },
  { f: atb('s1', 9.95) - 8, src: 'swoosh-quick', v: 0.45, vv: 0.3 },
  { f: at('s1', 13.7) - 70, src: 'clock-knob-spin', v: 0.6, vv: 0.4 },
  { f: at('s1', 13.7), src: 'lock-quick', v: 0.35, vv: 0.18 },
  // s2 + s3
  { f: S.s2.from - 8, src: 'swoosh-quick', v: 0.45, vv: 0.3 },
  { f: atb('s2', 2.3), src: 'pop', v: 0.35 },
  { f: atb('s2', 3.9), src: 'pop', v: 0.35 },
  { f: atb('s2', 5.8), src: 'click-camera', v: 0.5 },
  { f: at('s2', 6.9) - 1, src: 'camera-shutter-hard', v: 0.5, vv: 0.3 },
  { f: atb('s2', 7.78) + 8, src: 'data-scan', v: 0.22, vv: 0.12, d: 60 },
  { f: O3 + vf('s3', 0.9) - 6, src: 'paper-page-turn', v: 0.45 },
  ...[0, 1, 2, 3].map((i) => ({ f: O3 + vb('s3', 1.8) + i * 9, src: 'switch-light', v: 0.6 })),
  { f: O3 + vb('s3', 3.43) + 14, src: 'marker-pen-line', v: 0.4, vv: 0.2 },
  { f: O3 + vb('s3', 9.2), src: 'click-camera', v: 0.45 },
  { f: O3 + vb('s3', 13.86), src: 'pop', v: 0.4 },
  // s4
  { f: S.s4.from - 8, src: 'whoosh-fast', v: 0.4, vv: 0.28, d: 40 },
  { f: at('s4', 2.8), src: 'marker-pen-line', v: 0.4, vv: 0.22 },
  { f: at('s4', 4.0), src: 'click-camera', v: 0.4 },
  { f: at('s4', 6.45) - 8, src: 'sweep-fast-small', v: 0.3, vv: 0.18 }, // v2: whip-pan to the two readers
  { f: atb('s4', 6.8), src: 'pop', v: 0.4 },
  { f: atb('s4', 8.4), src: 'pop', v: 0.4 },
  { f: S.s4.from + lb('s4', 32) - 100, src: 'riser-cine', v: 0.32, vv: 0.16, d: 100 },
  { f: S.s4.from + lb('s4', 32), src: 'impact-deep-whoosh', v: 0.45, vv: 0.3, d: 80 },
  { f: S.s4.from + lb('s4', 32) + 22, src: 'sparkle', v: 0.4, vv: 0.25, d: 70 },
  { f: S.s4.from + vb('s4', 16.4), src: 'hit-weak', v: 0.5, vv: 0.3 },
  // s5
  { f: S.s5.from - 8, src: 'swoosh-quick', v: 0.45, vv: 0.3 },
  ...[0, 1, 2, 3].map((i) => ({ f: atb('s5', 2.76) + 10 + i * 5, src: 'typewriter-hit-soft', v: 0.4, vv: 0.25 })),
  { f: at('s5', 3.7) - 16, src: 'sweep-fast-small', v: 0.3, vv: 0.18 }, // v2: the code flies across
  { f: at('s5', 5.9), src: 'click-camera', v: 0.45 },
  { f: at('s5', 8.4), src: 'click-camera', v: 0.45 },
  { f: at('s5', 11.7), src: 'click-camera', v: 0.45 },
  { f: at('s5', 11.7) + 4, src: 'sweep-short', v: 0.3, vv: 0.18 }, // v2: the tick travels back as a pulse
  { f: S.s5.from + vb('s5', 13.2), src: 'pop', v: 0.5, vv: 0.35 },
  // s6
  { f: S.s6.from - 8, src: 'swoosh-quick', v: 0.45, vv: 0.3 },
  { f: S.s6.from + 4, src: 'paper-move-quick', v: 0.4 },
  { f: atb('s6', 1.2), src: 'paper-slide', v: 0.5, vv: 0.3 },
  { f: atb('s6', 5.68) - 4, src: 'sweep-fast-small', v: 0.3, vv: 0.18 }, // v2: punch-in on the lifted card
  { f: atb('s6', 8.0) + 6, src: 'sweep-fast-small', v: 0.3, vv: 0.18 },
  { f: S.s6.from + vb('s6', 11.1, 1) - 78, src: 'riser-cine', v: 0.35, vv: 0.14, d: 78 },
  { f: S.s6.from + vb('s6', 11.1, 1), src: 'bass-hit-short', v: 0.45, vv: 0.3 },
  // s7
  { f: S.s7.from - 8, src: 'swoosh-quick', v: 0.45, vv: 0.3 },
  { f: at('s7', 2.6), src: 'data-scan', v: 0.2, vv: 0.1, d: 60 },
  { f: atb('s7', 4.95) + 2, src: 'hit-blow', v: 0.55, vv: 0.3 },
  { f: S.s7.from + vb('s7', 9.7), src: 'hit-blow', v: 0.5, vv: 0.32 },
  { f: S.s7.from + vb('s7', 10.95), src: 'hit-blow', v: 0.5, vv: 0.32 },
  ...[0, 1, 2, 3].map((i) => ({ f: at('s7', 13.95) + i * lb('s7', 0.5), src: 'typewriter-hit-soft', v: 0.45, vv: 0.25 })),
  { f: atb('s7', 16.5), src: 'pop', v: 0.4 },
  { f: atb('s7', 17.99) + 14, src: 'lock-quick', v: 0.4, vv: 0.2 },
  // s8
  { f: S.s8.from - 8, src: 'whoosh-fast', v: 0.4, vv: 0.28, d: 40 },
  { f: S.s8.from, src: 'impact-deep-whoosh', v: 0.4, vv: 0.3, d: 70 },
  { f: atb('s8', 2.04) + 8, src: 'clock-knob-spin', v: 0.55, vv: 0.35 },
  { f: atb('s8', 6.0), src: 'sweep-short', v: 0.35 },
  { f: atb('s8', 8.23), src: 'sweep-short', v: 0.35 },
  { f: atb('s8', 11.44), src: 'sweep-short', v: 0.35 },
  ...[0, 1, 2, 3, 4].map((i) => ({ f: S.s8.from + vb('s8', 13.6) + lb('s8', i * 0.5), src: 'pop', v: 0.4, vv: 0.25 })),
  { f: atb('s8', 17.58) + 6, src: 'shimmer-sparkle-sweep', v: 0.4, vv: 0.22, d: 70 },
  // s9
  { f: S.s9.from - 8, src: 'swoosh-quick', v: 0.45, vv: 0.3 },
  ...[0, 1, 2].map((i) => ({ f: S.s9.from + vb('s9', 1.3) + lb('s9', i * 0.5) + 8, src: 'hit-weak', v: 0.5, vv: 0.3 })),
  { f: atb('s9', 2.87) - 6, src: 'sweep-short', v: 0.35 },
  { f: atb('s9', 4.9), src: 'pop', v: 0.35 },
  { f: atb('s9', 6.8), src: 'pop', v: 0.35 },
  { f: atb('s9', 8.2), src: 'switch-tap', v: 0.3 },
  { f: atb('s9', 8.9), src: 'pop', v: 0.35 },
  // s10
  { f: S.s10.from - 8, src: 'swoosh-quick', v: 0.45, vv: 0.3 },
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ f: S.s10.from + 6 + i * 3, src: 'paper-move-quick', v: 0.28, vv: 0.2 })),
  { f: S.s10.from + 30, src: 'bass-hit-short', v: 0.4, vv: 0.3 },
  { f: S.s10.from + 44, src: 'sparkle', v: 0.35, vv: 0.2, d: 90 },
];

// Measured on the first render: the encoded audio sits about 43 ms behind the picture (voice clips, by
// cross-correlation) and the music about 60 ms behind the beat grid. One frame early for voice and SFX and
// two for the music puts every sound within about 10 ms of its frame.
const AUDIO_ADVANCE = 1;
const MUSIC_ADVANCE = 2;

// ---------------------------------------------------------------- music level
// Without voice: a bed, lifted on the intro, the three payoffs and the end card.
// With voice: about 13 dB under her while she speaks (250 ms ramps), back up in the gaps.
const BED = 0.3;
const SWELLS: [number, number, number][] = [
  // [from, to, level]
  [0, S.intro.to + 20, 0.56],
  [S.s4.from + lb('s4', 32) - 4, S.s4.from + lb('s4', 32) + 120, 0.46],
  [S.s6.from + vb('s6', 11.1, 1) - 4, S.s6.to, 0.46],
  [S.s8.from - 4, S.s8.from + 70, 0.46],
  [S.s10.from, TOTAL_FRAMES, 0.56],
];
const ramp = (f: number, a: number, b: number, n = 15) =>
  Math.min(interpolate(f, [a - n, a], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), interpolate(f, [b, b + n], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
const voDur = (file: string, set?: string) => (set ? VO_DUR[set]?.[file] : undefined) ?? VO.find((v) => v.file === file)!.dur;
const speech = (set?: string) => VO.map((v) => [voStart(v.key), voStart(v.key) + Math.round(voDur(v.file, set) * FPS)] as [number, number]);
const SPEECH: Record<string, [number, number][]> = { '': speech(), yu: speech('yu') };
export const musicLevel = (f: number, voice: boolean, set?: string) => {
  let lvl = BED;
  for (const [a, b, l] of SWELLS) lvl = Math.max(lvl, BED + (l - BED) * ramp(f, a, b));
  if (voice) {
    let talk = 0;
    for (const [a, b] of SPEECH[set ?? ''] ?? SPEECH['']) talk = Math.max(talk, ramp(f, a - 3, b + 3, 8));
    // Yu's phone recording is softer-edged than the TTS voice, so the music sits about 3 dB lower under it
    // and about 1.5 dB lower in the gaps (Yu asked for this, 10 Dec).
    const own = set === 'yu';
    const gap = Math.min(lvl, own ? 0.35 : 0.42);
    lvl = gap + ((own ? 0.074 : 0.105) - gap) * talk;
  }
  const fadeOut = interpolate(f, [TOTAL_FRAMES - 36, TOTAL_FRAMES - 2], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fadeIn = interpolate(f, [0, 8], [0, 1], { extrapolateRight: 'clamp' });
  return lvl * fadeOut * fadeIn;
};

// voiceSet picks the narration: none = the Sulafat clips (audio/vo), 'yu' = Yu's own recording (audio/vo-yu).
export const Main: React.FC<{ bgm?: boolean; voice?: boolean; chip?: boolean; voiceSet?: 'yu' }> = ({ bgm = true, voice = false, chip = true, voiceSet }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      {SECTIONS.map(({ key, C: Comp, to }) => (
        <Sequence key={key} from={SHOTS[key].from} durationInFrames={SHOTS[to ?? key].to - SHOTS[key].from} name={key}>
          <Comp />
        </Sequence>
      ))}
      {chip
        ? CHAPTERS.map((c) => (
            <ChapterTag key={c.key} n={c.n} title={c.title} from={SHOTS[c.key].from} to={SHOTS[c.key].to} onDark={c.key === 's4' || c.key === 's8'} hide={CHIP_HIDE} />
          ))
        : null}
      {WIPES.map((w, i) => (
        <Wipe key={i} at={w.at} color={w.color} dir={w.dir} />
      ))}
      <Finish />

      {bgm
        ? MUSIC.map(([filmBeat, srcBeat], i) => {
            const from = bf(filmBeat);
            const last = i + 1 === MUSIC.length;
            const to = last ? TOTAL_FRAMES : bf(MUSIC[i + 1][0]);
            const len = to - from + (last ? 0 : 2); // 2-frame overlap so an edit never clicks or dips
            const xf = (f: number) => Math.min(1, i === 0 ? 1 : (f + 1) / 2, last ? 1 : (len - f) / 2);
            return (
              <Sequence key={`m${i}`} from={from} durationInFrames={len} name={`music ${i}`}>
                <Audio src={staticFile('audio/bgm.mp3')} startFrom={Math.round(srcSec(srcBeat) * FPS) + MUSIC_ADVANCE} volume={(f) => Math.max(0, musicLevel(f + from, voice, voiceSet) * xf(f))} />
              </Sequence>
            );
          })
        : null}
      {voice
        ? VO.map((v) => (
            <Sequence key={v.file} from={voStart(v.key) - AUDIO_ADVANCE} durationInFrames={Math.ceil(voDur(v.file, voiceSet) * FPS) + 6} name={`voice ${v.file}`}>
              <Audio src={staticFile(`audio/${voiceSet ? `vo-${voiceSet}` : 'vo'}/${v.file}.norm.wav`)} volume={1} />
            </Sequence>
          ))
        : null}
      {SFX.map((s, i) => (
        <Sequence key={`s${i}`} from={Math.max(0, Math.round(s.f) - AUDIO_ADVANCE)} durationInFrames={s.d ?? 60} name={s.src}>
          <Audio src={staticFile(`audio/sfx/${s.src}.mp3`)} volume={voice ? s.vv ?? s.v * 0.6 : s.v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
