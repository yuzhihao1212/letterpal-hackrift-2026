/* Letterpal intro: 5 seconds, drawn on one canvas.
 *
 * Loose ink lines fly in and draw an envelope, the envelope turns out to be Pal,
 * then the wordmark lands and the tagline fades up.
 *
 * Every frame is a pure function of time, so render.py can step through it
 * frame by frame and get the same picture each run. Open intro.html in Chrome
 * to watch it loop; add ?t=1.4 to hold one moment.
 *
 * Seconds: 0.1 lines appear, 1.3 Pal, 1.8 "letterpal", 2.2 highlighter, 2.7 tagline, hold to 5.
 * The sound cues in sound.py use the same times; change them together.
 */
(() => {
  "use strict";

  const W = 1920, H = 1080, FPS = 30, DURATION = 5;
  // Brand tokens (docs/brand.md).
  const INK = "#15150f", PAPER = "#f3f1ea", HL = "#ffd60a", MUTED = "#4a4942";
  const ROUND = '"LP Rounded", ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
  const SERIF = '"Iowan Old Style", Georgia, serif';
  const SUBSAMPLES = 16, SHUTTER = 0.55; // motion blur: 16 draws across about half a frame
  const LEAN = -0.17; // the loose lines start out leaning like rain

  // ---------- small helpers ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const outCubic = (p) => 1 - Math.pow(1 - p, 3);
  const inOutCubic = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const outExpo = (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));
  const outBack = (p) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rgba = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  };
  function vignette(ctx, strength, colour = "#000000") {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 1.08);
    g.addColorStop(0, rgba(colour, 0));
    g.addColorStop(1, rgba(colour, strength));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // Text that lands on a beat: it drops in oversized and settles.
  function slam(ctx, text, x, y, font, colour, t, at, align = "center") {
    const p = (t - at) / 0.4;
    if (p <= 0) return;
    const e = outExpo(clamp(p)), s = 1 + 0.55 * (1 - e);
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.globalAlpha *= clamp(p * 3.5);
    ctx.font = font; ctx.textAlign = align; ctx.textBaseline = "alphabetic"; ctx.fillStyle = colour;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
  // Quieter text: it fades up a few pixels.
  function rise(ctx, text, x, y, font, colour, t, at, align = "center", alpha = 1) {
    const e = outCubic(prog(t, at, at + 0.35));
    if (e <= 0) return;
    ctx.save();
    ctx.globalAlpha *= e * alpha;
    ctx.font = font; ctx.textAlign = align; ctx.textBaseline = "alphabetic"; ctx.fillStyle = colour;
    ctx.fillText(text, x, y + 16 * (1 - e));
    ctx.restore();
  }

  // ---------- the film ----------
  const pal = new Image(); pal.src = "../../../web/brand/mascot-wave.svg"; // 140 x 112
  const NAME = (() => {
    const pw = 430, k = pw / 140, ox = W / 2 - pw / 2, oy = 500 - (pw * 112) / 140;
    const P = (x, y) => [ox + x * k, oy + y * k];
    const targets = [];
    const add = (pts) => { for (let i = 0; i < pts.length - 1; i++) targets.push({ ax: pts[i][0], ay: pts[i][1], bx: pts[i + 1][0], by: pts[i + 1][1] }); };
    // Pal's body (a rounded envelope), its flap and its glasses, from mascot-wave.svg
    const body = [], x0 = 20, y0 = 16, x1 = 120, y1 = 86, rr = 10;
    const line = (ax, ay, bx, by, n) => { for (let i = 0; i < n; i++) body.push(P(lerp(ax, bx, i / n), lerp(ay, by, i / n))); };
    const arc = (cx, cy, a0, n) => { for (let i = 0; i < n; i++) { const a = a0 + (Math.PI / 2) * (i / n); body.push(P(cx + rr * Math.cos(a), cy + rr * Math.sin(a))); } };
    line(x0 + rr, y0, x1 - rr, y0, 10); arc(x1 - rr, y0 + rr, -Math.PI / 2, 4);
    line(x1, y0 + rr, x1, y1 - rr, 6); arc(x1 - rr, y1 - rr, 0, 4);
    line(x1 - rr, y1, x0 + rr, y1, 10); arc(x0 + rr, y1 - rr, Math.PI / 2, 4);
    line(x0, y1 - rr, x0, y0 + rr, 6); arc(x0 + rr, y0 + rr, Math.PI, 4);
    body.push(body[0]); add(body);
    const flap = []; for (let i = 0; i <= 8; i++) flap.push(P(lerp(23, 70, i / 8), lerp(20, 54, i / 8)));
    for (let i = 1; i <= 8; i++) flap.push(P(lerp(70, 117, i / 8), lerp(54, 20, i / 8)));
    add(flap);
    for (const cx of [55, 85]) { const ring = []; for (let i = 0; i <= 14; i++) { const a = (i / 14) * 6.2832; ring.push(P(cx + 13 * Math.cos(a), 48 + 13 * Math.sin(a))); } add(ring); }
    const r = rng(77);
    const pairs = targets.map((tg, i) => {
      const side = r() < 0.5 ? -1 : 1;
      return {
        mx: W / 2 + side * (260 + r() * 640), my: 90 + r() * 820, ang: Math.atan2(1, LEAN) + (r() - 0.5) * 1.2, len: 70 + r() * 230,
        tmx: (tg.ax + tg.bx) / 2, tmy: (tg.ay + tg.by) / 2, tang: Math.atan2(tg.by - tg.ay, tg.bx - tg.ax), tlen: Math.hypot(tg.bx - tg.ax, tg.by - tg.ay),
        delay: 0.35 + 0.45 * (i / targets.length) + r() * 0.15, bulge: (r() - 0.5) * 0.5, appear: 0.3 + r() * 0.3,
      };
    });
    return { pairs, pw };
  })();

  function name(ctx, t) {
    const u = t + 0.2; // the scene's own clock starts a beat early, so the lines are moving almost at once
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    ctx.save();
    const drift = 1 + 0.02 * clamp(u / 5.2);
    ctx.translate(W / 2, H / 2); ctx.scale(drift, drift); ctx.translate(-W / 2, -H / 2);

    // loose ink lines fly in and draw the envelope
    const gone = prog(u, 1.55, 1.75);
    if (gone < 1) {
      ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = INK;
      for (const p of NAME.pairs) {
        const e = inOutCubic(prog(u, p.delay, p.delay + 0.55));
        let da = p.tang - p.ang;
        while (da > Math.PI / 2) da -= Math.PI;
        while (da < -Math.PI / 2) da += Math.PI;
        const ang = p.ang + da * e, len = lerp(p.len, p.tlen + 1.5, e);
        const dx = p.tmx - p.mx, dy = p.tmy - p.my, off = Math.sin(Math.PI * e) * p.bulge;
        const cx = lerp(p.mx, p.tmx, e) - dy * off, cy = lerp(p.my + 40 * u, p.tmy, e) + dx * off;
        ctx.globalAlpha = lerp(0.3 * prog(u, p.appear, p.appear + 0.3), 1, e) * (1 - gone);
        ctx.lineWidth = lerp(2, 13, e * e);
        const hx = (Math.cos(ang) * len) / 2, hy = (Math.sin(ang) * len) / 2;
        ctx.beginPath(); ctx.moveTo(cx - hx, cy - hy); ctx.lineTo(cx + hx, cy + hy); ctx.stroke();
      }
      ctx.restore();
    }
    // ...which turns out to be Pal
    const pop = prog(u, 1.5, 1.95);
    if (pop > 0 && pal.complete) {
      const s = lerp(0.9, 1, outBack(pop)), pw = NAME.pw, ph = (pw * 112) / 140;
      ctx.save();
      ctx.translate(W / 2, 500);
      ctx.rotate(Math.sin((u - 1.5) * 3.2) * 0.035 * Math.exp(-(u - 1.5) * 0.5));
      ctx.scale(s, s);
      ctx.globalAlpha = clamp(pop * 5);
      ctx.drawImage(pal, -pw / 2, -ph, pw, ph);
      ctx.restore();
    }

    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.font = `800 170px ${ROUND}`;
    const wordW = ctx.measureText("letterpal").width, y = 700;
    const mark = outCubic(prog(u, 2.4, 2.8));
    if (mark > 0) {
      // the highlighter runs under the name
      ctx.save();
      ctx.fillStyle = HL;
      ctx.translate(W / 2, y - 44); ctx.rotate(-0.012);
      const full = wordW + 90;
      ctx.beginPath();
      ctx.moveTo(-full / 2, -50); ctx.lineTo(-full / 2 + full * mark, -55); ctx.lineTo(-full / 2 + full * mark + 14, 52); ctx.lineTo(-full / 2 - 10, 57);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    slam(ctx, "letterpal", W / 2, y, `800 170px ${ROUND}`, INK, u, 2.0);
    rise(ctx, "So a letter becomes a to-do, not a worry.", W / 2, 835, `500 46px ${SERIF}`, MUTED, u, 2.9);
    ctx.restore();
    vignette(ctx, 0.14, "#2a2415");
  }

  // ---------- frames ----------
  const scratch = document.createElement("canvas");
  scratch.width = W; scratch.height = H;
  const sctx = scratch.getContext("2d");
  const main = document.getElementById("film").getContext("2d");

  function renderFrame(t) {
    for (let i = 0; i < SUBSAMPLES; i++) {
      const ts = clamp(t + ((i + 0.5) / SUBSAMPLES - 0.5) * (SHUTTER / FPS), 0, DURATION);
      sctx.save();
      sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.globalAlpha = 1;
      name(sctx, ts);
      sctx.restore();
      main.globalAlpha = 1 / (i + 1);
      main.drawImage(scratch, 0, 0);
    }
    main.globalAlpha = 1;
  }

  window.INTRO = { FPS, DURATION, W, H, renderFrame };
  window.introReady = Promise.all([
    document.fonts.load(`500 46px ${SERIF}`, "A"),
    document.fonts.load(`800 170px "LP Rounded"`, "letterpal"),
    pal.decode().catch(() => console.error("missing image", pal.src)),
  ]).then(() => {
    const hold = new URLSearchParams(location.search).get("t");
    if (hold !== null) { renderFrame(parseFloat(hold)); return; }
    if (new URLSearchParams(location.search).has("still")) return;
    const start = performance.now();
    const tick = () => { renderFrame(((performance.now() - start) / 1000) % DURATION); requestAnimationFrame(tick); };
    tick();
  });
})();
