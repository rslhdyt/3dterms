// Renders the social preview cards that build.mjs wrote to .og/ into dist/og/ with headless Chrome.
// Usage: node build.mjs && node og.mjs   (set CHROME=/path/to/chrome-headless-shell to pick a binary)
// Unchanged cards are reused from .og-cache/, so only edited terms are re-rendered.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const SRC = path.join(ROOT, '.og'), CACHE = path.join(ROOT, '.og-cache'), OUT = path.join(ROOT, 'dist', 'og');

// chrome-headless-shell is used because full Chrome can hang in --screenshot mode on macOS.
function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const base = path.join(os.homedir(), '.cache/puppeteer/chrome-headless-shell');
  const found = fs.existsSync(base) && fs.readdirSync(base).sort().reverse()
    .map(v => path.join(base, v, fs.readdirSync(path.join(base, v))[0] || '', 'chrome-headless-shell')).find(c => fs.existsSync(c));
  if (!found) throw new Error('No chrome-headless-shell found. Run `npx @puppeteer/browsers install chrome-headless-shell` or set CHROME=/path/to/binary.');
  return found;
}

const chrome = findChrome();
const css = ['dist/style.css', 'site/og.css'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('');
const jobs = [];
for (const lang of fs.readdirSync(SRC)) for (const f of fs.readdirSync(path.join(SRC, lang))) {
  const html = path.join(SRC, lang, f), name = f.replace(/\.html$/, '');
  const hash = crypto.createHash('sha1').update(css + fs.readFileSync(html, 'utf8')).digest('hex').slice(0, 12);
  jobs.push({ html, cached: path.join(CACHE, lang, `${name}.${hash}.png`), out: path.join(OUT, lang, name + '.png') });
}

let rendered = 0;
async function render(job) {
  if (!fs.existsSync(job.cached)) {
    fs.mkdirSync(path.dirname(job.cached), { recursive: true });
    for (const old of fs.readdirSync(path.dirname(job.cached))) {
      if (old.startsWith(path.basename(job.out, '.png') + '.')) fs.rmSync(path.join(path.dirname(job.cached), old));
    }
    await run(chrome, ['--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1200,630',
      '--virtual-time-budget=5000', `--screenshot=${job.cached}`, 'file://' + job.html], { timeout: 60000 });
    if (!fs.existsSync(job.cached)) throw new Error(`Chrome did not write ${job.cached}`);
    rendered++;
  }
  fs.mkdirSync(path.dirname(job.out), { recursive: true });
  fs.copyFileSync(job.cached, job.out);
}

const queue = jobs.slice();
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await render(queue.shift()); }));
console.log(`OG images: ${jobs.length} written to dist/og/ (${rendered} rendered, ${jobs.length - rendered} from cache)`);
