/**
 * Measures what the rubric can measure, on the sample screens: text sizes, contrast, touch targets, left edges, accent use, overflow.
 *   node tools/audit.mjs "weekly=../weekly/dist,skilltree=../skilltree/dist,ledger=../ledger/dist" [--json out.json]
 */
import { writeFile } from 'node:fs/promises';
import { webkit } from 'playwright';
import { NOW, TIMEZONE } from './demo/clock.mjs';
import { ledgerScreens, seedLedger } from './demo/ledger.mjs';
import { seedSkilltree, skilltreeScreens } from './demo/skilltree.mjs';
import { seedWeekly, weeklyScreens } from './demo/weekly.mjs';
import { fontCss } from './font.mjs';
import { serve } from './serve.mjs';

const dirs = Object.fromEntries(process.argv[2].split(',').map(d => d.split('=')));
const variant = process.argv.includes('--edge') ? 'edge' : 'full';
const APPS = { weekly: [4381, seedWeekly, weeklyScreens, ['today']], skilltree: [4382, seedSkilltree, skilltreeScreens, ['next-up', 'tree']], ledger: [4383, seedLedger, ledgerScreens, ['today', 'workout']] };
const SIZES = { pro: { width: 393, height: 852 }, se: { width: 375, height: 667 } };
const css = await fontCss(), browser = await webkit.launch();

async function settled(page) {
  await page.waitForTimeout(2000);
  for (let i = 0, same = 0, last = ''; i < 60 && same < 6; i++) { const now = await page.evaluate(() => document.body.innerText); same = now === last && now.length > 60 ? same + 1 : 0; last = now; await page.waitForTimeout(150); }
}
/** Runs in the page. */
function measure() {
  const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const rgba = c => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = '#000'; canvas.fillStyle = c; canvas.fillRect(0, 0, 1, 1); const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255]; };
  const over = ([r, g, b, a], [R, G, B]) => [r * a + R * (1 - a), g * a + G * (1 - a), b * a + B * (1 - a), 1];
  const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const behind = el => { const layers = []; for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] === 1) break; } return layers.reverse().reduce((under, c) => over(c, under), [0, 0, 0, 1]); };
  const opacity = el => { let o = 1; for (let e = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
  const seen = el => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && !el.closest('.sr-only') && opacity(el) > 0.05 && getComputedStyle(el).visibility !== 'hidden'; };

  const sizes = {}, low = [], edges = {}, numbers = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode.data.trim(), el = walker.currentNode.parentElement;
    if (!text || !el || ['SCRIPT', 'STYLE'].includes(el.tagName) || !seen(el)) continue;
    const style = getComputedStyle(el), svg = Boolean(el.closest('svg')), size = parseFloat(style.fontSize);
    if (!svg && !el.closest('nav')) (sizes[Math.round(size * 10) / 10] ??= new Set()).add(text.slice(0, 18));
    if (!svg && /\d/.test(text) && !/tabular/.test(style.fontVariantNumeric)) numbers.push(text.slice(0, 24));
    const colour = rgba(svg ? style.fill : style.color), under = svg ? behind(el.closest('svg').parentElement) : behind(el);
    colour[3] *= opacity(el);
    const r = ratio(over(colour, under), under), large = size >= 24 || (size >= 18.6 && Number(style.fontWeight) >= 700);
    if (r < (large ? 3 : 4.5) && !el.closest(':disabled')) low.push(`${text.slice(0, 24)} ${r.toFixed(1)}`);
    const range = document.createRange(); range.selectNodeContents(walker.currentNode);
    const left = Math.round(range.getBoundingClientRect().left * 2) / 2;
    if (!svg && !el.closest('nav') && left < 72 && style.textAlign !== 'center') edges[left] = (edges[left] ?? 0) + 1;
  }
  const small = [];
  for (const el of document.querySelectorAll('button, a[href], input, select, textarea, [role=button], [role=checkbox], [role=switch], [role=slider]')) {
    if (!seen(el) || el.disabled) continue;
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (cx < 0 || cx > innerWidth || cy < 0 || cy > innerHeight) continue;
    const at = document.elementFromPoint(cx, cy);
    if (!at || !(el === at || el.contains(at))) continue; // covered by a floating part
    // Counted out from the middle until something else is hit, so padding made with ::before counts too.
    const reach = (dx, dy) => { let i = 0; while (i < 23) { const x = cx + dx * (i + 1), y = cy + dy * (i + 1); if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return 22; const e = document.elementFromPoint(x, y); if (e && !el.closest('nav') && e.closest('nav, .ui-fab, .ui-bar')) return 22; if (!e || !(el === e || el.contains(e) || (e.closest('label') && e.closest('label').contains(el)))) break; i++; } return i; };
    const w = reach(-1, 0) + reach(1, 0) + 1, h = reach(0, -1) + reach(0, 1) + 1;
    if (w < 43.5 || h < 43.5) small.push(`${el.getAttribute('aria-label') ?? el.textContent.trim().slice(0, 24)} ${w}×${h}`);
  }
  const root = getComputedStyle(document.documentElement), accents = ['--accent', '--accent-ink', '--accent-mark'].map(v => rgba(root.getPropertyValue(v)).join());
  const kinds = {};
  for (const el of document.querySelectorAll('body *')) {
    if (!seen(el)) continue;
    const s = getComputedStyle(el), svg = el instanceof SVGElement;
    const mine = [s.backgroundColor, ...(svg ? [s.stroke === 'none' ? '' : s.stroke, s.fill === 'none' ? '' : s.fill] : []), ...(!svg && [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim()) ? [s.color] : [])].filter(Boolean);
    if (mine.some(c => accents.includes(rgba(c).join()))) { const host = el.closest('nav, button, a, [role=checkbox]') ?? el; const k = host.tagName === 'NAV' || host.closest('nav') ? 'active tab' : host.getAttribute('aria-label')?.slice(0, 30) || host.className?.toString().slice(0, 30) || host.tagName; kinds[k] = (kinds[k] ?? 0) + 1; }
  }
  return { sizes: Object.fromEntries(Object.entries(sizes).map(([k, v]) => [k, [...v].slice(0, 3).join(' | ')])), low: [...new Set(low)], small, edges, numbers: [...new Set(numbers)], accent: kinds, wide: document.documentElement.scrollWidth > innerWidth };
}

