/**
 * Screenshots of the apps, in WebKit (Safari's engine), with demo data.
 *   node tools/shoot.mjs --out review/before --dirs "weekly=…,skilltree=…,ledger=…" [--app weekly] [--only today,plan] [--variant full] [--sizes pro,se] [--themes dark,light] [--full]
 * SF Pro exists only on Apple devices, so here Inter stands in for it. The apps themselves load no fonts.
 */
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { webkit } from 'playwright';
import { NOW, TIMEZONE } from './demo/clock.mjs';
import { ledgerScreens, seedLedger } from './demo/ledger.mjs';
import { seedSkilltree, skilltreeScreens } from './demo/skilltree.mjs';
import { seedWeekly, weeklyScreens } from './demo/weekly.mjs';
import { serve } from './serve.mjs';

const { values: a } = parseArgs({ options: { out: { type: 'string' }, dirs: { type: 'string' }, app: { type: 'string' }, only: { type: 'string' }, variant: { type: 'string', default: 'full' }, sizes: { type: 'string', default: 'pro,se' }, themes: { type: 'string', default: 'dark,light' }, full: { type: 'boolean', default: false }, scroll: { type: 'string' }, suffix: { type: 'string', default: '' } } });
const SIZES = { pro: { viewport: { width: 393, height: 852 }, deviceScaleFactor: 3 }, se: { viewport: { width: 375, height: 667 }, deviceScaleFactor: 2 } };
const APPS = { weekly: { port: 4301, seed: seedWeekly, screens: weeklyScreens }, skilltree: { port: 4302, seed: seedSkilltree, screens: skilltreeScreens }, ledger: { port: 4303, seed: seedLedger, screens: ledgerScreens } };
const font = async name => `url(data:font/woff2;base64,${(await readFile(new URL(`../node_modules/@fontsource-variable/${name}`, import.meta.url))).toString('base64')})`;
export const FONT_CSS = `@font-face{font-family:Standin;src:${await font('inter/files/inter-latin-opsz-normal.woff2')};font-weight:100 900}
@font-face{font-family:StandinRound;src:${await font('nunito/files/nunito-latin-wght-normal.woff2')};font-weight:200 1000}
:root{--font-sans:Standin!important;--default-font-family:Standin!important}html,body,button,input,textarea,select{font-family:Standin,sans-serif!important}
:root{--font-display:Standin!important}:root[data-numbers=rounded]{--font-display:StandinRound!important}`;

const browser = await webkit.launch();
const dirs = Object.fromEntries((a.dirs ?? '').split(',').filter(Boolean).map(d => d.split('=')));
const context = size => browser.newContext({ ...SIZES[size], isMobile: true, hasTouch: true, timezoneId: TIMEZONE, locale: 'en-GB', bypassCSP: true, serviceWorkers: 'block' });
function shiftDate(now) {
  const Real = Date, offset = now - Real.now();
  window.Date = class extends Real {
    constructor(...args) { if (args.length) super(...args); else super(Real.now() + offset); }
    static now() { return Real.now() + offset; }
  };
}
async function prepare(ctx) {
  ctx.setDefaultTimeout(10_000);
  // Only the calendar moves. Playwright's own clock also replaces animation frames, which leaves sheets stuck off-screen.
  await ctx.addInitScript(shiftDate, NOW.getTime());
  await ctx.addInitScript(css => {
    const add = () => { const s = document.createElement('style'); s.textContent = css; document.documentElement.append(s); };
    if (document.documentElement) add(); else document.addEventListener('readystatechange', add, { once: true });
  }, FONT_CSS);
}
/** Waits until the text on the page stays the same, so nothing is still loading. */
async function settled(page, atLeast = 2200) {
  await page.waitForTimeout(atLeast); // a phone's database engine on Windows is slow to answer
  let last = '', same = 0;
  for (let i = 0; i < 80 && same < 8; i++) {
    const now = await page.evaluate(() => document.body.innerText + document.querySelectorAll('svg *').length);
    same = now === last && now.length > 60 ? same + 1 : 0;
    last = now;
    await page.waitForTimeout(150);
  }
}
let count = 0;
async function shootApp(name) {
  const app = APPS[name], base = `http://127.0.0.1:${app.port}`;
  const server = await serve(dirs[name], app.port);
  const screens = app.screens.filter(s => !a.only || a.only.split(',').includes(s[0]));
  const variants = new Map();
  for (const s of screens) { const v = a.variant === 'full' ? s[3] ?? 'full' : a.variant; variants.set(v, [...(variants.get(v) ?? []), s]); }
  const out = join(a.out, name);
  await mkdir(out, { recursive: true });
  // One page per device size: the data is written once, then the theme switches on the same page.
  await Promise.all([...variants].flatMap(([variant, list]) => a.sizes.split(',').map(async size => {
    const ctx = await context(size);
    await prepare(ctx);
    const p = await ctx.newPage();
    p.on('pageerror', e => console.log(name, 'ERROR', e.message));
    await app.seed(p, base, variant);
    for (const [screen, path, act] of list) {
      try {
        await p.goto(base + path);
        await settled(p);
        if (act) { await act(p); await settled(p, 300); }
        if (a.scroll) { await p.evaluate(y => window.scrollTo(0, y), Number(a.scroll)); await p.waitForTimeout(400); }
        for (const theme of a.themes.split(',')) {
          await p.emulateMedia({ colorScheme: theme });
          await p.waitForTimeout(250);
          await p.screenshot({ path: join(out, `${screen}${a.suffix}-${size}-${theme}.png`), fullPage: a.full });
          count++;
        }
      } catch (e) { console.log(name, screen, size, 'FAILED', e.message.split('\n')[0]); }
    }
    await ctx.close();
  })));
  server.close();
}
const t = Date.now();
await Promise.all(Object.keys(dirs).filter(n => !a.app || a.app.split(',').includes(n)).map(shootApp));
await browser.close();
console.log(`${count} screenshots in ${Math.round((Date.now() - t) / 1000)} s`);
process.exit(0);
