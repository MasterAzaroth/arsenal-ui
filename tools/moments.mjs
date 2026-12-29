/**
 * The moving moments of skilltree as strips of still frames, because a screenshot can't show motion.
 *   node tools/moments.mjs ../skilltree/dist review/motion
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { webkit } from 'playwright';
import { fontCss } from './font.mjs';
import { serve } from './serve.mjs';
import { openSkill, passBoss, seedSkilltree } from './demo/skilltree.mjs';

const [dist, out] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const PORT = 4371, base = `http://127.0.0.1:${PORT}`;
const server = await serve(dist, PORT);
const browser = await webkit.launch();
const css = await fontCss();
const open = async (theme, reducedMotion) => {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, bypassCSP: true, serviceWorkers: 'block', colorScheme: theme, reducedMotion });
  ctx.setDefaultTimeout(10_000);
  await ctx.addInitScript(() => { StorageManager.prototype.persisted = StorageManager.prototype.persist = async () => true; });
  await ctx.addInitScript(text => { const add = () => { const s = document.createElement('style'); s.textContent = text; document.documentElement.append(s); }; if (document.documentElement) add(); else document.addEventListener('readystatechange', add, { once: true }); }, css);
  return ctx.newPage();
};
/** Stops every animation of the page at one moment. */
const freeze = (page, time) => page.evaluate(t => document.getAnimations().forEach(a => { a.pause(); a.currentTime = t; }), time);

async function unlock(theme, reduced) {
  const page = await open(theme, reduced);
  await seedSkilltree(page, base, 'full');
  await page.goto(`${base}/skills`);
  await openSkill(page, 'tree');
  await page.waitForTimeout(1200);
  await page.getByRole('radio', { name: 'List' }).click();
  await page.getByRole('checkbox', { name: 'Te-form of common verbs' }).click();
  await page.waitForTimeout(500);
  await page.getByRole('radio', { name: 'Tree' }).click();
  await page.waitForFunction(() => document.querySelector('.edge-light'));
  const shots = [];
  for (const time of [150, 300, 450, 750, 1050, 1300]) {
    await freeze(page, time);
    shots.push([`${time} ms`, await page.screenshot({ clip: { x: 0, y: 170, width: 393, height: 560 } })]);
  }
  await page.close();
  return shots;
}
async function cleared(theme) {
  const page = await open(theme, 'no-preference');
  await seedSkilltree(page, base, 'boss');
  await page.goto(base);
  await page.waitForTimeout(1500);
  await passBoss(page);
  await page.getByRole('dialog', { name: /cleared/ }).waitFor();
  const t = Date.now(), shots = [];
  for (let i = 0; i < 6; i++) shots.push([`${Date.now() - t} ms`, await page.screenshot({ clip: { x: 0, y: 0, width: 393, height: 852 } })]);
  await page.close();
  return shots;
}
async function level(theme) {
  const page = await open(theme, 'no-preference');
  await seedSkilltree(page, base, 'boss');
  await page.goto(base);
  await page.waitForTimeout(1500);
  const shots = [];
  // Steps until something is reached.
  for (let i = 0; i < 6 && !shots.length; i++) {
    await page.getByRole('checkbox').first().click();
    if (await page.locator('.news-banner:popover-open').waitFor({ timeout: 1200 }).then(() => true, () => false)) {
      await page.waitForTimeout(700);
      shots.push(['level', await page.screenshot({ clip: { x: 0, y: 0, width: 393, height: 560 } })]);
    }
  }
  await page.close();
  return shots;
}
async function strip(name, shots, width) {
  const page = await browser.newPage({ viewport: { width: shots.length * (width + 16) + 16, height: 100 }, deviceScaleFactor: 1.5 });
  await page.setContent(`<style>body{margin:0;padding:16px;background:#3a393f;display:flex;gap:16px;font:600 13px system-ui;color:#fff;width:max-content}figure{margin:0}img{display:block;margin-top:6px;border-radius:10px;width:${width}px}</style>${shots.map(([label, png]) => `<figure>${label}<img src="data:image/png;base64,${png.toString('base64')}"></figure>`).join('')}`);
  await writeFile(`${out}/${name}.png`, await page.locator('body').screenshot());
  await page.close();
}
await Promise.all([
  unlock('dark', 'no-preference').then(s => strip('unlock', s, 300)),
  unlock('dark', 'reduce').then(s => strip('unlock-reduced', s.slice(-1), 300)),
  cleared('dark').then(s => strip('cleared', s, 300)),
  level('dark').then(s => s.length ? strip('level', s, 300) : console.log('no level reached')),
]);
await browser.close();
server.close();
