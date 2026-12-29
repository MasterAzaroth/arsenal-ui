/** The iPhone start screens of an app: its glyph on black. `node tools/build-splash.mjs weekly ../weekly/public/splash` */
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const [app, out] = process.argv.slice(2);
/** Portrait screens: [css width, css height, pixel ratio]. */
const SCREENS = [[440, 956, 3], [402, 874, 3], [430, 932, 3], [393, 852, 3], [428, 926, 3], [390, 844, 3], [414, 896, 3], [375, 812, 3], [414, 896, 2], [375, 667, 2]];
const svg = await readFile(new URL(`../app-icons/${app}/icon.svg`, import.meta.url), 'utf8');
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
await Promise.all(SCREENS.map(async ([w, h, r]) => {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: r });
  await page.setContent(`<style>body{margin:0;height:100vh;display:grid;place-items:center;background:#000}svg{width:128px}</style>${svg}`);
  await page.screenshot({ path: join(out, `${w * r}x${h * r}.png`) });
}));
await browser.close();
