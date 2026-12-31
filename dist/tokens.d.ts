/**
 * The one place where Arsenal's values live. `npm run theme` turns them into CSS (src/styles/tokens.css),
 * `npm run contrast` checks every pair and writes the table in DESIGN.md.
 */
export declare const APPS: readonly ["weekly", "skilltree", "ledger"];
export type AppName = (typeof APPS)[number];
export type ThemeName = 'dark' | 'light';
/** Hue of each accent. Lilac belongs to the whole set, the others to one app each. */
export declare const ACCENT_HUES: {
    readonly lilac: 300;
    readonly weekly: 265;
    readonly skilltree: 340;
    readonly ledger: 165;
};
export type AccentName = keyof typeof ACCENT_HUES;
export declare const AREA_COLOURS: readonly ["red", "orange", "yellow", "green", "teal", "blue", "violet", "pink"];
export type AreaColour = (typeof AREA_COLOURS)[number];
/** Lightness and strength for colours a user picked, so they sit among the area colours. */
/** The empty line of a day, and the part of it that is over: so much of the text colour over the page. */
export declare const TRACK: {
    readonly dark: readonly [14, 6];
    readonly light: readonly [9, 4];
};
export declare const SOFT: Record<ThemeName, readonly [lightness: number, chroma: number]>;
/**
 * A colour from the user's data, in the softness of the set. Its hue stays, so everyone's own colours stay apart;
 * lightness and strength follow the theme. Greys stay grey.
 */
export declare function soften(hex: string): string;
/** Greys, meaning and area colours. The accents come from `accent()`. */
export declare const colours: {
    readonly dark: {
        readonly "area-red": string;
        readonly "area-orange": string;
        readonly "area-yellow": string;
        readonly "area-green": string;
        readonly "area-teal": string;
        readonly "area-blue": string;
        readonly "area-violet": string;
        readonly "area-pink": string;
        readonly bg: "#000000";
        readonly 'surface-1': string;
        readonly 'surface-2': string;
        readonly 'surface-3': string;
        readonly hairline: string;
        readonly 'hairline-strong': string;
        readonly 'text-primary': string;
        readonly 'text-secondary': string;
        readonly 'text-tertiary': string;
        readonly scrim: string;
        readonly 'status-bar': "transparent";
        readonly wash: "28%";
        readonly success: string;
        readonly 'success-tint': string;
        readonly warning: string;
        readonly 'warning-tint': string;
        readonly danger: string;
        readonly 'danger-tint': string;
    };
    readonly light: {
        readonly "area-red": string;
        readonly "area-orange": string;
        readonly "area-yellow": string;
        readonly "area-green": string;
        readonly "area-teal": string;
        readonly "area-blue": string;
        readonly "area-violet": string;
        readonly "area-pink": string;
        readonly bg: string;
        readonly 'surface-1': "#ffffff";
        readonly 'surface-2': "#ffffff";
        readonly 'surface-3': string;
        readonly hairline: string;
        readonly 'hairline-strong': string;
        readonly 'text-primary': string;
        readonly 'text-secondary': string;
        readonly 'text-tertiary': string;
        readonly scrim: string;
        readonly 'status-bar': string;
        readonly wash: "14%";
        readonly success: string;
        readonly 'success-tint': string;
        readonly warning: string;
        readonly 'warning-tint': string;
        readonly danger: string;
        readonly 'danger-tint': string;
    };
};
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
export declare function accent(name: AccentName, theme: ThemeName): Accent;
/** [size, line height, weight] in px, after Apple's text styles. */
export declare const type: {
    readonly 'large-title': readonly [34, 41, 700];
    readonly title1: readonly [28, 34, 700];
    readonly title2: readonly [22, 28, 600];
    readonly title3: readonly [20, 25, 600];
    readonly headline: readonly [17, 22, 600];
    readonly body: readonly [17, 22, 400];
    readonly callout: readonly [16, 21, 400];
    readonly subhead: readonly [15, 20, 400];
    readonly footnote: readonly [13, 18, 400];
    readonly caption1: readonly [12, 16, 400];
    readonly caption2: readonly [11, 13, 400];
    /** Only for a timer that fills the screen. */
    readonly 'display-xl': readonly [96, 96, 600];
    readonly 'display-l': readonly [64, 68, 600];
    readonly 'display-m': readonly [48, 52, 600];
};
export type TypeStyle = keyof typeof type;
export declare const fonts: {
    readonly sans: "system-ui, -apple-system, \"SF Pro Text\", \"Helvetica Neue\", sans-serif";
    readonly rounded: "ui-rounded, \"SF Pro Rounded\", system-ui, -apple-system, sans-serif";
};
/** The only distances in use, in px. */
export declare const space: readonly [4, 8, 12, 16, 20, 24, 32, 40, 48, 64];
export declare const radius: {
    readonly chip: 8;
    readonly control: 12;
    readonly group: 14;
    readonly sheet: 22;
    readonly pill: 999;
};
export declare const iconSizes: readonly [16, 20, 24];
export declare const ICON_STROKE = 1.75;
export declare const motion: {
    /** ms */
    readonly fast: 120;
    readonly base: 200;
    readonly sheet: 320;
    readonly enter: readonly [0.2, 0.8, 0.2, 1];
    readonly leave: readonly [0.4, 0, 1, 1];
    /** For anything that follows a finger. Critically damped: it settles without bouncing. */
    readonly spring: {
        readonly type: "spring";
        readonly stiffness: 420;
        readonly damping: 42;
        readonly mass: 1;
    };
};
