/**
 * Draws the three app icons: app-icons/<app>/icon.svg and the PNGs made from it. Also a picture of them on a made-up home screen.
 * One grid (512, corners of the glyph at 144 and 368), one stroke, one accent each. The top right corner stays open for the lilac dot.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { formatHex, parse, toGamut } from 'culori';
import { chromium } from 'playwright';
import { accent } from '../src/tokens.ts';

const hex = c => formatHex(toGamut('rgb', 'oklch')(parse(c)));
const LILAC = hex(accent('lilac', 'dark').fill);
const DOT = 38;
const dots = (...at) => at.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${DOT}" fill="currentColor"/>`).join('');
const GLYPHS = {
  // Seven days, like the first week on a calendar page. The dot is today.
  weekly: dots([144, 256], [256, 256], [368, 256], [144, 368], [256, 368], [368, 368]),
  // Three nodes, growing upwards. The dot is the one just unlocked.
  skilltree: `<path d="M144 144 256 368 368 144" stroke-width="28"/><circle cx="256" cy="368" r="46" fill="currentColor"/><circle cx="144" cy="144" r="46" fill="currentColor"/>`,
  // Three bars that rise. The dot is the record.
  ledger: '<path d="M144 380v-48M256 380v-98M368 380V232" stroke-width="52"/>',
};
const glyph = name => `<g fill="none" stroke="none" color="${hex(accent(name, 'dark').fill)}" stroke-linecap="round" stroke-linejoin="round">${GLYPHS[name].replaceAll('<path', '<path stroke="currentColor"')}</g><circle cx="368" cy="144" r="${DOT}" fill="${LILAC}"/>`;
const svg = (name, scale = 1) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#000"/><g transform="translate(${256 * (1 - scale)} ${256 * (1 - scale)}) scale(${scale})">${glyph(name)}</g></svg>\n`;

const browser = await chromium.launch();
const png = async (html, width, height, file, scale = 1) => {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.setContent(`<style>*{margin:0;box-sizing:border-box}svg{display:block;width:100%;height:100%}</style>${html}`);
  await page.screenshot({ path: file }); await page.close();
};
await Promise.all(Object.keys(GLYPHS).map(async name => {
  const dir = `app-icons/${name}`;
  await mkdir(dir, { recursive: true });
  await writeFile(`${dir}/icon.svg`, svg(name));
  // Android cuts up to 20 % off the edge, so the maskable one is a little smaller.
  await writeFile(`${dir}/icon-maskable.svg`, svg(name, 0.84));
  for (const size of [180, 192, 512]) await png(svg(name), size, size, `${dir}/icon-${size}.png`);
  await png(svg(name, 0.84), 512, 512, `${dir}/icon-maskable-512.png`);
}));

const NAMES = { weekly: 'Weekly', skilltree: 'Skill Tree', ledger: 'Ledger' };
const app = (inner, name) => `<div style="width:80px;text-align:center"><div style="width:60px;height:60px;margin:0 auto 6px;border-radius:13.5px;overflow:hidden">${inner}</div><span style="font:400 12px Segoe UI">${name}</span></div>`;
const plain = c => `<div style="width:100%;height:100%;background:${c}"></div>`;
const row = Object.keys(GLYPHS).map(n => app(svg(n), NAMES[n])).join('');
const grey = ['#5b6472', '#6d7687', '#4c5563', '#7b8494', '#5b6472', '#66707f', '#4c5563', '#7b8494', '#5b6472'];
const wall = (bg, colour) => `<div style="width:393px;height:420px;padding:44px 18px;background:${bg};color:${colour};display:grid;grid-template-columns:repeat(4,1fr);gap:26px 0;justify-items:center;align-content:start">${app(plain(grey[0]), 'Mail')}${app(plain(grey[1]), 'Maps')}${app(plain(grey[2]), 'Notes')}${app(plain(grey[3]), 'Music')}${row}${app(plain(grey[4]), 'Clock')}${app(plain(grey[5]), 'Photos')}${app(plain(grey[6]), 'Weather')}${app(plain(grey[7]), 'Books')}${app(plain(grey[8]), 'Files')}</div>`;
await mkdir('review/icons', { recursive: true });
await png(`<div style="display:flex">${wall('linear-gradient(160deg,#39415a,#161922)', '#fff')}${wall('linear-gradient(160deg,#dfe4ee,#b9c3d6)', '#15171c')}</div>`, 786, 420, 'review/icons/home-screen.png', 2);
await png(`<div style="display:flex;gap:24px;padding:24px;background:#2a2a30">${Object.keys(GLYPHS).map(n => `<div style="width:240px;height:240px;border-radius:54px;overflow:hidden">${svg(n)}</div>`).join('')}</div>`, 816, 288, 'review/icons/large.png', 2);
await browser.close();
