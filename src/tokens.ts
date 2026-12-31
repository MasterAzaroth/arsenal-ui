/**
 * The one place where Arsenal's values live. `npm run theme` turns them into CSS (src/styles/tokens.css),
 * `npm run contrast` checks every pair and writes the table in DESIGN.md.
 */

export const APPS = ['weekly', 'skilltree', 'ledger'] as const;
export type AppName = (typeof APPS)[number];
export type ThemeName = 'dark' | 'light';

/** Hue of each accent. Lilac belongs to the whole set, the others to one app each. */
export const ACCENT_HUES = { lilac: 300, weekly: 265, skilltree: 340, ledger: 165 } as const;
export type AccentName = keyof typeof ACCENT_HUES;

export const AREA_COLOURS = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'violet', 'pink'] as const;
export type AreaColour = (typeof AREA_COLOURS)[number];

const ok = (l: number, c: number, h: number, alpha?: number): string => `oklch(${l} ${c} ${h}${alpha === undefined ? '' : ` / ${alpha}`})`;

type AreaSteps = Record<AreaColour, readonly [lightness: number, hue: number, chroma?: number]>;
const AREA_STEPS: Record<ThemeName, { chroma: number; steps: AreaSteps }> = {
  dark: { chroma: 0.1, steps: { red: [0.7, 26], orange: [0.75, 67], yellow: [0.875, 100], green: [0.88, 159], teal: [0.7, 186], blue: [0.88, 236], violet: [0.7, 288], pink: [0.81, 344] } },
  light: { chroma: 0.13, steps: { red: [0.62, 12, 0.18], orange: [0.53, 55, 0.135], yellow: [0.637, 105], green: [0.494, 158, 0.14], teal: [0.618, 200], blue: [0.468, 251, 0.12], violet: [0.643, 281, 0.147], pink: [0.449, 339, 0.149] } },
};
const areas = (theme: ThemeName): Record<`area-${AreaColour}`, string> => {
  const { chroma, steps } = AREA_STEPS[theme];
  return Object.fromEntries(AREA_COLOURS.map(name => [`area-${name}`, ok(steps[name][0], steps[name][2] ?? chroma, steps[name][1])])) as Record<`area-${AreaColour}`, string>;
};

/** Lightness and strength for colours a user picked, so they sit among the area colours. */
/** The empty line of a day, and the part of it that is over: so much of the text colour over the page. */
export const TRACK = { dark: [14, 6], light: [9, 4] } as const;
export const SOFT: Record<ThemeName, readonly [lightness: number, chroma: number]> = { dark: [0.78, 0.1], light: [0.58, 0.125] };
/**
 * A colour from the user's data, in the softness of the set. Its hue stays, so everyone's own colours stay apart;
 * lightness and strength follow the theme. Greys stay grey.
 */
export function soften(hex: string): string {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  if (![r, g, b].every(Number.isFinite)) return hex;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const hue = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  return `oklch(var(--soft-l) min(var(--soft-c), ${Math.hypot(x, y).toFixed(3)}) ${hue.toFixed(1)})`;
}

