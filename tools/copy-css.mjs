/** Joins the style sheets into dist/theme.css. */
import { readFile, writeFile } from 'node:fs/promises';
const read = f => readFile(new URL(`../src/styles/${f}`, import.meta.url), 'utf8');
await writeFile(new URL('../dist/theme.css', import.meta.url), (await Promise.all(['tokens.css', 'base.css', 'components.css'].map(read))).join('\n') + '\n/* The utility classes the components use. */\n@source "./index.js";\n');
