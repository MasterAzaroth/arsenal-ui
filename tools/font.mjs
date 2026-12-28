/** SF Pro exists only on Apple devices, so in pictures Inter stands in for it, and Nunito for its rounded version. Never shipped. */
import { readFile } from 'node:fs/promises';
const font = async name => `url(data:font/woff2;base64,${(await readFile(new URL(`../node_modules/@fontsource-variable/${name}`, import.meta.url))).toString('base64')})`;
export const fontCss = async () => `@font-face{font-family:Standin;src:${await font('inter/files/inter-latin-opsz-normal.woff2')};font-weight:100 900}
@font-face{font-family:StandinRound;src:${await font('nunito/files/nunito-latin-wght-normal.woff2')};font-weight:200 1000}
:root,:root *{--font-text:Standin,sans-serif;--font-rounded:StandinRound}html,body,button,input,textarea,select{font-family:Standin,sans-serif!important}`;
