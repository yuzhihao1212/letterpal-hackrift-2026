"use strict";

// Plays speech while it is still arriving. The server sends raw 16-bit mono PCM pieces as
// Gemini makes them; we schedule each piece back to back on one shared AudioContext, so the
// first words play after a few seconds instead of after the whole recording is made.
// One playback at a time: starting a new one stops the last.
const Player = (() => {
  const BATCH_SECONDS = 0.25; // gather this much before scheduling, to avoid tiny gaps
  const LEAD_SECONDS = 0.08; // schedule slightly ahead of "now"
  const QUIET_WINDOW = 0.02; // seconds per loudness reading when looking for pauses
  const QUIET_LEVEL = 0.0092; // RMS under this is a pause (300 of 32768 in 16-bit audio)
  const QUIET_MIN = 0.28; // shorter quiet is a breath inside a sentence, not a pause between lines
  let ctx = null;
  let current = null;

  function context() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    return ctx;
  }

  // Call inside a tap: phones only let audio start from a user gesture. Once running, the
  // context can play later (an answer that arrives after the tap) without another tap.
  function unlock() {
    // iPhone: without this, Web Audio stays silent while the ring/silent switch is on (Safari 16.4+).
    if (navigator.audioSession) { try { navigator.audioSession.type = "playback"; } catch {} }
    const c = context();
    if (c.state !== "running") c.resume();
    const s = c.createBufferSource();
    s.buffer = c.createBuffer(1, 1, c.sampleRate);
    s.connect(c.destination);
    s.start(0);
    primeSpeech();
  }

  // Speed for every playback: 0.85 when the senior turns on "Slower" (app.js keeps the choice).
  let rate = 1;

  // The whole recording as a WAV file, for the <audio> element. An <audio> element keeps the
  // voice's pitch when it plays slower; Web Audio can't (a slower buffer sounds deeper).
  function wavUrl(pieces) {
    const sr = pieces[0].rate;
    const n = pieces.reduce((sum, p) => sum + p.samples.length, 0);
    const buf = new ArrayBuffer(44 + n * 2);
    const v = new DataView(buf);
    const tag = (at, str) => { for (let i = 0; i < str.length; i++) v.setUint8(at + i, str.charCodeAt(i)); };
    tag(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); tag(8, "WAVE");
    tag(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    tag(36, "data"); v.setUint32(40, n * 2, true);
    let at = 44;
    for (const p of pieces) {
      for (let i = 0; i < p.samples.length; i++, at += 2) {
        const x = Math.max(-1, Math.min(1, p.samples[i]));
        v.setInt16(at, x < 0 ? x * 0x8000 : x * 0x7fff, true);
      }
    }
    return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
  }

  // A playback: push() Float32 pieces, finish() when no more come. `done` resolves when the
  // last piece has played, with the pieces for replay (null if it was stopped early).
  // Two ways to play: Web Audio while pieces are still arriving, and an <audio> element once
  // they're all in (pitch kept when slower, exact position, easy to skip back). A playback
  // that starts with every piece in uses the element straight away; one that is streaming
  // moves to it on the first skip or speed change after the last piece arrives.
  function begin({ onBegin = () => {}, onStart = () => {}, onEnd = () => {} } = {}) {
    stopCurrent();
    const c = context();
    if (c.state !== "running") c.resume();
    const gain = c.createGain();
    gain.connect(c.destination);
    const pieces = [];
    const sources = new Set();
    let engine = null; // "wa" (Web Audio) or "el" (<audio> element)
    let started = false, finished = false, stopped = false, paused = false, resolve;
    let audio = null, url = null;
    // Web Audio timing: audio position pos0 plays at context time t0, at the current rate.
    let t0 = 0, pos0 = 0, at = 0, queued = 0, nextIdx = 0, nextOff = 0;
    const done = new Promise((r) => (resolve = r));

    const lengthOf = () => pieces.reduce((sum, p) => sum + p.samples.length / p.rate, 0);

    // The pauses in the audio received so far: the middle of each stretch of 0.28 s or more
    // under a low level, in audio seconds. Subtitles move to the next line at one of these.
    // Scanned once per piece, as pieces arrive.
    const quiet = [];
    let qPiece = 0, qTime = 0, qRun = 0;
    function quietSpots() {
      while (qPiece < pieces.length) {
        const p = pieces[qPiece++];
        const win = Math.max(1, Math.round(p.rate * QUIET_WINDOW));
        for (let i = 0; i < p.samples.length; i += win) {
          const end = Math.min(p.samples.length, i + win);
          let sum = 0;
          for (let j = i; j < end; j++) sum += p.samples[j] * p.samples[j];
          const dt = (end - i) / p.rate;
          if (Math.sqrt(sum / (end - i)) < QUIET_LEVEL) qRun += dt;
          else { if (qRun >= QUIET_MIN) quiet.push(qTime - qRun / 2); qRun = 0; }
          qTime += dt;
        }
      }
      return quiet;
    }
    const begun = () => { if (!started) { started = true; onStart(); } };

    function release() {
      if (audio) { audio.pause(); audio.removeAttribute("src"); audio.load(); audio = null; }
      if (url) { URL.revokeObjectURL(url); url = null; }
      gain.disconnect();
    }

    function settle(complete) {
      if (stopped) return;
      stopped = true;
      release();
      resolve(complete ? pieces : null);
      if (current === h) current = null;
      onEnd(complete);
    }

    function clearWa() {
      const old = [...sources];
      sources.clear();
      old.forEach((s) => { try { s.stop(); } catch {} });
    }

    function schedule(samples, sr) {
      const buf = c.createBuffer(1, samples.length, sr);
      buf.copyToChannel ? buf.copyToChannel(samples, 0) : buf.getChannelData(0).set(samples);
      const src = c.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = rate;
      src.connect(gain);
      const late = c.currentTime + LEAD_SECONDS - at;
      if (late > 0) { at += late; t0 += late; } // a gap while waiting for the next piece
      src.start(at);
      at += buf.duration / rate;
      queued += buf.duration;
      sources.add(src);
      src.onended = () => {
        if (!sources.delete(src)) return; // stopped by a skip or a speed change
        if (finished && !sources.size && engine === "wa") settle(true);
      };
      begun();
    }

    function pump() {
      while (nextIdx < pieces.length) {
        const p = pieces[nextIdx++];
        const from = Math.floor(nextOff * p.rate);
        nextOff = 0;
        if (from < p.samples.length) schedule(from ? p.samples.subarray(from) : p.samples, p.rate);
      }
    }

    function startWa(from) {
      clearWa();
      engine = "wa";
      let skip = from, i = 0;
      while (i < pieces.length && skip >= pieces[i].samples.length / pieces[i].rate) { skip -= pieces[i].samples.length / pieces[i].rate; i++; }
      nextIdx = i; nextOff = skip;
      t0 = at = c.currentTime + LEAD_SECONDS;
      pos0 = queued = from;
      pump();
      if (finished && !sources.size) settle(true);
    }

    function startEl(from) {
      clearWa();
      if (c.state === "suspended") c.resume(); // Web Audio was paused; it isn't in use now
      engine = "el";
      if (!audio) {
        url = wavUrl(pieces);
        audio = new Audio(url);
        audio.preservesPitch = true;
        audio.addEventListener("playing", begun);
        audio.addEventListener("ended", () => settle(true));
      }
      audio.playbackRate = rate;
      audio.currentTime = from;
      if (!paused) audio.play().catch(() => { if (!stopped && engine === "el") { engine = null; startWa(from); } });
    }

    const h = {
      push(samples, sr) {
        if (stopped || !samples.length) return;
        pieces.push({ samples, rate: sr });
        if (engine === null) startWa(0);
        else if (engine === "wa") pump();
      },
      finish() {
        finished = true;
        if (engine === "wa" && !sources.size && !stopped) settle(started);
        if (engine === null && !stopped) settle(false);
      },
      // Every piece at once (a whole file, or a stream that finished before Listen was tapped).
      load(all) {
        if (stopped) return;
        all.forEach((p) => { if (p.samples.length) pieces.push({ samples: p.samples, rate: p.rate }); });
        finished = true;
        if (!pieces.length) { settle(false); return; }
        startEl(0);
      },
      stop() {
        if (stopped) return;
        clearWa();
        if (c.state === "suspended") c.resume();
        stopped = true;
        release();
        resolve(null);
        if (current === h) current = null;
        onEnd(false);
      },
      pause() {
        paused = true;
        if (engine === "el") audio.pause(); else c.suspend();
      },
      resume() {
        paused = false;
        if (engine === "el") audio.play().catch(() => {}); else c.resume();
      },
      // Skip by `delta` seconds (negative goes back).
      skip(delta) {
        if (stopped || !started) return;
        const to = Math.max(0, Math.min(lengthOf() - 0.05, h.position + delta));
        if (finished) startEl(to); else startWa(to);
      },
      // Apply a new speed now, from where it has got to.
      retime() {
        if (stopped || !started) return;
        if (engine === "el") { audio.playbackRate = rate; return; }
        const from = h.position;
        if (finished) startEl(from); else startWa(from);
      },
      get position() {
        if (engine === "el") return audio.currentTime;
        if (engine !== "wa") return 0;
        return Math.max(pos0, Math.min(queued, pos0 + (c.currentTime - t0) * rate));
      },
      get length() { return lengthOf(); },
      quietSpots,
      get complete() { return finished; },
      get paused() { return paused; },
      get started() { return started; },
      get stopped() { return stopped; },
      done,
    };
    current = h;
    onBegin(h);
    return h;
  }

  function stopCurrent() {
    if (current) current.stop();
  }

  function toFloat(bytes) {
    const ints = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.length / 2);
    const out = new Float32Array(ints.length);
    for (let i = 0; i < ints.length; i++) out[i] = ints[i] / 0x8000;
    return out;
  }

  // POST `path` and keep the PCM pieces as they arrive. Playback can follow a feed from its
  // start at any time, so a feed made early (when the explanation appears) makes Listen instant.
  // Downloading keeps the request open, so Cloud Run keeps working on it.
  function feed(path) {
    const f = { pieces: [], done: false, error: null, listeners: new Set() };
    const emit = () => f.listeners.forEach((cb) => cb());
    (async () => {
      try {
        const res = await fetch(path, { method: "POST", headers });
        if (!res.ok || !res.body) {
          let detail = "Something went wrong. Try again.";
          try { detail = (await res.json()).detail || detail; } catch {}
          const err = new Error(detail);
          err.status = res.status;
          throw err;
        }
        const rate = Number(res.headers.get("X-Sample-Rate")) || 24000;
        const batch = Math.round(rate * BATCH_SECONDS) * 2;
        const reader = res.body.getReader();
        let pending = new Uint8Array(0);
        const flush = (all) => {
          const n = pending.length - (pending.length % 2);
          if (!n || (!all && n < batch)) return;
          f.pieces.push({ samples: toFloat(pending.slice(0, n)), rate });
          pending = pending.slice(n);
          emit();
        };
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          const next = new Uint8Array(pending.length + value.length);
          next.set(pending);
          next.set(value, pending.length);
          pending = next;
          flush(false);
        }
        flush(true);
      } catch (e) {
        f.error = e;
      }
      f.done = true;
      emit();
    })();
    return f;
  }

  // Play a feed from its start and follow it to the end. Rejects if it fails before any sound;
  // a feed cut short after sound has started just ends early. Resolves true if played to the end.
  function follow(f, hooks) {
    return new Promise((resolve, reject) => {
      const h = begin(hooks);
      h.done.then((pieces) => resolve(!!pieces));
      if (f.done && !f.error) { h.load(f.pieces); return; } // all in already: play it on the <audio> element
      let at = 0;
      const step = () => {
        if (h.stopped) { f.listeners.delete(step); return; }
        while (at < f.pieces.length) { const p = f.pieces[at++]; h.push(p.samples, p.rate); }
        if (!f.done) return;
        f.listeners.delete(step);
        if (f.error && !h.started) { reject(f.error); h.stop(); return; }
        h.finish();
      };
      f.listeners.add(step);
      step();
    });
  }

  // Play a whole decoded file (the fallback when streaming fails).
  function replay(pieces, hooks) {
    const h = begin(hooks);
    pieces.forEach((p) => h.push(p.samples, p.rate));
    h.finish();
    return h.done;
  }

  async function playBlob(blob, hooks) {
    const decoded = await context().decodeAudioData(await blob.arrayBuffer());
    return replay([{ samples: decoded.getChannelData(0), rate: decoded.sampleRate }], hooks);
  }

  // ---- The phone's own voice: the backup when Gemini's speech can't be had ----
  // Only a voice for the text's own language is used (never Chinese read by an English voice).
  // Mandarin voices come before Cantonese (zh-HK), since the text is written Mandarin.
  const VOICE_ORDER = { zh: ["zh-sg", "zh-cn", "zh-tw", "zh"], en: ["en-sg", "en-gb", "en-us", "en"],
                        ms: ["ms-sg", "ms-my", "ms"], ta: ["ta-sg", "ta-in", "ta"] };
  const synth = typeof speechSynthesis !== "undefined" ? speechSynthesis : null;

  async function voiceFor(lang) {
    if (!synth) return null;
    let voices = synth.getVoices();
    if (!voices.length) { // Chrome fills the list a moment after the page loads
      await new Promise((r) => { synth.addEventListener("voiceschanged", r, { once: true }); setTimeout(r, 800); });
      voices = synth.getVoices();
    }
    const norm = (v) => v.lang.toLowerCase().replace("_", "-");
    for (const want of VOICE_ORDER[lang] || [lang]) {
      const v = voices.find((x) => norm(x) === want) || voices.find((x) => norm(x).startsWith(want + "-") && norm(x) !== "zh-hk");
      if (v) return v;
    }
    return voices.find((x) => norm(x).startsWith(lang)) || null;
  }

  // iPhone only lets speech start from a tap; call this inside the tap, before any waiting.
  let primed = false;
  function primeSpeech() {
    if (!synth || primed) return;
    primed = true;
    const u = new SpeechSynthesisUtterance("");
    u.volume = 0;
    synth.speak(u);
  }

  // Speak `text` with the phone's voice. Rejects before any sound if there's no voice for `lang`.
  // Sentence by sentence, because some browsers stop one long utterance after about 15 s.
  async function speakText(text, lang, { onBegin = () => {}, onStart = () => {}, onEnd = () => {} } = {}) {
    const voice = await voiceFor(lang);
    if (!voice) throw new Error("no phone voice for " + lang);
    stopCurrent();
    synth.cancel();
    const parts = cues(text);
    let started = false, stopped = false, paused = false, part = 0, resolve, reject;
    const done = new Promise((res, rej) => { resolve = res; reject = rej; });
    const end = (complete) => {
      if (stopped) return;
      stopped = true;
      if (current === h) current = null;
      onEnd(complete);
      resolve(complete);
    };
    const h = {
      voice: "phone",
      push() {}, finish() {}, load() {}, skip() {}, retime() {},
      stop() { if (stopped) return; synth.cancel(); end(false); },
      pause() { paused = true; synth.pause(); },
      resume() { paused = false; synth.resume(); },
      get position() { return 0; },
      get length() { return 0; },
      get part() { return part; }, // the line being said: exact, since each line is its own utterance
      get complete() { return true; },
      get paused() { return paused; },
      get started() { return started; },
      get stopped() { return stopped; },
      done,
    };
    parts.forEach((line, i) => {
      const u = new SpeechSynthesisUtterance(line);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = rate;
      u.onstart = () => { part = i; if (i === 0) { started = true; onStart(); } };
      if (i === parts.length - 1) u.onend = () => end(true);
      u.onerror = (e) => {
        if (stopped || e.error === "interrupted" || e.error === "canceled") return;
        if (!started) { stopped = true; if (current === h) current = null; reject(new Error(e.error)); return; }
        end(false);
      };
      synth.speak(u);
    });
    current = h;
    onBegin(h);
    return done;
  }

  // ---- Subtitles: the lines of the text, and which one the voice is on ----
  // Lines are sentences; a long one is cut after its commas, then (no commas left) between words
  // into even pieces, so a line fits about two rows on a 375 px phone at the normal size.
  // A full stop splits only before a space, so "$1,240.50" and "S$860.00" stay whole; 。！？
  // split anywhere. Same rules for English, Malay, Tamil (Latin punctuation) and Chinese; only
  // the length differs, since a Chinese character or a Tamil letter is wider than a Latin one.
  const CJK = /[㐀-鿿]/;
  const TAMIL = /[஀-௿]/;
  const lineMax = (s) => (CJK.test(s) ? 26 : TAMIL.test(s) ? 34 : 70);
  function byWords(s, max) {
    const n = Math.ceil(s.length / max), target = s.length / n;
    const out = [];
    let cur = "";
    for (const w of s.split(/\s+/)) {
      if (cur && (cur.length + 1 + w.length > max || cur.length >= target)) { out.push(cur); cur = w; }
      else cur = cur ? cur + " " + w : w;
    }
    if (cur) out.push(cur);
    return out;
  }
  function cues(text) {
    const out = [];
    for (const s of String(text || "").split(/(?<=[。！？])|(?<=[.!?])\s+(?=\S)/).map((x) => x.trim()).filter(Boolean)) {
      const wide = CJK.test(s);
      const max = lineMax(s);
      if (s.length <= max) { out.push(s); continue; }
      const parts = [];
      let line = "";
      for (const bit of s.split(wide ? /(?<=[，；])/ : /(?<=[,;])\s+/).filter(Boolean)) {
        if (line && line.length + bit.length > max) { parts.push(line); line = ""; }
        line = line ? line + (wide ? "" : " ") + bit : bit;
      }
      if (line) parts.push(line);
      for (const p of parts) out.push(...(!wide && p.length > max ? byWords(p, max) : [p]));
    }
    // A scrap of a few letters would flash by; it joins the line after it.
    for (let i = out.length - 2; i >= 0; i--) {
      if (!CJK.test(out[i]) && out[i].length < 8) out.splice(i, 2, out[i] + " " + out[i + 1]);
    }
    return out;
  }

  // Gemini's voice says when nothing is spoken, not when each word is, so a line's share of the
  // recording is guessed from its length: a Chinese character takes 1.8 Latin letters' time, a
  // digit 4 (numbers are read out in words), and each line adds 6 for the pause after it.
  // Fitted to the saved English and Chinese recordings, where 34 line changes landed a median
  // 0.4 s from the voice's real pause (mean 0.7 s, worst 7 s, where a pause wasn't heard).
  // Each change then moves to the real pause nearest the guess, if one is within 1.5 s.
  // Until the whole recording has arrived its length is guessed too, from these speaking rates
  // (weight per second; en and zh measured, ms and ta assumed until recordings exist).
  const SPEAK_RATE = { en: 14.5, zh: 10, ms: 14, ta: 12 };
  const SNAP_SECONDS = 1.5;
  function cueWeight(line) {
    let w = 6;
    for (const ch of line) w += /\d/.test(ch) ? 4 : CJK.test(ch) ? 1.8 : /\s/.test(ch) ? 0 : 1;
    return w;
  }
  function cueAt(h, lines, lang, weights = lines.map(cueWeight)) {
    if (!h || lines.length < 2) return 0;
    if (typeof h.part === "number") return Math.min(h.part, lines.length - 1);
    const total = weights.reduce((a, b) => a + b, 0);
    const length = h.complete && h.length > 0 ? h.length : Math.max(h.length, total / (SPEAK_RATE[String(lang || "").slice(0, 2).toLowerCase()] || 13));
    const quiet = h.quietSpots ? h.quietSpots() : [];
    const pos = h.position;
    let acc = 0, prev = 0;
    for (let i = 0; i < lines.length - 1; i++) {
      acc += weights[i];
      let edge = (acc / total) * length;
      let best = null;
      for (const q of quiet) {
        if (q > prev && Math.abs(q - edge) <= SNAP_SECONDS && (best === null || Math.abs(q - edge) < Math.abs(best - edge))) best = q;
      }
      if (best !== null) edge = best;
      if (pos < edge) return i;
      prev = edge;
    }
    return lines.length - 1;
  }

  // The app sets the link's key here; audio requests need it like any letter request.
  let headers = {};

  return {
    get headers() { return headers; },
    set headers(h) { headers = h || {}; },
    unlock, feed, follow, playBlob, stopCurrent, speakText, primeSpeech, cues, cueWeight, cueAt,
    get current() { return current; },
    get rate() { return rate; },
    set rate(r) { rate = r; if (current) current.retime(); },
  };
})();
