"use strict";

// Records a short spoken question and returns it as a 16 kHz mono WAV blob.
// Phones record WebM or MP4 by default, which Gemini doesn't take as audio input, so we
// capture raw samples with Web Audio and write the WAV ourselves. Nothing is kept after upload.
const Voice = (() => {
  const OUT_RATE = 16000;
  const MAX_SECONDS = 30;
  const MIN_SECONDS = 0.6;

  // iPhone Safari only records in a "play-and-record" session. The player sets "playback" so
  // speech plays with the silent switch on, so we switch for the recording and back after.
  function session(type) {
    if (navigator.audioSession) { try { navigator.audioSession.type = type; } catch {} }
  }

  // Call inside the tap, before anything else awaits: iPhone Safari only lets an AudioContext
  // run if it was made and resumed during the tap itself.
  async function start() {
    session("play-and-record");
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    ctx.resume().catch(() => {});
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
      });
    } catch (e) {
      ctx.close();
      session("playback");
      throw e;
    }
    const source = ctx.createMediaStreamSource(stream);
    const proc = ctx.createScriptProcessor(4096, 1, 1);
    const chunks = [];
    proc.onaudioprocess = (e) => chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
    source.connect(proc);
    proc.connect(ctx.destination);

    function release() {
      proc.disconnect();
      source.disconnect();
      stream.getTracks().forEach((tr) => tr.stop());
      ctx.close();
      session("playback");
    }
    return {
      stop() {
        release();
        const total = chunks.reduce((n, c) => n + c.length, 0);
        if (total < ctx.sampleRate * MIN_SECONDS) return null;
        return encode(chunks, total, ctx.sampleRate);
      },
      cancel: release,
    };
  }

  function encode(chunks, total, inRate) {
    const all = new Float32Array(total);
    let at = 0;
    for (const c of chunks) { all.set(c, at); at += c.length; }
    const ratio = inRate / OUT_RATE;
    const n = Math.floor(total / ratio);
    const view = new DataView(new ArrayBuffer(44 + n * 2));
    const str = (o, s) => [...s].forEach((ch, i) => view.setUint8(o + i, ch.charCodeAt(0)));
    str(0, "RIFF"); view.setUint32(4, 36 + n * 2, true); str(8, "WAVE");
    str(12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, OUT_RATE, true); view.setUint32(28, OUT_RATE * 2, true);
    view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    str(36, "data"); view.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) {
      // Average the input samples that fall into this output sample (simple low-pass).
      const from = Math.floor(i * ratio), to = Math.min(total, Math.floor((i + 1) * ratio));
      let sum = 0;
      for (let j = from; j < to; j++) sum += all[j];
      const v = Math.max(-1, Math.min(1, sum / Math.max(1, to - from)));
      view.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true);
    }
    return new Blob([view], { type: "audio/wav" });
  }

  return { start, MAX_SECONDS };
})();
