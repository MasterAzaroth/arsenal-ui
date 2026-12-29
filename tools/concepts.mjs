/**
 * Pictures of the design concepts, in WebKit, iPhone sizes, with the strip iOS leaves for the clock.
 *   node tools/concepts.mjs weekly=../weekly/dist out [--only flow,dial] [--sizes pro,se] [--themes dark,light] [--port 4701]
 * SF Pro exists only on Apple devices, so Inter stands in for it. The concepts hold their own made-up data.
 */
import { mkdir } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { webkit } from 'playwright';
import { fontCss } from './font.mjs';
import { serve } from './serve.mjs';

export const SIZES = { pro: { width: 393, height: 852, strip: 59, bottom: 34, scale: 2 }, se: { width: 375, height: 667, strip: 20, bottom: 0, scale: 2 } };
const css = await fontCss();
export async function phone(browser, size, theme, extra = {}) {
  const s = SIZES[size];
  const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: s.scale, isMobile: true, hasTouch: true, bypassCSP: true, serviceWorkers: 'block', colorScheme: theme, timezoneId: 'Europe/Berlin', locale: 'en-GB', ...extra });
  ctx.setDefaultTimeout(8000);
  await ctx.addInitScript(() => { localStorage.setItem('weekly-onboarded', '1'); StorageManager.prototype.persisted = StorageManager.prototype.persist = async () => true; });
  await ctx.addInitScript(text => { const add = () => { const el = document.createElement('style'); el.textContent = text; document.documentElement.append(el); }; if (document.documentElement) add(); else document.addEventListener('DOMContentLoaded', add); }, `${css} html{--strip:${s.strip}px!important;--safe-b:${s.bottom}px!important}`);
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('  PAGE ERROR', String(e).slice(0, 200)));
  page.on('console', m => { if (m.type() === 'error' && !/Content Security|Failed to load/.test(m.text())) console.log('  CONSOLE', m.text().slice(0, 200)); });
  return page;
}
/** Text means the whole name, a pattern means a part of it. */
export const tap = (page, name, role = 'button') => page.getByRole(role, { name, exact: typeof name === 'string' }).first().click();
const wait = (page, ms = 650) => page.waitForTimeout(ms);

/** Each picture: where to go, then what to tap. */
export const SHOTS = {
  weekly: {
    gallery: ['', async () => undefined],
    flow: ['/flow', async () => undefined],
    dial: ['/dial', async () => undefined],
    'dial-free': ['/dial', async p => { const b = await p.getByRole('slider').boundingBox(); await p.mouse.click(b.x + b.width * 0.905, b.y + b.height * 0.42); await wait(p, 300); }],
    cards: ['/cards', async () => undefined],
    current: ['/current', async () => undefined],
    'task-sheet': ['/flow', async p => { await tap(p, /Gym: upper body/); await wait(p); }],
    focus: ['', async p => { await tap(p, /Focus timer/); await wait(p); }],
    'plan-1': ['', async p => { await tap(p, /Plan my week/); await wait(p); }],
    'plan-2': ['', async p => { await tap(p, /Plan my week/); await wait(p); await tap(p, 'Bring all'); await tap(p, /Next:/); await wait(p); }],
    'plan-3': ['', async p => { await tap(p, /Plan my week/); await wait(p); await tap(p, 'Bring all'); await tap(p, /Step 3/); await wait(p); await tap(p, /Guitar: the new song/); await wait(p, 300); }],
    'plan-4': ['', async p => { await tap(p, /Plan my week/); await wait(p); await tap(p, 'Bring all'); await tap(p, /Step 3/); await wait(p); await tap(p, 'Suggest days'); await wait(p, 300); await tap(p, /Step 4/); await wait(p); }],
    'tab-plan': ['/flow', async p => { await tap(p, 'Plan'); await wait(p, 300); }],
  },
  skilltree: {
    gallery: ['', async () => undefined],
    flow: ['/flow', async () => undefined],
    tree: ['/tree', async () => undefined],
    'tree-locked': ['/tree', async p => { await tap(p, /Te-form of common verbs/); await wait(p, 300); }],
    pages: ['/pages', async () => undefined],
    'pages-2': ['/pages', async p => { await tap(p, 'Figure drawing'); await wait(p, 800); }],
    practice: ['', async p => { await tap(p, /Practise a step/); await wait(p); }],
    count: ['', async p => { await tap(p, /Practise and count/); await wait(p); }],
    end: ['', async p => { await tap(p, /Practise a step/); await wait(p); await tap(p, 'Done'); await wait(p, 2600); }],
    boss: ['', async p => { await tap(p, /Try a boss/); await wait(p); }],
    'boss-how': ['', async p => { await tap(p, /Try a boss/); await wait(p); await tap(p, 'I tried it'); await wait(p, 400); }],
    'boss-note': ['', async p => { await tap(p, /Try a boss/); await wait(p); await tap(p, 'I tried it'); await wait(p, 400); await tap(p, 'Passed'); await wait(p, 400); await tap(p, 'A', 'radio'); }],
    'boss-end': ['', async p => { await tap(p, /Try a boss/); await wait(p); await tap(p, 'I tried it'); await wait(p, 400); await tap(p, 'Passed'); await wait(p, 400); await tap(p, 'A', 'radio'); await tap(p, 'Save'); await wait(p, 2600); }],
    'boss-not-yet': ['', async p => { await tap(p, /Try a boss/); await wait(p); await tap(p, 'I tried it'); await wait(p, 400); await tap(p, 'Not yet'); await wait(p, 400); await p.getByLabel('Note').fill('Set the table before the guests come.'); await tap(p, 'C', 'radio'); await tap(p, 'Save'); await wait(p); }],
    'tab-me': ['/flow', async p => { await tap(p, 'Me'); await wait(p, 300); }],
  },
};

if (process.argv[1]?.endsWith('concepts.mjs')) {
  const { values: a, positionals: [app_, out] } = parseArgs({ allowPositionals: true, options: { only: { type: 'string' }, sizes: { type: 'string', default: 'pro,se' }, themes: { type: 'string', default: 'dark,light' }, port: { type: 'string', default: '4701' } } });
  const [app, dist] = app_.split('='), only = a.only?.split(','), base = `http://127.0.0.1:${a.port}`;
  await mkdir(out, { recursive: true });
  await serve(dist, Number(a.port));
  const browser = await webkit.launch();
  const jobs = a.sizes.split(',').flatMap(size => a.themes.split(',').map(theme => ({ size, theme })));
  await Promise.all(jobs.map(async ({ size, theme }) => {
    const page = await phone(browser, size, theme);
    for (const [name, [path, act]] of Object.entries(SHOTS[app])) {
      if (only && !only.includes(name)) continue;
      try { await page.goto(`${base}/concepts${path}`); await wait(page, 500); await act(page); await page.screenshot({ path: `${out}/${app}-${name}-${size}-${theme}.png` }); }
      catch (e) { console.log(`  ${name} ${size} ${theme}: ${String(e).split('\n')[0].slice(0, 200)}`); await page.screenshot({ path: `${out}/${app}-${name}-${size}-${theme}.png` }); }
    }
  }));
  await browser.close(); process.exit(0);
}
