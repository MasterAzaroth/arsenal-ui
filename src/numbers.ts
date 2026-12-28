/** "72,5" and "72.5" both mean 72.5. `null`: empty. `undefined`: not a number (yet). */
export function parseNumber(text: string): number | null | undefined {
  const clean = text.replace(/[\s\u00a0\u202f']/g, '').replace('−', '-');
  if (!clean) return null;
  if (!/^-?(\d+([.,]\d*)?|[.,]\d+)$/.test(clean)) return undefined;
  const value = Number(clean.replace(',', '.'));
  return Number.isFinite(value) ? value : undefined;
}

const grouped = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 });
const plain = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3, useGrouping: false });
/** 1234.5 → "1,234.5", or "1234.5" while editing. */
export const formatNumber = (value: number, group = true): string => (group ? grouped : plain).format(value).replace('-', '−');
