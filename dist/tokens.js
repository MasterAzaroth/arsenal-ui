// src/tokens.ts
/**
* The one place where Arsenal's values live. `npm run theme` turns them into CSS (src/styles/tokens.css),
* `npm run contrast` checks every pair and writes the table in DESIGN.md.
*/
var APPS = [
	"weekly",
	"skilltree",
	"ledger"
];
/** Hue of each accent. Lilac belongs to the whole set, the others to one app each. */
var ACCENT_HUES = {
	lilac: 300,
	weekly: 265,
	skilltree: 340,
	ledger: 165
};
var AREA_COLOURS = [
	"red",
	"orange",
	"yellow",
	"green",
	"teal",
	"blue",
	"violet",
	"pink"
];
var ok = (l, c, h, alpha) => `oklch(${l} ${c} ${h}${alpha === void 0 ? "" : ` / ${alpha}`})`;
var AREA_STEPS = {
	dark: {
		chroma: .1,
		steps: {
			red: [.7, 26],
			orange: [.75, 67],
			yellow: [.875, 100],
			green: [.88, 159],
			teal: [.7, 186],
			blue: [.88, 236],
			violet: [.7, 288],
			pink: [.81, 344]
		}
	},
	light: {
		chroma: .13,
		steps: {
			red: [
				.62,
				12,
				.18
			],
			orange: [
				.53,
				55,
				.135
			],
			yellow: [.637, 105],
			green: [
				.494,
				158,
				.14
			],
			teal: [.618, 200],
			blue: [
				.468,
				251,
				.12
			],
			violet: [
				.643,
				281,
				.147
			],
			pink: [
				.449,
				339,
				.149
			]
		}
	}
};
var areas = (theme) => {
	const { chroma, steps } = AREA_STEPS[theme];
	return Object.fromEntries(AREA_COLOURS.map((name) => [`area-${name}`, ok(steps[name][0], steps[name][2] ?? chroma, steps[name][1])]));
};
/** Lightness and strength for colours a user picked, so they sit among the area colours. */
/** The empty line of a day, and the part of it that is over: so much of the text colour over the page. */
var TRACK = {
	dark: [14, 6],
	light: [9, 4]
};
var SOFT = {
	dark: [.78, .1],
	light: [.58, .125]
};
/**
* A colour from the user's data, in the softness of the set. Its hue stays, so everyone's own colours stay apart;
* lightness and strength follow the theme. Greys stay grey.
*/
function soften(hex) {
	const [r = 0, g = 0, b = 0] = [
		1,
		3,
		5
	].map((i) => {
		const v = parseInt(hex.slice(i, i + 2), 16) / 255;
		return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
	});
	if (![
		r,
		g,
		b
	].every(Number.isFinite)) return hex;
	const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
	const x = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, y = .0259040371 * l + .7827717662 * m - .808675766 * s;
	const hue = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
	return `oklch(var(--soft-l) min(var(--soft-c), ${Math.hypot(x, y).toFixed(3)}) ${hue.toFixed(1)})`;
}
/** Greys, meaning and area colours. The accents come from `accent()`. */
var colours = {
	dark: {
		"bg": "#000000",
		"surface-1": ok(.17, .006, 290),
		"surface-2": ok(.21, .007, 290),
		"surface-3": ok(.25, .008, 290),
		"hairline": ok(1, 0, 0, .08),
		"hairline-strong": ok(1, 0, 0, .14),
		"text-primary": ok(.96, .004, 290),
		"text-secondary": ok(.76, .01, 290),
		"text-tertiary": ok(.64, .01, 290),
		"scrim": ok(0, 0, 0, .6),
		"status-bar": "transparent",
		"wash": "28%",
		"success": ok(.78, .11, 150),
		"success-tint": ok(.78, .11, 150, .14),
		"warning": ok(.78, .11, 80),
		"warning-tint": ok(.78, .11, 80, .14),
		"danger": ok(.78, .11, 25),
		"danger-tint": ok(.78, .11, 25, .14),
		...areas("dark")
	},
	light: {
		"bg": ok(.97, .003, 290),
		"surface-1": "#ffffff",
		"surface-2": "#ffffff",
		"surface-3": ok(.94, .004, 290),
		"hairline": ok(0, 0, 0, .08),
		"hairline-strong": ok(0, 0, 0, .14),
		"text-primary": ok(.18, .01, 290),
		"text-secondary": ok(.43, .01, 290),
		"text-tertiary": ok(.52, .01, 290),
		"scrim": ok(0, 0, 0, .32),
		"status-bar": ok(.18, .01, 290),
		"wash": "14%",
		"success": ok(.5, .13, 150),
		"success-tint": ok(.5, .13, 150, .1),
		"warning": ok(.5, .13, 80),
		"warning-tint": ok(.5, .13, 80, .1),
		"danger": ok(.5, .15, 25),
		"danger-tint": ok(.5, .15, 25, .1),
		...areas("light")
	}
};
function accent(name, theme) {
	const hue = ACCENT_HUES[name];
	const fill = ok(.8, .1, hue), on = ok(.2, .03, hue);
	return theme === "dark" ? {
		fill,
		on,
		ink: fill,
		mark: fill,
		tint: ok(.8, .1, hue, .14)
	} : {
		fill,
		on,
		ink: ok(.49, .14, hue),
		mark: ok(.6, .14, hue),
		tint: ok(.6, .14, hue, .12)
	};
}
/** [size, line height, weight] in px, after Apple's text styles. */
var type = {
	"large-title": [
		34,
		41,
		700
	],
	"title1": [
		28,
		34,
		700
	],
	"title2": [
		22,
		28,
		600
	],
	"title3": [
		20,
		25,
		600
	],
	"headline": [
		17,
		22,
		600
	],
	"body": [
		17,
		22,
		400
	],
	"callout": [
		16,
		21,
		400
	],
	"subhead": [
		15,
		20,
		400
	],
	"footnote": [
		13,
		18,
		400
	],
	"caption1": [
		12,
		16,
		400
	],
	"caption2": [
		11,
		13,
		400
	],
	/** Only for a timer that fills the screen. */
	"display-xl": [
		96,
		96,
		600
	],
	"display-l": [
		64,
		68,
		600
	],
	"display-m": [
		48,
		52,
		600
	]
};
var fonts = {
	sans: "system-ui, -apple-system, \"SF Pro Text\", \"Helvetica Neue\", sans-serif",
	rounded: "ui-rounded, \"SF Pro Rounded\", system-ui, -apple-system, sans-serif"
};
/** The only distances in use, in px. */
var space = [
	4,
	8,
	12,
	16,
	20,
	24,
	32,
	40,
	48,
	64
];
var radius = {
	chip: 8,
	control: 12,
	group: 14,
	sheet: 22,
	pill: 999
};
var iconSizes = [
	16,
	20,
	24
];
var ICON_STROKE = 1.75;
var motion = {
	/** ms */
	fast: 120,
	base: 200,
	sheet: 320,
	enter: [
		.2,
		.8,
		.2,
		1
	],
	leave: [
		.4,
		0,
		1,
		1
	],
	/** For anything that follows a finger. Critically damped: it settles without bouncing. */
	spring: {
		type: "spring",
		stiffness: 420,
		damping: 42,
		mass: 1
	}
};
export { ACCENT_HUES, APPS, AREA_COLOURS, ICON_STROKE, SOFT, TRACK, accent, colours, fonts, iconSizes, motion, radius, soften, space, type };
