/** Checks every pair of tokens that can meet on screen (WCAG AA) and writes the table into DESIGN.md. Fails if one misses. */
import { readFile, writeFile } from 'node:fs/promises';
import { blend, formatHex, converter, parse, toGamut, wcagContrast } from 'culori';
import { ACCENT_HUES, AREA_COLOURS, SOFT, TRACK, accent, colours } from '../src/tokens.ts';

const toOklch = converter('oklch'), inGamut = toGamut('rgb', 'oklch');
const solid = (colour, on = '#000') => formatHex(blend([on, inGamut(parse(colour))], 'normal'));
const SURFACES = ['bg', 'surface-1', 'surface-2', 'surface-3'];
const rows = []; let failed = 0;
for (const theme of ['dark', 'light']) {
  const c = colours[theme];
  const check = (name, colour, need, grounds) => {
    const ratios = Object.entries(grounds).map(([ground, value]) => [ground, wcagContrast(solid(colour), value)]);
    const worst = ratios.reduce((a, b) => (b[1] < a[1] ? b : a));
    if (worst[1] < need) failed++;
    rows.push(`| ${theme} | ${name} | ${need} | ${worst[1].toFixed(1)} on ${worst[0]} | ${worst[1] >= need ? 'pass' : '**FAIL**'} |`);
    if (worst[1] < need) console.log('FAIL', theme, name, worst[0], worst[1].toFixed(2));
  };
  const surfaces = Object.fromEntries(SURFACES.map(s => [s, solid(c[s])]));
  for (const text of ['text-primary', 'text-secondary', 'text-tertiary', 'success', 'warning', 'danger']) check(text, c[text], 4.5, surfaces);
  for (const s of ['success', 'warning', 'danger']) check(`${s} on its tint`, c[s], 4.5, { 'surface-1': solid(c[`${s}-tint`], surfaces['surface-1']), 'bg': solid(c[`${s}-tint`], surfaces.bg) });
  for (const name of Object.keys(ACCENT_HUES)) {
    const a = accent(name, theme);
    check(`${name} ink`, a.ink, 4.5, surfaces);
    check(`${name} ink on its tint`, a.ink, 4.5, { 'surface-1': solid(a.tint, surfaces['surface-1']), 'bg': solid(a.tint, surfaces.bg) });
    check(`text on ${name} fill`, a.on, 4.5, { fill: solid(a.fill) });
    check(`${name} mark`, a.mark, 3, surfaces);
  }
  // The line of a day: words in blocks, on taken and on empty time, also where it is over. Any area colour can come, so all hues are tried.
  const over = (top, ground, part) => { const [x, y] = [solid(top), ground].map(v => parse(v)); return formatHex({ mode: 'rgb', ...Object.fromEntries(['r', 'g', 'b'].map(k => [k, x[k] * part + y[k] * (1 - part)])) }); };
  const [track, past] = TRACK[theme].map(p => over(c['text-primary'], surfaces.bg, p / 100)), [l, chroma] = SOFT[theme];
  const soft = [...AREA_COLOURS.map(a => c[`area-${a}`]), c['text-tertiary'], ...Array.from({ length: 24 }, (_, i) => `oklch(${l} ${chroma} ${i * 15})`)];
  const each = (list, f) => Object.fromEntries(list.map((v, i) => [`colour ${i + 1}`, f(v)]));
  const inks = soft.map(v => { const s = solid(v), lightness = toOklch(s).l; return [lightness < 0.56 ? '#ffffff' : '#000000', s]; });
  for (const ink of ['#ffffff', '#000000']) { const grounds = inks.filter(([i]) => i === ink).map(([, g]) => g); if (grounds.length) check(`${ink === '#ffffff' ? 'white' : 'black'} title in a block`, ink, 4.5, each(grounds, g => g)); }
  check('title in a block that is over', c['text-primary'], 4.5, each(soft, v => over(v, surfaces.bg, 0.4)));
  check('name of a busy time', c['text-secondary'], 4.5, { track, past });
  for (const area of AREA_COLOURS) check(`area ${area} (dots, rings)`, c[`area-${area}`], 3, { 'bg': surfaces.bg, 'surface-1': surfaces['surface-1'], 'surface-2': surfaces['surface-2'] });
}
const file = new URL('../DESIGN.md', import.meta.url);
const START = '<!-- contrast:start -->', END = '<!-- contrast:end -->';
const table = `${START}\n\n| Theme | Pair | Needs | Worst case | |\n|---|---|---|---|---|\n${rows.join('\n')}\n\n${END}`;
const doc = await readFile(file, 'utf8').catch(() => '');
if (doc.includes(START)) await writeFile(file, doc.slice(0, doc.indexOf(START)) + table + doc.slice(doc.indexOf(END) + END.length));
console.log(`${rows.length} pairs checked, ${failed} failed`);
process.exit(failed ? 1 : 0);
