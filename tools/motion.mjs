/**
 * What moves in Weekly and Ledger, as strips of frames and as measured times.
 *   node tools/motion.mjs ../weekly/dist ../ledger/dist review/motion
 * In Chromium: WebKit's database on Windows answers a tap only after 100 to 1100 ms, here it is about 30.
 * Each action also runs with "Reduce Motion", where the first frame has to be the last one.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { fontCss } from './font.mjs';
import { serve } from './serve.mjs';
import { NOW, TIMEZONE } from './demo/clock.mjs';
import { seedLedger } from './demo/ledger.mjs';
import { seedWeekly } from './demo/weekly.mjs';

const [weekly, ledger, out] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const servers = [await serve(weekly, 4375), await serve(ledger, 4376)];
const W = 'http://127.0.0.1:4375', L = 'http://127.0.0.1:4376';
const browser = await chromium.launch(), css = await fontCss();
const open = async reducedMotion => {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, bypassCSP: true, serviceWorkers: 'block', colorScheme: 'dark', locale: 'en-GB', timezoneId: TIMEZONE, reducedMotion });
  ctx.setDefaultTimeout(10_000);
  await ctx.addInitScript(() => { StorageManager.prototype.persisted = StorageManager.prototype.persist = async () => true; });
  await ctx.addInitScript(now => { const Real = Date, offset = now - Real.now(); window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + offset); } static now() { return Real.now() + offset; } }; }, NOW.getTime());
  const page = await ctx.newPage();
  page.font = () => page.addStyleTag({ content: css });
  return page;
};
/** Frames right after an action, and how long anything inside `watch` kept moving or fading. */
async function film(page, act, watch) {
  await page.evaluate(sel => {
    const seen = window.seen = { last: 0, start: 0, log: [] }; let before = '';
    const look = now => {
      if (seen.start) {
        const state = [...document.querySelectorAll(sel)].map(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return [r.top.toFixed(1), r.height.toFixed(1), s.opacity, s.backgroundColor, s.transform].join(); }).join('|');
        if (state !== before) { seen.last = now - seen.start; before = state; seen.log.push(Math.round(seen.last)); }
      }
      requestAnimationFrame(look);
    };
    document.addEventListener('click', () => { seen.start ||= performance.now(); }, true);
    requestAnimationFrame(look);
  }, watch);
  await act();
  const t = Date.now(), shots = [];
  for (let i = 0; i < 6; i++) shots.push([`${Date.now() - t} ms`, await page.screenshot({ clip: { x: 0, y: 0, width: 393, height: 852 } })]);
  await page.waitForTimeout(900);
  return { shots, ms: Math.round(await page.evaluate(() => window.seen.last)), log: await page.evaluate(() => window.seen.log) };
}
const tick = async mode => {
  const page = await open(mode);
  await seedWeekly(page, W, 'full'); await page.goto(W); await page.font(); await page.waitForTimeout(1200);
  const r = await film(page, () => page.getByRole('checkbox', { name: /Reply to the vocal coach/ }).first().click(), 'main *');
  await page.close(); return r;
};
const sheet = async mode => {
  const page = await open(mode);
  await seedLedger(page, L, 'full'); await page.goto(L); await page.font(); await page.waitForTimeout(1200);
  const r = await film(page, () => page.getByRole('button', { name: 'Log something' }).click(), '[role=dialog], dialog');
  await page.close(); return r;
};
const set = async mode => {
  const page = await open(mode);
  await seedLedger(page, L, 'workout');
  await page.goto(L + '/workout'); await page.font(); await page.waitForTimeout(1200);
  const r = await film(page, () => page.getByRole('checkbox', { name: /Bench press, Set 3 done/ }).click(), 'main *');
  await page.close(); return r;
};
async function strip(name, shots, width) {
  const page = await browser.newPage({ viewport: { width: shots.length * (width + 16) + 16, height: 900 }, deviceScaleFactor: 1.5 });
  await page.setContent(`<!doctype html><style>body{margin:0;padding:16px;background:#3a393f;display:flex;gap:16px;font:600 13px system-ui;color:#fff;width:max-content}figure{margin:0}img{display:block;margin-top:6px;border-radius:10px;width:${width}px}</style>${shots.map(([label, png]) => `<figure>${label}<img src="data:image/png;base64,${png.toString('base64')}"></figure>`).join('')}`);
  await writeFile(`${out}/${name}.png`, await page.locator('body').screenshot());
  await page.close();
}
await Promise.all(Object.entries({ 'weekly-tick': tick, 'ledger-sheet': sheet, 'ledger-set': set }).map(async ([name, run]) => {
  try {
    const [normal, reduced] = await Promise.all([run('no-preference'), run('reduce')]);
    await strip(name, [...normal.shots, ['Reduce Motion, first frame', reduced.shots[0][1]]], 260);
    console.log(name, `settled after ${normal.ms} ms, with Reduce Motion ${reduced.ms} ms (${reduced.log.length} steps: ${reduced.log.slice(0, 12).join(', ')})`);
  } catch (e) { console.log(name, 'FAILED', e.message.slice(0, 400)); process.exitCode = 1; }
}));
await browser.close();
servers.forEach(s => s.close());