/** Greys, meaning and area colours. The accents come from `accent()`. */
export const colours = {
  dark: {
    'bg': '#000000',
    'surface-1': ok(0.17, 0.006, 290),
    'surface-2': ok(0.21, 0.007, 290),
    'surface-3': ok(0.25, 0.008, 290),
    'hairline': ok(1, 0, 0, 0.08),
    'hairline-strong': ok(1, 0, 0, 0.14),
    'text-primary': ok(0.96, 0.004, 290),
    'text-secondary': ok(0.76, 0.01, 290),
    'text-tertiary': ok(0.64, 0.01, 290),
    'scrim': ok(0, 0, 0, 0.6),
    'status-bar': 'transparent',
    // How much of an area's colour a large background takes on.
    'wash': '28%',
    'success': ok(0.78, 0.11, 150),
    'success-tint': ok(0.78, 0.11, 150, 0.14),
    'warning': ok(0.78, 0.11, 80),
    'warning-tint': ok(0.78, 0.11, 80, 0.14),
    'danger': ok(0.78, 0.11, 25),
    'danger-tint': ok(0.78, 0.11, 25, 0.14),
    ...areas('dark'),
  },
  light: {
    'bg': ok(0.97, 0.003, 290),
    'surface-1': '#ffffff',
    'surface-2': '#ffffff',
    'surface-3': ok(0.94, 0.004, 290),
    'hairline': ok(0, 0, 0, 0.08),
    'hairline-strong': ok(0, 0, 0, 0.14),
    'text-primary': ok(0.18, 0.01, 290),
    'text-secondary': ok(0.43, 0.01, 290),
    'text-tertiary': ok(0.52, 0.01, 290),
    'scrim': ok(0, 0, 0, 0.32),
    // An installed web app always gets a white clock from iOS, so light needs something dark behind it.
    'status-bar': ok(0.18, 0.01, 290),
    'wash': '14%',
    'success': ok(0.5, 0.13, 150),
    'success-tint': ok(0.5, 0.13, 150, 0.1),
    'warning': ok(0.5, 0.13, 80),
    'warning-tint': ok(0.5, 0.13, 80, 0.1),
    'danger': ok(0.5, 0.15, 25),
    'danger-tint': ok(0.5, 0.15, 25, 0.1),
    ...areas('light'),
  },
} as const;
export type ColourName = keyof (typeof colours)['dark'];

export interface Accent {
  /** Fills: the main button, a selected chip. Pastel in both themes. */
  fill: string;
  /** Text and icons. Pastel on dark, a deep step of the same hue on light. */
  ink: string;
  /** Rings, bars and lines without text. At least 3:1 on every surface. */
  mark: string;
  /** A quiet background behind ink. */
  tint: string;
  /** Text and icons on `fill`. */
  on: string;
}
export function accent(name: AccentName, theme: ThemeName): Accent {
  const hue = ACCENT_HUES[name];
  const fill = ok(0.8, 0.1, hue), on = ok(0.2, 0.03, hue);
  return theme === 'dark'
    ? { fill, on, ink: fill, mark: fill, tint: ok(0.8, 0.1, hue, 0.14) }
    : { fill, on, ink: ok(0.49, 0.14, hue), mark: ok(0.6, 0.14, hue), tint: ok(0.6, 0.14, hue, 0.12) };
}

/** [size, line height, weight] in px, after Apple's text styles. */
export const type = {
  'large-title': [34, 41, 700],
  'title1': [28, 34, 700],
  'title2': [22, 28, 600],
  'title3': [20, 25, 600],
  'headline': [17, 22, 600],
  'body': [17, 22, 400],
  'callout': [16, 21, 400],
  'subhead': [15, 20, 400],
  'footnote': [13, 18, 400],
  'caption1': [12, 16, 400],
  'caption2': [11, 13, 400],
  /** Only for a timer that fills the screen. */
  'display-xl': [96, 96, 600],
  'display-l': [64, 68, 600],
  'display-m': [48, 52, 600],
} as const;
export type TypeStyle = keyof typeof type;

export const fonts = {
  sans: 'system-ui, -apple-system, "SF Pro Text", "Helvetica Neue", sans-serif',
  rounded: 'ui-rounded, "SF Pro Rounded", system-ui, -apple-system, sans-serif',
} as const;

/** The only distances in use, in px. */
export const space = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64] as const;
export const radius = { chip: 8, control: 12, group: 14, sheet: 22, pill: 999 } as const;
export const iconSizes = [16, 20, 24] as const;
export const ICON_STROKE = 1.75;

export const motion = {
  /** ms */
  fast: 120,
  base: 200,
  sheet: 320,
  enter: [0.2, 0.8, 0.2, 1],
  leave: [0.4, 0, 1, 1],
  /** For anything that follows a finger. Critically damped: it settles without bouncing. */
  spring: { type: 'spring', stiffness: 420, damping: 42, mass: 1 },
} as const;
