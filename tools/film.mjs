/**
 * Frame strips of movements in the design concepts: WebKit in slow motion, a few pictures each, side by side.
 *   node tools/film.mjs out [--only focus-open,reward]
 */
import { execFileSync } from 'node:child_process';
import { mkdir, rm } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { webkit } from 'playwright';
import { phone, tap } from './concepts.mjs';
import { serve } from './serve.mjs';

const { values: a, positionals: [out] } = parseArgs({ allowPositionals: true, options: { only: { type: 'string' } } });
const PORTS = { weekly: 4711, skilltree: 4712, ledger: 4713 }, only = a.only?.split(',');
const tmp = `${out}/frames`; await mkdir(tmp, { recursive: true });
for (const [app, port] of Object.entries(PORTS)) await serve(`../${app}/dist`, port);

/** Slows down Motion (it reads performance.now and requestAnimationFrame) and CSS animations alike. Without `animate` Motion moves everything itself, so nothing escapes. Clocks on screen keep the real time. */
const slow = page => page.addInitScript(() => {
  const real = performance.now.bind(performance), raf = requestAnimationFrame.bind(window); let base = real(), at = base, k = 1;
  delete Element.prototype.animate;
  const t = r => at + (r - base) / k;
  performance.now = () => t(real());
  window.requestAnimationFrame = f => raf(r => f(t(Math.max(r, base))));
  window.__slow = n => { const r = real(); at = t(r); base = r; k = n; };
  const rate = () => { for (const x of document.getAnimations?.() ?? []) if (x.playbackRate !== 1 / k) x.playbackRate = 1 / k; raf(rate); };
  raf(rate);
});
const wait = (p, ms = 700) => p.waitForTimeout(ms);
const drag = async (p, from, to, x = 200) => { await p.mouse.move(x, from); await p.mouse.down(); for (let i = 1; i <= 12; i++) await p.mouse.move(x, from + ((to - from) * i) / 12); };

/** Where, what comes before, what starts it, and at which milliseconds to look. */
const FILMS = {
  'weekly-focus-open': ['weekly', '/flow', null, p => tap(p, 'Start'), [40, 90, 150, 230, 400]],
  'weekly-focus-back': ['weekly', '/flow', async p => { await tap(p, 'Start'); await wait(p); await drag(p, 160, 420); }, p => p.mouse.up(), [0, 60, 120, 200, 380]],
  'weekly-flow-done': ['weekly', '/flow', null, p => tap(p, 'Done'), [20, 80, 140, 220, 400]],
  'weekly-cards-done': ['weekly', '/cards', null, p => tap(p, 'Done'), [20, 100, 200, 320, 500]],
  'weekly-dial-point': ['weekly', '/dial', null, async p => { const b = await p.getByRole('slider').boundingBox(); await p.mouse.click(b.x + b.width * 0.905, b.y + b.height * 0.42); }, [20, 80, 140, 220, 400]],
  'weekly-plan-next': ['weekly', '', async p => { await tap(p, /Plan my week/); await wait(p); }, p => tap(p, /Next:/), [20, 80, 140, 220, 400]],
  'ledger-workout-open': ['ledger', '/flow', null, p => tap(p, 'Start'), [40, 90, 150, 230, 400]],
  'ledger-panel-grows': ['ledger', '/panel', async p => { await tap(p, /Start Push day/); await wait(p); }, p => tap(p, /Leave/), [60, 140, 240, 360, 600]],
  'ledger-panel-timer-saved': ['ledger', '/panel', async p => { await tap(p, /Practise Reading/); await wait(p); await tap(p, 'Finish'); await wait(p); await tap(p, '4 of 5', 'radio'); }, p => tap(p, 'Save'), [60, 200, 400, 700, 1100]],
  'ledger-log-set': ['ledger', '', async p => { await tap(p, /^Workout/); await wait(p); }, p => tap(p, 'Log set 3'), [20, 80, 160, 300, 500]],
  'skilltree-practice-open': ['skilltree', '/tree', null, p => tap(p, 'Continue'), [40, 90, 150, 230, 400]],
  'skilltree-reward': ['skilltree', '/flow', async p => { await tap(p, 'Continue'); await wait(p); }, p => p.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click(), [150, 450, 750, 1050, 1300, 2300]],
  'skilltree-boss': ['skilltree', '', async p => { await tap(p, /Try a boss/); await wait(p); await tap(p, 'I tried it'); await wait(p, 400); await tap(p, 'Passed'); await wait(p, 400); await tap(p, 'A', 'radio'); }, p => tap(p, 'Save'), [150, 400, 650, 900, 1300, 2000]],
};

const browser = await webkit.launch(), jobs = Object.entries(FILMS).filter(([n]) => !only || only.includes(n));
await Promise.all(Array.from({ length: 5 }, async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [name, [app, path, before, start, times]] = job, page = await phone(browser, 'pro', 'dark'), k = Math.max(...times) > 800 ? 8 : 14, shots = [];
    const shoot = async ms => { const f = `${tmp}/${name}-${shots.length}.png`; await page.screenshot({ path: f }); shots.push(`${ms}=${f}`); };
    try {
      await slow(page); await page.goto(`http://127.0.0.1:${PORTS[app]}/concepts${path}`); await page.locator('main').first().waitFor(); await wait(page, 500);
      await before?.(page); await shoot('before');
      await page.evaluate(n => window.__slow(n), k);
      const from = Date.now(); await start(page);
      for (const t of times) { const rest = from + t * k - Date.now(); if (rest > 0) await page.waitForTimeout(rest); await shoot(`${Math.round((Date.now() - from) / k)} ms`); }
      await page.evaluate(() => window.__slow(1)); await wait(page, 900); await shoot('after');
    } catch (e) { console.log(`  ${name}: ${String(e).split('\n')[0].slice(0, 200)}`); process.exitCode = 1; }
    execFileSync('node', ['tools/sheet.mjs', `${out}/${name}.png`, '180', ...shots]);
    await page.context().close();
  }
}));
await browser.close(); await rm(tmp, { recursive: true }); process.exit();