const results = {};
await Promise.all(Object.keys(dirs).flatMap(name => {
  const [port, seed, screens, wanted] = APPS[name];
  return [serve(dirs[name], port).then(async server => {
    const jobs = new Map();
    for (const s of screens.filter(s => wanted.includes(s[0]))) { const v = variant === 'edge' ? variant : s[3] ?? variant; jobs.set(v, [...(jobs.get(v) ?? []), s]); }
    await Promise.all(Object.entries(SIZES).flatMap(([size, viewport]) => [...jobs].map(async ([variant, list]) => {
      const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true, timezoneId: TIMEZONE, locale: 'en-GB', bypassCSP: true, serviceWorkers: 'block' });
      ctx.setDefaultTimeout(10_000);
      await ctx.addInitScript(now => { const Real = Date, offset = now - Real.now(); window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + offset); } static now() { return Real.now() + offset; } }; }, NOW.getTime());
      await ctx.addInitScript(() => { StorageManager.prototype.persisted = StorageManager.prototype.persist = async () => true; });
      await ctx.addInitScript(text => { const add = () => { const s = document.createElement('style'); s.textContent = text; document.documentElement.append(s); }; if (document.documentElement) add(); else document.addEventListener('readystatechange', add, { once: true }); }, css);
      const page = await ctx.newPage(), base = `http://127.0.0.1:${port}`;
      await seed(page, base, variant);
      for (const [screen, path, act] of list) {
        await page.goto(base + path); await settled(page);
        if (act) { await act(page); await settled(page); }
        for (const theme of ['dark', 'light']) {
          await page.emulateMedia({ colorScheme: theme }); await page.waitForTimeout(350);
          results[`${name} ${screen} ${size} ${theme}`] = await page.evaluate(measure);
        }
      }
      await ctx.close();
    })));
    server.close();
  })];
}));
await browser.close();
for (const key of Object.keys(results).sort()) {
  const r = results[key];
  console.log(`\n${key}\n  sizes   ${Object.entries(r.sizes).map(([s, t]) => `${s} (${t})`).join('  ·  ')}\n  low     ${r.low.join(', ') || 'none'}\n  small   ${r.small.join(', ') || 'none'}\n  edges   ${JSON.stringify(r.edges)}\n  not tabular ${r.numbers.join(' | ') || 'none'}\n  accent  ${JSON.stringify(r.accent)}${r.wide ? '\n  WIDER THAN THE SCREEN' : ''}`);
}
const at = process.argv.indexOf('--json');
if (at > 0) await writeFile(process.argv[at + 1], JSON.stringify(results, null, 1));
process.exit(0);
