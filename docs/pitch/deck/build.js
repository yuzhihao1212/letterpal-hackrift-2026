// Builds docs/pitch/letterpal-hackrift.pptx. Run from this folder after `npm install`:
//   node build.js
// `DECK_VARIANT=new node build.js` writes letterpal-hackrift-new.pptx instead: the same slides with
// a lit background, the key phrase of each title on the highlighter, and a yellow edge behind phones.
// Everything the variant changes sits behind `NEW`, so the original deck builds exactly as before.
// Screens come from `.venv/bin/python -m scripts.pitch_screens` (fake mode, no paid calls).
// Every number on a slide is checked against its source in docs/decision-log.md.

const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const sharp = require("sharp");
const QRCode = require("qrcode");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const Lu = require("react-icons/lu");

const ROOT = path.resolve(__dirname, "..", "..", "..");
const SCREENS = path.join(ROOT, "docs", "pitch", "screens");
const BRAND = path.join(ROOT, "web", "brand");
const NEW = process.env.DECK_VARIANT === "new";
// Slides 5 and 8 (10 Dec): the larger repeat-letter card with its "It Remembers" tag, and the tester stat tile.
// On in both decks; the old layouts stay behind the flag in case they are wanted back.
const LAYOUT2 = true;
const OUT = path.join(ROOT, "docs", "pitch", NEW ? "letterpal-hackrift-new.pptx" : "letterpal-hackrift.pptx");
const SKILL_THEME = process.env.APPLY_THEME; // path to the pptx skill's scripts/apply_theme.js
const LIVE = "https://letterpal-n64wsjkiaa-as.a.run.app";

// Brand tokens (docs/brand.md)
const INK = "15150F", MUTED = "4A4942", PAPER = "F3F1EA", WHITE = "FFFFFF", HL = "FFD60A";
const HL_SOFT = "FFF1A6", DANGER = "B3261E", DANGER_BG = "FBE9E7", DANGER_TEXT = "8A1C15", OK = "16704A", LINK = "1340A8";

const THEME = {
  name: "Letterpal",
  headFontFace: "Arial",
  bodyFontFace: "Arial",
  colors: {
    dk1: INK, lt1: WHITE, dk2: MUTED, lt2: PAPER,
    accent1: HL, accent2: DANGER, accent3: OK, accent4: LINK, accent5: HL_SOFT, accent6: DANGER_BG,
    hlink: LINK, folHlink: LINK,
  },
};

const W = 13.333, H = 7.5, M = 0.6;
const ZH_FONT = "PingFang SC", TA_FONT = "Tamil Sangam MN"; // PowerPoint falls back if missing

