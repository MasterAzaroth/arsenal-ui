/** Puts several pictures next to each other: node tools/sheet.mjs out.png width "title=file" … */
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
const [out, width, ...items] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 400, height: 400 } });
const figures = await Promise.all(items.map(async i => { const at = i.lastIndexOf('='); return `<figure><figcaption>${i.slice(0, at)}</figcaption><img src="data:image/png;base64,${(await readFile(i.slice(at + 1))).toString('base64')}"></figure>`; }));
await page.setContent(`<style>body{margin:0;padding:24px;background:#3a3a40;display:inline-flex;gap:24px;align-items:flex-start;font:600 15px Segoe UI;color:#fff}figure{margin:0}figcaption{margin-bottom:10px}img{width:${width}px;border-radius:14px;display:block}</style>${figures.join('')}`);
await page.waitForTimeout(100);
await writeFile(out, await page.locator('body').screenshot());
await browser.close();
