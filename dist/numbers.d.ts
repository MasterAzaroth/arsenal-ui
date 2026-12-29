/** "72,5" and "72.5" both mean 72.5. `null`: empty. `undefined`: not a number (yet). */
export declare function parseNumber(text: string): number | null | undefined;
/** 1234.5 → "1,234.5", or "1234.5" while editing. */
export declare const formatNumber: (value: number, group?: boolean) => string;
