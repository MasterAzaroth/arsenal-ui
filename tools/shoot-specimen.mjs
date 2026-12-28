/** Pictures of the specimen's views: node tools/shoot-specimen.mjs outDir view[,view] [app] [full] [width] */
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { webkit } from 'playwright';
import { fontCss } from './font.mjs';
import { serve } from './serve.mjs';
const [out, views, app = '', full = '', width = '393'] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const server = await serve(new URL('../specimen/dist', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1').replaceAll('%20', ' '), 0);
const css = await fontCss(), browser = await webkit.launch();
await Promise.all(views.split(',').flatMap(v => ['dark', 'light'].map(async theme => {
  const page = await browser.newPage({ viewport: { width: Number(width), height: 852 }, deviceScaleFactor: Number(width) > 500 ? 1.5 : 3, bypassCSP: true });
  page.on('pageerror', e => console.log(v, 'ERROR', e.message)); page.on('console', m => m.type() === 'error' && console.log(v, m.text()));
  await page.goto(`http://127.0.0.1:${server.address().port}/?view=${v}&theme=${theme}${app ? `&app=${app}` : ''}`);
  await page.addStyleTag({ content: css });
  await page.waitForTimeout(700);
  await page.screenshot({ path: join(out, `${v}-${theme}.png`), fullPage: !!full });
})));
await browser.close(); server.close();
