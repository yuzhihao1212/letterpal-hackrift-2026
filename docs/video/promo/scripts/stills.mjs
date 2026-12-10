// QA helper: bundle once, render many stills at half size, tile them into one sheet.
// usage: node scripts/stills.mjs <name> <frame> [<frame> ...]   (props: voice render)
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition, openBrowser } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const [name, ...frames] = process.argv.slice(2);
const cols = Number(process.env.COLS ?? 3);
const scale = Number(process.env.SCALE ?? 0.5);
const outDir = path.resolve('out/qa/v2');
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public') });
const browser = await openBrowser('chrome', { chromiumOptions: { gl: 'angle' } });
const composition = await selectComposition({ serveUrl, id: 'LetterpalDemo', inputProps: { bgm: false, voice: false }, puppeteerInstance: browser });
const files = [];
for (const f of frames) {
  const out = path.join(outDir, `${name}-${String(f).padStart(4, '0')}.jpg`);
  await renderStill({ composition, serveUrl, output: out, frame: Number(f), imageFormat: 'jpeg', jpegQuality: 88, scale, puppeteerInstance: browser, inputProps: { bgm: false, voice: false } });
  files.push(out);
}
await browser.close({ silent: true });
const rows = Math.ceil(files.length / cols);
const args = ['-loglevel', 'error', '-y'];
files.forEach((f) => args.push('-i', f));
const W = Math.round(1920 * scale);
const H = Math.round(1080 * scale);
const lay = files.map((_, i) => `${(i % cols) * W}_${Math.floor(i / cols) * H}`).join('|');
if (files.length > 1) {
  args.push('-filter_complex', `${files.map((_, i) => `[${i}]`).join('')}xstack=inputs=${files.length}:layout=${lay}:fill=black`, path.join(outDir, `${name}-sheet.jpg`));
  execFileSync('ffmpeg', args);
}
console.log('done', name, rows, 'rows');