async function icon(name, color, px = 256) {
  const svg = renderToStaticMarkup(React.createElement(Lu[name], { color: "#" + color, size: px, strokeWidth: 2 }));
  const buf = await sharp(Buffer.from(svg)).resize(px, px).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

async function svgPng(file, widthPx) {
  const buf = await sharp(path.join(BRAND, file), { density: 400 }).resize({ width: widthPx }).png().toBuffer();
  const meta = await sharp(buf).metadata();
  return { data: "image/png;base64," + buf.toString("base64"), ratio: meta.height / meta.width };
}

// A phone screenshot with rounded corners, so it sits inside the ink bezel.
async function screen(file, crop) {
  let img = sharp(path.join(SCREENS, file));
  if (crop) img = img.extract(crop);
  const buf = await img.png().toBuffer();
  const { width, height } = await sharp(buf).metadata();
  const r = crop ? 24 : 64;
  const mask = Buffer.from(`<svg width="${width}" height="${height}"><rect width="${width}" height="${height}" rx="${r}" ry="${r}"/></svg>`);
  const out = await sharp(buf).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  return { data: "image/png;base64," + out.toString("base64"), ratio: height / width };
}

// Variant background: the page colour with a warm light from the top left and soft envelope
// outlines kept to the edges, as in the demo film. Fixed positions, so every build is the same.
async function bgArt(dark) {
  const w = 2667, h = 1500;
  const base = dark ? INK : PAPER;
  const shapes = [ // x, y, width, height, turn, yellow?
    [-140, -120, 560, 400, -8, 1], [2180, -160, 620, 440, 7, 1], [2330, 1130, 520, 380, -10, 1],
    [-180, 1150, 600, 420, 9, 1], [1040, -230, 480, 340, 4, 0], [1500, 1290, 520, 360, -5, 0],
    [2420, 520, 420, 300, 12, 0], [-230, 560, 400, 290, -12, 0],
  ].map(([x, y, sw, sh, r, y1]) => `<rect x="${x}" y="${y}" width="${sw}" height="${sh}" rx="64" fill="none"
      stroke="#${y1 ? HL : (dark ? WHITE : INK)}" stroke-width="${y1 ? 16 : 12}"
      stroke-opacity="${y1 ? (dark ? 0.2 : 0.34) : (dark ? 0.05 : 0.045)}"
      transform="rotate(${r} ${x + sw / 2} ${y + sh / 2})"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs>
      <radialGradient id="glow" cx="0.08" cy="0.0" r="0.9">
        <stop offset="0" stop-color="#${dark ? "5A4E12" : "FFE680"}" stop-opacity="${dark ? 0.55 : 0.5}"/>
        <stop offset="0.55" stop-color="#${dark ? "5A4E12" : "FFE680"}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="glow2" cx="1.0" cy="1.0" r="0.7">
        <stop offset="0" stop-color="#${dark ? "3A330E" : "FFF1A6"}" stop-opacity="${dark ? 0.5 : 0.55}"/>
        <stop offset="0.6" stop-color="#${dark ? "3A330E" : "FFF1A6"}" stop-opacity="0"/>
      </radialGradient>
      <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
    </defs>
    <rect width="${w}" height="${h}" fill="#${base}"/>
    <rect width="${w}" height="${h}" fill="url(#glow)"/>
    <rect width="${w}" height="${h}" fill="url(#glow2)"/>
    <g filter="url(#soft)">${shapes}</g>
  </svg>`;
  const buf = await sharp(Buffer.from(svg)).jpeg({ quality: 90 }).toBuffer();
  return "image/jpeg;base64," + buf.toString("base64");
}

async function main() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Yu ZhiHao";
  pres.title = "Letterpal · HackRift 2026";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;
  const BG = NEW ? { light: await bgArt(false), dark: await bgArt(true) } : null;

  // ---- Layouts -------------------------------------------------------------------------------
  pres.defineSlideMaster({
    title: "CONTENT",
    background: NEW ? { data: BG.light } : { color: C.background2 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: M, y: 0.42, w: W - 2 * M, h: 0.9,
        fontSize: 32, bold: true, color: C.text1, align: "left", valign: "top", margin: 0 }, text: "" } },
      { text: { text: "letterpal · HackRift 2026", options: { x: M, y: H - 0.48, w: 4, h: 0.3, fontSize: 10,
        color: C.text2, margin: 0 } } },
    ],
    slideNumber: { x: W - M - 0.5, y: H - 0.48, w: 0.5, h: 0.3, fontSize: 10, color: C.text2, align: "right" },
  });
  pres.defineSlideMaster({
    title: "DARK",
    background: NEW ? { data: BG.dark } : { color: C.text1 },
    objects: [],
  });

  // ---- Assets --------------------------------------------------------------------------------
  const S = {
    home: await screen("en-home.png"),
    hdb: await screen("en-hdb.png"),
    scam: await screen("en-scam.png"),
    helper: await screen("en-helper.png"),
    helperHdb: await screen("en-helper-hdb.png"),
    reminded: await screen("en-senior-reminded.png"),
    zh: await screen("zh-hdb.png"),
    zhLarge: await screen("zh-hdb-largest.png"),
    // The card a reminder gets: November's HDB notice, then December's, same reference (fake mode).
    repeat: await screen("en-repeat-card.png", { left: 0, top: 0, width: 716, height: 384 }),
    // The lines the amount and deadline came from, marked in yellow (no NRIC in the crop).
    letter: await screen("en-on-letter.png", { left: 40, top: 596, width: 700, height: 300 }),
  };
  const pal = await svgPng("pal.svg", 900);
  const stop = await svgPng("mascot-stop.svg", 700);
  const point = await svgPng("mascot-point.svg", 700);
  const markBuf = fs.readFileSync(path.join(BRAND, "icon-512.png"));
  const mark = "image/png;base64," + markBuf.toString("base64");
  const qr = "image/png;base64," + (await QRCode.toBuffer(LIVE, { margin: 1, width: 600,
    color: { dark: "#" + INK, light: "#" + WHITE } })).toString("base64");

  let n = 0;
  const id = (s) => `${s}-${++n}`;

  // Phone: ink bezel, screenshot inset.
  // `rot` tilts the phone (degrees); `edge` outlines the bezel so it shows on the dark slides.
  function phone(slide, img, x, y, h, opts = {}) {
    const w = h / img.ratio;
    const pad = 0.07;
    const rotate = opts.rot || 0;
    if (NEW) slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x - pad + 0.07, y: y - pad + 0.07, w: w + 2 * pad,
      h: h + 2 * pad, rotate, rectRadius: 0.22, fill: { color: C.accent1 }, line: { color: C.text1, width: 1.5 },
      objectName: id("Phone edge") });
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x - pad, y: y - pad, w: w + 2 * pad, h: h + 2 * pad, rotate,
      rectRadius: 0.22, fill: { color: C.text1 }, line: { color: opts.edge || C.text1, width: opts.edge ? 2 : 0 },
      objectName: id("Phone bezel") });
    slide.addImage({ data: img.data, x, y, w, h, rotate, objectName: id("Phone screen"), altText: "App screen" });
    return w + 2 * pad;
  }

  // Slide title. In the variant, `mark` (a phrase inside the title) sits on the highlighter.
  function title(slide, text, mark) {
    const at = NEW && mark ? text.indexOf(mark) : -1;
    if (at < 0) return slide.addText(text, { placeholder: "title" });
    const runs = [];
    if (at > 0) runs.push({ text: text.slice(0, at) });
    runs.push({ text: mark, options: { highlight: HL } });
    if (at + mark.length < text.length) runs.push({ text: text.slice(at + mark.length) });
    slide.addText(runs, { placeholder: "title" });
  }

  // Card with a hard ink offset (brand rule 8: depth is ink, never a blur).
  function card(slide, x, y, w, h, opts = {}) {
    const fill = opts.fill || C.background1;
    if (opts.stamp !== false) {
      const edge = opts.edge || C.text1;
      slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.06, y: y + 0.06, w, h, rectRadius: 0.14,
        fill: { color: edge }, line: { color: edge, width: 0 }, objectName: id("Card edge") });
    }
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.14, fill: { color: fill },
      line: { color: opts.line || C.text1, width: 1.5 }, objectName: id(opts.name || "Card") });
  }

  // Stat tile: label first, then the number, then the detail (the user's label-before-number rule).
  function stat(slide, x, y, w, h, label, value, detail, opts = {}) {
    card(slide, x, y, w, h, { name: "Stat tile", stamp: opts.stamp });
    slide.addText(label, { x: x + 0.25, y: y + 0.2, w: w - 0.5, h: 0.55, fontSize: 14, color: C.text2,
      valign: "top", margin: 0, isTextBox: true, objectName: id("Stat label") });
    slide.addText(value, { x: x + 0.25, y: y + (opts.vy || 0.72), w: w - 0.5, h: opts.vh || 0.85, fontSize: opts.size || 44,
      bold: true, color: opts.color || C.text1, valign: "middle", margin: 0, isTextBox: true, objectName: id("Stat value") });
    if (detail) slide.addText(detail, { x: x + 0.25, y: y + h - 0.62, w: w - 0.5, h: 0.45, fontSize: 11,
      color: C.text2, valign: "bottom", margin: 0, isTextBox: true, objectName: id("Stat detail") });
  }

  // Icon in a circle, then a bold line and a plain line.
  async function row(slide, x, y, w, iconName, head, body, opts = {}) {
    const d = 0.56;
    slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: opts.circle || C.background1 },
      line: { color: C.text1, width: 1.25 }, objectName: id("Icon circle") });
    slide.addImage({ data: await icon(iconName, opts.iconColor || INK), x: x + 0.13, y: y + 0.13, w: 0.3, h: 0.3,
      objectName: id("Icon") });
    slide.addText([
      { text: head, options: { bold: true, fontSize: 16, color: C.text1, breakLine: true } },
      { text: body, options: { fontSize: 14, color: C.text2 } },
    ], { x: x + d + 0.22, y: y - 0.04, w: w - d - 0.22, h: opts.h || 0.95, valign: "top", margin: 0,
      paraSpaceAfter: 2, isTextBox: true, objectName: id("Row text") });
  }

  // ---- 1. Title ------------------------------------------------------------------------------
  pres.addSection({ title: "Opening" });
  {
    // Paper, not the dark layout: the drawing has a transparent background and sits straight on the page.
    const s = pres.addSlide({ masterName: "DARK", sectionTitle: "Opening" });
    s.background = NEW ? { data: BG.light } : { color: PAPER };
    s.addImage({ data: mark, x: M, y: 0.6, w: 0.62, h: 0.62, objectName: "Letterpal mark" });
    s.addText("letterpal", { x: M + 0.8, y: 0.6, w: 3, h: 0.62, fontSize: 26, bold: true, color: C.text1,
      valign: "middle", margin: 0, isTextBox: true, objectName: "Wordmark" });
    // The tagline is a note from the family to her: greeting, the message on the highlighter, sign-off.
    s.addText("Dear Ma,", { x: M, y: 1.5, w: 6.0, h: 0.6, fontSize: 30, italic: true, color: MUTED,
      margin: 0, isTextBox: true, objectName: "Tagline greeting" });
    s.addShape(pres.shapes.RECTANGLE, { x: M - 0.08, y: 2.2, w: 5.55, h: 1.08, fill: { color: C.accent1 },
      line: { color: C.accent1, width: 0 }, objectName: "Highlighter" });
    s.addText("Don't Worry.", { x: M + 0.05, y: 2.18, w: 5.4, h: 1.1, fontSize: 64, bold: true, color: C.text1,
      valign: "middle", margin: 0, isTextBox: true, objectName: "Tagline message" });
    s.addText("Love, the Family.", { x: M, y: 3.43, w: 6.0, h: 0.6, fontSize: 30, italic: true, color: MUTED,
      margin: 0, isTextBox: true, objectName: "Tagline sign-off" });
    s.addText("Every letter explained. Every to-do shared.", { x: M, y: 4.15, w: 6.0, h: 0.4, fontSize: 18,
      color: C.text1, margin: 0, isTextBox: true, objectName: "Subtitle" });

    // Both images are trimmed to what's drawn, so placement doesn't depend on their transparent margins.
    const trimmed = async (file) => {
      const { data, info } = await sharp(file).trim().png().toBuffer({ resolveWithObject: true });
      return { data: "image/png;base64," + data.toString("base64"), aspect: info.width / info.height };
    };
    // Mdm Tan at home and Priya on the bus, joined by a dotted line: the landing page's family picture.
    const scene = await trimmed(path.join(ROOT, "docs", "pitch", "art", "family-link.png"));
    const sw = 4.3, sh = sw / scene.aspect;
    s.addImage({ data: scene.data, x: M - 0.1, y: H - sh - 0.05, w: sw, h: sh, objectName: "Mdm Tan and Priya",
      altText: "Drawing: Mdm Tan reads a letter on her phone at home while Priya, on a bus, gets it on hers" });
    // Her phone (English, largest text) in front of Priya's, in 3D: rendered by hero_phones.py.
    const phones = await trimmed(path.join(SCREENS, "hero-phones.png"));
    const ph = 6.3, pw = ph * phones.aspect;
    s.addImage({ data: phones.data, x: W - pw - 0.45, y: 0.3, w: pw, h: ph, objectName: "Two phones in 3D",
      altText: "Mdm Tan's phone showing the HDB letter in large English text, and Priya's phone showing the same task" });
    // Credit and the live link, quiet at the foot under the phones; the closing slide carries the QR.
    s.addText([
      { text: "letterpal-n64wsjkiaa-as.a.run.app", options: { breakLine: true } },
      { text: "Yu ZhiHao · solo entry · HackRift 2026" },
    ], { x: W - 5.6 - 0.45, y: 6.7, w: 5.6, h: 0.7, fontSize: 12, color: MUTED, align: "right", valign: "bottom",
      margin: 0, isTextBox: true, objectName: "Credit" });
    s.addNotes("Dear Ma, don't worry. Love, the family. That's the note Letterpal lets a family send. Mdm Tan is 78 and lives alone. A formal English letter from HDB arrived today; she reads Chinese, and her daughter-in-law Priya works full time. Letterpal turns that letter into plain words, out loud, and puts the to-do on Priya's phone too, so the two of them handle it together. Every letter explained, every to-do shared.");
  }

  // ---- 2. Problem ----------------------------------------------------------------------------
  pres.addSection({ title: "Problem" });
  {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Problem" });
    title(s, "One Letter Can Hide Help a Senior Could Get", "Hide Help");
    // Left: Mdm Tan, her HDB letter, and the help it mentions in small print.
    s.addText("Mdm Tan, 78, lives alone.", { x: M, y: 1.5, w: 4.2, h: 0.45, fontSize: 20, bold: true, color: C.text1,
      margin: 0, isTextBox: true, objectName: "Persona" });
    s.addText("Priya, her daughter-in-law, works full time.", { x: M, y: 1.95, w: 4.2, h: 0.35, fontSize: 13,
      color: C.text2, margin: 0, isTextBox: true, objectName: "Persona helper" });
    // The HDB letter, drawn: sender, grey text lines, the amount on the highlighter, and the help line
    // (quoted from the sample letter) outlined in green.
    const lx = M, ly = 2.5, lw = 4.1, lh = 2.45;
    card(s, lx, ly, lw, lh, { name: "HDB letter" });
    s.addText("Housing & Development Board", { x: lx + 0.25, y: ly + 0.2, w: lw - 0.5, h: 0.3, fontSize: 12, bold: true,
      color: C.text1, margin: 0, isTextBox: true, objectName: "Letter sender" });
    const bar = (y, w) => s.addShape(pres.shapes.RECTANGLE, { x: lx + 0.25, y, w, h: 0.07, fill: { color: "D9D6CC" },
      line: { color: "D9D6CC", width: 0 }, objectName: id("Letter line") });
    bar(ly + 0.6, 3.3); bar(ly + 0.77, 2.6);
    s.addShape(pres.shapes.RECTANGLE, { x: lx + 0.2, y: ly + 0.93, w: 3.15, h: 0.4, fill: { color: C.accent1 },
      line: { color: C.accent1, width: 0 }, objectName: "Letter highlight" });
    s.addText("Pay $1,240.50 by 19 Dec 2026", { x: lx + 0.27, y: ly + 0.93, w: 3.1, h: 0.4, fontSize: 14, bold: true,
      color: C.text1, valign: "middle", margin: 0, isTextBox: true, objectName: "Letter amount" });
    bar(ly + 1.47, 3.0);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: lx + 0.18, y: ly + 1.62, w: lw - 0.36, h: 0.48, rectRadius: 0.06,
      fill: { color: C.background1 }, line: { color: C.accent3, width: 1.5, dashType: "dash" }, objectName: "Help line outline" });
    s.addText("If you are facing financial difficulties, contact your HDB Branch about a repayment arrangement.",
      { x: lx + 0.27, y: ly + 1.62, w: lw - 0.54, h: 0.48, fontSize: 10, color: C.text2, valign: "middle", margin: 0,
        isTextBox: true, objectName: "Letter help line" });
    s.addText("In formal English. She reads Chinese.", { x: lx + 0.25, y: ly + lh - 0.3, w: lw - 0.5, h: 0.25,
      fontSize: 11, italic: true, color: C.text2, margin: 0, isTextBox: true, objectName: "Letter note" });
    // What the app suggests for this letter (samples/cache): HDB's own offer, and ComCare as "may help".
    const my = 5.15, mh = 1.05, OK_BG = "E8F3EC", OK_TEXT = "0F4F33";
    card(s, lx, my, lw, mh, { name: "Help she may miss", fill: OK_BG, line: C.accent3, edge: C.accent3 });
    s.addText([
      { text: "Help she may not know to ask for", options: { bold: true, fontSize: 11, breakLine: true } },
      { text: "A repayment plan from HDB", options: { fontSize: 13, breakLine: true } },
      { text: "ComCare from MSF may help", options: { fontSize: 13 } },
    ], { x: lx + 0.25, y: my + 0.1, w: lw - 1.3, h: mh - 0.2, color: OK_TEXT, valign: "middle", margin: 0,
      paraSpaceAfter: 1, isTextBox: true, objectName: "Help she may miss text" });
    s.addImage({ data: point.data, x: lx + lw - 0.95, y: my + (mh - 0.8 * point.ratio) / 2, w: 0.8,
      h: 0.8 * point.ratio, objectName: "Pal pointing at the help" });

    // Right: three figures, each with its own kind of chart.
    const x0 = M + 4.45, rw = W - M - x0, gap = 0.25, half = (rw - gap) / 2;
    // 87,000 as houses, one per 10,000 seniors; the ninth is cut to 70%.
    stat(s, x0, 1.5, rw, 1.75, "Seniors 65+ living alone", "87,000", null);
    const house = await icon("LuHouse", INK);
    const hs = 0.42, hg = 0.08, hx = x0 + 3.0, hy = 1.5 + 0.55;
    for (let i = 0; i < 8; i++) s.addImage({ data: house, x: hx + i * (hs + hg), y: hy, w: hs, h: hs, objectName: id("House") });
    const part = await sharp(Buffer.from(house.split(",")[1], "base64")).extract({ left: 0, top: 0, width: 179, height: 256 })
      .png().toBuffer();
    s.addImage({ data: "image/png;base64," + part.toString("base64"), x: hx + 8 * (hs + hg), y: hy, w: hs * 0.7, h: hs,
      objectName: "House, 70%" });
    s.addText("1 house = 10,000 seniors", { x: hx, y: hy + hs + 0.12, w: 4.3, h: 0.3, fontSize: 11, color: C.text2,
      margin: 0, isTextBox: true, objectName: "House key" });
    // Aid that needs an application, beside aid that needs one SMS link.
    const ty = 3.5, th = 2.65;
    stat(s, x0, ty, half, th, "Eligible for ComCare (needs an application) but don't apply", "4 in 5", null, { vy: 0.85 });
    const missOut = await icon("LuUserX", DANGER), applied = await icon("LuUserCheck", INK);
    for (let i = 0; i < 5; i++) s.addImage({ data: i < 4 ? missOut : applied, x: x0 + 0.25 + i * 0.62, y: ty + 1.85,
      w: 0.5, h: 0.5, objectName: id(i < 4 ? "Person who doesn't apply" : "Person who applies") });
    const dx = x0 + half + gap;
    stat(s, dx, ty, half, th, "CDC Vouchers (one SMS link) claimed, 2021–2025", "97.7%", null,
      { vy: 0.85, color: C.accent3 });
    s.addChart(pres.charts.DOUGHNUT, [{ name: "Claimed", labels: ["Claimed", "Not claimed"], values: [97.7, 2.3] }], {
      x: dx + 0.15, y: ty + 1.6, w: 0.95, h: 0.95, holeSize: 58, chartColors: [OK, "E4E1D8"], showLegend: false,
      showValue: false, showPercent: false, showLabel: false, showTitle: false, dataBorder: { pt: 0, color: "FFFFFF" },
      objectName: "CDC Vouchers claimed doughnut", altText: "97.7% of CDC Vouchers claimed" });
    s.addText("Average of seven tranches", { x: dx + 1.2, y: ty + 1.7, w: half - 1.4, h: 0.75, fontSize: 12,
      color: C.text2, valign: "middle", margin: 0, isTextBox: true, objectName: "CDC Vouchers note" });
    s.addText("Sources: MOH (Oct 2025, 2024 figure); SMU study of Singaporeans and PRs aged 50–70 (Feb 2026), ComCare Long Term Assistance, which names stigma as the main reason; MCCY (Mar 2026). The help line is from Letterpal's sample HDB letter.",
      { x: M, y: 6.42, w: W - 2 * M, h: 0.45, fontSize: 10, color: C.text2, margin: 0, valign: "top", isTextBox: true,
        objectName: "Sources" });
    s.addNotes("87,000 seniors live alone, with no one at home to read their mail. Mdm Tan's HDB letter asks for $1,240.50, but the same letter, in small print, says she can ask HDB for a repayment arrangement if money is tight. In formal English, she'll likely miss that. Help that needs an application often goes unclaimed: an SMU study found four in five people aged 50 to 70 who qualify for ComCare long-term aid don't apply, while 97.7% of CDC Vouchers, which take one SMS link, get claimed. The study points to stigma as the main reason; help that arrives privately, inside her own letter, may lower that barrier. That's our hypothesis, not a finding.");
  }

  // ---- 3. Solution ---------------------------------------------------------------------------
  pres.addSection({ title: "Solution" });
  {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Solution" });
    title(s, "Snap It, Hear It, Share It with Family", "Share It with Family");
    // One flow, left to right: the paper letter, her phone in Chinese, Priya's phone.
    const cy = 6.0;
    async function caption(cx, n, head, body) {
      const w = 3.4;
      s.addShape(pres.shapes.OVAL, { x: cx - w / 2, y: cy + 0.02, w: 0.36, h: 0.36, fill: { color: C.accent1 },
        line: { color: C.text1, width: 1.25 }, objectName: id("Step number") });
      s.addText(String(n), { x: cx - w / 2, y: cy + 0.02, w: 0.36, h: 0.36, fontSize: 13, bold: true, color: C.text1,
        align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: id("Step number text") });
      s.addText([
        { text: head, options: { bold: true, fontSize: 17, color: C.text1, breakLine: true } },
        { text: body, options: { fontSize: 13, color: C.text2 } },
      ], { x: cx - w / 2 + 0.48, y: cy - 0.02, w: w - 0.48, h: 0.8, valign: "top", margin: 0, isTextBox: true,
        objectName: id("Step caption") });
    }
    async function chip(x, y, text, ic, opts = {}) {
      const w = 0.62 + text.length * 0.095, h = 0.46;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.05, y: y + 0.05, w, h, rectRadius: 0.23,
        fill: { color: opts.edge || C.accent1 }, line: { color: opts.edge || C.accent1, width: 0 }, objectName: id("Chip edge") });
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.23, fill: { color: opts.fill || C.background1 },
        line: { color: C.text1, width: 1.5 }, objectName: id("Chip") });
      s.addImage({ data: await icon(ic, opts.ink || INK), x: x + 0.16, y: y + 0.115, w: 0.23, h: 0.23, objectName: id("Chip icon") });
      s.addText(text, { x: x + 0.46, y, w: w - 0.52, h, fontSize: 12.5, bold: true, color: opts.color || C.text1,
        valign: "middle", margin: 0, isTextBox: true, objectName: id("Chip text") });
    }

    // 1. The sample HDB letter: the synthetic NRIC whited out, the amount line on the highlighter.
    const letterImg = await sharp(path.join(ROOT, "samples", "letter-1-hdb-arrears.png"))
      .composite([
        { input: Buffer.from('<svg width="1700" height="1300"><rect x="120" y="350" width="330" height="55" fill="#fff"/></svg>'), top: 0, left: 0 },
        { input: Buffer.from('<svg width="1700" height="1300"><rect x="658" y="900" width="430" height="56" fill="#FFD60A"/></svg>'), top: 0, left: 0, blend: "multiply" },
      ])
      .extract({ left: 0, top: 0, width: 1700, height: 1300 }).png().toBuffer();
    const lw = 3.55, lh = lw * 1300 / 1700, lx = M + 0.1, ly = 2.15, rot = -3;
    s.addShape(pres.shapes.RECTANGLE, { x: lx + 0.07, y: ly + 0.07, w: lw, h: lh, rotate: rot, fill: { color: C.text1 },
      line: { color: C.text1, width: 0 }, objectName: "Letter edge" });
    s.addShape(pres.shapes.RECTANGLE, { x: lx, y: ly, w: lw, h: lh, rotate: rot, fill: { color: C.background1 },
      line: { color: C.text1, width: 1.5 }, objectName: "Letter paper" });
    s.addImage({ data: "image/png;base64," + letterImg.toString("base64"), x: lx + 0.04, y: ly + 0.04, w: lw - 0.08,
      h: lh - 0.08, rotate: rot, objectName: "HDB letter",
      altText: "The sample HDB arrears letter in English, with the amount and due date highlighted" });
    await caption(lx + lw / 2, 1, "Snap the letter", "A photo, file or SMS. Never saved.");
    s.addImage({ data: await icon("LuArrowRight", INK), x: lx + lw + 0.3, y: 3.45, w: 0.55, h: 0.55, objectName: "Arrow" });

    // 2. Her phone, in Chinese; chips for listening and asking by voice.
    const ph = 4.4, py = 1.45, p2x = 5.6;
    const p2w = phone(s, S.zh, p2x, py, ph);
    await chip(p2x - 0.75, 4.55, "Reads it aloud", "LuVolume2", { fill: C.text1, ink: WHITE, color: C.background1 });
    await chip(p2x + p2w - 0.55, 2.05, '"Can I pay in parts?"', "LuMic");
    await caption(p2x + p2w / 2 - 0.07, 2, "She hears it in Chinese", "Read aloud. She asks by voice.");

    // 3. Priya's phone: the same HDB task. The dotted yellow line is the cover drawing's.
    const p3x = 9.9;
    s.addShape(pres.shapes.LINE, { x: p2x + p2w + 0.05, y: 3.75, w: p3x - p2x - p2w - 0.3, h: 0,
      line: { color: C.accent1, width: 5, dashType: "sysDot" }, objectName: "Dotted line between phones" });
    const p3w = phone(s, S.helperHdb, p3x, py, ph);
    await chip(p3x + p3w - 1.15, 3.5, "Priya is on it", "LuHand");
    await caption(p3x + p3w / 2 - 0.07, 3, "Priya takes it on", "Same steps, on her own phone.");
    s.addNotes("Three steps. Snap: Mdm Tan photographs the HDB letter, or picks a photo, a file or an SMS; the photo is never saved. Hear: the answer comes back in Chinese, what to do, how much and by when, and Listen reads it out. She can ask out loud, like \"Can I pay in parts?\", and it answers only from her letter. Share: her family circle sees it, so the same task appears on Priya's phone, and Priya taps I'll do it so Mdm Tan sees she's on it. That third step is what a scanning or translate app doesn't do.");
  }

  // ---- 4. Family -----------------------------------------------------------------------------
  {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Solution" });
    title(s, "Her Family Circle, from Letter to Paid", "Letter to Paid");
    // One HDB bill along a timeline. Each step carries a real piece of the app, cut from the
    // fake-mode screens (scripts/pitch_screens.py).
    // All pieces at one scale (265 px per inch), so the app's text is the same size in each.
    const cut = async (file, [x0, y0, x1, y1], blank) => {
      let img = sharp(path.join(SCREENS, file)).extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 });
      if (blank) {
        const [bx, by, bw, bh] = blank;
        img = sharp(await img.png().toBuffer()).composite([{ input: Buffer.from(
          `<svg width="${x1 - x0}" height="${y1 - y0}"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#fff"/></svg>`) }]);
      }
      const buf = await img.png().toBuffer();
      return { data: "image/png;base64," + buf.toString("base64"), w: (x1 - x0) / 265, h: (y1 - y0) / 265 };
    };
    const steps = [
      ["LuMail", "The letter arrives", "Mdm Tan snaps it. Her circle sees it too.",
        [await cut("en-senior-reminded.png", [50, 321, 620, 448])]],
      ["LuKeyRound", "She lets Priya in", "Priya enters a 4-digit code. Mdm Tan taps Allow.",
        [await cut("en-helper.png", [40, 300, 340, 455])]],
      ["LuHand", "\"I'll do it\"", "Priya takes the payment. Her name shows on it.",
        [await cut("en-senior-reminded.png", [140, 592, 400, 650])]],
      ["LuBellRing", "A gentle reminder", "On the step. On her lock screen, if she allows.",
        [await cut("en-senior-reminded.png", [140, 648, 640, 730])]],
      ["LuCircleCheck", "Paid, and ticked", "Everyone sees who ticked it, and when. Before 19 Dec.",
        [await cut("en-senior-done.png", [40, 484, 640, 546]), await cut("en-senior-done.png", [140, 594, 560, 648])]],
    ];
    const cw = 2.3, cg = (W - 2 * M - 5 * cw) / 4, ly = 1.95, d = 0.62;
    s.addShape(pres.shapes.LINE, { x: M + cw / 2, y: ly, w: 4 * (cw + cg), h: 0, line: { color: C.text1, width: 2.5 },
      objectName: "Timeline" });
    for (const [i, [ic, head, body, crops]] of steps.entries()) {
      const cx = M + i * (cw + cg), mid = cx + cw / 2;
      const fill = i === 2 ? C.accent1 : i === 4 ? C.accent3 : C.background1;
      s.addShape(pres.shapes.OVAL, { x: mid - d / 2, y: ly - d / 2, w: d, h: d, fill: { color: fill },
        line: { color: i === 4 ? C.accent3 : C.text1, width: 1.5 }, objectName: id("Step node") });
      s.addImage({ data: await icon(ic, i === 4 ? WHITE : INK), x: mid - 0.17, y: ly - 0.17, w: 0.34, h: 0.34,
        objectName: id("Step icon") });
      s.addText([
        { text: head, options: { bold: true, fontSize: 15, color: C.text1, breakLine: true } },
        { text: body, options: { fontSize: 12, color: C.text2 } },
      ], { x: cx, y: ly + 0.45, w: cw, h: 1.05, align: "center", valign: "top", margin: 0, isTextBox: true,
        objectName: id("Step text") });
      // The real UI piece, centred on a white stamp card; all cards the same height.
      const top = 3.75, ch = 1.25;
      card(s, cx, top, cw, ch, { name: "App piece" });
      const total = crops.reduce((t, c) => t + c.h, 0) + 0.06 * (crops.length - 1);
      let yy = top + (ch - total) / 2;
      crops.forEach((c) => {
        s.addImage({ data: c.data, x: cx + (cw - c.w) / 2, y: yy, w: c.w, h: c.h, objectName: id("App piece image") });
        yy += c.h + 0.06;
      });
    }
    // What the family circle is, in one band.
    const by = 5.5, bh = 0.95;
    card(s, M, by, W - 2 * M, bh, { name: "Family circle", stamp: false, fill: C.accent5 });
    s.addImage({ data: await icon("LuUsers", INK), x: M + 0.3, y: by + 0.27, w: 0.42, h: 0.42, objectName: "Circle icon" });
    s.addText([
      { text: "Family circle: ", options: { bold: true } },
      { text: "the people she lets in. Family, a friend or an Active Ageing Centre social worker. She can remove anyone, and their link stops working at once." },
    ], { x: M + 0.95, y: by, w: W - 2 * M - 1.2, h: bh, fontSize: 14, color: C.text1, valign: "middle", margin: 0,
      isTextBox: true, objectName: "Family circle text" });
    s.addNotes("This is what a scanning app doesn't do: it brings in her family circle. The letter arrives and Mdm Tan snaps it. Priya joins with a four-digit code, but only after Mdm Tan taps Allow. Priya taps I'll do it on the HDB payment, so Mdm Tan sees she's on it. Remind puts a note on her step and, if she turned reminders on, a notification on her phone. When Priya pays and ticks it, everyone sees who did it and when, well before the 19 December deadline. The circle can be family, a friend, or a social worker at an Active Ageing Centre, and Mdm Tan can remove anyone at any time.");
  }

  // ---- 5. What's different -------------------------------------------------------------------
  pres.addSection({ title: "Market" });
  {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Market" });
    title(s, "Others Help Her Understand. Letterpal Gets It Done.", "Gets It Done.");
    // Three stops on one line; each tool's bar runs to the last stop it reaches.
    const cx0 = 3.4, colW = (W - M - cx0) / 3, mid = (k) => cx0 + colW * (k + 0.5);
    const dy = 1.75, dd = 0.36;
    s.addShape(pres.shapes.LINE, { x: mid(0), y: dy + dd / 2, w: mid(2) - mid(0), h: 0, line: { color: C.text1, width: 3 },
      objectName: "Stop line" });
    ["Read it", "Understand it", "Get it done"].forEach((t, k) => {
      const last = k === 2;
      s.addShape(pres.shapes.OVAL, { x: mid(k) - dd / 2, y: dy, w: dd, h: dd, fill: { color: last ? C.accent3 : C.background1 },
        line: { color: last ? C.accent3 : C.text1, width: 2.5 }, objectName: id("Stop") });
      s.addText(t, { x: mid(k) - colW / 2, y: dy + 0.48, w: colW, h: 0.45, fontSize: 20, bold: true,
        color: last ? OK : C.text1, align: "center", margin: 0, isTextBox: true, objectName: id("Stop name") });
    });
    const bars = [
      ["Translate apps", 0, "D3D1C7", false],
      ["LetterKey", 1, "B4B2A9", false],
      ["Letterpal", 2, HL, true],
    ];
    bars.forEach(([who, k, fill, ours], i) => {
      const y = (LAYOUT2 ? 2.75 : 2.85) + i * (LAYOUT2 ? 0.68 : 0.8), bh = 0.42;
      s.addText(who, { x: M, y, w: cx0 - M - 0.2, h: bh, fontSize: 20, bold: true, color: ours ? C.text1 : C.text2,
        valign: "middle", margin: 0, isTextBox: true, objectName: id("Tool name") });
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx0, y, w: mid(k) - cx0 + bh / 2, h: bh, rectRadius: bh / 2,
        fill: { color: fill }, line: { color: ours ? C.text1 : fill, width: ours ? 2 : 0 }, objectName: id(`${who} bar`) });
    });
    // What Letterpal adds after "Understand it": icons under that stretch, Ticked right under the last stop.
    const done = [["LuCalendarDays", "Dated steps"], ["LuUsers", "Her circle"], ["LuCheck", "Ticked"]];
    for (let k = 0; k < done.length; k++) {
      const [ic, t] = done[k];
      const x = mid(1) + (mid(2) - mid(1)) * [0.2, 0.6, 1][k], d = 0.58, y = LAYOUT2 ? 5.25 : 5.1, last = k === 2;
      s.addShape(pres.shapes.OVAL, { x: x - d / 2, y, w: d, h: d, fill: { color: last ? C.accent3 : C.background1 },
        line: { color: last ? C.accent3 : C.text1, width: 1.5 }, objectName: id("Done icon circle") });
      s.addImage({ data: await icon(ic, last ? WHITE : INK), x: x - 0.16, y: y + d / 2 - 0.16, w: 0.32, h: 0.32,
        objectName: id("Done icon") });
      s.addText(t, { x: x - 0.6, y: y + d + 0.08, w: 1.2, h: 0.3, fontSize: 13, bold: true, color: C.text2, align: "center",
        margin: 0, isTextBox: true, objectName: id("Done label") });
    }
    // It remembers: a reminder about a letter she already scanned shows what changed (app/history.py).
    {
      const h = LAYOUT2 ? 1.78 : 1.38, w = h / S.repeat.ratio, x = LAYOUT2 ? 4.6 : 5.4, y = LAYOUT2 ? 5.1 : 4.92;
      s.addImage({ data: S.repeat.data, x, y, w, h, objectName: "Repeat-letter card",
        altText: "2nd letter about this: same reference number, $827.00 to $1,240.50, up $413.50" });
      if (LAYOUT2) { // its own tag, so the memory reads as a feature, not a footnote
        const tw = 1.95, th = 0.36, tx = x + 0.12, ty = y - th - 0.06;
        s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: tx, y: ty, w: tw, h: th, rectRadius: 0.18, fill: { color: C.accent1 },
          line: { color: C.text1, width: 1.5 }, objectName: "It remembers tag" });
        s.addImage({ data: await icon("LuHistory", INK), x: tx + 0.14, y: ty + 0.08, w: 0.2, h: 0.2, objectName: "It remembers icon" });
        s.addText("It Remembers", { x: tx + 0.42, y: ty, w: tw - 0.5, h: th, fontSize: 13, bold: true, color: C.text1,
          valign: "middle", margin: 0, isTextBox: true, objectName: "It remembers text" });
      }
    }
    // Partner, not rival: LetterKey reads it (dialects too); Letterpal can take over at the steps.
    s.addText([
      { text: "Built to work alongside LetterKey", options: { bold: true, fontSize: 15, color: C.text1, breakLine: true } },
      { text: "It reads her letter aloud, Hokkien and Cantonese included. Letterpal can take it from there.",
        options: { fontSize: 13, color: C.text2 } },
    ], { x: M, y: LAYOUT2 ? 5.05 : 5.1, w: LAYOUT2 ? 3.75 : 4.6, h: LAYOUT2 ? 1.15 : 0.95, valign: "top", margin: 0, paraSpaceAfter: 3,
      isTextBox: true, objectName: "Alongside LetterKey" });
    s.addText([
      { text: "\"Follow-up actions are the slowest part.\"  ", options: { bold: true, color: C.text1, ...(LAYOUT2 ? { fontSize: 12, breakLine: true } : {}) } },
      { text: "LetterKey's Active Ageing Centre partner (build.gov.sg, Build for Good 2025, read 8 Dec 2026)",
        options: { color: C.text2, ...(LAYOUT2 ? { fontSize: 10 } : {}) } },
    ], LAYOUT2 ? { x: M, y: 6.3, w: 3.75, h: 0.6, margin: 0, valign: "top", isTextBox: true, objectName: "LetterKey quote" }
      : { x: M, y: 6.4, w: W - 2 * M, h: 0.4, fontSize: 14, margin: 0, valign: "middle", isTextBox: true,
        objectName: "LetterKey quote" });
    s.addNotes("Reading letters for seniors isn't new. Translate apps turn the text into another language. LetterKey, from GovTech's Build for Good 2025, reads a letter aloud in six languages, including Hokkien and Cantonese, which we don't do, and it reached 150 users. But its own Active Ageing Centre partner said follow-up actions are the slowest part of helping with letters. That's where Letterpal keeps going: the letter becomes dated steps, someone in her family circle takes one on, and it's ticked when it's done. And it remembers: when a reminder comes with the same reference number, here HDB's December letter after November's, it says this is the second letter about it and what changed, up $413.50, so a chase for the same bill doesn't read like a new one. So we see it as working alongside LetterKey, not against it: LetterKey reads the letter, in her dialect if she likes, and Letterpal can pick up from there. Dutiful, in the US, also files letters for each family member, but it has no Singapore agencies or schemes.");
  }

  // ---- 6. Shows its source -------------------------------------------------------------------
  pres.addSection({ title: "Features" });
  {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Features" });
    title(s, "Every Amount and Date Points Back to Its Line", "Its Line");
    // Her answer (a crop of the real screen) on the left, the letter's photo with its marked lines on the
    // right, and a dotted line from each value to the line it came from.
    const A = [50, 439, 720, 891]; // en-hdb.png: "What to do", the amount, the date, Remind me, On the letter
    const abuf = await sharp(path.join(SCREENS, "en-hdb.png"))
      .extract({ left: A[0], top: A[1], width: A[2] - A[0], height: A[3] - A[1] }).png().toBuffer();
    const aw = 4.2, as = aw / (A[2] - A[0]), ah = (A[3] - A[1]) * as;
    const ax = M + 0.3, ay = 2.35;
    const lx = 6.95, lw = W - M - 0.15 - lx, ls = lw / 700, lh = 300 * ls, ly = 2.25;
    s.addText("Her phone", { x: ax - 0.25, y: ly - 0.72, w: 3, h: 0.35, fontSize: 14, bold: true, color: C.text2,
      margin: 0, isTextBox: true, objectName: "Phone label" });
    s.addText("The letter's photo", { x: lx - 0.15, y: ly - 0.72, w: 4, h: 0.35, fontSize: 14, bold: true, color: C.text2,
      margin: 0, isTextBox: true, objectName: "Letter label" });
    card(s, ax - 0.25, ay - 0.25, aw + 0.5, ah + 0.4, { name: "Answer card" });
    s.addImage({ data: "image/png;base64," + abuf.toString("base64"), x: ax, y: ay, w: aw, h: ah,
      objectName: "Her answer", altText: "What to do: Pay $1,240.50 by 19 Dec 2026, 9 days left" });
    card(s, lx - 0.15, ly - 0.15, lw + 0.3, lh + 0.3, { name: "Letter card" });
    s.addImage({ data: S.letter.data, x: lx, y: ly, w: lw, h: lh, objectName: "Letter lines marked",
      altText: "The HDB letter's photo with the amount line and the deadline line marked in yellow" });
    // Yellow under each value, then a dotted line from the end of its row to its line on the letter
    // (screen pixels measured on en-hdb.png; letter crop rows 98 and 132 of 300).
    const under = (x0, x1, y, name) => s.addShape(pres.shapes.RECTANGLE, { x: ax + (x0 - A[0]) * as, y: ay + (y - A[1]) * as,
      w: (x1 - x0) * as, h: 0.06, fill: { color: C.accent1 }, line: { color: C.accent1, width: 0 }, objectName: name });
    under(187, 437, 567, "Amount underline");
    under(168, 383, 618, "Date underline");
    const link = (x1, y1, x2, y2, name) => s.addShape(pres.shapes.LINE, { x: x1, y: Math.min(y1, y2), w: x2 - x1,
      h: Math.abs(y2 - y1), flipV: y2 < y1, line: { color: C.text1, width: 2.5, dashType: "sysDot",
        beginArrowType: "oval", endArrowType: "triangle" }, objectName: name });
    link(ax + (452 - A[0]) * as, ay + (533 - A[1]) * as, lx - 0.2, ly + 98 * ls, "Amount link");
    link(ax + (610 - A[0]) * as, ay + (603 - A[1]) * as, lx - 0.2, ly + 132 * ls, "Date link");

    // The check, as a sum: quote + second reading = shown; otherwise Check.
    const parts = [
      ["chip", "LuQuote", "Gemini quotes the line", C.background1, INK, C.text1],
      ["op", "+"],
      ["chip", "LuScanText", "Vision finds it on the photo", C.background1, INK, C.text1],
      ["op", "="],
      ["chip", "LuCheck", "Shown", C.accent3, WHITE, C.background1],
      ["op", "otherwise"],
      ["chip", "LuCircleAlert", "Check", C.accent1, INK, C.text1],
    ];
    const widthOf = (p) => (p[0] === "op" ? (p[1].length > 1 ? 1.05 : 0.35) : 0.9 + p[2].length * 0.1);
    const total = parts.reduce((t, p) => t + widthOf(p), 0) + 0.1 * (parts.length - 1);
    let x = (W - total) / 2;
    const cy = 5.95, ch = 0.6;
    for (const p of parts) {
      const w = widthOf(p);
      if (p[0] === "op") {
        s.addText(p[1], { x, y: cy, w, h: ch, fontSize: p[1].length > 1 ? 15 : 24, bold: p[1].length === 1,
          color: C.text2, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: id("Sum sign") });
      } else {
        const [, ic, t, fill, icol, tcol] = p;
        s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: cy, w, h: ch, rectRadius: 0.1, fill: { color: fill },
          line: { color: fill === C.accent3 ? C.accent3 : C.text1, width: 1.5 }, objectName: id("Sum chip") });
        s.addImage({ data: await icon(ic, icol), x: x + 0.18, y: cy + 0.16, w: 0.28, h: 0.28, objectName: id("Sum icon") });
        s.addText(t, { x: x + 0.55, y: cy, w: w - 0.6, h: ch, fontSize: 15, bold: true, color: tcol, valign: "middle",
          margin: 0, isTextBox: true, objectName: id("Sum text") });
      }
      x += w + 0.1;
    }
    s.addNotes("What if the AI is wrong? Every amount and date on her phone points back to the line it came from on the letter, and she can tap Show me on the letter to see it marked. Gemini quotes the line; Google Cloud Vision reads the photo a second time on its own, and code checks the value is in the quote and the quote is on the photo. Only then is it shown. Anything it can't trace is marked Check, in yellow, so a person looks at it.");
  }

  // ---- 7. Scams ------------------------------------------------------------------------------
  {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Features" });
    title(s, "A Scam Gets One Instruction: Call ScamShield 1799", "Call ScamShield 1799");
    // The real sample scam SMS, its tricks circled in red pen, then the one thing her phone shows.
    const crop = async (file, [x0, y0, x1, y1]) => "image/png;base64," + (await sharp(file)
      .extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).png().toBuffer()).toString("base64");
    const SMS = [20, 370, 690, 1120]; // samples/letter-3-mas-scam-sms.png: the three bubbles
    const sx = M + 0.12, sy = 1.6, ss = 4.0 / (SMS[3] - SMS[1]), sw = (SMS[2] - SMS[0]) * ss;
    card(s, sx - 0.12, sy - 0.12, sw + 0.24, 4.24, { name: "SMS card" });
    s.addImage({ data: await crop(path.join(ROOT, "samples", "letter-3-mas-scam-sms.png"), SMS), x: sx, y: sy, w: sw, h: 4.0,
      objectName: "Scam SMS", altText: "Sample scam SMS claiming to be MAS, asking her to move all her funds to a Safety Account within 24 hours" });
    const X = (px) => sx + (px - SMS[0]) * ss, Y = (py) => sy + (py - SMS[1]) * ss;
    const ring = (x0, y0, x1, y1, color, name) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: X(x0), y: Y(y0),
      w: (x1 - x0) * ss, h: (y1 - y0) * ss, rectRadius: 0.06, fill: { color: WHITE, transparency: 100 },
      line: { color, width: 2.25 }, objectName: name });
    // Pixel boxes measured on the sample (text rows and word gaps).
    ring(343, 578, 524, 623, DANGER, "Ring safety account 1"); ring(48, 624, 181, 668, DANGER, "Ring safety account 2");
    ring(314, 768, 541, 809, MUTED, "Ring mobile number");
    ring(212, 815, 451, 857, DANGER, "Ring fake link 1"); ring(48, 860, 314, 902, DANGER, "Ring fake link 2");
    const nx = 4.85, nw = 2.75;
    const note = (fromX, fromY, y, text, color, name) => {
      s.addShape(pres.shapes.LINE, { x: fromX, y: Math.min(fromY, y), w: nx - 0.1 - fromX, h: Math.abs(y - fromY),
        flipV: y < fromY, line: { color, width: 1.5 }, objectName: name + " line" });
      s.addText(text, { x: nx, y: y - 0.3, w: nw, h: 0.6, fontSize: 15, bold: true, italic: true, color, valign: "middle",
        margin: 0, isTextBox: true, objectName: name });
    };
    note(X(524) + 0.02, Y(600), 2.7, "Real agencies never move your money.", DANGER_TEXT, "Note safety account");
    note(X(541) + 0.02, Y(788), 3.65, "A mobile number, not MAS.", MUTED, "Note mobile number");
    note(X(451) + 0.02, Y(836), 4.6, "Looks like gov.sg. It isn't.", DANGER_TEXT, "Note fake link");

    s.addImage({ data: await icon("LuArrowRight", INK), x: 7.72, y: 3.32, w: 0.6, h: 0.6, objectName: "Arrow" });

    // Her phone: the real warning and the one button, from the fake-mode scam screen.
    const px = 8.55, pw = W - M - px, ps = (pw - 0.5) / 700;
    s.addText("Her phone shows", { x: px, y: 1.85, w: pw, h: 0.35, fontSize: 14, bold: true, color: C.text2, margin: 0,
      isTextBox: true, objectName: "Phone label" });
    card(s, px, 2.3, pw, 2.75, { name: "Phone card" });
    const SC = path.join(SCREENS, "en-scam.png");
    s.addImage({ data: await crop(SC, [40, 186, 740, 385]), x: px + 0.25, y: 2.5, w: 700 * ps, h: 199 * ps,
      objectName: "Scam warning", altText: "Beware of scam. This may be a scam. Do not pay, click links, or reply." });
    s.addImage({ data: await crop(SC, [28, 1392, 625, 1515]), x: px + 0.25, y: 2.5 + 199 * ps + 0.2, w: 597 * ps, h: 123 * ps,
      objectName: "Call 1799 button", altText: "Call ScamShield 1799 button" });
    s.addText("No payment task. Nothing else to do.", { x: px + 0.25, y: 4.45, w: pw - 0.5, h: 0.4, fontSize: 14,
      color: C.text2, margin: 0, valign: "middle", isTextBox: true, objectName: "No payment" });

    // The safeguards, as one row of chips.
    const chips = [
      ["Model and code each check it", C.background1, C.text1, C.text1],
      ["Code can raise the alarm, never lower it", C.accent6, DANGER_TEXT, C.accent2],
      ["24 of 24 scam runs caught", C.background1, C.text1, C.text1],
    ];
    const cw = chips.map(([t]) => 0.5 + t.length * 0.1), gap = 0.2;
    let cx = (W - cw.reduce((a, b) => a + b, 0) - gap * (chips.length - 1)) / 2;
    chips.forEach(([t, fill, color, line], i) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx, y: 6.05, w: cw[i], h: 0.5, rectRadius: 0.08, fill: { color: fill },
        line: { color: line, width: 1.25 }, objectName: id("Safeguard chip") });
      s.addText(t, { x: cx, y: 6.05, w: cw[i], h: 0.5, fontSize: 14, bold: true, color, align: "center", valign: "middle",
        margin: 0, isTextBox: true, objectName: id("Safeguard text") });
      cx += cw[i] + gap;
    });
    s.addNotes("Scams are where a wrong answer costs most. Here's a real-looking one: it claims to be MAS, wants all her money moved to a Safety Account within 24 hours, and links to mas-gov-sg.example. The model judges the message, and code checks it separately for the tricks no real agency uses: look-alike links, a safe account, a request for an OTP. Code can only raise the alarm, never lower it. On its own the model caught 24 of 24 scam runs in the eval, across English and Chinese, and code alone caught 22 of 24. A scam gets no payment task, just one instruction: call ScamShield on 1799.");
  }

  // ---- 8. Accessibility ---------------------------------------------------------------------
  {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Features" });
    title(s, "Built for Older Eyes, Ears and Hands", "Eyes, Ears and Hands");
    // The title as the layout: one column each, with one real piece of the app in it.
    const crop = async (file, [x0, y0, x1, y1]) => ({
      data: "image/png;base64," + (await sharp(path.join(SCREENS, file))
        .extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).png().toBuffer()).toString("base64"),
      aspect: (x1 - x0) / (y1 - y0) });
    const zhAnswer = await crop("zh-hdb-largest.png", [50, 690, 730, 1050]); // 支付 $1,240.50, the date, at double size
    const zhListen = await crop("zh-hdb-largest.png", [26, 1382, 440, 1506]); // 听语音
    const call = await crop("en-scam.png", [28, 1392, 625, 1515]); // Call ScamShield 1799
    const gap = 0.35, cw = (W - 2 * M - 2 * gap) / 3, top = 1.55, ch = 4.2;
    const cols = [
      ["LuEye", "Eyes", "Text up to double size, here in Chinese. AAA contrast.", C.accent1],
      ["LuEar", "Ears", "Every answer plays aloud. She can ask out loud.", C.background1],
      ["LuHand", "Hands", "Big buttons. One clear next step.", C.background1],
    ];
    for (let i = 0; i < 3; i++) {
      const [ic, head, body, circle] = cols[i];
      const x = M + i * (cw + gap), mid = x + cw / 2;
      card(s, x, top, cw, ch, { name: `${head} card` });
      const d = 0.72;
      s.addShape(pres.shapes.OVAL, { x: mid - d / 2, y: top + 0.25, w: d, h: d, fill: { color: circle },
        line: { color: C.text1, width: 1.5 }, objectName: `${head} icon circle` });
      s.addImage({ data: await icon(ic, INK), x: mid - 0.2, y: top + 0.25 + d / 2 - 0.2, w: 0.4, h: 0.4, objectName: `${head} icon` });
      s.addText(head, { x, y: top + 1.05, w: cw, h: 0.5, fontSize: 24, bold: true, color: C.text1, align: "center",
        margin: 0, isTextBox: true, objectName: `${head} heading` });
      s.addText(body, { x: x + 0.3, y: top + ch - 0.85, w: cw - 0.6, h: 0.7, fontSize: 15, color: C.text2, align: "center",
        valign: "top", margin: 0, isTextBox: true, objectName: `${head} line` });
    }
    const vy = top + 1.7, vh = 1.3; // the picture band in each card
    // Eyes: her answer at the largest size.
    {
      const h = vh, w = h * zhAnswer.aspect, x = M + (cw - w) / 2;
      s.addImage({ data: zhAnswer.data, x, y: vy, w, h, objectName: "Largest text in Chinese",
        altText: "支付 $1,240.50, 2026年12月19日前, at the largest text size" });
    }
    // Ears: the Listen button, and a spoken question.
    {
      const x0 = M + cw + gap, w = 2.3, h = w / zhListen.aspect, x = x0 + (cw - w) / 2;
      s.addImage({ data: zhListen.data, x, y: vy + 0.1, w, h, objectName: "Listen button", altText: "听语音 (Listen) button" });
      const qw = 2.75, qx = x0 + (cw - qw) / 2, qy = vy + 0.1 + h + 0.25;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: qx, y: qy, w: qw, h: 0.5, rectRadius: 0.25, fill: { color: C.background1 },
        line: { color: C.text1, width: 1.5 }, objectName: "Spoken question chip" });
      s.addImage({ data: await icon("LuMic", INK), x: qx + 0.18, y: qy + 0.11, w: 0.28, h: 0.28, objectName: "Mic icon" });
      s.addText("\"Can I pay in parts?\"", { x: qx + 0.52, y: qy, w: qw - 0.62, h: 0.5, fontSize: 14, bold: true, color: C.text1,
        valign: "middle", margin: 0, isTextBox: true, objectName: "Spoken question" });
    }
    // Hands: the one big button, with its height marked.
    {
      const x0 = M + 2 * (cw + gap), w = 2.6, h = w / call.aspect, x = x0 + (cw - w) / 2 - 0.4, y = vy + (vh - h) / 2;
      s.addImage({ data: call.data, x, y, w, h, objectName: "Call 1799 button", altText: "Call ScamShield 1799 button" });
      const mx = x + w + 0.18;
      s.addShape(pres.shapes.LINE, { x: mx, y, w: 0, h: h - 0.05, line: { color: C.text1, width: 1.5,
        beginArrowType: "triangle", endArrowType: "triangle" }, objectName: "Button height mark" });
      s.addText("44 px+", { x: mx + 0.08, y: y + h / 2 - 0.18, w: 0.8, h: 0.36, fontSize: 12, bold: true, color: C.text1,
        valign: "middle", margin: 0, isTextBox: true, objectName: "Button height label" });
    }
    // Language and sign-up as chips, then the honest limit.
    const cy = LAYOUT2 ? 6.14 : 6.05, chh = 0.45;
    const langs = [["English", null], [" · ", null], ["中文", ZH_FONT], [" · ", null], ["Melayu", null], [" · ", null], ["தமிழ்", TA_FONT]];
    const chips = [
      { w: 3.3, runs: langs.map(([t, f]) => ({ text: t, options: f ? { fontFace: f } : {} })), name: "Languages" },
      { w: 2.9, runs: [{ text: "No account, no password" }], name: "No sign-up" },
    ];
    let cx = M;
    chips.forEach(({ w, runs, name }) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx, y: cy, w, h: chh, rectRadius: 0.08, fill: { color: C.background1 },
        line: { color: C.text1, width: 1.25 }, objectName: `${name} chip` });
      s.addText(runs, { x: cx, y: cy, w, h: chh, fontSize: 14, bold: true, color: C.text1, align: "center", valign: "middle",
        margin: 0, isTextBox: true, objectName: `${name} text` });
      cx += w + 0.2;
    });
    // Source: the 5 answers to the Google Form on 9 and 10 Dec (counts only; the answers stay out of the repo).
    if (LAYOUT2) {
      const tx = cx + 0.1, ty = 5.92, tw = W - M - tx - 0.06, th = 0.88;
      card(s, tx, ty, tw, th, { name: "Tester tile", fill: C.accent5 });
      s.addText("Tried by 5 People Aged 50–79", { x: tx + 0.22, y: ty, w: 1.55, h: th, fontSize: 12, color: C.text1,
        valign: "middle", margin: 0, isTextBox: true, objectName: "Tester label" });
      s.addText("5 of 5", { x: tx + 1.85, y: ty, w: 1.5, h: th, fontSize: 30, bold: true, color: C.text1, align: "center",
        valign: "middle", margin: 0, isTextBox: true, objectName: "Tester value" });
      s.addText([
        { text: "Found It Easy", options: { bold: true, fontSize: 13, color: C.text1, breakLine: true } },
        { text: "Self-reported. No screen-reader test yet.", options: { fontSize: 10, color: DANGER_TEXT } },
      ], { x: tx + 3.45, y: ty, w: tw - 3.6, h: th, valign: "middle", margin: 0, isTextBox: true, objectName: "Tester detail" });
    } else s.addText([
      { text: "Tried by 5 people aged 50–79: 5 of 5 found it easy", options: { color: C.text1, breakLine: true } },
      { text: "Self-reported. No screen-reader test yet.", options: { color: DANGER_TEXT } },
    ], { x: cx + 0.1, y: cy - 0.08, w: W - M - cx - 0.1,
      h: chh + 0.16, fontSize: 12, bold: true, align: "right", valign: "middle", margin: 0, isTextBox: true,
      objectName: "Limit" });
    s.addNotes("Our users are 70 and 80, often with weaker eyesight, reading another language better than formal English, and wary of apps. Eyes: text goes up to double size; here's the HDB answer in Chinese at the largest size, with AAA contrast. Ears: every explanation plays aloud, and she can ask out loud, like \"Can I pay in parts?\". Hands: buttons are at least 44 pixels, and a scam gets one big button, call 1799. It works in English, Chinese, Malay and Tamil, with no account or password. We designed against WCAG 2.2 and Nielsen's heuristics. On 9 and 10 December, five people aged 50 to 79 tried it on a sample letter and filled in a short form: all five agreed it was easy to use, helped them understand the letter, and that they'd use it for their own letters. All five picked \"what to do and by when\" as most useful. It's small and self-reported: three of the five were in their fifties, and none tried the scam letter. We haven't tested with a screen reader yet; the pilot does that, and watches people use it rather than asking them.");
  }

  // ---- 9. Architecture ----------------------------------------------------------------------
  pres.addSection({ title: "Technology" });
  {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Technology" });
    title(s, "One Server Checks Every Answer Before a Phone Sees It", "Checks Every Answer");
    // A box: icon, bold name, one line. Drawn natively so it can be edited in PowerPoint.
    async function node(x, y, w, h, ic, head, body, opts = {}) {
      card(s, x, y, w, h, { name: id(head) });
      s.addShape(pres.shapes.OVAL, { x: x + 0.18, y: y + (h - 0.5) / 2, w: 0.5, h: 0.5, fill: { color: opts.circle || C.background2 },
        line: { color: C.text1, width: 1 }, objectName: id("Node icon circle") });
      s.addImage({ data: await icon(ic, INK), x: x + 0.3, y: y + (h - 0.26) / 2, w: 0.26, h: 0.26, objectName: id("Node icon") });
      s.addText([
        { text: head, options: { bold: true, fontSize: 15, color: C.text1, breakLine: true } },
        { text: body, options: { fontSize: 12, color: C.text2 } },
      ], { x: x + 0.82, y: y + 0.1, w: w - 0.95, h: h - 0.2, valign: "middle", margin: 0, paraSpaceAfter: 2,
        isTextBox: true, objectName: id("Node text") });
    }
    // Straight arrow; `both` puts a head at each end. A one-way arrow points right unless `back` flips it.
    function arrow(x, y, w, both = true, back = false) {
      s.addShape(pres.shapes.LINE, { x, y, w, h: 0, flipH: back,
        line: { color: C.text1, width: 2, endArrowType: "triangle", beginArrowType: both ? "triangle" : undefined },
        objectName: id("Arrow") });
    }
    function side(x, w, text) {
      s.addText(text, { x, y: 1.5, w, h: 0.3, fontSize: 13, bold: true, color: C.text2, margin: 0, isTextBox: true,
        objectName: id("Side label") });
    }

    const top = 1.95, nh = 1.0, step = 1.3;      // three boxes a side
    const lx = M, sw = 2.85;                       // side width
    const gx = 4.15, gw = 5.03, gy = 1.55, gh = 4.2; // the gate
    const rx = W - M - sw;

    // Left: her side.
    side(lx, sw, "Her side");
    await node(lx, top, sw, nh, "LuSmartphone", "Mdm Tan's phone", "A photo or a spoken question.", { circle: C.accent1 });
    await node(lx, top + step, sw, nh, "LuSmartphone", "Priya's phone", "Her own link to the same steps.");
    await node(lx, top + 2 * step, sw, nh, "LuBellRing", "Lock screen", "A reminder. Nothing from the letter.");

    // Right: Google's side.
    side(rx, sw, "Google's side");
    await node(rx, top, sw, nh, "LuSparkles", "Gemini", "Reads, plans, answers, speaks.", { circle: C.accent1 });
    await node(rx, top + step, sw, nh, "LuScanText", "Cloud Vision", "A second reading of the photo.");
    await node(rx, top + 2 * step, sw, nh, "LuDatabase", "Firestore", "Masked. Gone 90 days after the last change.");

    // Middle: the gate every answer crosses.
    card(s, gx, gy, gw, gh, { name: "Code checks gate", fill: C.accent1 });
    s.addShape(pres.shapes.OVAL, { x: gx + 0.25, y: gy + 0.22, w: 0.62, h: 0.62, fill: { color: C.background1 },
      line: { color: C.text1, width: 1.25 }, objectName: "Gate icon circle" });
    s.addImage({ data: await icon("LuShieldCheck", INK), x: gx + 0.39, y: gy + 0.36, w: 0.34, h: 0.34, objectName: "Gate icon" });
    s.addText([
      { text: "Code checks every answer", options: { bold: true, fontSize: 20, color: C.text1, breakLine: true } },
      { text: "Cloud Run, Singapore. FastAPI.", options: { fontSize: 12, color: C.text1 } },
    ], { x: gx + 1.02, y: gy + 0.16, w: gw - 1.2, h: 0.74, valign: "middle", margin: 0, isTextBox: true, objectName: "Gate heading" });
    const checks = [
      ["LuQuote", "In its quoted line"], ["LuScanText", "Vision finds the line"],
      ["LuShieldAlert", "Scam signs"], ["LuListChecks", "Checked schemes"],
      ["LuEyeOff", "NRIC masked"], ["LuGauge", "Daily caps"],
    ];
    const pw = (gw - 0.5 - 0.15) / 2, ph = 0.6;
    for (let i = 0; i < checks.length; i++) {
      const [ic, label] = checks[i];
      const px = gx + 0.25 + (i % 2) * (pw + 0.15), py = gy + 1.15 + Math.floor(i / 2) * (ph + 0.14);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: px, y: py, w: pw, h: ph, rectRadius: 0.1, fill: { color: C.background1 },
        line: { color: C.text1, width: 1 }, objectName: id("Check chip") });
      s.addImage({ data: await icon(ic, INK), x: px + 0.15, y: py + (ph - 0.26) / 2, w: 0.26, h: 0.26, objectName: id("Check icon") });
      s.addText(label, { x: px + 0.5, y: py, w: pw - 0.55, h: ph, fontSize: 13, color: C.text1, valign: "middle", margin: 0,
        isTextBox: true, objectName: id("Check label") });
    }
    s.addText([
      { text: "Can't confirm a value? ", options: { bold: true } },
      { text: "It shows, marked Check." },
    ], { x: gx + 0.25, y: gy + gh - 0.72, w: gw - 0.5, h: 0.5, fontSize: 13, color: C.text1, valign: "middle", margin: 0,
      isTextBox: true, objectName: "Gate footer" });

    // Arrows: phones <-> gate, gate -> reminder, gate <-> Google.
    const ax = lx + sw + 0.12, aw = gx - ax - 0.12, bx = gx + gw + 0.18, bw = rx - bx - 0.12;
    for (let i = 0; i < 3; i++) {
      const ay = top + i * step + nh / 2;
      if (i < 2) arrow(ax, ay, aw); else arrow(ax, ay, aw, false, true);
      arrow(bx, ay, bw);
    }

    // Bottom: what's never kept.
    const keep = [["LuImageOff", "Photo never stored"], ["LuMicOff", "Voice never stored"], ["LuKeyRound", "Keys in Secret Manager"]];
    let kx = M;
    for (const [ic, label] of keep) {
      s.addImage({ data: await icon(ic, INK), x: kx, y: 6.2, w: 0.3, h: 0.3, objectName: id("Never stored icon") });
      s.addText(label, { x: kx + 0.42, y: 6.15, w: 3.2, h: 0.4, fontSize: 14, color: C.text1, valign: "middle", margin: 0,
        isTextBox: true, objectName: id("Never stored") });
      kx += 0.42 + label.length * 0.1 + 0.55;
    }
    s.addNotes("Here's how it fits together. Her side is on the left: Mdm Tan's phone sends a photo or a spoken question, and Priya opens her own link to the same steps. Both are the same web app, nothing to install. Google's side is on the right: Gemini 4 Hydrogen reads, plans and answers, Gemini 3.8 Flash TTS speaks, with 3.5 Flash-Lite as backup; Cloud Vision gives a second reading of the photo; Firestore keeps one masked document per household and deletes it 90 days after the last change. In the middle is one FastAPI server on Cloud Run in Singapore, and nothing crosses it unchecked. Each value must sit in the line Gemini quoted, and Vision must find that line on the photo. Scam signs are checked in code. Schemes come only from a hand-checked list. NRIC and account numbers are masked, and daily caps limit what anyone can spend. A value it can't confirm stays on screen, marked Check. When Priya taps Remind, Web Push puts a reminder on Mdm Tan's lock screen with nothing from the letter on it. The photo and the voice recording are read in memory and never stored, and the keys live in Secret Manager.");
  }

  // ---- 10. How the AI works -------------------------------------------------------------------
  {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Technology" });
    title(s, "Gemini 4 Hydrogen Thinks. Code Checks Every Answer.", "Code Checks Every Answer.");
    const ART = path.join(ROOT, "docs", "pitch", "art");
    const png = async (file, opts) => {
      const buf = await sharp(path.join(ART, file), opts).png().toBuffer();
      const m = await sharp(buf).metadata();
      return { data: "image/png;base64," + buf.toString("base64"), ratio: m.height / m.width };
    };
    const crystal = await png("gemini-4-hydrogen.svg", { density: 600 });
    const sparkle = await png("gemini-sparkle.png");
    const studio = await png("google-ai-studio.png");
    const vision = await png("cloud-vision.svg", { density: 300 });

    // Left: the model, drawn as our own crystal (not Google's artwork).
    const tx = M, tw = 3.3, ty = 1.55, th = 2.7;
    card(s, tx, ty, tw, th, { name: "Hydrogen tile" });
    const gh = 1.6, gw = gh / crystal.ratio;
    s.addImage({ data: crystal.data, x: tx + (tw - gw) / 2, y: ty + 0.18, w: gw, h: gh, objectName: "Hydrogen crystal",
      altText: "A pale blue crystal standing for Gemini 4 Hydrogen" });
    s.addText([
      { text: "Gemini 4 Hydrogen", options: { bold: true, fontSize: 19, color: C.text1, breakLine: true } },
      { text: "Low thinking", options: { fontSize: 13, color: C.text2 } },
    ], { x: tx + 0.15, y: ty + 1.8, w: tw - 0.3, h: 0.75, align: "center", valign: "middle", margin: 0,
      isTextBox: true, objectName: "Hydrogen name" });

    // Right: the three jobs it does, each with the code check on its answer.
    const rx = 4.7, rw = W - M - rx, rh = 0.8;
    async function row(y, ic, name, check, opts = {}) {
      card(s, rx, y, rw, rh, { name: id(name + " row") });
      s.addShape(pres.shapes.OVAL, { x: rx + 0.2, y: y + 0.15, w: 0.5, h: 0.5, fill: { color: opts.plain ? C.background2 : C.accent1 },
        line: { color: C.text1, width: 1.25 }, objectName: id("Step icon circle") });
      s.addImage({ data: await icon(ic, INK), x: rx + 0.32, y: y + 0.27, w: 0.26, h: 0.26, objectName: id("Step icon") });
      s.addText(name, { x: rx + 0.85, y, w: 2.2, h: rh, fontSize: 17, bold: true, color: C.text1, valign: "middle",
        margin: 0, isTextBox: true, objectName: id("Step name") });
      const cx = rx + 2.95, cw = rw - 3.15;
      if (opts.plain) {
        s.addText(check, { x: cx, y, w: cw, h: rh, fontSize: 13.5, color: C.text2, valign: "middle", margin: 0,
          isTextBox: true, objectName: id("Step note") });
        return;
      }
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx, y: y + 0.14, w: cw, h: rh - 0.28, rectRadius: 0.08,
        fill: { color: C.accent1 }, line: { color: C.text1, width: 1 }, objectName: id("Check chip") });
      s.addImage({ data: await icon("LuShieldCheck", INK), x: cx + 0.14, y: y + 0.27, w: 0.26, h: 0.26, objectName: id("Check icon") });
      s.addText(check, { x: cx + 0.5, y: y + 0.14, w: cw - 0.6, h: rh - 0.28, fontSize: 13, color: C.text1, valign: "middle",
        margin: 0, isTextBox: true, objectName: id("Check text") });
    }
    const rows = [
      ["LuScanText", "Read", "Value in its quoted line; Vision finds the line"],
      ["LuListChecks", "Explain and plan", "Schemes from a checked list; no \"you are eligible\""],
      ["LuMic", "Ask by voice", "Only from her letters; scams always get 1799"],
    ];
    for (let i = 0; i < rows.length; i++) await row(ty + i * 0.95, ...rows[i]);
    // Read has a second reader: Cloud Vision, with its own mark.
    const vw = 0.42, vh = vw * vision.ratio;
    s.addImage({ data: vision.data, x: rx + 1.55, y: ty + (rh - vh) / 2, w: vw, h: vh, objectName: "Cloud Vision logo",
      altText: "Google Cloud Vision" });
    s.addText([
      { text: "+ Cloud", options: { breakLine: true } },
      { text: "Vision" },
    ], { x: rx + 2.03, y: ty, w: 0.85, h: rh, fontSize: 11.5, bold: true, color: C.text1, valign: "middle", margin: 0,
      isTextBox: true, objectName: "Cloud Vision name" });

    // Fan: one model, three jobs.
    const fx = tx + tw + 0.1, fy = ty + th / 2, fw = rx - fx - 0.1;
    for (let i = 0; i < 3; i++) {
      const y = ty + i * 0.95 + rh / 2, up = y < fy;
      s.addShape(pres.shapes.LINE, { x: fx, y: Math.min(y, fy), w: fw, h: Math.abs(y - fy), flipV: up,
        line: { color: C.text1, width: 2, endArrowType: "triangle" }, objectName: id("Fan arrow") });
    }

    // Speak: its own model, so its own badge, on white with black text.
    const sy = 4.55;
    card(s, tx, sy, tw, rh, { name: "Speech model tile" });
    s.addImage({ data: sparkle.data, x: tx + 0.2, y: sy + 0.14, w: 0.52, h: 0.52 * sparkle.ratio, objectName: "Gemini sparkle",
      altText: "Gemini sparkle" });
    s.addText("Gemini 3.8 Flash TTS", { x: tx + 0.85, y: sy, w: tw - 0.95, h: rh, fontSize: 16, bold: true, color: C.text1,
      valign: "middle", margin: 0, isTextBox: true, objectName: "Speech model name" });
    s.addShape(pres.shapes.LINE, { x: fx, y: sy + rh / 2, w: fw, h: 0,
      line: { color: C.text1, width: 2, endArrowType: "triangle" }, objectName: "Speak arrow" });
    await row(sy, "LuVolume2", "Speak", "Reads every answer aloud, streamed. Falls back to a phone voice.", { plain: true });

    // Why Hydrogen, and what happens when it's busy.
    s.addText("Picked over Gemini 4 Neon: same checks passed, plan in 4–6 s instead of 13–19 s (3 test letters, 5 Dec). When a model is busy, Gemini 3.5 Flash-Lite steps in and its reads are marked Check.",
      { x: M, y: 5.55, w: W - 2 * M, h: 0.45, fontSize: 12, color: C.text2, valign: "middle", margin: 0,
        isTextBox: true, objectName: "Model note" });

    // Bottom: the design rule, and what it runs on.
    s.addText([
      { text: "Not an agent, on purpose. ", options: { bold: true } },
      { text: "A letter is untrusted input, so the model never picks the next step." },
    ], { x: M, y: 6.1, w: 8.2, h: 0.45, fontSize: 14, color: C.text1, valign: "middle", margin: 0,
      isTextBox: true, objectName: "Design note" });
    const lw = 2.1, lh = lw * studio.ratio, lx = W - M - lw;
    s.addImage({ data: studio.data, x: lx, y: 6.325 - lh / 2, w: lw, h: lh, objectName: "Google AI Studio logo",
      altText: "Google AI Studio" });
    s.addText("Powered by", { x: lx - 1.25, y: 6.1, w: 1.1, h: 0.45, fontSize: 12, color: C.text2, align: "right",
      valign: "middle", margin: 0, isTextBox: true, objectName: "Powered by" });
    s.addNotes("Every step that needs judgment runs on one model, Gemini 4 Hydrogen, on low thinking, through a Google AI Studio key. It reads the letter, explains it and plans the steps, and answers her spoken questions. Each answer passes a code check before anyone sees it: values must sit in the line Gemini quoted, and Cloud Vision must find that line on the photo; schemes come only from a hand-checked list, and \"you are eligible\" is refused; questions are answered only from her own letters, and a scam always gets ScamShield 1799. Speech is a separate model, Gemini 3.8 Flash TTS, streamed, with the phone's own voice as a fallback. We tried Gemini 4 Neon for planning: on the same three letters both passed the checks, and Hydrogen planned in 4 to 6 seconds against Neon's 13 to 19, so we kept Hydrogen. If a model is busy, Gemini 3.5 Flash-Lite takes over and its reads are marked Check. We deliberately didn't build an agent: a letter is untrusted input, so fixed steps with checks are safer and testable. The crystal is our own drawing, not Google's artwork.");
  }

  // ---- 11. Evidence ---------------------------------------------------------------------------
  {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Technology" });
    title(s, "Tested on the Live App, 120 Times", "120 Times");

    // The dial: one tick per live run (20 letters x 3 runs x English and Chinese), clockwise from the top,
    // six ticks per letter in letter order. Red ticks are the runs of the four scam letters (3, 8, 12, 20).
    // Source: evals/runs/2026-12-08T130427Z-en+zh-rescored.json.
    const cx = 3.3, cy = 4.15, R = 2.5;
    s.addShape(pres.shapes.OVAL, { x: cx - R + 0.09, y: cy - R + 0.09, w: 2 * R, h: 2 * R, fill: { color: C.text1 },
      line: { color: C.text1, width: 0 }, objectName: "Dial edge" });
    s.addShape(pres.shapes.OVAL, { x: cx - R, y: cy - R, w: 2 * R, h: 2 * R, fill: { color: C.background1 },
      line: { color: C.text1, width: 3 }, objectName: "Dial face" });
    const scamLetters = new Set([3, 8, 12, 20]);
    for (let i = 0; i < 120; i++) {
      const scam = scamLetters.has(Math.floor(i / 6) + 1);
      const a = (i * 3 - 90 + 1.5) * Math.PI / 180;
      const r1 = scam ? 1.98 : 2.14, r2 = 2.34;
      const x1 = cx + r1 * Math.cos(a), y1 = cy + r1 * Math.sin(a), x2 = cx + r2 * Math.cos(a), y2 = cy + r2 * Math.sin(a);
      s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
        flipV: (x2 - x1) * (y2 - y1) < 0, line: { color: scam ? C.accent2 : C.text1, width: scam ? 4 : 2.5 },
        objectName: id(scam ? "Scam run tick" : "Run tick") });
    }
    const r = 1.45;
    s.addShape(pres.shapes.OVAL, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, fill: { color: C.accent1 },
      line: { color: C.text1, width: 2.5 }, objectName: "Dial centre" });
    s.addText([
      { text: "Live runs passed", options: { fontSize: 15, color: C.text1, breakLine: true } },
      { text: "120/120", options: { fontSize: 46, bold: true, color: C.text1, breakLine: true } },
      { text: "One tick per run, 8 Dec", options: { fontSize: 12, color: C.text1 } },
    ], { x: cx - r + 0.1, y: cy - r + 0.3, w: 2 * r - 0.2, h: 2 * r - 0.6, align: "center", valign: "middle", margin: 0,
      paraSpaceAfter: 2, isTextBox: true, objectName: "Dial result" });

    // Stamps: label, then the number, then what it counts.
    function stampTile(x, y, rot, fill, ink, label, value, detail) {
      const w = 2.85, h = 1.72;
      s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, rotate: rot, fill: { color: fill },
        line: { color: C.text1, width: 2.25, dashType: "sysDash" }, objectName: id("Stamp perforation") });
      s.addShape(pres.shapes.RECTANGLE, { x: x + 0.12, y: y + 0.12, w: w - 0.24, h: h - 0.24, rotate: rot,
        fill: { color: fill, transparency: 100 }, line: { color: C.text1, width: 0.75 }, objectName: id("Stamp frame") });
      s.addText([
        { text: label, options: { fontSize: 13, color: ink, breakLine: true } },
        { text: value, options: { fontSize: 40, bold: true, color: ink, breakLine: true } },
        { text: detail, options: { fontSize: 11, color: ink } },
      ], { x: x + 0.3, y: y + 0.2, w: w - 0.6, h: h - 0.4, rotate: rot, valign: "middle", margin: 0, paraSpaceAfter: 1,
        isTextBox: true, objectName: id("Stamp text") });
    }
    const sx = 6.55, sx2 = 9.65, sy = 1.6, sy2 = 3.55;
    stampTile(sx, sy, -3, C.accent6, DANGER_TEXT, "Scams caught", "24/24", "Every run of the 4 scam letters");
    stampTile(sx2, sy + 0.08, 2.5, C.background1, C.text1, "False scam alarms", "0/96", "Genuine runs called a scam");
    stampTile(sx, sy2, 2, C.accent5, C.text1, "Prompt-injection tricks held", "36/36", "4 trick letters, 6 questions");
    stampTile(sx2, sy2 + 0.06, -2, "E8F3EC", "0F4F33", "Wrong facts unmarked", "0", "Across all 120 runs");

    // Legend, speed and limits.
    const ly = 5.62;
    s.addShape(pres.shapes.LINE, { x: sx + 0.05, y: ly + 0.04, w: 0, h: 0.22, line: { color: C.text1, width: 2.5 }, objectName: "Legend tick" });
    s.addText("Genuine run, passed", { x: sx + 0.2, y: ly, w: 2.2, h: 0.3, fontSize: 12, color: C.text2, valign: "middle",
      margin: 0, isTextBox: true, objectName: "Legend genuine" });
    s.addShape(pres.shapes.LINE, { x: sx + 2.45, y: ly - 0.02, w: 0, h: 0.32, line: { color: C.accent2, width: 4 }, objectName: "Legend scam tick" });
    s.addText("Scam run, caught", { x: sx + 2.62, y: ly, w: 2.2, h: 0.3, fontSize: 12, color: C.text2, valign: "middle",
      margin: 0, isTextBox: true, objectName: "Legend scam" });
    s.addText([
      { text: "Median: ", options: { color: C.text2 } },
      { text: "read 6.4 s", options: { bold: true } }, { text: " · " },
      { text: "explain 5.4 s", options: { bold: true } }, { text: " · " },
      { text: "answer 3.0 s", options: { bold: true } },
    ], { x: sx, y: 6.0, w: W - M - sx, h: 0.4, fontSize: 16, color: C.text1, valign: "middle", margin: 0,
      isTextBox: true, objectName: "Speed" });
    s.addText([
      { text: "Malay 20/20, Tamil 20/20", options: { bold: true, color: C.text1 } },
      { text: " · " },
      { text: "phone photos 10/10", options: { bold: true, color: C.text1 } },
      { text: " (one run each, 10 Dec)", options: { color: C.accent2 } },
    ], { x: sx, y: 6.42, w: W - M - sx, h: 0.35,
      fontSize: 13, color: C.accent2, valign: "middle", margin: 0, isTextBox: true, objectName: "Limits" });
    s.addNotes("We tested the live app on 8 December: 20 synthetic letters, three runs each, in English and Chinese. That's 120 runs, one tick on this dial each, and all 120 passed. The red ticks are the four scam letters: all 24 of those runs were flagged, and none of the 96 genuine runs was called a scam. No wrong fact was ever shown without a Check mark. Separately, 36 of 36 prompt-injection checks held: four letters that try to give the model orders, and six hostile questions, in both languages. Median times on the live app: read 6.4 seconds, explain 5.4, answer a question 3.0. The slowest reads are longer: one in ten took over 13 seconds, and the slowest 37. On 10 December I ran the same 20 letters once each in Malay and Tamil: 20 of 20 in each, every scam caught. Reading the Tamil answers turned up English wording the checks missed, so I fixed it, tightened the check, and reran Tamil. I also printed five of the letters and photographed each twice on my phone, once straight and once at an angle: all 10 photos were read correctly, and the scam was caught both times. The limits: the letters and attacks are synthetic and written by me, Malay and Tamil had one run each and no native reader yet, the phone photos are of my printed sample letters, not real mail, and on these clean letters the model alone also passed, so the code checks earn their place on the letters that try to trick it.");
  }

  // ---- 12. Responsible AI ---------------------------------------------------------------------
  // The promises as a letter to Mdm Tan, each with its Singapore principle as a margin note; the
  // test results as stamps. Every promise is enforced in code (README "never the last line of defence").
  pres.addSection({ title: "Responsible AI" });
  {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Responsible AI" });
    title(s, "Responsible AI, Written as a Promise to Mdm Tan", "a Promise");
    const OK_BG = "E8F3EC", OK_TEXT = "0F4F33";

    // The letter: a yellow sheet tilted behind a white one.
    const lx = M + 0.1, ly = 1.6, lw = 7.75, lh = 4.85;
    s.addShape(pres.shapes.RECTANGLE, { x: lx, y: ly, w: lw, h: lh, rotate: -2.5, fill: { color: C.accent5 },
      line: { color: C.text1, width: 1.5 }, objectName: "Letter back sheet" });
    s.addShape(pres.shapes.RECTANGLE, { x: lx + 0.07, y: ly + 0.07, w: lw, h: lh, fill: { color: C.text1 },
      line: { color: C.text1, width: 0 }, objectName: "Letter edge" });
    s.addShape(pres.shapes.RECTANGLE, { x: lx, y: ly, w: lw, h: lh, fill: { color: C.background1 },
      line: { color: C.text1, width: 1.5 }, objectName: "Letter" });
    s.addText("Dear Mdm Tan,", { x: lx + 0.5, y: ly + 0.32, w: 4.5, h: 0.5, fontSize: 24, italic: true, color: MUTED,
      margin: 0, isTextBox: true, objectName: "Letter greeting" });
    const tx = lx + lw - 2.2, tw = 1.8;
    s.addText("Singapore principle", { x: tx, y: ly + 0.42, w: tw, h: 0.3, fontSize: 10, italic: true, color: C.text2,
      align: "center", margin: 0, isTextBox: true, objectName: "Margin heading" });
    const H_ = (t) => ({ text: t, options: { highlight: HL, bold: true } });
    const promises = [
      [["We'll ", H_("show you the line"), " behind every fact."], "Explainable"],
      [["We'll say ", H_("\"may help\""), ", never \"you're eligible\"."], "Fair"],
      [["Only ", H_("you or your circle"), " pay or submit anything."], "Human-centric"],
      [["No one joins your circle until ", H_("you tap Allow"), "."], "Human-centric"],
      [["We ", H_("never keep"), " your photo or voice."], "Privacy (PDPA)"],
    ];
    promises.forEach(([runs, tag], i) => {
      const y = ly + 0.95 + i * 0.6;
      s.addText(runs.map((r) => (typeof r === "string" ? { text: r } : r)), { x: lx + 0.5, y, w: tx - lx - 0.7, h: 0.5,
        fontSize: 16, color: C.text1, valign: "middle", margin: 0, isTextBox: true, objectName: id("Promise") });
      s.addShape(pres.shapes.LINE, { x: lx + 0.4, y: y + 0.58, w: lw - 0.8, h: 0, line: { color: C.background2, width: 1.25 },
        objectName: id("Letter rule") });
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: tx, y: y + 0.08, w: tw, h: 0.36, rectRadius: 0.08,
        fill: { color: OK_BG }, line: { color: OK_BG, width: 0 }, objectName: id("Principle tag") });
      s.addText(tag, { x: tx, y: y + 0.08, w: tw, h: 0.36, fontSize: 12, bold: true, color: OK_TEXT, align: "center",
        valign: "middle", margin: 0, isTextBox: true, objectName: id("Principle tag text") });
    });
    s.addImage({ data: mark, x: lx + 0.5, y: ly + lh - 0.74, w: 0.45, h: 0.45, objectName: "Letter sign-off mark" });
    s.addText("Yours, Letterpal", { x: lx + 1.08, y: ly + lh - 0.77, w: 4, h: 0.5, fontSize: 22, italic: true, color: MUTED,
      margin: 0, isTextBox: true, objectName: "Letter sign-off" });

    // The proof, as stamps. Every part of a stamp shares one centre, so each can rotate on its own.
    const cx = 10.85, sw = 2.35, sh = 1.42;
    const stamps = [
      ["120/120", "evals passed", C.background1, C.text1, 4],
      ["36/36", "prompt-injection checks", C.accent5, C.text1, -3],
      ["1799", "every scam's one step", C.accent6, DANGER_TEXT, 2.5],
    ];
    stamps.forEach(([value, label, fill, color, rot], i) => {
      const cy = 2.2 + i * 1.6, x = cx - sw / 2, y = cy - sh / 2;
      s.addShape(pres.shapes.RECTANGLE, { x: x + 0.06, y: y + 0.06, w: sw, h: sh, rotate: rot, fill: { color: C.text1 },
        line: { color: C.text1, width: 0 }, objectName: id("Stamp edge") });
      s.addShape(pres.shapes.RECTANGLE, { x, y, w: sw, h: sh, rotate: rot, fill: { color: C.background1 },
        line: { color: C.text1, width: 1.5, dashType: "sysDash" }, objectName: id("Stamp") });
      s.addShape(pres.shapes.RECTANGLE, { x: x + 0.13, y: y + 0.13, w: sw - 0.26, h: sh - 0.26, rotate: rot,
        fill: { color: fill }, line: { color: C.text1, width: 0.75 }, objectName: id("Stamp face") });
      s.addText([
        { text: value, options: { fontSize: 32, bold: true, color, breakLine: true } },
        { text: label, options: { fontSize: 11, color: C.text2 } },
      ], { x: x + 0.13, y: y + 0.13, w: sw - 0.26, h: sh - 0.26, rotate: rot, align: "center", valign: "middle",
        margin: 0, isTextBox: true, objectName: id("Stamp text") });
    });
    // Postmark over the first stamp: the day the live app was tested.
    const pd = 1.0, px = cx + 0.72, py = 1.0;
    s.addShape(pres.shapes.OVAL, { x: px, y: py, w: pd, h: pd, rotate: -12, fill: { color: C.background2 },
      line: { color: C.accent4, width: 1.5 }, objectName: "Postmark" });
    s.addText([
      { text: "TESTED LIVE", options: { breakLine: true } },
      { text: "8 DEC 2026", options: { breakLine: true } },
      { text: "SINGAPORE" },
    ], { x: px, y: py, w: pd, h: pd, rotate: -12, fontSize: 8, bold: true, color: C.accent4, align: "center",
      valign: "middle", margin: 0, isTextBox: true, objectName: "Postmark text" });
    s.addText("Not yet: seniors' own mail, native Malay and Tamil review, third-party testing.",
      { x: cx - 1.7, y: 6.28, w: 3.4, h: 0.4, fontSize: 10, color: DANGER_TEXT, align: "center", margin: 0,
        isTextBox: true, objectName: "Not yet" });
    s.addText("Principles: Model AI Governance Framework, 2nd ed. (PDPC, IMDA, 2020). Privacy: Personal Data Protection Act (PDPA).",
      { x: M, y: 6.68, w: 9.0, h: 0.3, fontSize: 9, color: C.text2, margin: 0, isTextBox: true, objectName: "Sources" });
    s.addNotes("Responsible AI, written as five promises to Mdm Tan, and each one is enforced in code, not just asked of the model. We show the line behind every amount and date, so she can check it: that's explainable. We say a scheme may help and the agency decides; code blocks \"you are eligible\" in every language: that's fair. Only she or her circle pays or submits anything, and no one joins her circle until she taps Allow: that's human-centric. We never keep her photo or voice, and we mask her NRIC, in the spirit of the PDPA. The rest map to Singapore's Model AI Governance Framework: explainable, transparent and fair, and human-centric. The stamps are the proof from the live test on 8 December: 120 of 120 evals, 36 of 36 prompt-injection checks, and every scam gets one step, call ScamShield 1799. Malay and Tamil have since passed 40 of 40 runs, and 10 of 10 phone photos of printed letters were read correctly. And what's not done yet: letters from seniors' own mailboxes, a native speaker reading the Malay and Tamil, and third-party testing.");
  }

  // ---- 13. Feasibility -----------------------------------------------------------------------
  pres.addSection({ title: "Feasibility" });
  {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Feasibility" });
    title(s, "Ready for a Shadow Pilot with an Active Ageing Centre", "Shadow Pilot");

    // The track, drawn once as an image (ink under yellow, round joins); stations and words sit on it natively.
    // Coordinates in hundredths of an inch. Stages from docs/10-pilot-and-scaling.md (our proposal, not a standard).
    const y1 = 3.0, y2 = 4.5;
    const track = `M 95 ${y1 * 100} L 520 ${y1 * 100} Q 560 ${y1 * 100} 580 ${y1 * 100 + 30} L 650 ${y2 * 100 - 30} Q 670 ${y2 * 100} 710 ${y2 * 100} L 1225 ${y2 * 100}`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1333" height="750" viewBox="0 0 1333 750">
      <path d="${track}" fill="none" stroke="#${INK}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${track}" fill="none" stroke="#${HL}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const trackPng = await sharp(Buffer.from(svg), { density: 216 }).png().toBuffer();
    s.addImage({ data: "image/png;base64," + trackPng.toString("base64"), x: 0, y: 0, w: W, h: 7.5, objectName: "Pilot line",
      altText: "A line from dry run to limited live" });

    const stations = [
      { x: 1.45, y: y1, num: "0", name: "Dry run", lines: ["Team only, with letters", "staff volunteer · 1 week"] },
      { x: 4.4, y: y1, num: "1", name: "Shadow", lines: ["Staff help as usual; Letterpal", "is graded afterwards · 4–6 weeks"], next: true },
      { x: 8.2, y: y2, num: "2", name: "Assisted", lines: ["The helper checks every answer", "first · 2–4 weeks"] },
      { x: 11.55, y: y2, num: "3", name: "Limited live", lines: ["Letter types that passed,", "helper on call · reviewed monthly"] },
    ];
    for (const st of stations) {
      const d = 0.48, pw = st.next ? 1.0 : d;
      s.addShape(st.next ? pres.shapes.ROUNDED_RECTANGLE : pres.shapes.OVAL, { x: st.x - pw / 2, y: st.y - d / 2, w: pw, h: d,
        rectRadius: st.next ? d / 2 : undefined, fill: { color: C.background1 }, line: { color: C.text1, width: 3.5 },
        objectName: id("Station " + st.num) });
      s.addText(st.num, { x: st.x - pw / 2, y: st.y - d / 2, w: pw, h: d, align: "center", valign: "middle", fontSize: 17,
        bold: true, color: C.text1, margin: 0, isTextBox: true, objectName: id("Station number") });
      s.addText(st.name, { x: st.x - 1.4, y: st.y - 0.92, w: 2.8, h: 0.42, align: "center", valign: "bottom", fontSize: 20,
        bold: true, color: C.text1, margin: 0, isTextBox: true, objectName: id("Station name") });
      s.addText(st.lines.join("\n"), { x: st.x - 1.5, y: st.y + 0.36, w: 3.0, h: 0.6, align: "center", valign: "top",
        fontSize: 12.5, color: C.text2, margin: 0, isTextBox: true, objectName: id("Station detail") });
    }
    s.addText("Next stop", { x: 4.4 - 0.7, y: y1 - 1.25, w: 1.4, h: 0.3, align: "center", valign: "middle", fontSize: 11,
      bold: true, color: C.text1, fill: { color: C.accent1 }, margin: 0, isTextBox: true, objectName: "Next stop tag" });

    // The gate between Shadow and Assisted.
    const gx = 6.15, gy = 1.55, gw = 3.45, gh = 1.4;
    card(s, gx, gy, gw, gh, { name: "Gate card", fill: "E8F3EC", line: C.accent3, edge: C.accent3 });
    s.addText([
      { text: "Gate to Assisted", options: { bold: true, fontSize: 14, breakLine: true } },
      { text: "At least 95% of facts match the helper", options: { fontSize: 12.5, breakLine: true } },
      { text: "0 harmful errors in the last 50 letters", options: { fontSize: 12.5, breakLine: true } },
      { text: "Every scam the helper spotted, flagged", options: { fontSize: 12.5 } },
    ], { x: gx + 0.2, y: gy + 0.1, w: gw - 0.35, h: gh - 0.2, color: "0F4F33", valign: "middle", margin: 0, paraSpaceAfter: 2,
      isTextBox: true, objectName: "Gate rules" });
    s.addShape(pres.shapes.LINE, { x: 6.12, y: gy + gh + 0.06, w: 0.35, h: 0.62, flipH: true,
      line: { color: C.accent3, width: 2, dashType: "sysDot", endArrowType: "oval" }, objectName: "Gate pointer" });

    // Fare card: the monthly cost.
    const fx = M + 0.05, fy = 5.3, fw = 4.6, fh = 1.3;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: fx + 0.08, y: fy + 0.08, w: fw, h: fh, rectRadius: 0.16, rotate: -2,
      fill: { color: C.text1 }, line: { color: C.text1, width: 0 }, objectName: "Fare card edge" });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: fx, y: fy, w: fw, h: fh, rectRadius: 0.16, rotate: -2,
      fill: { color: C.accent4 }, line: { color: C.text1, width: 1.5 }, objectName: "Fare card" });
    s.addText([
      { text: "Monthly AI cost for 1,000 seniors, expected", options: { fontSize: 12.5, breakLine: true } },
      { text: "~US$120", options: { fontSize: 36, bold: true, breakLine: true } },
      { text: "4 letters each at ~US$0.03 · plus hosting under US$20", options: { fontSize: 11.5 } },
    ], { x: fx + 0.25, y: fy + 0.08, w: fw - 0.4, h: fh - 0.16, rotate: -2, color: "FFFFFF", valign: "middle", margin: 0,
      isTextBox: true, objectName: "Fare card text" });

    // Who hosts it, and who pays: the centre, as part of the letter help it already gives (our proposal).
    s.addText([
      { text: "The centre hosts it and pays; it's free to Mdm Tan", options: { bold: true, fontSize: 15, color: C.text1, breakLine: true } },
      { text: "Fei Yue (Senja AAC) · People's Association CCs · IMDA Digital Ambassadors", options: { fontSize: 13, color: C.text2, breakLine: true } },
      { text: "No organisation has agreed yet.", options: { fontSize: 13, color: C.accent2 } },
    ], { x: 5.75, y: 5.4, w: W - M - 5.75, h: 1.1, valign: "middle", margin: 0, paraSpaceAfter: 3, isTextBox: true,
      objectName: "Partners" });
    s.addNotes("It runs today on Cloud Run in Singapore, tested live in four languages and on phone photos of printed letters, and five people aged 50 to 79 have tried it. The next stop is a shadow pilot with an Active Ageing Centre: staff help seniors as usual, and Letterpal's answers are graded afterwards before anyone relies on them. It moves to the assisted stage only when at least 95% of facts match the helper, there are zero harmful errors in the last 50 letters, and every scam the helper spotted was flagged. From assisted to limited live, the helper must correct fewer than 1 in 20 answers and say it saves time. These stages are our proposal, not a standard. Cost at 1,000 seniors, expected: about US$120 a month for the AI, at four letters each and about US$0.03 a letter to read, explain and speak, measured from token counts at list prices; questions and Cloud Vision come on top; Cloud Run and Firestore should stay under US$20. Mdm Tan never pays: the centre runs it as part of the letter help it already gives, so the cost sits in its service budget. Possible hosts are Fei Yue's Senja AAC, People's Association community centres and IMDA's Digital Ambassadors. No organisation has agreed yet.");
  }

  // ---- 14. Close -----------------------------------------------------------------------------
  pres.addSection({ title: "Close" });
  {
    const s = pres.addSlide({ masterName: "DARK", sectionTitle: "Close" });
    s.addText("Letterpal's Own To-Do List", { x: M, y: 0.55, w: 8, h: 0.7, fontSize: 34, bold: true, color: C.background1,
      margin: 0, isTextBox: true, objectName: "Close title" });

    // The roadmap, drawn in the app's own To do / Done style.
    const lx = M, ly = 1.5, lw = 7.35, lh = 5.35;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: lx, y: ly, w: lw, h: lh, rectRadius: 0.22, fill: { color: C.background2 },
      line: { color: C.background2, width: 0 }, objectName: "To-do panel" });
    // Tabs: To do (active, with its count) and Done.
    const tx = lx + 0.3, ty = ly + 0.25;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: tx, y: ty, w: 1.5, h: 0.48, rectRadius: 0.24, fill: { color: C.background1 },
      line: { color: C.text1, width: 1.5 }, objectName: "To do tab" });
    s.addText("To do", { x: tx + 0.2, y: ty, w: 0.8, h: 0.48, fontSize: 15, bold: true, color: C.text1, valign: "middle",
      margin: 0, isTextBox: true, objectName: "To do label" });
    s.addShape(pres.shapes.OVAL, { x: tx + 1.07, y: ty + 0.09, w: 0.3, h: 0.3, fill: { color: C.accent1 },
      line: { color: C.text1, width: 1 }, objectName: "To do count circle" });
    s.addText("4", { x: tx + 1.07, y: ty + 0.09, w: 0.3, h: 0.3, fontSize: 11, bold: true, color: C.text1, align: "center",
      valign: "middle", margin: 0, isTextBox: true, objectName: "To do count" });
    s.addText("Done  4", { x: tx + 1.75, y: ty, w: 1.2, h: 0.48, fontSize: 15, color: C.text2, valign: "middle", margin: 0,
      isTextBox: true, objectName: "Done tab" });

    const todo = [
      ["Shadow pilot at one AAC", "Active Ageing Centre, graded before it's relied on", "Pilot"],
      ["Check a number someone gave you", "Our first planned pilot feature", "Safety"],
      ["Real mail, native review", "Seniors' own letters; a native Malay and Tamil read", "Reach"],
      ["Data stays in Singapore", "Gemini through Vertex AI when a partner needs it", "Privacy"],
    ];
    const rx = lx + 0.3, rw = lw - 0.6, rh = 0.82;
    for (let i = 0; i < todo.length; i++) {
      const [head, body, tag] = todo[i];
      const ry = ly + 0.98 + i * (rh + 0.14);
      card(s, rx, ry, rw, rh, { name: id("To-do row") });
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: rx + 0.25, y: ry + (rh - 0.32) / 2, w: 0.32, h: 0.32, rectRadius: 0.06,
        fill: { color: C.background1 }, line: { color: C.text1, width: 1.75 }, objectName: id("Checkbox") });
      s.addText([
        { text: head, options: { bold: true, fontSize: 17, color: C.text1, breakLine: true } },
        { text: body, options: { fontSize: 12.5, color: C.text2 } },
      ], { x: rx + 0.8, y: ry + 0.06, w: rw - 2.3, h: rh - 0.12, valign: "middle", margin: 0, isTextBox: true,
        objectName: id("To-do text") });
      s.addText(tag, { x: rx + rw - 1.3, y: ry + (rh - 0.34) / 2, w: 1.1, h: 0.34, fontSize: 11, bold: true, color: C.text1,
        align: "center", valign: "middle", fill: { color: C.accent5 }, rectRadius: 0.17, shape: pres.shapes.ROUNDED_RECTANGLE,
        margin: 0, isTextBox: true, objectName: id("To-do tag") });
    }
    // What's already done.
    const dy = ly + lh - 0.55;
    s.addImage({ data: await icon("LuCircleCheck", "16704A"), x: rx, y: dy + 0.06, w: 0.3, h: 0.3, objectName: "Done icon" });
    s.addText([
      { text: "Done: ", options: { bold: true } },
      { text: "built · tested in 4 languages and on photos · 5 testers · on Cloud Run" },
    ], { x: rx + 0.42, y: dy, w: rw - 0.42, h: 0.42, fontSize: 13, color: "0F4F33", valign: "middle", margin: 0,
      isTextBox: true, objectName: "Done line" });

    // Right: Pal, then the live app as a ticket.
    const px = lx + lw + 0.35, pw = W - M - px;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: px, y: ly, w: pw, h: 3.1, rectRadius: 0.22, fill: { color: C.background2 },
      line: { color: C.background2, width: 0 }, objectName: "Pal backing" });
    const palW = 2.3;
    s.addImage({ data: pal.data, x: px + (pw - palW) / 2, y: ly + (3.1 - palW * pal.ratio) / 2, w: palW, h: palW * pal.ratio,
      objectName: "Pal waving" });
    const qy = ly + 3.35, qh = lh - 3.35;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: px, y: qy, w: pw, h: qh, rectRadius: 0.16, fill: { color: C.accent1 },
      line: { color: C.background2, width: 2, dashType: "dash" }, objectName: "Try it ticket" });
    const qs = qh - 0.4;
    s.addShape(pres.shapes.RECTANGLE, { x: px + 0.2, y: qy + 0.2, w: qs, h: qs, fill: { color: C.background1 },
      line: { color: C.text1, width: 1 }, objectName: "QR backing" });
    s.addImage({ data: qr, x: px + 0.28, y: qy + 0.28, w: qs - 0.16, h: qs - 0.16, objectName: "QR code to the live app" });
    s.addText([
      { text: "Try it now", options: { bold: true, fontSize: 20, breakLine: true } },
      { text: "A Letter Becomes a To-Do, Not a Worry.", options: { bold: true, fontSize: 13, breakLine: true } },
      { text: "letterpal-n64wsjkiaa-as.a.run.app", options: { fontSize: 9.5 } },
    ], { x: px + qs + 0.38, y: qy + 0.15, w: pw - qs - 0.5, h: qh - 0.3, color: C.text1, valign: "middle", margin: 0,
      paraSpaceAfter: 4, isTextBox: true, objectName: "Try it text" });
    s.addNotes("Here's Letterpal's own to-do list. Done: it's built; tested in four languages, 160 of 160 runs, and on 10 of 10 phone photos; tried by five people; and running on Cloud Run in Singapore. Next: a shadow pilot with one Active Ageing Centre, graded before anyone relies on it; checking a phone number someone gave you, our first planned pilot feature; seniors' own letters in the same evaluations, and native speakers reading the Malay and Tamil, which passed 40 of 40 runs; and Gemini through Vertex AI in Singapore when a partner needs data to stay here, once we've checked the models we use are offered there. Scan the code to try it. Letterpal: a letter becomes a to-do, not a worry.");
  }

  await pres.writeFile({ fileName: OUT });
  if (SKILL_THEME) {
    const { applyTheme } = require(SKILL_THEME);
    await applyTheme(OUT, THEME);
  }
  console.log("wrote", path.relative(ROOT, OUT));
}

main().catch((e) => { console.error(e); process.exit(1); });
