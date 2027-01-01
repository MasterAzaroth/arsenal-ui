import { ACCENT_HUES, APPS, AREA_COLOURS, ICON_STROKE, SOFT, TRACK, accent, colours, fonts, iconSizes, motion, radius, soften, space, type } from "./tokens.js";
import { Children, Component, createContext, createElement, forwardRef, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { AnimatePresence, Reorder, animate, motion as motion$1, useDragControls, useIsPresent, useMotionValue, usePresence, useReducedMotion, useTransform } from "motion/react";
import { createPortal } from "react-dom";
// src/areas.ts
var LIFE_AREAS = [
	{
		key: "body",
		name: "Body",
		colour: "orange"
	},
	{
		key: "mind",
		name: "Mind",
		colour: "violet"
	},
	{
		key: "creative",
		name: "Creative",
		colour: "pink"
	},
	{
		key: "people",
		name: "People",
		colour: "teal"
	},
	{
		key: "home",
		name: "Home",
		colour: "blue"
	},
	{
		key: "craft",
		name: "Craft",
		colour: "red"
	},
	{
		key: "money",
		name: "Money",
		colour: "yellow"
	},
	{
		key: "nature",
		name: "Nature",
		colour: "green"
	}
];
/** What an app stored. A key it doesn't know, from a newer version perhaps, is an area of one's own. */
var lifeArea = (key) => LIFE_AREAS.find((a) => a.key === key);
/** The life area with this name, however it was typed. */
var lifeAreaNamed = (name) => {
	const n = name.trim().toLowerCase();
	return LIFE_AREAS.find((a) => a.name.toLowerCase() === n);
};
var areaVar = (colour) => `var(--area-${colour})`;
/** "12 tasks, 2 goals" from what an app counted. Nothing that isn't there. */
function usesText(uses) {
	return uses.filter(([n]) => n > 0).map(([n, one, many]) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`).join(", ");
}
// src/numbers.ts
/** "72,5" and "72.5" both mean 72.5. `null`: empty. `undefined`: not a number (yet). */
function parseNumber(text) {
	const clean = text.replace(/[\s\u00a0\u202f']/g, "").replace("−", "-");
	if (!clean) return null;
	if (!/^-?(\d+([.,]\d*)?|[.,]\d+)$/.test(clean)) return void 0;
	const value = Number(clean.replace(",", "."));
	return Number.isFinite(value) ? value : void 0;
}
var grouped = new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 });
var plain$1 = new Intl.NumberFormat("en-US", {
	maximumFractionDigits: 3,
	useGrouping: false
});
/** 1234.5 → "1,234.5", or "1234.5" while editing. */
var formatNumber = (value, group = true) => (group ? grouped : plain$1).format(value).replace("-", "−");
// src/session.ts
/** What a mode has to remember, and the sums behind gestures and timers. No drawing here, so all of it can be tested. */
var startClock = (now) => ({
	since: now,
	before: 0
});
var elapsed = (c, now) => c.before + (c.since === null ? 0 : Math.max(0, now - c.since));
var pauseClock = (c, now) => ({
	since: null,
	before: elapsed(c, now)
});
var resumeClock = (c, now) => c.since === null ? {
	since: now,
	before: c.before
} : c;
/** Below zero once the time is over. */
var remaining = (c, total, now) => total - elapsed(c, now);
/** 4:05 or 1:04:05. A countdown shows started seconds, so it begins with the full time and ends at 0:00. */
function clockText(ms, up = true) {
	const all = up ? Math.floor(Math.max(0, ms) / 1e3) : Math.ceil(Math.max(0, ms) / 1e3);
	const h = Math.floor(all / 3600), m = Math.floor(all % 3600 / 60), s = String(all % 60).padStart(2, "0");
	return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}
/** The current time, again every `every` ms. null stands still. It catches up at once when the app comes back. */
function useNow(every = 1e3) {
	const [now, setNow] = useState(() => Date.now());
	useEffect(() => {
		if (every === null) return;
		const tick = () => setNow(Date.now());
		const id = setInterval(tick, every);
		document.addEventListener("visibilitychange", tick);
		return () => {
			clearInterval(id);
			document.removeEventListener("visibilitychange", tick);
		};
	}, [every]);
	return now;
}
/** Which page a sideways scroll shows. */
var pageAt = (left, step, count) => step > 0 && count > 0 ? Math.min(count - 1, Math.max(0, Math.round(left / step))) : 0;
/** From one page right onto another, with nothing in between. A finger takes a scroll step by step. */
var jumped = (from, to, step) => step > 0 && Math.abs(to - from) > step - 2 && Math.abs(to - Math.round(to / step) * step) < 2;
/** Does letting go close it? A long way down, or a short quick flick. `speed` in px per second. */
var closes = (offset, speed, height) => offset > height * .22 || offset > 24 && speed > 600;
/** What a finger is doing after the first few pixels. Down has to be clearly down, so a slanted swipe still turns the page. */
function intent(dx, dy, slack = 8) {
	if (Math.hypot(dx, dy) < slack) return "none";
	return dy > 0 && dy > Math.abs(dx) * 1.2 ? "down" : "other";
}
var kept = /* @__PURE__ */ new Map();
var watchers = /* @__PURE__ */ new Set();
var changed = () => watchers.forEach((w) => w());
var watch = (w) => {
	watchers.add(w);
	return () => {
		watchers.delete(w);
	};
};
/** Like useState, but it stays when the mode closes. Opening it again shows exactly what was there. Lives in memory. */
function useResume(key, initial) {
	const [first] = useState(initial);
	const read = useCallback(() => kept.has(key) ? kept.get(key) : first, [key, first]);
	useEffect(() => {
		if (!kept.has(key)) {
			kept.set(key, first);
			changed();
		}
	}, [key, first]);
	return [useSyncExternalStore(watch, read), useCallback((next) => {
		kept.set(key, typeof next === "function" ? next(read()) : next);
		changed();
	}, [key, read])];
}
/** Is there something to come back to? */
var useKept = (key) => useSyncExternalStore(watch, () => kept.has(key));
/** Forgets everything whose key starts with this. Call it when the session is really over. */
function forget(prefix = "") {
	for (const key of [...kept.keys()]) if (key.startsWith(prefix)) kept.delete(key);
	changed();
}
/** Keeps the screen on while `on`. Installed apps on the iPhone can do this since iOS 18.4; elsewhere nothing happens. */
function useWakeLock(on) {
	useEffect(() => {
		const screenLock = navigator.wakeLock;
		if (!on || !screenLock) return;
		let lock, over = false;
		const ask = () => {
			if (document.visibilityState === "visible") screenLock.request("screen").then((l) => {
				if (over) l.release();
				else lock = l;
			}, () => void 0);
		};
		ask();
		document.addEventListener("visibilitychange", ask);
		return () => {
			over = true;
			document.removeEventListener("visibilitychange", ask);
			lock?.release().catch(() => void 0);
		};
	}, [on]);
}
// src/drafts.ts
/** What a guided flow remembers until it is finished. On this phone only: outside the app's data, and never in a backup. */
var PLACES = [
	"start",
	"templates",
	"paste",
	"check",
	"steps"
];
var isObject = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
/**
* One draft per `key`. `clean` gets what was stored, perhaps by an older version of the app, and returns what still fits, or null
* if nothing does. It may throw: then there is no draft. Without storage (a private window) a flow simply isn't remembered.
*/
function draftStore({ key, clean }) {
	const watchers = /* @__PURE__ */ new Set();
	const changed = () => watchers.forEach((w) => w());
	let known = null, draft = null;
	const parse = (raw) => {
		try {
			const all = JSON.parse(raw);
			if (!isObject(all)) return null;
			const fields = clean(all.fields);
			if (fields === null) return null;
			return {
				savedAt: typeof all.savedAt === "string" && !Number.isNaN(Date.parse(all.savedAt)) ? all.savedAt : (/* @__PURE__ */ new Date(0)).toISOString(),
				place: PLACES.includes(all.place) ? all.place : "steps",
				at: typeof all.at === "string" ? all.at : null,
				fields,
				text: typeof all.text === "string" ? all.text : ""
			};
		} catch {
			return null;
		}
	};
	return {
		read: () => {
			let raw = null;
			try {
				raw = localStorage.getItem(key);
			} catch {}
			if (raw !== known) {
				known = raw;
				draft = raw === null ? null : parse(raw);
			}
			return draft;
		},
		write: (next) => {
			try {
				localStorage.setItem(key, JSON.stringify({
					savedAt: (/* @__PURE__ */ new Date()).toISOString(),
					...next
				}));
			} catch {}
			changed();
		},
		clear: () => {
			try {
				localStorage.removeItem(key);
			} catch {}
			changed();
		},
		subscribe: (w) => {
			watchers.add(w);
			return () => {
				watchers.delete(w);
			};
		}
	};
}
/** The draft that is waiting, for a button that says "Continue". */
var useDraft = (store) => useSyncExternalStore(store.subscribe, store.read);
/** "today", "yesterday", "on 3 December", with the year if it's another one. */
function draftDay(savedAt, now = /* @__PURE__ */ new Date()) {
	const then = new Date(savedAt), day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), ago = Math.round((day(now) - day(then)) / 864e5);
	if (ago <= 0) return "today";
	if (ago === 1) return "yesterday";
	return `on ${then.toLocaleDateString("en-GB", {
		day: "numeric",
		month: "long",
		...then.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }
	})}`;
}
var FENCE = /^\s*(```|~~~)[\w-]*\s*$/;
/**
* The lines of a text from a chat. With a code block in it only the block counts, without its marks. Line numbers stay the same,
* so an error can be shown where it is.
*/
function pastedLines(text) {
	const lines = text.replace(/\r\n?/g, "\n").replace(/[\u00a0\u2007\u202f]/g, " ").replace(/[\u200b\u2060\ufeff]/g, "").split("\n");
	const blocks = lines.filter((l) => FENCE.test(l)).length > 1;
	let inside = !blocks;
	return lines.map((l) => {
		if (!FENCE.test(l)) return inside ? l.trimEnd() : "";
		if (blocks) inside = !inside;
		return "";
	});
}
/** Puts text on the clipboard. False if the phone doesn't allow it. */
async function copyText(text) {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		return false;
	}
}
var CARD = "arsenal-setup-";
var cardWatchers = /* @__PURE__ */ new Set();
var wasDismissed = (key) => {
	try {
		return localStorage.getItem(CARD + key) === "dismissed";
	} catch {
		return false;
	}
};
var setDismissed = (key, to) => {
	if (wasDismissed(key) === to) return;
	try {
		if (to) localStorage.setItem(CARD + key, "dismissed");
		else localStorage.removeItem(CARD + key);
	} catch {}
	cardWatchers.forEach((w) => w());
};
var watchCards = (w) => {
	cardWatchers.add(w);
	return () => {
		cardWatchers.delete(w);
	};
};
/**
* Whether the "Set up" card of an empty app is shown, and how to dismiss it. `empty` is undefined while that isn't known yet.
* Dismissed, it stays away until the app had something in it and is empty again.
*/
function useSetUpCard(key, empty) {
	const gone = useSyncExternalStore(watchCards, () => wasDismissed(key));
	useEffect(() => {
		if (empty === false) setDismissed(key, false);
	}, [key, empty]);
	return [empty === true && !gone, () => setDismissed(key, true)];
}
// src/backup.ts
/**
* When an app reminds of a backup, and in which words. The same rule in Weekly, Ledger and skilltree: something changed
* since the last backup, and that one is so many days old or there never was one. An app only says what it knows.
*/
var DAY = 864e5;
/** Days to choose from in Settings. 0 means never. */
var REMIND_AFTER = [
	3,
	7,
	14,
	30,
	0
];
var REMIND_DEFAULT = 7;
var remindText = (days) => days <= 0 ? "Never" : days === 1 ? "1 day" : `${days} days`;
var midnight = (time) => new Date(time).setHours(0, 0, 0, 0);
/** Calendar days from then to now on this phone, also across a clock change. Below zero: still to come. `null`: no time at all. */
function daysSince(at, now) {
	const time = at === null ? NaN : Date.parse(at);
	return Number.isNaN(time) ? null : Math.round((midnight(now) - midnight(time)) / DAY);
}
function backupDue({ last, changed, every, hidden }, now) {
	if (!changed || every <= 0) return false;
	const made = daysSince(last, now), put = daysSince(hidden, now);
	if (made !== null && made < every) return false;
	return put === null || put < -1 || put >= every;
}
/** "Last backup 9 days ago · 23 new entries" */
function backupText({ last, count = 0, words }, now) {
	const days = daysSince(last, now);
	if (days === null) return "Not backed up yet";
	return `Last backup ${days <= 0 ? "today" : days === 1 ? "yesterday" : `${formatNumber(days)} days ago`}${count > 0 ? ` · ${formatNumber(count)} ${words[count === 1 ? 0 : 1]}` : ""}`;
}
/** For Settings: "today", "yesterday", "24 December", "24 December 2025", or "never". */
function backupDay(last, now) {
	const days = daysSince(last, now);
	if (days === null) return "never";
	if (days <= 1) return days === 1 ? "yesterday" : "today";
	const day = new Date(last), sameYear = day.getFullYear() === new Date(now).getFullYear();
	return day.toLocaleDateString("en-GB", {
		day: "numeric",
		month: "long",
		...sameYear ? {} : { year: "numeric" }
	});
}
// src/camera.ts
var widthOf = (b) => b.right - b.left;
var heightOf = (b) => b.bottom - b.top;
var between = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
/** The view that shows a point of the world in the middle of the frame. */
var lookAt = (x, y, z, frame) => ({
	x: (frame.left + frame.right) / 2 - x * z,
	y: (frame.top + frame.bottom) / 2 - y * z,
	z
});
/** The view that shows a whole box, as large as `max` allows. */
function fitView(box, frame, max = 1e400) {
	const z = Math.min(max, widthOf(frame) / widthOf(box), heightOf(frame) / heightOf(box));
	return lookAt((box.left + box.right) / 2, (box.top + box.bottom) / 2, z, frame);
}
/** Zooms so that what lies under a point of the screen stays there. */
var zoomAbout = (v, sx, sy, z) => ({
	x: sx - (sx - v.x) / v.z * z,
	y: sy - (sy - v.y) / v.z * z,
	z
});
/** Where x and y may be at this zoom. Something smaller than the frame sits in its middle. */
function ranges({ box }, z, frame) {
	const axis = (a, b, from, to) => {
		const spare = to - from - (b - a) * z;
		return spare >= 0 ? [from + spare / 2 - a * z, from + spare / 2 - a * z] : [to - b * z, from - a * z];
	};
	return {
		x: axis(box.left, box.right, frame.left, frame.right),
		y: axis(box.top, box.bottom, frame.top, frame.bottom)
	};
}
function keepInside(v, limits, frame) {
	const middle = {
		x: (frame.left + frame.right) / 2,
		y: (frame.top + frame.bottom) / 2
	};
	const at = zoomAbout(v, middle.x, middle.y, between(v.z, limits.min, limits.max)), r = ranges(limits, at.z, frame);
	return {
		x: between(at.x, ...r.x),
		y: between(at.y, ...r.y),
		z: at.z
	};
}
/** Past the edge everything follows more and more slowly, like a rubber band. `size`: of the frame, in px. */
function rubber(value, [lo, hi], size) {
	const past = value < lo ? lo - value : value > hi ? value - hi : 0;
	if (!past) return value;
	const give = (1 - 1 / (past * .55 / size + 1)) * size;
	return value < lo ? lo - give : hi + give;
}
/** The way back: where the finger has to be for the band to stand here. */
function unrubber(value, [lo, hi], size) {
	const give = value < lo ? lo - value : value > hi ? value - hi : 0;
	if (!give) return value;
	const past = (1 / (1 - Math.min(.98, give / size)) - 1) * size / .55;
	return value < lo ? lo - past : hi + past;
}
/** The same for the zoom. */
var rubberZoom = (z, min, max) => z < min ? min * (z / min) ** .35 : z > max ? max * (z / max) ** .35 : z;
/** One frame of rolling on after letting go. Past the edge a spring pulls it back. `speed` in px per ms. */
function roll({ at, speed }, [lo, hi], ms) {
	const edge = at < lo ? lo : at > hi ? hi : null;
	if (edge === null) {
		const next = speed * .9965 ** ms;
		return {
			at: at + (speed + next) / 2 * ms,
			speed: next
		};
	}
	let x = at - edge, v = speed;
	for (let left = ms; left > 0; left -= 4) {
		const dt = Math.min(4, left);
		v += (-22e-5 * x - .03 * v) * dt;
		x += v * dt;
	}
	return {
		at: edge + x,
		speed: v
	};
}
/** Stands still, inside its range. */
var atRest = ({ at, speed }, [lo, hi]) => Math.abs(speed) < .012 && at > lo - .4 && at < hi + .4;
/**
* The way from one view to another: out, across and in again, so it never feels like a jump (van Wijk and Nuij, 2003).
* `at(0)` is the start and `at(1)` the goal, both exactly. `ms` is longer the further it goes, within reason.
*/
function flight(from, to, frame) {
	const RHO = 1.3, size = Math.max(1, Math.min(widthOf(frame), heightOf(frame)));
	const cx = (frame.left + frame.right) / 2, cy = (frame.top + frame.bottom) / 2;
	const point = (v) => [(cx - v.x) / v.z, (cy - v.y) / v.z];
	const [x0, y0] = point(from), [x1, y1] = point(to), w0 = size / from.z, w1 = size / to.z, far = Math.hypot(x1 - x0, y1 - y0);
	const near = far < 1e-6 * w0 || far < 1e-6;
	const b = (w, sign) => (w1 * w1 - w0 * w0 + sign * RHO ** 4 * far * far) / (2 * w * RHO * RHO * far);
	const r = (n) => Math.log(Math.sqrt(n * n + 1) - n);
	const r0 = near ? 0 : r(b(w0, 1)), length = near ? Math.abs(Math.log(w1 / w0)) / RHO : (r(b(w1, -1)) - r0) / RHO;
	const at = (t) => {
		if (t <= 0) return from;
		if (t >= 1) return to;
		const s = t * length;
		if (near) return lookAt(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, size / (w0 * Math.exp(Math.sign(w1 - w0) * RHO * s)), frame);
		const along = w0 / (RHO * RHO * far) * (Math.cosh(r0) * Math.tanh(RHO * s + r0) - Math.sinh(r0));
		return lookAt(x0 + along * (x1 - x0), y0 + along * (y1 - y0), size / (w0 * Math.cosh(r0) / Math.cosh(RHO * s + r0)), frame);
	};
	return {
		ms: between(260 + length * 170, 300, 900),
		at
	};
}
/** How far what lies under a point of the screen still has to go, in px, on the way from one view to another. */
var leftToGo = (v, to, x, y) => Math.hypot((x - v.x) / v.z * to.z + to.x - x, (y - v.y) / v.z * to.z + to.y - y);
/** Starts and lands softly. */
var soft = (t) => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
// src/dayline.ts
/** So wide is a night that lies between two pieces, in minutes of the line. */
var FOLD = 24;
/**
* The line from getting up to going to bed. Most days are one piece. Someone who is up until 02:00 has two on each date:
* the end of the night before, then the day. The hours asleep in between are folded.
*/
function dayScale(pieces, fold = FOLD) {
	const list = [...pieces].filter((p) => p.end > p.start).sort((a, b) => a.start - b.start);
	if (list.length === 0) list.push({
		start: 0,
		end: 1440
	});
	const total = list.reduce((sum, p) => sum + p.end - p.start, 0) + fold * (list.length - 1);
	const offsets = list.map((_, i) => list.slice(0, i).reduce((sum, p) => sum + p.end - p.start + fold, 0));
	const at = (minute) => {
		for (const [i, p] of list.entries()) {
			if (minute < p.start) return i === 0 ? 0 : (offsets[i] - fold / 2) / total;
			if (minute <= p.end) return (offsets[i] + minute - p.start) / total;
		}
		return 1;
	};
	const minuteAt = (place) => {
		const x = Math.min(1, Math.max(0, place)) * total;
		for (const [i, p] of list.entries()) {
			if (x < offsets[i]) return p.start;
			if (x <= offsets[i] + p.end - p.start) return p.start + x - offsets[i];
		}
		return list.at(-1).end;
	};
	return {
		pieces: list,
		at,
		minuteAt
	};
}
/** Stretches cut at these minutes: where now is, or where a part of the day begins. */
var cutAt = (stretches, cuts) => stretches.flatMap((s) => {
	const inside = [
		s.start,
		...cuts.filter((c) => c > s.start && c < s.end),
		s.end
	];
	return inside.slice(1).map((end, i) => ({
		start: inside[i],
		end
	}));
});
var NARROW = /[iljI|.,:;'’!()[\] ]/;
var SLIM = /[frt\-–]/;
var WIDE = /[mwMW@%…—]/;
var CAPITAL = /[A-ZÄÖÜ&+]/;
var DIGIT = /\d/;
var PICTURE = /\p{Extended_Pictographic}/u;
/** Without a browser that draws: about how wide it is, a little generous. */
var guess = (text, size = 11) => [...text].reduce((sum, c) => sum + (NARROW.test(c) ? .3 : SLIM.test(c) ? .4 : WIDE.test(c) ? .92 : CAPITAL.test(c) ? .7 : DIGIT.test(c) ? .63 : PICTURE.test(c) ? 1.4 : .58), 0) * size;
var pen;
var known = /* @__PURE__ */ new Map();
/** How wide a short text is in the font of this phone, in px. */
function textWidth(text, size = 11) {
	if (pen === void 0) {
		pen = typeof CanvasRenderingContext2D === "undefined" ? null : document.createElement("canvas").getContext("2d");
		if (pen) pen.font = `500 100px ${getComputedStyle(document.body).fontFamily}`;
	}
	if (!pen) return guess(text, size);
	const key = `${size} ${text}`;
	let w = known.get(key);
	if (w === void 0) {
		pen.font = pen.font.replace(/[\d.]+px/, `${size}px`);
		known.set(key, w = pen.measureText(text).width + 1);
	}
	return w;
}
/**
* What of a title can stand in so many px: all of it, or as many whole words as fit. The first word alone only when it says
* something: "Gym" of "Gym: legs", but not "Try" of "Try gouache". Null otherwise. A word is never cut in the middle.
*/
function fitTitle(title, room, size = 11) {
	const text = title.trim().replace(/\s+/g, " ");
	if (!text) return null;
	if (textWidth(text, size) <= room) return text;
	const words = text.split(" "), bare = (n) => words.slice(0, n).join(" ").replace(/[\s:;,.–—-]+$/, "");
	const says = (n) => bare(n).length >= 5 || bare(n).length > 1 && /[:,–—-]$/.test(words.slice(0, n).join(" "));
	for (let n = words.length - 1; n > 0; n--) if (says(n) && textWidth(`${bare(n)}…`, size) <= room) return `${bare(n)}…`;
	return words.length > 1 && says(1) && textWidth(bare(1), size) <= room ? bare(1) : null;
}
/** The widest place in a stretch that nothing else stands on, in px. */
function widestGap(from, to, taken) {
	let best = {
		from,
		to: from
	}, x = from;
	for (const t of [...taken.filter((t) => t.right > from && t.left < to).sort((a, b) => a.left - b.left), {
		left: to,
		right: to
	}]) {
		if (t.left - x > best.to - best.from) best = {
			from: x,
			to: t.left
		};
		x = Math.max(x, t.right);
	}
	return best;
}
/** `10` or `17:30`. The end of the day is 24, not 0. */
var hourText = (minute) => minute % 60 ? `${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, "0")}` : String(minute / 60);
/** The marks on a line: every so many hours of the clock, so they are the same on every day. Its ends need none. */
function hourTicks(scale, every = 3) {
	const step = every * 60;
	return scale.pieces.flatMap((p) => {
		const first = Math.floor(p.start / step) * step + step;
		return Array.from({ length: Math.max(0, Math.ceil((p.end - first) / step)) }, (_, i) => first + i * step);
	});
}
/** Near an end the time of now stands beside its needle, not over it. */
var nowEdge = (at) => at < .05 ? "start" : at > .95 ? "end" : void 0;
/**
* The hours to write beside a line that is so many px wide: where the day begins and ends, then the marks in between. None
* touches another one, or the time of now. When they would stand too close, every second or third is written.
*/
function hourLabels(scale, width, { every = 3, now, size = 11, air = 5 } = {}) {
	const { pieces } = scale, day = pieces.at(-1), taken = [];
	const box = (at, text, edge) => {
		const w = textWidth(text, size), x = at * width, from = edge === "start" ? x : edge === "end" ? x - w : x - w / 2;
		return {
			from,
			to: from + w
		};
	};
	if (now != null) {
		const at = scale.at(now), x = at * width, side = nowEdge(at);
		taken.push(side === "start" ? {
			from: x - 5,
			to: x + 28
		} : side === "end" ? {
			from: x - 28,
			to: x + 5
		} : {
			from: x - 16,
			to: x + 16
		});
	}
	const out = [];
	const write = (minute, edge) => {
		const at = scale.at(minute), text = hourText(minute), b = box(at, text, edge);
		if (out.some((h) => h.minute === minute) || taken.some((t) => b.from < t.to + air && b.to > t.from - air)) return;
		taken.push(b);
		out.push({
			minute,
			text,
			at,
			edge
		});
	};
	write(pieces[0].start, "start");
	write(day.end, "end");
	for (const p of pieces) {
		write(p.start, "start");
		write(p.end, "end");
	}
	const perHour = (scale.at(day.end) - scale.at(day.start)) / (day.end - day.start) * 60 * width;
	const step = [
		1,
		2,
		3,
		4,
		6,
		12
	].find((n) => n >= every && n * perHour >= 13 + air) ?? 12;
	for (const m of hourTicks(scale, step)) write(m);
	return out.sort((a, b) => a.minute - b.minute);
}
/** What a finger can hit for sure, in px. */
var FINGER = 44;
/** A block is at least this wide, or ten minutes couldn't be seen. */
var THIN = 4;
/**
* Blocks too narrow to be told apart that stand together become one mark with a number. The rest stay on their own. A mark
* is wide enough for its number: it takes the free room beside it first, and only then a little of its neighbours.
*/
function gather(spans, width, { tiny = 14, apart = 6, least = 20 } = {}) {
	const all = spans.map((s) => {
		const left = Math.max(0, Math.min(s.left, width - THIN));
		return {
			...s,
			left,
			right: Math.max(s.right, left + THIN)
		};
	}).sort((a, b) => a.left - b.left || a.right - b.right);
	const small = (s) => !s.alone && s.right - s.left < tiny, runs = [];
	for (const s of all) {
		const run = runs.at(-1), before = run?.at(-1);
		if (before && small(before) && small(s) && !before.past === !s.past && s.left - Math.max(...run.map((r) => r.right)) <= apart) run.push(s);
		else runs.push([s]);
	}
	return runs.map((run) => {
		const one = run[0], past = !!one.past, left = one.left, right = Math.max(...run.map((s) => s.right)), ids = run.map((s) => s.id);
		if (run.length === 1) return {
			ids,
			left,
			right,
			top: one.top ?? 0,
			bottom: one.bottom ?? 1,
			past
		};
		const need = Math.max(0, least - (right - left)), others = all.filter((s) => !run.includes(s));
		const before = Math.max(0, left - Math.max(0, ...others.filter((s) => s.left < left).map((s) => s.right))), after = Math.max(0, Math.min(width, ...others.filter((s) => s.left >= left).map((s) => s.left)) - right);
		const toLeft = Math.min(before, Math.max(need / 2, need - after)), toRight = Math.min(after, need - toLeft), rest = need - toLeft - toRight;
		const from = Math.min(width - Math.max(least, right - left), Math.max(0, left - toLeft - rest / 2));
		return {
			ids,
			left: from,
			right: from + (right - left) + need,
			top: 0,
			bottom: 1,
			past
		};
	});
}
/** The room in which a finger means this mark: never less than 44 px, also for ten minutes, and never beside the line. */
var hitArea = ({ left, right }, width) => {
	const w = Math.min(width, Math.max(44, right - left));
	return {
		left: Math.min(width - w, Math.max(0, (left + right - w) / 2)),
		width: w
	};
};
/** What a finger means at this place: what is below it, or else the closest within reach. `y` goes from 0 to 1. */
function markAt(marks, x, y, width, height = 28) {
	const away = (m) => Math.hypot(Math.max(0, m.left - x, x - m.right), Math.max(0, m.top - y, y - m.bottom) * height);
	if (!marks.some((m) => {
		const h = hitArea(m, width);
		return x >= h.left && x <= h.left + h.width;
	})) return null;
	return [...marks].sort((a, b) => away(a) - away(b) || a.right - a.left - (b.right - b.left))[0];
}
/** Air between a block and its name, and between two in one row. */
var BESIDE = 5;
var BETWEEN = 8;
/**
* Every block with its whole name: in it if there is room, or else beside it. What would touch goes one row further down,
* so a day is as tall as it is full.
*/
function placeNames(items, width, size = 13) {
	const lanes = [], places = /* @__PURE__ */ new Map();
	const laneFor = (from, to) => {
		const i = lanes.findIndex((l) => l.every((t) => to + BETWEEN <= t.from || from >= t.to + BETWEEN));
		return i < 0 ? lanes.length : i;
	};
	for (const item of [...items].sort((a, b) => Number(!!b.tall) - Number(!!a.tall) || a.left - b.left || a.right - b.right)) {
		const text = Math.ceil(textWidth(item.text, size)), { left } = item, right = Math.max(item.right, left + THIN), block = item.tall ? right : left;
		const right_ = {
			side: "right",
			room: Math.min(text, width - right - BESIDE),
			from: item.tall ? right : left,
			to: Math.min(width, right + BESIDE + text)
		};
		const left_ = {
			side: "left",
			room: Math.min(text, left - BESIDE),
			from: Math.max(0, left - BESIDE - text),
			to: item.tall ? left : right
		};
		const inside = {
			side: "in",
			room: item.tall ? Math.min(text, width - left - 10) : right - left - 10,
			from: left,
			to: item.tall ? left + 10 + text : right
		};
		const whole = [right_, left_].filter((p) => p.room >= text);
		const best = (inside.room >= text ? [inside] : whole.length ? whole : [right_.room >= left_.room ? right_ : left_]).map((w) => ({
			...w,
			lane: laneFor(w.from, w.to)
		})).sort((a, b) => a.lane - b.lane)[0];
		(lanes[best.lane] ??= []).push({
			from: Math.min(best.from, block),
			to: best.to
		});
		places.set(item.id, {
			lane: best.lane,
			side: best.side,
			room: best.room,
			text: best.room >= text ? item.text : fitTitle(item.text, best.room, size) ?? item.text
		});
	}
	return {
		places,
		lanes: lanes.length
	};
}
// node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs
var toKebabCase = (value) => {
	if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) return value;
	return (value.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
};
// node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function toLucideIconData(iconName, iconNode, aliases = []) {
	if (iconNode == null) throw new Error("[lucide]: iconNode is required when icon name is used");
	return {
		name: toKebabCase(iconName),
		size: 24,
		node: iconNode,
		...aliases.length > 0 ? { aliases } : {}
	};
}
// node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var toCamelCase = (string) => {
	let out = "";
	let upperNext = false;
	for (const ch of string) {
		if (ch === "-" || ch === "_" || ch <= " ") {
			upperNext = out.length > 0;
			continue;
		}
		if (out.length === 0) out += ch.toLowerCase();
		else out += upperNext ? ch.toUpperCase() : ch;
		upperNext = false;
	}
	return out;
};
// node_modules/lucide-react/dist/esm/shared/src/utils/toPascalCase.mjs
var toPascalCase = (string) => {
	const camelCase = toCamelCase(string);
	return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
};
// node_modules/lucide-react/dist/esm/shared/src/utils/mergeClasses.mjs
var mergeClasses = (...classes) => {
	const tokens = /* @__PURE__ */ new Set();
	for (const cls of classes) {
		if (typeof cls !== "string") continue;
		for (const token of cls.split(/\s+/)) if (token) tokens.add(token);
	}
	return [...tokens].join(" ");
};
// node_modules/lucide-react/dist/esm/shared/src/build/defaultAttributes.mjs
var defaultAttributes = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
};
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs
function isDefined(value) {
	return value !== null && value !== void 0;
}
function buildLucideIconNode(icon, params = {}) {
	const attributeNames = params.attributeNames ?? {};
	const getAttributeName = (attributeName) => attributeNames[attributeName] ?? attributeName;
	const viewBoxWidth = icon.size ?? icon.width ?? defaultAttributes["width"];
	const viewBoxHeight = icon.size ?? icon.height ?? defaultAttributes["height"];
	const aliasClassNames = icon.aliases?.filter((alias) => typeof alias === "string" && alias.trim() !== "").map((alias) => `lucide-${alias}`) ?? [];
	const iconClassNames = [...icon.name ? [`lucide-${icon.name}`] : [], ...aliasClassNames];
	const classNamesFromClassName = params.className?.split(" ").filter(Boolean) ?? [];
	const className = params.includeDefaultClasses === false ? mergeClasses(...classNamesFromClassName) : mergeClasses("lucide", ...iconClassNames, ...classNamesFromClassName);
	let calculatedStrokeWidth = params.strokeWidth ?? defaultAttributes["stroke-width"];
	if (params.absoluteStrokeWidth) {
		const scaled = Number(calculatedStrokeWidth) * Number(icon.size ?? icon.width ?? defaultAttributes["width"]) / Number(params.size ?? params.width ?? defaultAttributes["width"]);
		if (Number.isFinite(scaled)) calculatedStrokeWidth = scaled;
	}
	return [
		"svg",
		{
			...Object.entries(defaultAttributes).reduce((attrs, [attrName, value]) => {
				attrs[getAttributeName(attrName)] = value;
				return attrs;
			}, {}),
			..."color" in params && params.color && { [getAttributeName("stroke")]: params.color },
			..."size" in params && isDefined(params.size) && {
				[getAttributeName("width")]: params.size,
				[getAttributeName("height")]: params.size
			},
			..."width" in params && isDefined(params.width) && { [getAttributeName("width")]: params.width },
			..."height" in params && isDefined(params.height) && { [getAttributeName("height")]: params.height },
			[getAttributeName("stroke-width")]: calculatedStrokeWidth,
			...className && { [getAttributeName("class")]: className },
			[getAttributeName("viewBox")]: `0 0 ${viewBoxWidth} ${viewBoxHeight}`,
			...params.hasA11yProp === false ? { [getAttributeName("aria-hidden")]: "true" } : {},
			..."attributes" in params && params.attributes
		},
		icon.node.map((child) => {
			const [name, attrs, children] = child;
			const nextAttrs = params.nonScalingStroke ? {
				[getAttributeName("vector-effect")]: "non-scaling-stroke",
				...attrs
			} : attrs;
			return children ? [
				name,
				nextAttrs,
				children
			] : [name, nextAttrs];
		})
	];
}
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs
function buildLucideIconForReact(icon, params = {}) {
	return buildLucideIconNode(icon, {
		...params,
		attributeNames: {
			...params.attributeNames,
			class: "className",
			"stroke-width": "strokeWidth",
			"stroke-linecap": "strokeLinecap",
			"stroke-linejoin": "strokeLinejoin",
			"vector-effect": "vectorEffect"
		}
	});
}
// node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs
var hasA11yProp = (props) => {
	if (props == null || typeof props !== "object") return false;
	for (const prop in props) if (Object.prototype.hasOwnProperty.call(props, prop) && (prop.startsWith("aria-") || prop === "role" || prop === "title") && props[prop] != null) return true;
	return false;
};
// node_modules/lucide-react/dist/esm/context.mjs
var LucideContext = createContext({});
var useLucideContext = () => useContext(LucideContext);
// node_modules/lucide-react/dist/esm/Icon.mjs
/**
* @license lucide-react v1.96.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Icon$1 = forwardRef(({ color, size, width, height, strokeWidth, absoluteStrokeWidth, nonScalingStroke, className = "", children, iconNode = [], icon = {
	node: iconNode,
	aliases: [],
	size: 24
}, ...rest }, ref) => {
	const { size: contextSize = 24, strokeWidth: contextStrokeWidth = 2, absoluteStrokeWidth: contextAbsoluteStrokeWidth = false, nonScalingStroke: contextNonScalingStroke = false, color: contextColor = "currentColor", className: contextClass = "" } = useLucideContext() ?? {};
	const hasAccessibleProp = hasA11yProp(rest);
	const [name, svgAttributes, builtIconNode = []] = buildLucideIconForReact(icon, {
		color: color ?? contextColor,
		width: width ?? size ?? contextSize,
		height: height ?? size ?? contextSize,
		strokeWidth: strokeWidth ?? contextStrokeWidth,
		absoluteStrokeWidth: absoluteStrokeWidth ?? contextAbsoluteStrokeWidth,
		nonScalingStroke: nonScalingStroke ?? contextNonScalingStroke,
		className: mergeClasses(contextClass, className),
		hasA11yProp: hasAccessibleProp,
		attributes: rest
	});
	return createElement(name, {
		ref,
		...svgAttributes
	}, [...builtIconNode.map(([tag, attrs]) => createElement(tag, attrs)), ...Array.isArray(children) ? children : [children]]);
});
// node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function createLucideIcon(iconDataOrName, iconNode = [], aliases = []) {
	const iconData = typeof iconDataOrName === "string" ? toLucideIconData(iconDataOrName, iconNode, aliases) : iconDataOrName;
	const Component = forwardRef(({ className, ...props }, ref) => createElement(Icon$1, {
		ref,
		icon: iconData,
		className,
		...props
	}));
	if (iconData.name) Component.displayName = toPascalCase(iconData.name);
	return Component;
}
// node_modules/lucide-react/dist/esm/icons/archive.mjs
var __iconData$89 = {
	name: "archive",
	size: 24,
	node: [
		["rect", {
			width: "20",
			height: "5",
			x: "2",
			y: "3",
			rx: "1",
			key: "1wp1u1"
		}],
		["path", {
			d: "M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8",
			key: "1s80jp"
		}],
		["path", {
			d: "M10 12h4",
			key: "a56b0p"
		}]
	]
};
__iconData$89.node;
var Archive = createLucideIcon(__iconData$89);
// node_modules/lucide-react/dist/esm/icons/arrow-left-right.mjs
var __iconData$88 = {
	name: "arrow-left-right",
	size: 24,
	node: [
		["path", {
			d: "M8 3 4 7l4 4",
			key: "9rb6wj"
		}],
		["path", {
			d: "M4 7h16",
			key: "6tx8e3"
		}],
		["path", {
			d: "m16 21 4-4-4-4",
			key: "siv7j2"
		}],
		["path", {
			d: "M20 17H4",
			key: "h6l3hr"
		}]
	]
};
__iconData$88.node;
var ArrowLeftRight = createLucideIcon(__iconData$88);
// node_modules/lucide-react/dist/esm/icons/arrow-right.mjs
var __iconData$87 = {
	name: "arrow-right",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "m12 5 7 7-7 7",
		key: "xquz4c"
	}]]
};
__iconData$87.node;
var ArrowRight = createLucideIcon(__iconData$87);
// node_modules/lucide-react/dist/esm/icons/arrow-up.mjs
var __iconData$86 = {
	name: "arrow-up",
	size: 24,
	node: [["path", {
		d: "m5 12 7-7 7 7",
		key: "hav0vg"
	}], ["path", {
		d: "M12 19V5",
		key: "x0mq9r"
	}]]
};
__iconData$86.node;
var ArrowUp = createLucideIcon(__iconData$86);
// node_modules/lucide-react/dist/esm/icons/ban.mjs
var __iconData$85 = {
	name: "ban",
	size: 24,
	node: [["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}], ["path", {
		d: "M4.929 4.929 19.07 19.071",
		key: "196cmz"
	}]]
};
__iconData$85.node;
var Ban = createLucideIcon(__iconData$85);
// node_modules/lucide-react/dist/esm/icons/barcode.mjs
var __iconData$84 = {
	name: "barcode",
	size: 24,
	node: [
		["path", {
			d: "M3 5v14",
			key: "1nt18q"
		}],
		["path", {
			d: "M8 5v14",
			key: "1ybrkv"
		}],
		["path", {
			d: "M12 5v14",
			key: "s699le"
		}],
		["path", {
			d: "M17 5v14",
			key: "ycjyhj"
		}],
		["path", {
			d: "M21 5v14",
			key: "nzette"
		}]
	]
};
__iconData$84.node;
var Barcode = createLucideIcon(__iconData$84);
// node_modules/lucide-react/dist/esm/icons/book-open.mjs
var __iconData$83 = {
	name: "book-open",
	size: 24,
	node: [["path", {
		d: "M12 5v16",
		key: "1f6ucr"
	}], ["path", {
		d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z",
		key: "1hjely"
	}]]
};
__iconData$83.node;
var BookOpen = createLucideIcon(__iconData$83);
// node_modules/lucide-react/dist/esm/icons/brain.mjs
var __iconData$82 = {
	name: "brain",
	size: 24,
	node: [
		["path", {
			d: "M12 18V5",
			key: "adv99a"
		}],
		["path", {
			d: "M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4",
			key: "1e3is1"
		}],
		["path", {
			d: "M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294",
			key: "8yzyd4"
		}],
		["path", {
			d: "M17.996 5.125a4 4 0 0 1 2.526 5.77",
			key: "s06k2q"
		}],
		["path", {
			d: "M18 18a4 4 0 0 0 2-7.465",
			key: "152b8r"
		}],
		["path", {
			d: "M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517",
			key: "1nnhda"
		}],
		["path", {
			d: "M6 18a4 4 0 0 1-2-7.465",
			key: "1rafy3"
		}],
		["path", {
			d: "M6.004 5.125a4 4 0 0 0-2.526 5.77",
			key: "1ts0zl"
		}]
	]
};
__iconData$82.node;
var Brain = createLucideIcon(__iconData$82);
// node_modules/lucide-react/dist/esm/icons/calendar-days.mjs
var __iconData$81 = {
	name: "calendar-days",
	size: 24,
	node: [
		["path", {
			d: "M8 2v3",
			key: "1ioesn"
		}],
		["path", {
			d: "M16 2v3",
			key: "otl347"
		}],
		["rect", {
			x: "3",
			y: "3",
			width: "18",
			height: "18",
			rx: "2",
			key: "h1oib"
		}],
		["path", {
			d: "M3 9h18",
			key: "1pudct"
		}],
		["path", {
			d: "M8 13h.01",
			key: "1sbv64"
		}],
		["path", {
			d: "M12 13h.01",
			key: "y0uutt"
		}],
		["path", {
			d: "M16 13h.01",
			key: "wip0gl"
		}],
		["path", {
			d: "M8 17h.01",
			key: "p3bg7i"
		}],
		["path", {
			d: "M12 17h.01",
			key: "p32p05"
		}],
		["path", {
			d: "M16 17h.01",
			key: "ql8jdd"
		}]
	]
};
__iconData$81.node;
var CalendarDays = createLucideIcon(__iconData$81);
// node_modules/lucide-react/dist/esm/icons/calendar.mjs
var __iconData$80 = {
	name: "calendar",
	size: 24,
	node: [
		["path", {
			d: "M8 2v3",
			key: "1ioesn"
		}],
		["path", {
			d: "M16 2v3",
			key: "otl347"
		}],
		["rect", {
			x: "3",
			y: "3",
			width: "18",
			height: "18",
			rx: "2",
			key: "h1oib"
		}],
		["path", {
			d: "M3 9h18",
			key: "1pudct"
		}]
	]
};
__iconData$80.node;
var Calendar = createLucideIcon(__iconData$80);
// node_modules/lucide-react/dist/esm/icons/camera.mjs
var __iconData$79 = {
	name: "camera",
	size: 24,
	node: [["path", {
		d: "M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z",
		key: "18u6gg"
	}], ["circle", {
		cx: "12",
		cy: "13",
		r: "3",
		key: "1vg3eu"
	}]]
};
__iconData$79.node;
var Camera = createLucideIcon(__iconData$79);
// node_modules/lucide-react/dist/esm/icons/chart-column.mjs
var __iconData$78 = {
	name: "chart-column",
	size: 24,
	node: [
		["path", {
			d: "M3 3v16a2 2 0 0 0 2 2h16",
			key: "c24i48"
		}],
		["path", {
			d: "M18 17V9",
			key: "2bz60n"
		}],
		["path", {
			d: "M13 17V5",
			key: "1frdt8"
		}],
		["path", {
			d: "M8 17v-3",
			key: "17ska0"
		}]
	],
	aliases: ["bar-chart-3"]
};
__iconData$78.node;
var ChartColumn = createLucideIcon(__iconData$78);
// node_modules/lucide-react/dist/esm/icons/chart-gantt.mjs
var __iconData$77 = {
	name: "chart-gantt",
	size: 24,
	node: [
		["path", {
			d: "M10 6h8",
			key: "zvc2xc"
		}],
		["path", {
			d: "M12 16h6",
			key: "yi5mkt"
		}],
		["path", {
			d: "M3 3v16a2 2 0 0 0 2 2h16",
			key: "c24i48"
		}],
		["path", {
			d: "M8 11h7",
			key: "wz2hg0"
		}]
	]
};
__iconData$77.node;
var ChartGantt = createLucideIcon(__iconData$77);
// node_modules/lucide-react/dist/esm/icons/check.mjs
var __iconData$76 = {
	name: "check",
	size: 24,
	node: [["path", {
		d: "M20 6 9 17l-5-5",
		key: "1gmf2c"
	}]]
};
__iconData$76.node;
var Check$1 = createLucideIcon(__iconData$76);
// node_modules/lucide-react/dist/esm/icons/chevron-down.mjs
var __iconData$75 = {
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
};
__iconData$75.node;
var ChevronDown = createLucideIcon(__iconData$75);
// node_modules/lucide-react/dist/esm/icons/chevron-left.mjs
var __iconData$74 = {
	name: "chevron-left",
	size: 24,
	node: [["path", {
		d: "m15 18-6-6 6-6",
		key: "1wnfg3"
	}]]
};
__iconData$74.node;
var ChevronLeft = createLucideIcon(__iconData$74);
// node_modules/lucide-react/dist/esm/icons/chevron-right.mjs
var __iconData$73 = {
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
};
__iconData$73.node;
var ChevronRight = createLucideIcon(__iconData$73);
// node_modules/lucide-react/dist/esm/icons/chevron-up.mjs
var __iconData$72 = {
	name: "chevron-up",
	size: 24,
	node: [["path", {
		d: "m18 15-6-6-6 6",
		key: "153udz"
	}]]
};
__iconData$72.node;
var ChevronUp = createLucideIcon(__iconData$72);
// node_modules/lucide-react/dist/esm/icons/circle-check.mjs
var __iconData$71 = {
	name: "circle-check",
	size: 24,
	node: [["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}], ["path", {
		d: "m16 9-5.5 5.5L8 12",
		key: "xofnsj"
	}]],
	aliases: ["check-circle-2"]
};
__iconData$71.node;
var CircleCheck = createLucideIcon(__iconData$71);
// node_modules/lucide-react/dist/esm/icons/circle.mjs
var __iconData$70 = {
	name: "circle",
	size: 24,
	node: [["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}]]
};
__iconData$70.node;
var Circle = createLucideIcon(__iconData$70);
// node_modules/lucide-react/dist/esm/icons/clipboard-paste.mjs
var __iconData$69 = {
	name: "clipboard-paste",
	size: 24,
	node: [
		["path", {
			d: "M12 14h8",
			key: "wtagox"
		}],
		["path", {
			d: "M16 4h2a2 2 0 0 1 2 2v2.37",
			key: "d3x6ps"
		}],
		["path", {
			d: "m17 17 3-3-3-3",
			key: "ehe49m"
		}],
		["path", {
			d: "M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-.37",
			key: "50dpwd"
		}],
		["rect", {
			x: "8",
			y: "2",
			width: "8",
			height: "4",
			rx: "1",
			key: "ublpy"
		}]
	]
};
__iconData$69.node;
var ClipboardPaste = createLucideIcon(__iconData$69);
// node_modules/lucide-react/dist/esm/icons/clock.mjs
var __iconData$68 = {
	name: "clock",
	size: 24,
	node: [["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}], ["path", {
		d: "M12 6v6l4 2",
		key: "mmk7yg"
	}]]
};
__iconData$68.node;
var Clock = createLucideIcon(__iconData$68);
// node_modules/lucide-react/dist/esm/icons/cloud-fog.mjs
var __iconData$67 = {
	name: "cloud-fog",
	size: 24,
	node: [
		["path", {
			d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242",
			key: "1pljnt"
		}],
		["path", {
			d: "M16 17H7",
			key: "pygtm1"
		}],
		["path", {
			d: "M17 21H9",
			key: "1u2q02"
		}]
	]
};
__iconData$67.node;
var CloudFog = createLucideIcon(__iconData$67);
// node_modules/lucide-react/dist/esm/icons/coins.mjs
var __iconData$66 = {
	name: "coins",
	size: 24,
	node: [
		["path", {
			d: "M13.744 17.736a6 6 0 1 1-7.48-7.48",
			key: "bq4yh3"
		}],
		["path", {
			d: "M15 6h1v4",
			key: "11y1tn"
		}],
		["path", {
			d: "m6.134 14.768.866-.5 2 3.464",
			key: "17snzx"
		}],
		["circle", {
			cx: "16",
			cy: "8",
			r: "6",
			key: "14bfc9"
		}]
	]
};
__iconData$66.node;
var Coins = createLucideIcon(__iconData$66);
// node_modules/lucide-react/dist/esm/icons/copy.mjs
var __iconData$65 = {
	name: "copy",
	size: 24,
	node: [["rect", {
		width: "14",
		height: "14",
		x: "8",
		y: "8",
		rx: "2",
		ry: "2",
		key: "17jyea"
	}], ["path", {
		d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
		key: "zix9uf"
	}]]
};
__iconData$65.node;
var Copy = createLucideIcon(__iconData$65);
// node_modules/lucide-react/dist/esm/icons/crown.mjs
var __iconData$64 = {
	name: "crown",
	size: 24,
	node: [["path", {
		d: "M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z",
		key: "1vdc57"
	}], ["path", {
		d: "M5 21h14",
		key: "11awu3"
	}]]
};
__iconData$64.node;
var Crown = createLucideIcon(__iconData$64);
// node_modules/lucide-react/dist/esm/icons/delete.mjs
var __iconData$63 = {
	name: "delete",
	size: 24,
	node: [
		["path", {
			d: "M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z",
			key: "1yo7s0"
		}],
		["path", {
			d: "m12 9 6 6",
			key: "anjzzh"
		}],
		["path", {
			d: "m18 9-6 6",
			key: "1fp51s"
		}]
	]
};
__iconData$63.node;
var Delete = createLucideIcon(__iconData$63);
// node_modules/lucide-react/dist/esm/icons/download.mjs
var __iconData$62 = {
	name: "download",
	size: 24,
	node: [
		["path", {
			d: "M12 15V3",
			key: "m9g1x1"
		}],
		["path", {
			d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
			key: "ih7n3h"
		}],
		["path", {
			d: "m7 10 5 5 5-5",
			key: "brsn70"
		}]
	]
};
__iconData$62.node;
var Download = createLucideIcon(__iconData$62);
// node_modules/lucide-react/dist/esm/icons/droplet.mjs
var __iconData$61 = {
	name: "droplet",
	size: 24,
	node: [["path", {
		d: "M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7",
		key: "jbeoh6"
	}]]
};
__iconData$61.node;
var Droplet = createLucideIcon(__iconData$61);
// node_modules/lucide-react/dist/esm/icons/dumbbell.mjs
var __iconData$60 = {
	name: "dumbbell",
	size: 24,
	node: [
		["path", {
			d: "M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z",
			key: "9m4mmf"
		}],
		["path", {
			d: "m2.5 21.5 1.4-1.4",
			key: "17g3f0"
		}],
		["path", {
			d: "m20.1 3.9 1.4-1.4",
			key: "1qn309"
		}],
		["path", {
			d: "M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z",
			key: "1t2c92"
		}],
		["path", {
			d: "m9.6 14.4 4.8-4.8",
			key: "6umqxw"
		}]
	]
};
__iconData$60.node;
var Dumbbell = createLucideIcon(__iconData$60);
// node_modules/lucide-react/dist/esm/icons/ellipsis.mjs
var __iconData$59 = {
	name: "ellipsis",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "1",
			key: "41hilf"
		}],
		["circle", {
			cx: "19",
			cy: "12",
			r: "1",
			key: "1wjl8i"
		}],
		["circle", {
			cx: "5",
			cy: "12",
			r: "1",
			key: "1pcz8c"
		}]
	],
	aliases: ["more-horizontal"]
};
__iconData$59.node;
var Ellipsis = createLucideIcon(__iconData$59);
// node_modules/lucide-react/dist/esm/icons/face-grinning.mjs
var __iconData$58 = {
	name: "face-grinning",
	size: 24,
	node: [
		["path", {
			d: "M15 10V9",
			key: "4dkmfx"
		}],
		["path", {
			d: "M7.084 14.302a5.12 5.12 0 0 0 9.833 0 .24.24 0 0 0-.235-.302H7.32a.24.24 0 0 0-.235.302",
			key: "1iakg5"
		}],
		["path", {
			d: "M9 10V9",
			key: "1lazqi"
		}],
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}]
	],
	aliases: ["laugh"]
};
__iconData$58.node;
var FaceGrinning = createLucideIcon(__iconData$58);
// node_modules/lucide-react/dist/esm/icons/face-expressionless.mjs
var __iconData$57 = {
	name: "face-expressionless",
	size: 24,
	node: [
		["path", {
			d: "M14 10h2",
			key: "1lstlu"
		}],
		["path", {
			d: "M8 10h2",
			key: "66od0"
		}],
		["path", {
			d: "M8 16h8",
			key: "10ke2u"
		}],
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}]
	],
	aliases: ["annoyed"]
};
__iconData$57.node;
var FaceExpressionless = createLucideIcon(__iconData$57);
// node_modules/lucide-react/dist/esm/icons/face-neutral.mjs
var __iconData$56 = {
	name: "face-neutral",
	size: 24,
	node: [
		["path", {
			d: "M15 10V9",
			key: "4dkmfx"
		}],
		["path", {
			d: "M8 16h8",
			key: "10ke2u"
		}],
		["path", {
			d: "M9 10V9",
			key: "1lazqi"
		}],
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}]
	],
	aliases: ["meh"]
};
__iconData$56.node;
var FaceNeutral = createLucideIcon(__iconData$56);
// node_modules/lucide-react/dist/esm/icons/face-slightly-frowning.mjs
var __iconData$55 = {
	name: "face-slightly-frowning",
	size: 24,
	node: [
		["path", {
			d: "M15 10V9",
			key: "4dkmfx"
		}],
		["path", {
			d: "M9 10V9",
			key: "1lazqi"
		}],
		["path", {
			d: "M9 16a5 5 0 0 1 6 0",
			key: "qm5ecf"
		}],
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}]
	],
	aliases: ["frown"]
};
__iconData$55.node;
var FaceSlightlyFrowning = createLucideIcon(__iconData$55);
// node_modules/lucide-react/dist/esm/icons/face-slightly-smiling.mjs
var __iconData$54 = {
	name: "face-slightly-smiling",
	size: 24,
	node: [
		["path", {
			d: "M15 10V9",
			key: "4dkmfx"
		}],
		["path", {
			d: "M16.472 15a6 6 0 0 1-8.943 0",
			key: "rfp2pa"
		}],
		["path", {
			d: "M9 10V9",
			key: "1lazqi"
		}],
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}]
	],
	aliases: ["smile"]
};
__iconData$54.node;
var FaceSlightlySmiling = createLucideIcon(__iconData$54);
// node_modules/lucide-react/dist/esm/icons/flame.mjs
var __iconData$53 = {
	name: "flame",
	size: 24,
	node: [["path", {
		d: "M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4",
		key: "1slcih"
	}]]
};
__iconData$53.node;
var Flame = createLucideIcon(__iconData$53);
// node_modules/lucide-react/dist/esm/icons/git-fork.mjs
var __iconData$52 = {
	name: "git-fork",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "18",
			r: "3",
			key: "1mpf1b"
		}],
		["circle", {
			cx: "6",
			cy: "6",
			r: "3",
			key: "1lh9wr"
		}],
		["circle", {
			cx: "18",
			cy: "6",
			r: "3",
			key: "1h7g24"
		}],
		["path", {
			d: "M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9",
			key: "1uq4wg"
		}],
		["path", {
			d: "M12 12v3",
			key: "158kv8"
		}]
	]
};
__iconData$52.node;
var GitFork = createLucideIcon(__iconData$52);
// node_modules/lucide-react/dist/esm/icons/grip-vertical.mjs
var __iconData$51 = {
	name: "grip-vertical",
	size: 24,
	node: [
		["circle", {
			cx: "9",
			cy: "12",
			r: "1",
			key: "1vctgf"
		}],
		["circle", {
			cx: "9",
			cy: "5",
			r: "1",
			key: "hp0tcf"
		}],
		["circle", {
			cx: "9",
			cy: "19",
			r: "1",
			key: "fkjjf6"
		}],
		["circle", {
			cx: "15",
			cy: "12",
			r: "1",
			key: "1tmaij"
		}],
		["circle", {
			cx: "15",
			cy: "5",
			r: "1",
			key: "19l28e"
		}],
		["circle", {
			cx: "15",
			cy: "19",
			r: "1",
			key: "f4zoj3"
		}]
	]
};
__iconData$51.node;
var GripVertical = createLucideIcon(__iconData$51);
// node_modules/lucide-react/dist/esm/icons/guitar.mjs
var __iconData$50 = {
	name: "guitar",
	size: 24,
	node: [
		["path", {
			d: "m11.9 12.1 4.514-4.514",
			key: "109xqo"
		}],
		["path", {
			d: "M20.1 2.3a1 1 0 0 0-1.4 0l-1.114 1.114A2 2 0 0 0 17 4.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 17.828 7h1.344a2 2 0 0 0 1.414-.586L21.7 5.3a1 1 0 0 0 0-1.4z",
			key: "txyc8t"
		}],
		["path", {
			d: "m6 16 2 2",
			key: "16qmzd"
		}],
		["path", {
			d: "M8.23 9.85A3 3 0 0 1 11 8a5 5 0 0 1 5 5 3 3 0 0 1-1.85 2.77l-.92.38A2 2 0 0 0 12 18a4 4 0 0 1-4 4 6 6 0 0 1-6-6 4 4 0 0 1 4-4 2 2 0 0 0 1.85-1.23z",
			key: "1de1vg"
		}]
	]
};
__iconData$50.node;
var Guitar = createLucideIcon(__iconData$50);
// node_modules/lucide-react/dist/esm/icons/hammer.mjs
var __iconData$49 = {
	name: "hammer",
	size: 24,
	node: [
		["path", {
			d: "m15 12-9.373 9.373a1 1 0 0 1-3.001-3L12 9",
			key: "1hayfq"
		}],
		["path", {
			d: "m18 15 4-4",
			key: "16gjal"
		}],
		["path", {
			d: "m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172v-.344a2 2 0 0 0-.586-1.414l-1.657-1.657A6 6 0 0 0 12.516 3H9l1.243 1.243A6 6 0 0 1 12 8.485V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5",
			key: "15ts47"
		}]
	]
};
__iconData$49.node;
var Hammer = createLucideIcon(__iconData$49);
// node_modules/lucide-react/dist/esm/icons/heart-pulse.mjs
var __iconData$48 = {
	name: "heart-pulse",
	size: 24,
	node: [["path", {
		d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
		key: "mvr1a0"
	}], ["path", {
		d: "M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27",
		key: "auskq0"
	}]]
};
__iconData$48.node;
var HeartPulse = createLucideIcon(__iconData$48);
// node_modules/lucide-react/dist/esm/icons/hexagon.mjs
var __iconData$47 = {
	name: "hexagon",
	size: 24,
	node: [["path", {
		d: "M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16",
		key: "bp440h"
	}]]
};
__iconData$47.node;
var Hexagon = createLucideIcon(__iconData$47);
// node_modules/lucide-react/dist/esm/icons/house.mjs
var __iconData$46 = {
	name: "house",
	size: 24,
	node: [["path", {
		d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8",
		key: "5wwlr5"
	}], ["path", {
		d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
		key: "r6nss1"
	}]],
	aliases: ["home"]
};
__iconData$46.node;
var House = createLucideIcon(__iconData$46);
// node_modules/lucide-react/dist/esm/icons/inbox.mjs
var __iconData$45 = {
	name: "inbox",
	size: 24,
	node: [["polyline", {
		points: "22 12 16 12 14 15 10 15 8 12 2 12",
		key: "o97t9d"
	}], ["path", {
		d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11",
		key: "1gpv7n"
	}]]
};
__iconData$45.node;
var Inbox = createLucideIcon(__iconData$45);
// node_modules/lucide-react/dist/esm/icons/info.mjs
var __iconData$44 = {
	name: "info",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["path", {
			d: "M12 16v-4",
			key: "1dtifu"
		}],
		["path", {
			d: "M12 8h.01",
			key: "e9boi3"
		}]
	]
};
__iconData$44.node;
var Info = createLucideIcon(__iconData$44);
// node_modules/lucide-react/dist/esm/icons/layers.mjs
var __iconData$43 = {
	name: "layers",
	size: 24,
	node: [
		["path", {
			d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
			key: "zw3jo"
		}],
		["path", {
			d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
			key: "1wduqc"
		}],
		["path", {
			d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
			key: "kqbvx6"
		}]
	],
	aliases: ["layers-3"]
};
__iconData$43.node;
var Layers = createLucideIcon(__iconData$43);
// node_modules/lucide-react/dist/esm/icons/leaf.mjs
var __iconData$42 = {
	name: "leaf",
	size: 24,
	node: [["path", {
		d: "M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20",
		key: "fqyjic"
	}], ["path", {
		d: "M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13",
		key: "ccekbv"
	}]]
};
__iconData$42.node;
var Leaf = createLucideIcon(__iconData$42);
// node_modules/lucide-react/dist/esm/icons/layout-template.mjs
var __iconData$41 = {
	name: "layout-template",
	size: 24,
	node: [
		["rect", {
			width: "18",
			height: "7",
			x: "3",
			y: "3",
			rx: "1",
			key: "f1a2em"
		}],
		["rect", {
			width: "9",
			height: "7",
			x: "3",
			y: "14",
			rx: "1",
			key: "jqznyg"
		}],
		["rect", {
			width: "5",
			height: "7",
			x: "16",
			y: "14",
			rx: "1",
			key: "q5h2i8"
		}]
	]
};
__iconData$41.node;
var LayoutTemplate = createLucideIcon(__iconData$41);
// node_modules/lucide-react/dist/esm/icons/link.mjs
var __iconData$40 = {
	name: "link",
	size: 24,
	node: [
		["path", {
			d: "m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13",
			key: "ql50fw"
		}],
		["path", {
			d: "m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11",
			key: "sxqmtf"
		}],
		["path", {
			d: "m9 15 6-6",
			key: "1ygkhp"
		}]
	]
};
__iconData$40.node;
var Link = createLucideIcon(__iconData$40);
// node_modules/lucide-react/dist/esm/icons/list-filter.mjs
var __iconData$39 = {
	name: "list-filter",
	size: 24,
	node: [
		["path", {
			d: "M2 5h20",
			key: "1fs1ex"
		}],
		["path", {
			d: "M6 12h12",
			key: "8npq4p"
		}],
		["path", {
			d: "M9 19h6",
			key: "456am0"
		}]
	]
};
__iconData$39.node;
var ListFilter = createLucideIcon(__iconData$39);
// node_modules/lucide-react/dist/esm/icons/list-indent-decrease.mjs
var __iconData$38 = {
	name: "list-indent-decrease",
	size: 24,
	node: [
		["path", {
			d: "M21 5H11",
			key: "us1j55"
		}],
		["path", {
			d: "M21 12H11",
			key: "wd7e0v"
		}],
		["path", {
			d: "M21 19H11",
			key: "saa85w"
		}],
		["path", {
			d: "m7 8-4 4 4 4",
			key: "o5hrat"
		}]
	],
	aliases: ["outdent", "indent-decrease"]
};
__iconData$38.node;
var ListIndentDecrease = createLucideIcon(__iconData$38);
// node_modules/lucide-react/dist/esm/icons/list-indent-increase.mjs
var __iconData$37 = {
	name: "list-indent-increase",
	size: 24,
	node: [
		["path", {
			d: "M21 5H11",
			key: "us1j55"
		}],
		["path", {
			d: "M21 12H11",
			key: "wd7e0v"
		}],
		["path", {
			d: "M21 19H11",
			key: "saa85w"
		}],
		["path", {
			d: "m3 8 4 4-4 4",
			key: "1a3j6y"
		}]
	],
	aliases: ["indent", "indent-increase"]
};
__iconData$37.node;
var ListIndentIncrease = createLucideIcon(__iconData$37);
// node_modules/lucide-react/dist/esm/icons/list.mjs
var __iconData$36 = {
	name: "list",
	size: 24,
	node: [
		["path", {
			d: "M3 5h.01",
			key: "18ugdj"
		}],
		["path", {
			d: "M3 12h.01",
			key: "nlz23k"
		}],
		["path", {
			d: "M3 19h.01",
			key: "noohij"
		}],
		["path", {
			d: "M8 5h13",
			key: "1pao27"
		}],
		["path", {
			d: "M8 12h13",
			key: "1za7za"
		}],
		["path", {
			d: "M8 19h13",
			key: "m83p4d"
		}]
	]
};
__iconData$36.node;
var List = createLucideIcon(__iconData$36);
// node_modules/lucide-react/dist/esm/icons/locate-fixed.mjs
var __iconData$35 = {
	name: "locate-fixed",
	size: 24,
	node: [
		["line", {
			x1: "2",
			x2: "5",
			y1: "12",
			y2: "12",
			key: "bvdh0s"
		}],
		["line", {
			x1: "19",
			x2: "22",
			y1: "12",
			y2: "12",
			key: "1tbv5k"
		}],
		["line", {
			x1: "12",
			x2: "12",
			y1: "2",
			y2: "5",
			key: "11lu5j"
		}],
		["line", {
			x1: "12",
			x2: "12",
			y1: "19",
			y2: "22",
			key: "x3vr5v"
		}],
		["circle", {
			cx: "12",
			cy: "12",
			r: "7",
			key: "fim9np"
		}],
		["circle", {
			cx: "12",
			cy: "12",
			r: "3",
			key: "1v7zrd"
		}]
	]
};
__iconData$35.node;
var LocateFixed = createLucideIcon(__iconData$35);
// node_modules/lucide-react/dist/esm/icons/lock.mjs
var __iconData$34 = {
	name: "lock",
	size: 24,
	node: [["rect", {
		width: "18",
		height: "11",
		x: "3",
		y: "11",
		rx: "2",
		ry: "2",
		key: "1w4ew1"
	}], ["path", {
		d: "M7 11V7a5 5 0 0 1 10 0v4",
		key: "fwvmzm"
	}]]
};
__iconData$34.node;
var Lock = createLucideIcon(__iconData$34);
// node_modules/lucide-react/dist/esm/icons/map.mjs
var __iconData$33 = {
	name: "map",
	size: 24,
	node: [
		["path", {
			d: "M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z",
			key: "169xi5"
		}],
		["path", {
			d: "M15 5.764v15",
			key: "1pn4in"
		}],
		["path", {
			d: "M9 3.236v15",
			key: "1uimfh"
		}]
	]
};
__iconData$33.node;
var Map$1 = createLucideIcon(__iconData$33);
// node_modules/lucide-react/dist/esm/icons/minus.mjs
var __iconData$32 = {
	name: "minus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}]]
};
__iconData$32.node;
var Minus = createLucideIcon(__iconData$32);
// node_modules/lucide-react/dist/esm/icons/moon.mjs
var __iconData$31 = {
	name: "moon",
	size: 24,
	node: [["path", {
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
		key: "kfwtm"
	}]]
};
__iconData$31.node;
var Moon = createLucideIcon(__iconData$31);
// node_modules/lucide-react/dist/esm/icons/notebook-text.mjs
var __iconData$30 = {
	name: "notebook-text",
	size: 24,
	node: [
		["path", {
			d: "M2 6h4",
			key: "aawbzj"
		}],
		["path", {
			d: "M2 10h4",
			key: "l0bgd4"
		}],
		["path", {
			d: "M2 14h4",
			key: "1gsvsf"
		}],
		["path", {
			d: "M2 18h4",
			key: "1bu2t1"
		}],
		["rect", {
			width: "16",
			height: "20",
			x: "4",
			y: "2",
			rx: "2",
			key: "1nb95v"
		}],
		["path", {
			d: "M9.5 8h5",
			key: "11mslq"
		}],
		["path", {
			d: "M9.5 12H16",
			key: "ktog6x"
		}],
		["path", {
			d: "M9.5 16H14",
			key: "p1seyn"
		}]
	]
};
__iconData$30.node;
var NotebookText = createLucideIcon(__iconData$30);
// node_modules/lucide-react/dist/esm/icons/palette.mjs
var __iconData$29 = {
	name: "palette",
	size: 24,
	node: [
		["path", {
			d: "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z",
			key: "e79jfc"
		}],
		["circle", {
			cx: "13.5",
			cy: "6.5",
			r: ".5",
			fill: "currentColor",
			key: "1okk4w"
		}],
		["circle", {
			cx: "17.5",
			cy: "10.5",
			r: ".5",
			fill: "currentColor",
			key: "f64h9f"
		}],
		["circle", {
			cx: "6.5",
			cy: "12.5",
			r: ".5",
			fill: "currentColor",
			key: "qy21gx"
		}],
		["circle", {
			cx: "8.5",
			cy: "7.5",
			r: ".5",
			fill: "currentColor",
			key: "fotxhn"
		}]
	]
};
__iconData$29.node;
var Palette = createLucideIcon(__iconData$29);
// node_modules/lucide-react/dist/esm/icons/pause.mjs
var __iconData$28 = {
	name: "pause",
	size: 24,
	node: [["rect", {
		x: "14",
		y: "3",
		width: "5",
		height: "18",
		rx: "1",
		key: "kaeet6"
	}], ["rect", {
		x: "5",
		y: "3",
		width: "5",
		height: "18",
		rx: "1",
		key: "1wsw3u"
	}]]
};
__iconData$28.node;
var Pause = createLucideIcon(__iconData$28);
// node_modules/lucide-react/dist/esm/icons/pencil.mjs
var __iconData$27 = {
	name: "pencil",
	size: 24,
	node: [["path", {
		d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
		key: "1a8usu"
	}], ["path", {
		d: "m15 5 4 4",
		key: "1mk7zo"
	}]]
};
__iconData$27.node;
var Pencil = createLucideIcon(__iconData$27);
// node_modules/lucide-react/dist/esm/icons/pin.mjs
var __iconData$26 = {
	name: "pin",
	size: 24,
	node: [["path", {
		d: "M12 17v5",
		key: "bb1du9"
	}], ["path", {
		d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z",
		key: "1nkz8b"
	}]]
};
__iconData$26.node;
var Pin = createLucideIcon(__iconData$26);
// node_modules/lucide-react/dist/esm/icons/play.mjs
var __iconData$25 = {
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
};
__iconData$25.node;
var Play = createLucideIcon(__iconData$25);
// node_modules/lucide-react/dist/esm/icons/plus.mjs
var __iconData$24 = {
	name: "plus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "M12 5v14",
		key: "s699le"
	}]]
};
__iconData$24.node;
var Plus = createLucideIcon(__iconData$24);
// node_modules/lucide-react/dist/esm/icons/repeat.mjs
var __iconData$23 = {
	name: "repeat",
	size: 24,
	node: [
		["path", {
			d: "m17 2 4 4-4 4",
			key: "nntrym"
		}],
		["path", {
			d: "M3 11v-1a4 4 0 0 1 4-4h14",
			key: "84bu3i"
		}],
		["path", {
			d: "m7 22-4-4 4-4",
			key: "1wqhfi"
		}],
		["path", {
			d: "M21 13v1a4 4 0 0 1-4 4H3",
			key: "1rx37r"
		}]
	]
};
__iconData$23.node;
var Repeat = createLucideIcon(__iconData$23);
// node_modules/lucide-react/dist/esm/icons/ruler.mjs
var __iconData$22 = {
	name: "ruler",
	size: 24,
	node: [
		["path", {
			d: "M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z",
			key: "icamh8"
		}],
		["path", {
			d: "m14.5 12.5 2-2",
			key: "inckbg"
		}],
		["path", {
			d: "m11.5 9.5 2-2",
			key: "fmmyf7"
		}],
		["path", {
			d: "m8.5 6.5 2-2",
			key: "vc6u1g"
		}],
		["path", {
			d: "m17.5 15.5 2-2",
			key: "wo5hmg"
		}]
	]
};
__iconData$22.node;
var Ruler = createLucideIcon(__iconData$22);
// node_modules/lucide-react/dist/esm/icons/scale.mjs
var __iconData$21 = {
	name: "scale",
	size: 24,
	node: [
		["path", {
			d: "M12 3v18",
			key: "108xh3"
		}],
		["path", {
			d: "m19 8 3 8a5 5 0 0 1-6 0zV7",
			key: "zcdpyk"
		}],
		["path", {
			d: "M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1",
			key: "1yorad"
		}],
		["path", {
			d: "m5 8 3 8a5 5 0 0 1-6 0zV7",
			key: "eua70x"
		}],
		["path", {
			d: "M7 21h10",
			key: "1b0cd5"
		}]
	]
};
__iconData$21.node;
var Scale = createLucideIcon(__iconData$21);
// node_modules/lucide-react/dist/esm/icons/search.mjs
var __iconData$20 = {
	name: "search",
	size: 24,
	node: [["path", {
		d: "m21 21-4.34-4.34",
		key: "14j7rj"
	}], ["circle", {
		cx: "11",
		cy: "11",
		r: "8",
		key: "4ej97u"
	}]]
};
__iconData$20.node;
var Search = createLucideIcon(__iconData$20);
// node_modules/lucide-react/dist/esm/icons/settings.mjs
var __iconData$19 = {
	name: "settings",
	size: 24,
	node: [["path", {
		d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
		key: "1i5ecw"
	}], ["circle", {
		cx: "12",
		cy: "12",
		r: "3",
		key: "1v7zrd"
	}]]
};
__iconData$19.node;
var Settings = createLucideIcon(__iconData$19);
// node_modules/lucide-react/dist/esm/icons/share.mjs
var __iconData$18 = {
	name: "share",
	size: 24,
	node: [
		["path", {
			d: "M12 2v13",
			key: "1km8f5"
		}],
		["path", {
			d: "m16 6-4-4-4 4",
			key: "13yo43"
		}],
		["path", {
			d: "M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8",
			key: "1b2hhj"
		}]
	]
};
__iconData$18.node;
var Share = createLucideIcon(__iconData$18);
// node_modules/lucide-react/dist/esm/icons/skip-forward.mjs
var __iconData$17 = {
	name: "skip-forward",
	size: 24,
	node: [["path", {
		d: "M21 4v16",
		key: "7j8fe9"
	}], ["path", {
		d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z",
		key: "zs4d6"
	}]]
};
__iconData$17.node;
var SkipForward = createLucideIcon(__iconData$17);
// node_modules/lucide-react/dist/esm/icons/sparkles.mjs
var __iconData$16 = {
	name: "sparkles",
	size: 24,
	node: [
		["path", {
			d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
			key: "1s2grr"
		}],
		["path", {
			d: "M20 2v4",
			key: "1rf3ol"
		}],
		["path", {
			d: "M22 4h-4",
			key: "gwowj6"
		}],
		["circle", {
			cx: "4",
			cy: "20",
			r: "2",
			key: "6kqj1y"
		}]
	],
	aliases: ["stars"]
};
__iconData$16.node;
var Sparkles = createLucideIcon(__iconData$16);
// node_modules/lucide-react/dist/esm/icons/split.mjs
var __iconData$15 = {
	name: "split",
	size: 24,
	node: [
		["path", {
			d: "M16 3h5v5",
			key: "1806ms"
		}],
		["path", {
			d: "M8 3H3v5",
			key: "15dfkv"
		}],
		["path", {
			d: "M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3",
			key: "1qrqzj"
		}],
		["path", {
			d: "m15 9 6-6",
			key: "ko1vev"
		}]
	]
};
__iconData$15.node;
var Split = createLucideIcon(__iconData$15);
// node_modules/lucide-react/dist/esm/icons/square.mjs
var __iconData$14 = {
	name: "square",
	size: 24,
	node: [["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		key: "afitv7"
	}]]
};
__iconData$14.node;
var Square = createLucideIcon(__iconData$14);
// node_modules/lucide-react/dist/esm/icons/star.mjs
var __iconData$13 = {
	name: "star",
	size: 24,
	node: [["path", {
		d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z",
		key: "1ijqcx"
	}]]
};
__iconData$13.node;
var Star = createLucideIcon(__iconData$13);
// node_modules/lucide-react/dist/esm/icons/switch-camera.mjs
var __iconData$12 = {
	name: "switch-camera",
	size: 24,
	node: [
		["path", {
			d: "M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5",
			key: "mtk2lu"
		}],
		["path", {
			d: "M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5",
			key: "120jsl"
		}],
		["circle", {
			cx: "12",
			cy: "12",
			r: "3",
			key: "1v7zrd"
		}],
		["path", {
			d: "m18 22-3-3 3-3",
			key: "kgdoj7"
		}],
		["path", {
			d: "m6 2 3 3-3 3",
			key: "1fnbkv"
		}]
	]
};
__iconData$12.node;
var SwitchCamera = createLucideIcon(__iconData$12);
// node_modules/lucide-react/dist/esm/icons/target.mjs
var __iconData$11 = {
	name: "target",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["circle", {
			cx: "12",
			cy: "12",
			r: "6",
			key: "1vlfrh"
		}],
		["circle", {
			cx: "12",
			cy: "12",
			r: "2",
			key: "1c9p78"
		}]
	]
};
__iconData$11.node;
var Target = createLucideIcon(__iconData$11);
// node_modules/lucide-react/dist/esm/icons/trash.mjs
var __iconData$10 = {
	name: "trash",
	size: 24,
	node: [
		["path", {
			d: "M10 11v6",
			key: "nco0om"
		}],
		["path", {
			d: "M14 11v6",
			key: "outv1u"
		}],
		["path", {
			d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
			key: "miytrc"
		}],
		["path", {
			d: "M3 6h18",
			key: "d0wm0j"
		}],
		["path", {
			d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
			key: "e791ji"
		}]
	],
	aliases: ["trash-2"]
};
__iconData$10.node;
var Trash = createLucideIcon(__iconData$10);
// node_modules/lucide-react/dist/esm/icons/tree-deciduous.mjs
var __iconData$9 = {
	name: "tree-deciduous",
	size: 24,
	node: [["path", {
		d: "M8 19a4 4 0 0 1-2.24-7.32A3.5 3.5 0 0 1 9 6.03V6a3 3 0 1 1 6 0v.04a3.5 3.5 0 0 1 3.24 5.65A4 4 0 0 1 16 19Z",
		key: "oadzkq"
	}], ["path", {
		d: "M12 19v3",
		key: "npa21l"
	}]]
};
__iconData$9.node;
var TreeDeciduous = createLucideIcon(__iconData$9);
// node_modules/lucide-react/dist/esm/icons/triangle-exclamation-point.mjs
var __iconData$8 = {
	name: "triangle-exclamation-point",
	size: 24,
	node: [
		["path", {
			d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
			key: "wmoenq"
		}],
		["path", {
			d: "M12 9v4",
			key: "juzpu7"
		}],
		["path", {
			d: "M12 17h.01",
			key: "p32p05"
		}]
	],
	aliases: ["alert-triangle", "triangle-alert"]
};
__iconData$8.node;
var TriangleExclamationPoint = createLucideIcon(__iconData$8);
// node_modules/lucide-react/dist/esm/icons/trophy.mjs
var __iconData$7 = {
	name: "trophy",
	size: 24,
	node: [
		["path", {
			d: "M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2",
			key: "pwuv1l"
		}],
		["path", {
			d: "M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2",
			key: "1y54w1"
		}],
		["path", {
			d: "M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3",
			key: "e30mpu"
		}],
		["path", {
			d: "M4 22h16",
			key: "57wxv0"
		}],
		["path", {
			d: "M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z",
			key: "1mhfuq"
		}],
		["path", {
			d: "M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3",
			key: "i0yafy"
		}]
	]
};
__iconData$7.node;
var Trophy = createLucideIcon(__iconData$7);
// node_modules/lucide-react/dist/esm/icons/undo-2.mjs
var __iconData$6 = {
	name: "undo-2",
	size: 24,
	node: [["path", {
		d: "M9 14 4 9l5-5",
		key: "102s5s"
	}], ["path", {
		d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11",
		key: "1hiwst"
	}]]
};
__iconData$6.node;
var Undo2 = createLucideIcon(__iconData$6);
// node_modules/lucide-react/dist/esm/icons/upload.mjs
var __iconData$5 = {
	name: "upload",
	size: 24,
	node: [
		["path", {
			d: "M12 3v12",
			key: "1x0j5s"
		}],
		["path", {
			d: "m17 8-5-5-5 5",
			key: "7q97r8"
		}],
		["path", {
			d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
			key: "ih7n3h"
		}]
	]
};
__iconData$5.node;
var Upload = createLucideIcon(__iconData$5);
// node_modules/lucide-react/dist/esm/icons/user.mjs
var __iconData$4 = {
	name: "user",
	size: 24,
	node: [["path", {
		d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2",
		key: "975kel"
	}], ["circle", {
		cx: "12",
		cy: "7",
		r: "4",
		key: "17ys0d"
	}]]
};
__iconData$4.node;
var User = createLucideIcon(__iconData$4);
// node_modules/lucide-react/dist/esm/icons/users.mjs
var __iconData$3 = {
	name: "users",
	size: 24,
	node: [
		["path", {
			d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
			key: "1yyitq"
		}],
		["path", {
			d: "M16 3.128a4 4 0 0 1 0 7.744",
			key: "16gr8j"
		}],
		["path", {
			d: "M22 21v-2a4 4 0 0 0-3-3.87",
			key: "kshegd"
		}],
		["circle", {
			cx: "9",
			cy: "7",
			r: "4",
			key: "nufk8"
		}]
	]
};
__iconData$3.node;
var Users = createLucideIcon(__iconData$3);
// node_modules/lucide-react/dist/esm/icons/utensils.mjs
var __iconData$2 = {
	name: "utensils",
	size: 24,
	node: [
		["path", {
			d: "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2",
			key: "cjf0a3"
		}],
		["path", {
			d: "M7 2v20",
			key: "1473qp"
		}],
		["path", {
			d: "M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7",
			key: "1kxujs"
		}]
	],
	aliases: ["fork-knife"]
};
__iconData$2.node;
var Utensils = createLucideIcon(__iconData$2);
// node_modules/lucide-react/dist/esm/icons/volume-2.mjs
var __iconData$1 = {
	name: "volume-2",
	size: 24,
	node: [
		["path", {
			d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",
			key: "uqj9uw"
		}],
		["path", {
			d: "M16 9a5 5 0 0 1 0 6",
			key: "1q6k2b"
		}],
		["path", {
			d: "M19.364 18.364a9 9 0 0 0 0-12.728",
			key: "ijwkga"
		}]
	]
};
__iconData$1.node;
var Volume2 = createLucideIcon(__iconData$1);
// node_modules/lucide-react/dist/esm/icons/x.mjs
var __iconData = {
	name: "x",
	size: 24,
	node: [["path", {
		d: "M18 6 6 18",
		key: "1bl5f8"
	}], ["path", {
		d: "m6 6 12 12",
		key: "d8bk6v"
	}]]
};
__iconData.node;
// src/components/Icon.tsx
/** One set for all apps. Named after what they mean here, so a picture can change in one place. */
var ICONS = {
	add: Plus,
	alert: TriangleExclamationPoint,
	archive: Archive,
	arrowRight: ArrowRight,
	back: ChevronLeft,
	backspace: Delete,
	barcode: Barcode,
	block: Ban,
	body: HeartPulse,
	book: BookOpen,
	calendar: Calendar,
	camera: Camera,
	cards: Layers,
	chart: ChartColumn,
	check: Check$1,
	chevronLeft: ChevronLeft,
	chevronRight: ChevronRight,
	circle: Circle,
	clock: Clock,
	close: createLucideIcon(__iconData),
	copy: Copy,
	craft: Hammer,
	creative: Palette,
	crown: Crown,
	dots: Ellipsis,
	down: ChevronDown,
	drop: Droplet,
	dumbbell: Dumbbell,
	edit: Pencil,
	filter: ListFilter,
	flame: Flame,
	flip: SwitchCamera,
	fog: CloudFog,
	fork: Utensils,
	forward: ChevronRight,
	gear: Settings,
	grip: GripVertical,
	guitar: Guitar,
	here: LocateFixed,
	home: House,
	inbox: Inbox,
	indent: ListIndentIncrease,
	info: Info,
	link: Link,
	list: List,
	lock: Lock,
	map: Map$1,
	mind: Brain,
	minus: Minus,
	money: Coins,
	more: Ellipsis,
	moon: Moon,
	mood1: FaceSlightlyFrowning,
	mood2: FaceExpressionless,
	mood3: FaceNeutral,
	mood4: FaceSlightlySmiling,
	mood5: FaceGrinning,
	nature: Leaf,
	next: ArrowUp,
	note: NotebookText,
	open: Upload,
	outdent: ListIndentDecrease,
	paste: ClipboardPaste,
	pause: Pause,
	people: Users,
	person: User,
	pin: Pin,
	plan: CalendarDays,
	play: Play,
	plus: Plus,
	repeat: Repeat,
	save: Download,
	ruler: Ruler,
	scale: Scale,
	search: Search,
	share: Share,
	skills: GitFork,
	skip: SkipForward,
	sound: Volume2,
	sparkle: Sparkles,
	split: Split,
	star: Star,
	status: Hexagon,
	stop: Square,
	swap: ArrowLeftRight,
	target: Target,
	template: LayoutTemplate,
	timeline: ChartGantt,
	today: CircleCheck,
	trash: Trash,
	tree: TreeDeciduous,
	trophy: Trophy,
	undo: Undo2,
	up: ChevronUp,
	warning: TriangleExclamationPoint
};
var ICON_NAMES = Object.keys(ICONS);
/** Decoration: the control around it carries the name. Takes the colour of the text. */
function Icon({ name, size = 20, className = "" }) {
	const Picture = ICONS[name];
	return /* @__PURE__ */ jsx(Picture, {
		width: size,
		height: size,
		strokeWidth: size === 16 ? 2 : ICON_STROKE,
		className: `ui-icon ${className}`,
		"aria-hidden": "true",
		focusable: "false"
	});
}
// src/components/Number.tsx
/** A big value with its unit, smaller and quieter. Digits keep their width, so nothing jumps while counting. */
function BigNumber({ value, unit, size = "s", className = "" }) {
	return /* @__PURE__ */ jsxs("span", {
		className: `ui-number ui-number-${size} ${className}`,
		children: [value, unit !== void 0 && unit !== "" && /* @__PURE__ */ jsxs("span", {
			className: "ui-unit",
			children: [" ", unit]
		})]
	});
}
/** "1 h 30" or "80 kg × 6": the digits in full, everything between them small and quiet. */
function Amount({ text }) {
	return /* @__PURE__ */ jsx(Fragment, { children: text.split(/(\d[\d.,:]*)/).map((part, i) => part && /* @__PURE__ */ jsx("span", {
		className: i % 2 ? void 0 : "ui-unit",
		children: part
	}, i)) });
}
/** A value with its label, for one or several side by side. */
function Stat({ label, value, unit, detail, size = "s" }) {
	return /* @__PURE__ */ jsxs("div", { children: [
		/* @__PURE__ */ jsx("p", {
			className: "ui-stat-label",
			children: label
		}),
		/* @__PURE__ */ jsx("p", { children: /* @__PURE__ */ jsx(BigNumber, {
			value,
			unit,
			size
		}) }),
		detail && /* @__PURE__ */ jsx("p", {
			className: "ui-stat-detail",
			children: detail
		})
	] });
}
// src/components/Navigation.tsx
/**
* The top of a screen: a large title that shrinks into the bar while scrolling.
* `lead` is the back button; with one, the large title moves below the bar.
* `inline` leaves the large title out, for screens that need the room.
*/
function LargeHeader({ title, eyebrow, trail, lead, inline = false, below, trailWidth = 88 }) {
	const large = useRef(null), bar = useRef(null);
	const [gone, setGone] = useState(false);
	useEffect(() => {
		if (inline || !large.current || typeof IntersectionObserver === "undefined") return;
		const edge = Math.round(parseFloat(getComputedStyle(bar.current).paddingTop) || 0) + 22;
		const watch = new IntersectionObserver(([entry]) => setGone(!!entry && !entry.isIntersecting && entry.boundingClientRect.top < edge), { rootMargin: `-${edge}px 0px 0px 0px` });
		watch.observe(large.current);
		return () => watch.disconnect();
	}, [inline]);
	const shown = inline || gone;
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("header", {
		ref: bar,
		className: "ui-bar",
		"data-solid": shown,
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "ui-bar-lead",
				children: lead
			}),
			inline ? /* @__PURE__ */ jsx("h1", {
				className: "ui-bar-title",
				"data-shown": "true",
				children: title
			}) : /* @__PURE__ */ jsx("div", {
				className: "ui-bar-title",
				"data-shown": shown,
				"aria-hidden": "true",
				children: title
			}),
			/* @__PURE__ */ jsx("div", {
				className: "ui-bar-trail",
				children: trail
			})
		]
	}), !inline && /* @__PURE__ */ jsxs("div", {
		className: "ui-large",
		"data-lead": !!lead,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "ui-large-row",
			style: { "--trail": `${trail ? trailWidth : 0}px` },
			children: [eyebrow && /* @__PURE__ */ jsx("div", {
				className: "ui-eyebrow",
				children: eyebrow
			}), /* @__PURE__ */ jsx("h1", {
				ref: large,
				className: "ui-large-title",
				children: title
			})]
		}), below]
	})] });
}
/**
* The bar at the bottom. `action` is the one thing this app is opened for; docked here it never covers content.
* `centre` puts it between the tabs instead of at the end. Use an even number of tabs then.
*/
function TabBar({ children, action, centre = false, label = "Main" }) {
	if (centre && action) {
		const tabs = Children.toArray(children), half = Math.ceil(tabs.length / 2);
		return /* @__PURE__ */ jsxs("nav", {
			className: "ui-tabs",
			"aria-label": label,
			children: [
				tabs.slice(0, half),
				/* @__PURE__ */ jsx("div", {
					className: "ui-tab-centre",
					children: action
				}),
				tabs.slice(half)
			]
		});
	}
	return /* @__PURE__ */ jsxs("nav", {
		className: "ui-tabs",
		"aria-label": label,
		children: [children, action && /* @__PURE__ */ jsx("div", {
			className: "ui-tab-action",
			children: action
		})]
	});
}
/** Works with any link component: `<Tab as={NavLink} to="/" …>`. A link that sets `aria-current="page"` lights up by itself. */
function Tab({ as, icon, label, active, ...rest }) {
	return /* @__PURE__ */ jsxs(as ?? "a", {
		...rest,
		className: "ui-tab",
		"data-active": active || void 0,
		children: [/* @__PURE__ */ jsx(Icon, {
			name: icon,
			size: 24
		}), label]
	});
}
/**
* The one thing an app is opened for, in reach of the thumb. Only on the screen it belongs to, and never two.
* `above` lifts it over a strip that sits on the tab bar.
*/
function FloatingAction({ icon = "plus", label, above = "0px", ...rest }) {
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		...rest,
		"aria-label": label,
		className: "ui-fab",
		style: { "--above": above },
		children: /* @__PURE__ */ jsx(Icon, {
			name: icon,
			size: 24
		})
	});
}
/** A row of small controls above a list. */
var Toolbar = ({ children, className = "" }) => /* @__PURE__ */ jsx("div", {
	className: `ui-toolbar ${className}`,
	children
});
/**
* What changes the page as a whole, where the thumb is: which view, which week. It lies on the tab bar and belongs to one page,
* so it is never a way to another place. The page below gets the room by itself (`--dock`).
*/
var Dock = ({ children, label }) => /* @__PURE__ */ jsx("div", {
	className: "ui-dock",
	role: "group",
	"aria-label": label,
	"data-bottom-bar": true,
	children: /* @__PURE__ */ jsx("div", {
		className: "ui-dock-in",
		children
	})
});
// src/components/List.tsx
/** A titled part of a screen. */
function Section({ title, trail, footer, children, className = "", label }) {
	return /* @__PURE__ */ jsxs("section", {
		className: `ui-section ${className}`,
		"aria-label": label,
		children: [
			(title || trail) && /* @__PURE__ */ jsxs("div", {
				className: "ui-section-head",
				children: [/* @__PURE__ */ jsx("h2", { children: title }), trail]
			}),
			children,
			footer && /* @__PURE__ */ jsx("p", {
				className: "ui-section-foot",
				children: footer
			})
		]
	});
}
/** Rows on one shared surface, divided by hairlines. The only box a screen needs. `leading`: the rows start with a mark. */
function Group({ as: Box = "div", children, leading = false, className = "", ...rest }) {
	return /* @__PURE__ */ jsx(Box, {
		...rest,
		className: `ui-group ${className}`,
		"data-leading": leading,
		children
	});
}
function Row({ as, title, subtitle, value, lead, trail, chevron, selected, strong, lines = 2, className = "", ...rest }) {
	const Box = as ?? "div";
	return /* @__PURE__ */ jsxs(Box, {
		...rest,
		className: `ui-row ${subtitle ? "ui-row-two" : ""} ${className}`,
		"data-selected": selected || void 0,
		"data-strong": strong || void 0,
		...Box === "button" ? { type: "button" } : {},
		children: [
			lead && /* @__PURE__ */ jsx("span", {
				className: "ui-row-lead",
				children: lead
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "ui-row-text",
				children: [/* @__PURE__ */ jsx("span", {
					className: "ui-row-title",
					style: { "--lines": lines },
					children: title
				}), subtitle && /* @__PURE__ */ jsx("span", {
					className: "ui-row-sub",
					children: subtitle
				})]
			}),
			value !== void 0 && /* @__PURE__ */ jsx("span", {
				className: "ui-row-value",
				children: value
			}),
			trail,
			chevron && /* @__PURE__ */ jsx(Icon, {
				name: "chevronRight",
				size: 16,
				className: "ui-row-chevron"
			})
		]
	});
}
var Dot = ({ colour }) => /* @__PURE__ */ jsx("span", {
	className: "ui-dot",
	style: { "--dot": colour },
	"aria-hidden": "true"
});
/** Swipe left for actions. They are real buttons, so a keyboard and VoiceOver reach them too. */
function SwipeRow({ children, actions }) {
	const x = useMotionValue(0), width = actions.length * 76, box = useRef(null);
	const [open, setOpen] = useState(false);
	const shown = useTransform(x, (v) => v < 0 ? "visible" : "hidden");
	const go = (to) => {
		setOpen(to);
		animate(x, to ? -width : 0, motion.spring);
	};
	useEffect(() => {
		if (!open) return;
		const away = (e) => {
			if (!box.current?.contains(e.target)) {
				setOpen(false);
				animate(x, 0, motion.spring);
			}
		};
		document.addEventListener("pointerdown", away);
		return () => document.removeEventListener("pointerdown", away);
	}, [open, x]);
	return /* @__PURE__ */ jsxs("div", {
		ref: box,
		className: "ui-swipe",
		children: [/* @__PURE__ */ jsx(motion$1.div, {
			className: "ui-swipe-actions",
			style: { visibility: shown },
			children: actions.map((a) => /* @__PURE__ */ jsxs("button", {
				type: "button",
				className: "ui-swipe-action",
				"data-tone": a.tone,
				onFocus: () => go(true),
				onClick: () => {
					go(false);
					a.onPress();
				},
				children: [/* @__PURE__ */ jsx(Icon, { name: a.icon }), a.label]
			}, a.label))
		}), /* @__PURE__ */ jsx(motion$1.div, {
			style: { x },
			drag: "x",
			dragDirectionLock: true,
			dragConstraints: {
				left: -width,
				right: 0
			},
			dragElastic: .08,
			dragMomentum: false,
			onDragEnd: (_, info) => go(info.velocity.x < -300 || info.velocity.x < 300 && x.get() < -width / 2),
			children
		})]
	});
}
// src/components/Controls.tsx
function Button({ variant = "secondary", size = "l", icon, loading = false, block = false, disabled, children, className = "", ...rest }) {
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		...rest,
		disabled,
		"aria-busy": loading || void 0,
		onClick: loading ? void 0 : rest.onClick,
		className: `ui-button ${className}`,
		"data-variant": variant,
		"data-size": size,
		"data-block": block,
		children: [loading ? /* @__PURE__ */ jsx("span", {
			className: "ui-spinner",
			"aria-hidden": "true"
		}) : icon && /* @__PURE__ */ jsx(Icon, { name: icon }), children]
	});
}
/** The label is what VoiceOver says; it's required because there is no text. */
function IconButton({ icon, label, variant = "plain", size = 24, className = "", ...rest }) {
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		...rest,
		"aria-label": label,
		className: `ui-icon-button ${className}`,
		"data-variant": variant,
		children: /* @__PURE__ */ jsx(Icon, {
			name: icon,
			size
		})
	});
}
function Segmented({ value, options, onChange, label }) {
	const index = options.findIndex((o) => o.value === value);
	const box = useRef(null);
	const onKeyDown = (e) => {
		const step = {
			ArrowRight: 1,
			ArrowDown: 1,
			ArrowLeft: -1,
			ArrowUp: -1
		}[e.key];
		if (!step) return;
		e.preventDefault();
		const to = (index + step + options.length) % options.length;
		onChange(options[to].value);
		box.current?.querySelectorAll("[role=radio]")[to]?.focus();
	};
	return /* @__PURE__ */ jsxs("div", {
		ref: box,
		role: "radiogroup",
		"aria-label": label,
		className: "ui-segmented",
		onKeyDown,
		style: {
			"--count": options.length,
			"--index": Math.max(0, index)
		},
		children: [index >= 0 && /* @__PURE__ */ jsx("span", {
			className: "ui-segmented-thumb",
			"aria-hidden": "true"
		}), options.map((o, i) => /* @__PURE__ */ jsx("button", {
			type: "button",
			role: "radio",
			"aria-checked": o.value === value,
			"aria-label": o.name,
			tabIndex: i === Math.max(0, index) ? 0 : -1,
			className: "ui-segment",
			onClick: () => onChange(o.value),
			children: o.label
		}, o.value))]
	});
}
/** For filters and quick choices. Selected is a stronger grey with bold text; the accent stays free for what matters. */
function Chip({ selected = false, dot, icon, children, className = "", ...rest }) {
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		"aria-pressed": selected,
		...rest,
		className: `ui-chip ${className}`,
		children: [
			dot && /* @__PURE__ */ jsx("span", {
				className: "ui-dot",
				style: { "--dot": dot },
				"aria-hidden": "true"
			}),
			icon && /* @__PURE__ */ jsx(Icon, {
				name: icon,
				size: 16
			}),
			children
		]
	});
}
/** Chips in one line that scrolls to the screen's edge. */
var ChipRow = ({ children, label }) => /* @__PURE__ */ jsx("div", {
	className: "ui-chips",
	role: "group",
	"aria-label": label,
	children
});
function Toggle({ checked, onChange, label, disabled }) {
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		role: "switch",
		"aria-checked": checked,
		"aria-label": label,
		disabled,
		className: "ui-toggle",
		onClick: () => onChange(!checked)
	});
}
/** The round tick of a task, a set or a step. `colour` is the area it belongs to. */
function Check({ checked, onChange, label, colour, disabled, size = 24 }) {
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		role: "checkbox",
		"aria-checked": checked,
		"aria-label": label,
		disabled,
		className: "ui-check",
		"data-size": size,
		onClick: onChange,
		style: colour ? { "--check": colour } : void 0,
		children: /* @__PURE__ */ jsx("svg", {
			width: "14",
			height: "14",
			viewBox: "0 0 14 14",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "2.25",
			strokeLinecap: "round",
			strokeLinejoin: "round",
			"aria-hidden": "true",
			children: /* @__PURE__ */ jsx("path", { d: "m3 7.4 2.7 2.7L11 4.6" })
		})
	});
}
/** Typing accepts comma and dot. The text stays as typed until the field is left. */
function useNumberText(value, onChange) {
	const [draft, setDraft] = useState(null);
	return {
		value: draft ?? (value === null ? "" : formatNumber(value)),
		onFocus: (e) => {
			const field = e.target, text = value === null ? "" : formatNumber(value, false);
			setDraft(text);
			requestAnimationFrame(() => {
				if (field.value === text) field.select();
			});
		},
		onChange: (e) => {
			setDraft(e.target.value);
			const parsed = parseNumber(e.target.value);
			if (parsed !== void 0) onChange(parsed);
		},
		onBlur: () => setDraft(null)
	};
}
/** `size="l"`: big digits with wide buttons below, for modes, where it's read at arm's length and tapped without looking. */
function Stepper({ value, onChange, label, unit, step = 1, min = 0, max = 1e400, size = "m" }) {
	const now = useRef(value), timer = useRef(0);
	useEffect(() => {
		now.current = value;
	}, [value]);
	useEffect(() => () => window.clearTimeout(timer.current), []);
	const clamp = (n) => Math.min(max, Math.max(min, Math.round(n * 1e3) / 1e3));
	const move = (by) => {
		const to = clamp(now.current + by);
		if (to !== now.current) {
			now.current = to;
			onChange(to);
		}
	};
	const hold = (by) => {
		let wait = 400;
		const again = () => {
			move(by);
			wait = Math.max(60, wait * .75);
			timer.current = window.setTimeout(again, wait);
		};
		timer.current = window.setTimeout(again, wait);
	};
	const stop = () => window.clearTimeout(timer.current);
	const text = useNumberText(value, (v) => {
		if (v !== null) {
			now.current = clamp(v);
			onChange(now.current);
		}
	});
	const side = (by, icon, name, off) => /* @__PURE__ */ jsx("button", {
		type: "button",
		className: "ui-stepper-button",
		"aria-label": `${label}: ${name}`,
		disabled: off,
		onClick: () => move(by),
		onPointerDown: () => hold(by),
		onPointerUp: stop,
		onPointerLeave: stop,
		onPointerCancel: stop,
		onContextMenu: (e) => e.preventDefault(),
		children: /* @__PURE__ */ jsx(Icon, {
			name: icon,
			size: size === "l" ? 24 : 20
		})
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "ui-stepper",
		role: "group",
		"aria-label": label,
		"data-size": size,
		"data-long": text.value.length > 4 || void 0,
		children: [
			side(-step, "minus", "less", value <= min),
			/* @__PURE__ */ jsxs("label", {
				className: "ui-stepper-value",
				children: [/* @__PURE__ */ jsx("input", {
					className: "ui-stepper-input",
					inputMode: "decimal",
					autoComplete: "off",
					"aria-label": unit ? `${label} in ${unit}` : label,
					size: Math.max(1, text.value.length),
					...text
				}), unit && /* @__PURE__ */ jsx("span", {
					className: "ui-unit",
					style: { marginLeft: 0 },
					children: unit
				})]
			}),
			side(step, "plus", "more", value >= max)
		]
	});
}
function Field({ id, label, hideLabel, error, icon, unit, trail, disabled, children }) {
	return /* @__PURE__ */ jsxs("div", { children: [
		label && !hideLabel && /* @__PURE__ */ jsx("label", {
			className: "ui-label",
			htmlFor: id,
			children: label
		}),
		/* @__PURE__ */ jsxs("div", {
			className: "ui-field",
			"data-error": !!error,
			"data-disabled": !!disabled,
			children: [
				icon && /* @__PURE__ */ jsx(Icon, {
					name: icon,
					className: "text-tertiary"
				}),
				children,
				unit && /* @__PURE__ */ jsx("span", {
					className: "text-secondary",
					children: unit
				}),
				trail
			]
		}),
		error && /* @__PURE__ */ jsx(InlineError, {
			id: `${id}-error`,
			children: error
		})
	] });
}
var described = (id, error) => ({
	"aria-invalid": !!error || void 0,
	"aria-describedby": error ? `${id}-error` : void 0
});
function TextField({ label, hideLabel, error, icon, trail, ...rest }) {
	const id = useId();
	return /* @__PURE__ */ jsx(Field, {
		id,
		label,
		hideLabel,
		error,
		icon,
		trail,
		disabled: rest.disabled,
		children: /* @__PURE__ */ jsx("input", {
			autoComplete: "off",
			...rest,
			id,
			"aria-label": hideLabel ? label : void 0,
			...described(id, error),
			className: "ui-input"
		})
	});
}
function NumberField({ label, hideLabel, error, icon, unit, value, onChange, ...rest }) {
	const id = useId(), text = useNumberText(value, onChange);
	return /* @__PURE__ */ jsx(Field, {
		id,
		label,
		hideLabel,
		error,
		icon,
		unit,
		disabled: rest.disabled,
		children: /* @__PURE__ */ jsx("input", {
			inputMode: "decimal",
			autoComplete: "off",
			...rest,
			...text,
			id,
			"aria-label": hideLabel ? label : void 0,
			...described(id, error),
			className: "ui-input",
			"data-number": "true"
		})
	});
}
function SearchField({ label, value, onChange, ...rest }) {
	const id = useId();
	return /* @__PURE__ */ jsx(Field, {
		id,
		icon: "search",
		trail: value && /* @__PURE__ */ jsx("button", {
			type: "button",
			"aria-label": "Clear",
			className: "ui-hit text-tertiary",
			onClick: () => onChange(""),
			children: /* @__PURE__ */ jsx(Icon, { name: "close" })
		}),
		children: /* @__PURE__ */ jsx("input", {
			type: "text",
			inputMode: "search",
			enterKeyHint: "search",
			autoComplete: "off",
			...rest,
			id,
			"aria-label": label,
			value,
			onChange: (e) => onChange(e.target.value),
			className: "ui-input"
		})
	});
}
var InlineError = ({ children, id }) => /* @__PURE__ */ jsxs("p", {
	className: "ui-error",
	id,
	role: "alert",
	children: [/* @__PURE__ */ jsx(Icon, {
		name: "alert",
		size: 16
	}), children]
});
// src/components/Overlays.tsx
var enter = {
	duration: motion.sheet / 1e3,
	ease: motion.enter
};
var leave = {
	duration: motion.base / 1e3,
	ease: motion.leave
};
/**
* A bottom sheet. `medium` is as tall as its content, up to half the screen, and grows to `large` when pulled up;
* `large` leaves a strip of the page visible. Pull down, tap outside or press Escape to close.
*/
function Sheet({ open, onClose, title, children, detent = "large" }) {
	return createPortal(/* @__PURE__ */ jsx(AnimatePresence, { children: open && /* @__PURE__ */ jsx(SheetPanel, {
		onClose,
		title,
		children,
		detent
	}, "sheet") }), document.body);
}
function SheetPanel({ onClose, title, children, detent }) {
	const [size, setSize] = useState(detent);
	const drag = useDragControls(), y = useMotionValue(0), panel = useRef(null), id = useId(), present = useIsPresent();
	useEffect(() => {
		const before = document.activeElement, page = document.documentElement, overflow = page.style.overflow;
		panel.current?.focus({ preventScroll: true });
		page.style.overflow = "hidden";
		return () => {
			page.style.overflow = overflow;
			before?.focus?.({ preventScroll: true });
		};
	}, []);
	const onKeyDown = (e) => {
		if (e.key === "Escape") {
			e.stopPropagation();
			onClose();
		}
		if (e.key !== "Tab") return;
		const all = [...panel.current.querySelectorAll("button,a[href],input,select,textarea,[tabindex=\"0\"]")].filter((x) => !x.hasAttribute("disabled") && x.tabIndex >= 0);
		const first = all[0], last = all.at(-1);
		if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
			e.preventDefault();
			last?.focus();
		} else if (!e.shiftKey && document.activeElement === last) {
			e.preventDefault();
			first?.focus();
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "fixed inset-0 z-40 flex items-end justify-center",
		children: [/* @__PURE__ */ jsx(motion$1.div, {
			className: "ui-scrim",
			initial: { opacity: 0 },
			animate: {
				opacity: 1,
				transition: enter
			},
			exit: {
				opacity: 0,
				transition: leave
			},
			onClick: onClose
		}), /* @__PURE__ */ jsxs(motion$1.div, {
			ref: panel,
			role: "dialog",
			"aria-modal": present,
			"aria-labelledby": id,
			tabIndex: -1,
			className: "ui-sheet",
			onKeyDown,
			style: {
				y,
				outline: "none",
				maxHeight: size === "large" ? "calc(100% - var(--safe-t) - 24px)" : "50%",
				height: size === "large" && detent === "medium" ? "calc(100% - var(--safe-t) - 24px)" : void 0
			},
			initial: { y: "100%" },
			animate: {
				y: 0,
				transition: enter
			},
			exit: {
				y: "100%",
				transition: leave
			},
			drag: "y",
			dragControls: drag,
			dragListener: false,
			dragConstraints: {
				top: 0,
				bottom: 0
			},
			dragElastic: {
				top: .04,
				bottom: .9
			},
			onDragEnd: (_, { offset, velocity }) => {
				if (detent === "medium" && size === "medium" && (offset.y < -24 || velocity.y < -300)) setSize("large");
				else if (offset.y > 120 || velocity.y > 600) {
					if (size === "large" && detent === "medium" && offset.y < 320) setSize("medium");
					else return onClose();
				}
				animate(y, 0, motion.spring);
			},
			children: [/* @__PURE__ */ jsxs("div", {
				className: "ui-sheet-grab",
				onPointerDown: (e) => drag.start(e),
				children: [/* @__PURE__ */ jsx("div", { className: "ui-grabber" }), /* @__PURE__ */ jsx("h2", {
					id,
					className: "ui-sheet-title",
					children: title
				})]
			}), /* @__PURE__ */ jsx("div", {
				className: "ui-sheet-body",
				children
			})]
		})]
	});
}
/** A short list of things to do with one item. As tall as it is: a menu whose end is cut off looks broken. */
function ActionSheet({ open, onClose, title, actions, note }) {
	return /* @__PURE__ */ jsxs(Sheet, {
		open,
		onClose,
		title,
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "ui-group",
				"data-leading": actions.some((a) => a.icon),
				children: actions.map((a) => /* @__PURE__ */ jsxs("button", {
					type: "button",
					className: "ui-row",
					disabled: a.disabled,
					"aria-pressed": a.selected,
					style: a.destructive ? { color: "var(--danger)" } : void 0,
					onClick: () => {
						onClose();
						a.onPress();
					},
					children: [
						a.icon && /* @__PURE__ */ jsx("span", {
							className: "ui-row-lead",
							style: a.destructive ? { color: "inherit" } : void 0,
							children: /* @__PURE__ */ jsx(Icon, { name: a.icon })
						}),
						/* @__PURE__ */ jsx("span", {
							className: "ui-row-text",
							children: a.label
						}),
						a.selected && /* @__PURE__ */ jsx(Icon, {
							name: "check",
							className: "text-accent"
						})
					]
				}, a.label))
			}),
			note && /* @__PURE__ */ jsx("p", {
				className: "ui-section-foot px-4",
				children: note
			}),
			/* @__PURE__ */ jsx(Button, {
				block: true,
				className: "mt-3",
				onClick: onClose,
				children: "Cancel"
			})
		]
	});
}
/** Only for what can't be undone. Everything else happens at once and offers Undo. */
function ConfirmDialog({ open, title, message, confirm, onConfirm, onCancel }) {
	const box = useRef(null), id = useId();
	useEffect(() => {
		const d = box.current;
		if (!d) return;
		if (open && !d.open) d.showModal?.();
		if (!open && d.open) d.close();
	}, [open]);
	return /* @__PURE__ */ jsxs("dialog", {
		ref: box,
		className: "ui-dialog",
		role: "alertdialog",
		"aria-labelledby": id,
		"aria-describedby": `${id}-text`,
		onCancel: (e) => {
			e.preventDefault();
			onCancel();
		},
		children: [
			/* @__PURE__ */ jsx("h2", {
				id,
				className: "text-headline",
				children: title
			}),
			/* @__PURE__ */ jsx("p", {
				id: `${id}-text`,
				className: "mt-1 text-subhead text-secondary",
				children: message
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-5 grid gap-2",
				children: [/* @__PURE__ */ jsx(Button, {
					variant: "destructive",
					block: true,
					onClick: onConfirm,
					children: confirm
				}), /* @__PURE__ */ jsx(Button, {
					block: true,
					onClick: onCancel,
					children: "Cancel"
				})]
			})
		]
	});
}
var toastNow = null;
var toastId = 0;
var toastTimer;
var listeners = /* @__PURE__ */ new Set();
var setToast = (t) => {
	toastNow = t;
	listeners.forEach((l) => l());
};
/** Shows one line for a moment. With `undo`, a button that takes the change back. */
function toast(text, undo) {
	clearTimeout(toastTimer);
	setToast({
		id: ++toastId,
		text,
		undo
	});
	toastTimer = setTimeout(() => setToast(null), undo ? 6e3 : 3e3);
}
function ToastHost({ above = "calc(var(--tab-bar) + var(--safe-b) + 8px + var(--update, 0px))" }) {
	const now = useSyncExternalStore(useCallback((l) => {
		listeners.add(l);
		return () => {
			listeners.delete(l);
		};
	}, []), () => toastNow);
	return /* @__PURE__ */ jsx("div", {
		className: "pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4",
		style: { bottom: above },
		role: "status",
		"aria-live": "polite",
		children: /* @__PURE__ */ jsx(AnimatePresence, {
			mode: "popLayout",
			children: now && /* @__PURE__ */ jsxs(motion$1.div, {
				className: "ui-toast pointer-events-auto",
				initial: {
					opacity: 0,
					y: 12
				},
				animate: {
					opacity: 1,
					y: 0,
					transition: { duration: motion.base / 1e3 }
				},
				exit: {
					opacity: 0,
					transition: { duration: motion.fast / 1e3 }
				},
				children: [/* @__PURE__ */ jsx("span", {
					className: "min-w-0 flex-1",
					children: now.text
				}), now.undo && /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => {
						now.undo?.();
						setToast(null);
					},
					children: "Undo"
				})]
			}, now.id)
		})
	});
}
/**
* A new version is complete on the phone. It waits above the tab bar, and above whatever lies on that, until it is tapped or
* the app is closed: under sheets and modes, and not at all where there is no tab bar, so it never disturbs what I'm doing.
*/
function UpdatePrompt({ ready, onUpdate }) {
	return /* @__PURE__ */ jsx("div", {
		className: "ui-update",
		role: "status",
		children: ready && /* @__PURE__ */ jsxs("div", {
			className: "ui-toast",
			children: [/* @__PURE__ */ jsx("span", { children: "A new version is ready." }), /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onUpdate,
				children: "Update"
			})]
		})
	});
}
// src/components/Data.tsx
/** One ring, or several inside each other (the first is the outermost). Over the goal stays a full ring: the number beside it says how far. */
function Ring({ parts, size = 96, width = 8, children }) {
	const gap = 3;
	return /* @__PURE__ */ jsxs("div", {
		className: "relative grid flex-none place-items-center",
		style: {
			width: size,
			height: size
		},
		role: "img",
		"aria-label": parts.map((p) => `${p.label}: ${formatNumber(p.value)} of ${formatNumber(p.max)}`).join(", "),
		children: [/* @__PURE__ */ jsx("svg", {
			className: "ui-ring absolute inset-0",
			width: size,
			height: size,
			viewBox: `0 0 ${size} ${size}`,
			"aria-hidden": "true",
			style: { transform: "rotate(-90deg)" },
			children: parts.map((p, i) => {
				const r = size / 2 - width / 2 - i * (width + gap), round = 2 * Math.PI * r, done = p.max > 0 ? Math.min(1, Math.max(0, p.value / p.max)) : 0;
				const colour = p.colour ?? "var(--text-primary)";
				return /* @__PURE__ */ jsxs("g", {
					fill: "none",
					stroke: colour,
					strokeWidth: width,
					children: [/* @__PURE__ */ jsx("circle", {
						cx: size / 2,
						cy: size / 2,
						r,
						stroke: "var(--surface-3)"
					}), done > 0 && /* @__PURE__ */ jsx("circle", {
						cx: size / 2,
						cy: size / 2,
						r,
						strokeLinecap: "round",
						strokeDasharray: round,
						strokeDashoffset: round * (1 - done)
					})]
				}, p.label);
			})
		}), /* @__PURE__ */ jsx("div", {
			className: "relative text-center",
			children
		})]
	});
}
function Progress({ value, max, label, colour }) {
	const part = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
	return /* @__PURE__ */ jsx("div", {
		className: "ui-progress",
		role: "progressbar",
		"aria-label": label,
		"aria-valuemin": 0,
		"aria-valuemax": max,
		"aria-valuenow": Math.min(value, max),
		children: /* @__PURE__ */ jsx("span", { style: {
			width: `${part * 100}%`,
			"--mark": colour
		} })
	});
}
var line = (points) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
var range = (values) => {
	const lo = Math.min(...values), hi = Math.max(...values);
	const pad = (hi - lo || Math.abs(hi) || 1) * .15;
	return [lo - pad, hi + pad];
};
/** The shape of a trend, without axes. The last point is marked, because it's now. */
function Sparkline({ values, label, width = 96, height = 32, colour = "var(--accent-mark)" }) {
	if (values.length < 2) return null;
	const [lo, hi] = range(values);
	const points = values.map((v, i) => [4 + i / (values.length - 1) * (width - 8), 4 + (1 - (v - lo) / (hi - lo)) * (height - 8)]);
	const [x, y] = points.at(-1);
	return /* @__PURE__ */ jsxs("svg", {
		role: "img",
		"aria-label": label,
		width,
		height,
		viewBox: `0 0 ${width} ${height}`,
		className: "flex-none overflow-visible",
		children: [/* @__PURE__ */ jsx("path", {
			d: line(points),
			fill: "none",
			stroke: colour,
			strokeWidth: 2,
			strokeLinecap: "round",
			strokeLinejoin: "round"
		}), /* @__PURE__ */ jsx("circle", {
			cx: x,
			cy: y,
			r: 3.5,
			fill: colour
		})]
	});
}
/** Round steps for the lines of a chart: 1, 2, 2.5 or 5 times a power of ten. */
function ticks(lo, hi, count = 3) {
	const rough = (hi - lo) / count, power = 10 ** Math.floor(Math.log10(rough || 1));
	const step = [
		1,
		2,
		2.5,
		5,
		10
	].map((m) => m * power).find((s) => s >= rough) ?? power;
	const out = [];
	for (let t = Math.ceil(lo / step) * step; t <= hi + step / 1e6; t += step) out.push(Math.round(t * 1e6) / 1e6);
	return out;
}
var W = 345;
var BOTTOM$1 = 20;
/** The value under the finger, or the latest. */
function Reading({ point, unit, latest }) {
	return /* @__PURE__ */ jsxs("p", {
		className: "mb-3",
		"aria-live": "polite",
		children: [/* @__PURE__ */ jsxs("span", {
			className: "ui-stat-label block",
			children: [
				latest ? "Latest" : "Selected",
				" · ",
				point.label
			]
		}), /* @__PURE__ */ jsxs("span", {
			className: "ui-number ui-number-s",
			children: [formatNumber(point.value), unit && /* @__PURE__ */ jsxs(Fragment, { children: [" ", /* @__PURE__ */ jsx("span", {
				className: "ui-unit",
				children: unit
			})] })]
		})]
	});
}
function useFinger(count, at) {
	const [picked, setPicked] = useState(null);
	const move = (e) => {
		const box = e.currentTarget.getBoundingClientRect();
		setPicked(Math.min(count - 1, Math.max(0, at((e.clientX - box.left) / box.width * W))));
	};
	return {
		picked,
		on: {
			onPointerDown: move,
			onPointerMove: move,
			onPointerLeave: () => setPicked(null),
			onPointerUp: () => setPicked(null),
			onPointerCancel: () => setPicked(null)
		}
	};
}
function LineChart({ points, unit, label, height = 160, colour = "var(--accent-mark)" }) {
	const id = useId(), last = points.length - 1, w = 305;
	const { picked, on } = useFinger(points.length, (x) => Math.round((x - 4) / 297 * last));
	if (points.length < 2) return null;
	const [lo, hi] = range(points.map((p) => p.value)), plot = height - BOTTOM$1;
	const xy = points.map((p, i) => [4 + i / last * 297, 8 + (1 - (p.value - lo) / (hi - lo)) * (plot - 16)]);
	const y = (v) => 8 + (1 - (v - lo) / (hi - lo)) * (plot - 16), show = picked ?? last, [cx, cy] = xy[show];
	return /* @__PURE__ */ jsxs("figure", { children: [/* @__PURE__ */ jsx(Reading, {
		point: points[show],
		unit,
		latest: picked === null
	}), /* @__PURE__ */ jsxs("svg", {
		className: "ui-chart",
		viewBox: `0 0 ${W} ${height}`,
		role: "img",
		"aria-label": `${label}. ${points[0].label}: ${formatNumber(points[0].value)}, ${points[last].label}: ${formatNumber(points[last].value)}${unit ? ` ${unit}` : ""}`,
		...on,
		children: [
			/* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", {
				id,
				x1: "0",
				x2: "0",
				y1: "0",
				y2: "1",
				children: [/* @__PURE__ */ jsx("stop", {
					offset: "0",
					stopColor: colour,
					stopOpacity: "0.12"
				}), /* @__PURE__ */ jsx("stop", {
					offset: "1",
					stopColor: colour,
					stopOpacity: "0"
				})]
			}) }),
			ticks(lo, hi).map((t) => /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("line", {
				x1: 0,
				x2: w,
				y1: y(t),
				y2: y(t),
				stroke: "var(--hairline)"
			}), /* @__PURE__ */ jsx("text", {
				x: W,
				y: y(t) + 4,
				textAnchor: "end",
				children: formatNumber(t)
			})] }, t)),
			/* @__PURE__ */ jsx("path", {
				d: `${line(xy)}L${xy[last][0]} ${plot}L${xy[0][0]} ${plot}Z`,
				fill: `url(#${id})`
			}),
			/* @__PURE__ */ jsx("path", {
				d: line(xy),
				fill: "none",
				stroke: colour,
				strokeWidth: 2,
				strokeLinecap: "round",
				strokeLinejoin: "round"
			}),
			picked !== null && /* @__PURE__ */ jsx("line", {
				x1: cx,
				x2: cx,
				y1: 0,
				y2: plot,
				stroke: "var(--hairline-strong)"
			}),
			/* @__PURE__ */ jsx("circle", {
				cx,
				cy,
				r: 5,
				fill: colour,
				stroke: "var(--surface-1)",
				strokeWidth: 2
			}),
			/* @__PURE__ */ jsx("text", {
				x: 0,
				y: height - 4,
				children: points[0].label
			}),
			/* @__PURE__ */ jsx("text", {
				x: w,
				y: height - 4,
				textAnchor: "end",
				children: points[last].label
			})
		]
	})] });
}
function BarChart({ points, unit, label, height = 160, colour = "var(--accent-mark)", goal }) {
	const w = 305, slot = w / Math.max(1, points.length), bar = Math.min(28, Math.max(2, slot - Math.max(2, slot * .35)));
	const { picked, on } = useFinger(points.length, (x) => Math.floor(x / slot));
	if (!points.length) return null;
	const hi = Math.max(...points.map((p) => p.value), goal ?? 0, 1) * 1.08, plot = height - BOTTOM$1, y = (v) => 4 + (1 - v / hi) * (plot - 4);
	const show = picked ?? points.length - 1, every = Math.ceil(points.length / 8);
	return /* @__PURE__ */ jsxs("figure", { children: [/* @__PURE__ */ jsx(Reading, {
		point: points[show],
		unit,
		latest: picked === null
	}), /* @__PURE__ */ jsxs("svg", {
		className: "ui-chart",
		viewBox: `0 0 ${W} ${height}`,
		role: "img",
		"aria-label": `${label}. ${points.map((p) => `${p.label}: ${formatNumber(p.value)}`).join(", ")}`,
		...on,
		children: [
			ticks(0, hi).map((t) => /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("line", {
				x1: 0,
				x2: w,
				y1: y(t),
				y2: y(t),
				stroke: "var(--hairline)"
			}), /* @__PURE__ */ jsx("text", {
				x: W,
				y: y(t) + 4,
				textAnchor: "end",
				children: formatNumber(t)
			})] }, t)),
			points.map((p, i) => {
				const top = y(p.value), left = i * slot + (slot - bar) / 2, r = Math.min(4, bar / 2, plot - top);
				return /* @__PURE__ */ jsxs("g", { children: [p.value > 0 && /* @__PURE__ */ jsx("path", {
					d: `M${left} ${plot}V${top + r}q0 ${-r} ${r} ${-r}h${bar - 2 * r}q${r} 0 ${r} ${r}V${plot}Z`,
					fill: i === show ? colour : "color-mix(in oklab, var(--text-tertiary) 50%, var(--surface-1))"
				}), i % every === 0 && /* @__PURE__ */ jsx("text", {
					x: left + bar / 2,
					y: height - 4,
					textAnchor: "middle",
					children: p.label
				})] }, `${p.label}${i}`);
			}),
			goal !== void 0 && /* @__PURE__ */ jsx("line", {
				x1: 0,
				x2: w,
				y1: y(goal),
				y2: y(goal),
				stroke: "var(--text-secondary)",
				strokeWidth: 1,
				strokeDasharray: "2 4"
			})
		]
	})] });
}
// src/components/Feedback.tsx
/** What is missing here, and the one way to change that. Left-aligned like everything else. */
function EmptyState({ icon, title, children, action }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "ui-empty",
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "ui-empty-icon",
				children: /* @__PURE__ */ jsx(Icon, {
					name: icon,
					size: 24
				})
			}),
			/* @__PURE__ */ jsxs("p", { children: [title && /* @__PURE__ */ jsx("strong", { children: title }), children] }),
			action
		]
	});
}
/** `compact`: small text in one block, for a warning on top of a page. Its first words may be a `<b>`. */
function Banner({ icon, tone, title, compact = false, children, action, onClose }) {
	const close = onClose && /* @__PURE__ */ jsx(IconButton, {
		icon: "close",
		size: 20,
		label: "Dismiss",
		onClick: onClose
	});
	if (compact) return /* @__PURE__ */ jsxs("div", {
		className: "ui-banner",
		"data-compact": "true",
		role: "status",
		children: [
			icon && /* @__PURE__ */ jsx("span", {
				className: "ui-row-lead",
				children: /* @__PURE__ */ jsx(Icon, { name: icon })
			}),
			/* @__PURE__ */ jsx("div", {
				className: "ui-banner-text",
				children
			}),
			action,
			close
		]
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "ui-banner",
		"data-tone": tone,
		role: tone ? "alert" : "status",
		children: [
			icon && /* @__PURE__ */ jsx("span", {
				style: { color: tone ? `var(--${tone})` : "var(--text-secondary)" },
				children: /* @__PURE__ */ jsx(Icon, { name: icon })
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "min-w-0 flex-1",
				children: [title && /* @__PURE__ */ jsx("p", {
					className: "text-headline",
					children: title
				}), children && /* @__PURE__ */ jsx("p", {
					className: "text-footnote text-secondary",
					children
				})]
			}),
			action,
			close
		]
	});
}
/** For About and Settings only, never in a header. */
var Wordmark = ({ app }) => /* @__PURE__ */ jsxs("span", {
	className: "ui-wordmark",
	children: [
		/* @__PURE__ */ jsx("svg", {
			width: "10",
			height: "10",
			viewBox: "0 0 10 10",
			"aria-hidden": "true",
			children: /* @__PURE__ */ jsx("circle", {
				cx: "5",
				cy: "5",
				r: "4",
				fill: "var(--lilac-mark)"
			})
		}),
		app,
		" · part of Arsenal"
	]
});
// src/components/Mode.tsx
/** Keeps Tab inside a layer. */
function keepFocus(e, layer) {
	if (e.key !== "Tab" || !layer) return;
	const all = [...layer.querySelectorAll("a[href], button:not(:disabled), input:not(:disabled), textarea, select, [tabindex=\"0\"]")].filter((el) => el.offsetParent !== null && !el.closest("[inert]"));
	const first = all[0], last = all.at(-1), now = document.activeElement;
	if (e.shiftKey && (now === first || now === layer)) {
		e.preventDefault();
		last?.focus();
	} else if (!e.shiftKey && now === last) {
		e.preventDefault();
		first?.focus();
	}
}
/** Where the mode grows from: the element marked `data-mode-source="<source>"`, looked up again on the way back. */
function findSource(source) {
	if (!source) return null;
	return [...document.querySelectorAll(`[data-mode-source="${CSS.escape(source)}"]`)].find((el) => {
		const r = el.getBoundingClientRect();
		return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
	}) ?? null;
}
var NOWHERE = () => ({
	top: innerHeight * .86,
	right: 16,
	bottom: 24,
	left: 16,
	radius: 22
});
function holeOf(el) {
	if (!el) return NOWHERE();
	const r = el.getBoundingClientRect();
	return {
		top: r.top,
		right: innerWidth - r.right,
		bottom: innerHeight - r.bottom,
		left: r.left,
		radius: Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 14, r.height / 2)
	};
}
var apart = (a, b) => Math.abs(a.top - b.top) + Math.abs(a.left - b.left) + Math.abs(a.bottom - b.bottom) + Math.abs(a.right - b.right);
var towards = (a, b, by) => ({
	top: a.top + (b.top - a.top) * by,
	right: a.right + (b.right - a.right) * by,
	bottom: a.bottom + (b.bottom - a.bottom) * by,
	left: a.left + (b.left - a.left) * by,
	radius: b.radius
});
/**
* A full screen for one activity. It grows out of the card that was tapped and shrinks back into it.
* Pull it down or use the button to leave; what's inside keeps its place with `useResume`.
*
* Mark the card with `data-mode-source="some-key"` and pass the same key as `source`. Without a card on screen it rises from below.
*/
function Mode({ open, onClose, source, label, colour, children }) {
	return createPortal(/* @__PURE__ */ jsx(AnimatePresence, { children: open && /* @__PURE__ */ jsx(ModePanel, {
		onClose,
		source,
		label,
		colour,
		children
	}, "mode") }), document.body);
}
function ModePanel({ onClose, source, label, colour, children }) {
	const still = useReducedMotion() ?? false;
	const [present, remove] = usePresence();
	const panel = useRef(null), ghost = useRef(null), hole = useRef(null), goal = useRef(null);
	/** 0: lies in the card. 1: fills the screen. */
	const grown = useMotionValue(0), y = useMotionValue(0);
	const close = useRef(onClose);
	useEffect(() => {
		close.current = onClose;
	}, [onClose]);
	/** A still copy of the card, so its words fade while the window opens instead of vanishing. */
	const copyCard = useCallback(() => {
		const card = findSource(source), box = ghost.current;
		goal.current = holeOf(card);
		if (!hole.current || grown.get() === 0 || grown.get() > .9) hole.current = goal.current;
		if (!box) return;
		box.replaceChildren();
		if (!card) return;
		const copy = card.cloneNode(true), r = card.getBoundingClientRect();
		copy.removeAttribute("data-mode-source");
		for (const el of [copy, ...copy.querySelectorAll("[id]")]) el.removeAttribute("id");
		Object.assign(copy.style, {
			position: "absolute",
			top: `${r.top}px`,
			left: `${r.left}px`,
			width: `${r.width}px`,
			height: `${r.height}px`,
			margin: "0",
			visibility: "visible"
		});
		box.append(copy);
	}, [source, grown]);
	useLayoutEffect(() => {
		copyCard();
		if (still) {
			grown.set(1);
			return;
		}
		const run = animate(grown, 1, motion.spring);
		return () => run.stop();
	}, [
		copyCard,
		grown,
		still
	]);
	const leaving = useRef(false);
	useEffect(() => {
		if (present) {
			if (!leaving.current) return;
			leaving.current = false;
			const run = animate(grown, 1, motion.spring);
			return () => run.stop();
		}
		leaving.current = true;
		if (still) {
			const t = setTimeout(remove, motion.fast);
			return () => clearTimeout(t);
		}
		copyCard();
		const runs = [animate(grown, 0, motion.spring), animate(y, 0, motion.spring)];
		const stop = grown.on("change", (v) => {
			if (apart(holeOf(findSource(source)), goal.current) > 2) copyCard();
			hole.current = towards(hole.current, goal.current, .3);
			if (v < .004) {
				stop();
				remove();
			}
		});
		return () => {
			runs.forEach((r) => r.stop());
			stop();
		};
	}, [
		present,
		still,
		remove,
		copyCard,
		source,
		grown,
		y
	]);
	useEffect(() => {
		const before = document.activeElement, page = document.documentElement;
		const overflow = page.style.overflow;
		panel.current?.focus({ preventScroll: true });
		page.style.overflow = "hidden";
		return () => {
			page.style.overflow = overflow;
			before?.focus?.({ preventScroll: true });
		};
	}, []);
	useEffect(() => {
		const el = panel.current;
		if (!el) return;
		let start = null, dragging = false, trail = [];
		const down = (e) => {
			if (e.button || e.target.closest("input, textarea, [data-no-drag]")) return;
			start = {
				x: e.clientX,
				y: e.clientY,
				id: e.pointerId
			};
			dragging = false;
			trail = [];
		};
		const move = (e) => {
			if (!start || e.pointerId !== start.id) return;
			const dy = e.clientY - start.y;
			if (!dragging) {
				const what = intent(e.clientX - start.x, dy);
				if (what === "none") return;
				if (what === "other") {
					start = null;
					return;
				}
				dragging = true;
				el.setPointerCapture(e.pointerId);
			}
			trail = [...trail.slice(-4), [e.timeStamp, dy]];
			if (!still) y.set(Math.max(0, dy));
		};
		const up = (e) => {
			if (!start || e.pointerId !== start.id) return;
			const dy = e.clientY - start.y, [from, was] = trail[0] ?? [e.timeStamp, dy], time = e.timeStamp - from;
			start = null;
			if (!dragging) return;
			dragging = false;
			if (e.type === "pointerup" && closes(dy, time > 0 ? (dy - was) / time * 1e3 : 0, el.clientHeight)) close.current();
			else animate(y, 0, motion.spring);
		};
		el.addEventListener("pointerdown", down);
		el.addEventListener("pointermove", move);
		el.addEventListener("pointerup", up);
		el.addEventListener("pointercancel", up);
		return () => {
			el.removeEventListener("pointerdown", down);
			el.removeEventListener("pointermove", move);
			el.removeEventListener("pointerup", up);
			el.removeEventListener("pointercancel", up);
		};
	}, [y, still]);
	const clipPath = useTransform([grown, y], ([g, d]) => {
		const p = 1 - Math.min(1, Math.max(0, g)), h = hole.current ?? NOWHERE(), round = p * h.radius + (1 - p) * Math.min(36, d / 3);
		return `inset(${p * h.top}px ${p * h.right}px ${p * h.bottom}px ${p * h.left}px round ${round}px)`;
	});
	const scale = useTransform(y, (d) => 1 - Math.min(.14, d / 2400));
	const inside = useTransform(grown, [.12, .6], [0, 1]), rise = useTransform(grown, [.12, 1], [24, 0]), card = useTransform(grown, [0, .55], [1, 0]);
	const edge = useTransform(y, [0, 40], [0, 1]), round = useTransform(y, (d) => Math.min(36, d / 3));
	const dim = useTransform([grown, y], ([g, d]) => g * (1 - Math.min(.7, d / 700)));
	return /* @__PURE__ */ jsxs(motion$1.div, {
		className: "ui-mode-layer",
		animate: { opacity: present || !still ? 1 : 0 },
		initial: { opacity: still ? 0 : 1 },
		transition: { duration: motion.fast / 1e3 },
		children: [/* @__PURE__ */ jsx(motion$1.div, {
			className: "ui-scrim",
			style: { opacity: dim }
		}), /* @__PURE__ */ jsxs(motion$1.div, {
			ref: panel,
			role: "dialog",
			"aria-modal": present,
			"aria-label": label,
			tabIndex: -1,
			className: "ui-mode",
			style: {
				clipPath,
				y,
				scale,
				"--tone": colour ?? "var(--accent-mark)"
			},
			onKeyDown: (e) => {
				if (e.target.closest("dialog, [role=\"dialog\"], [role=\"alertdialog\"]") !== panel.current) return;
				if (e.key === "Escape" && !e.defaultPrevented) {
					e.stopPropagation();
					onClose();
				}
				keepFocus(e, panel.current);
			},
			children: [
				/* @__PURE__ */ jsx(motion$1.div, {
					className: "ui-mode-card",
					style: { opacity: card },
					"aria-hidden": "true",
					inert: true,
					children: /* @__PURE__ */ jsx("div", { ref: ghost })
				}),
				/* @__PURE__ */ jsx(motion$1.div, {
					className: "ui-mode-body",
					style: {
						opacity: inside,
						y: rise
					},
					children
				}),
				/* @__PURE__ */ jsx(motion$1.div, {
					className: "ui-mode-edge",
					style: {
						opacity: edge,
						borderRadius: round
					},
					"aria-hidden": "true"
				})
			]
		})]
	});
}
/** The top of a mode: the way out on the left, where I am in the middle, at most one thing on the right. */
function ModeBar({ children, onClose, closeLabel = "Close, keep my place", trail }) {
	return /* @__PURE__ */ jsxs("header", {
		className: "ui-mode-bar",
		children: [
			/* @__PURE__ */ jsx(IconButton, {
				icon: "down",
				label: closeLabel,
				onClick: onClose
			}),
			/* @__PURE__ */ jsx("div", {
				className: "ui-mode-where",
				children
			}),
			/* @__PURE__ */ jsx("div", {
				className: "ui-mode-trail",
				children: trail
			})
		]
	});
}
// src/components/Pager.tsx
/** So long after a touch or the wheel a scroll is still mine, also when the phone is too busy to report every step. */
var HAND_MS = 1500;
/**
* Neighbours side by side: days, exercises, skills. The scrolling is the phone's own, so it follows the finger and can be caught halfway.
* `peek` lets that many px of the neighbours show. Put `PagerDots` or a strip next to it: a swipe always has a visible twin.
*/
function Pager({ index, onIndex, label, peek = 0, gap = 0, className = "", children }) {
	const box = useRef(null), still = useReducedMotion() ?? false;
	const pages = Children.toArray(children), count = pages.length;
	/** Where a tap is taking us. Pages on the way there aren't reported. */
	const target = useRef(null), shown = useRef(index), first = useRef(true);
	/** Where it stood at the last scroll, and when it was touched last. */
	const stood = useRef(0), hand = useRef(-1500);
	const step = useCallback(() => {
		const el = box.current;
		return el ? el.clientWidth - 2 * peek + gap : 0;
	}, [peek, gap]);
	useLayoutEffect(() => {
		const el = box.current;
		if (!el) return;
		if (first.current) {
			first.current = false;
			el.scrollLeft = stood.current = index * step();
			shown.current = index;
			return;
		}
		if (index === shown.current) return;
		shown.current = index;
		target.current = index;
		el.scrollTo?.({
			left: index * step(),
			behavior: still ? "auto" : "smooth"
		});
		const late = setTimeout(() => {
			if (target.current === null) return;
			target.current = null;
			el.scrollLeft = stood.current = shown.current * step();
		}, 900);
		return () => clearTimeout(late);
	}, [
		index,
		step,
		still
	]);
	useEffect(() => {
		const el = box.current;
		if (!el || typeof ResizeObserver === "undefined") return;
		const watch = new ResizeObserver(() => {
			el.scrollLeft = stood.current = shown.current * step();
		});
		watch.observe(el);
		return () => watch.disconnect();
	}, [step]);
	const onScroll = () => {
		const el = box.current;
		if (!el) return;
		const from = stood.current;
		stood.current = el.scrollLeft;
		if (target.current !== null) {
			if (Math.abs(el.scrollLeft - target.current * step()) < 2) target.current = null;
			return;
		}
		const now = pageAt(el.scrollLeft, step(), count);
		if (now === shown.current) return;
		if (performance.now() - hand.current > HAND_MS && jumped(from, el.scrollLeft, step())) {
			el.scrollLeft = stood.current = shown.current * step();
			return;
		}
		shown.current = now;
		onIndex(now);
	};
	const onKeyDown = (e) => {
		const by = {
			ArrowRight: 1,
			ArrowLeft: -1
		}[e.key];
		if (!by || e.target.closest("input, textarea, [role=radiogroup], [role=slider]")) return;
		const to = Math.min(count - 1, Math.max(0, index + by));
		if (to !== index) {
			e.preventDefault();
			onIndex(to);
		}
	};
	/** Tapping the edge of a neighbour brings it in. */
	const onClick = (e) => {
		if (!peek || !box.current || e.target.closest(".ui-page:not([inert])")) return;
		const x = e.clientX - box.current.getBoundingClientRect().left;
		const to = x < peek + gap ? index - 1 : x > box.current.clientWidth - peek - gap ? index + 1 : index;
		if (to >= 0 && to < count && to !== index) onIndex(to);
	};
	return /* @__PURE__ */ jsx("div", {
		ref: box,
		role: "group",
		"aria-roledescription": "pages",
		"aria-label": label,
		className: `ui-pager ${className}`,
		style: {
			"--peek": `${peek}px`,
			"--gap": `${gap}px`
		},
		onScroll,
		onKeyDown,
		onClick,
		onPointerDown: () => {
			target.current = null;
			hand.current = performance.now();
		},
		onTouchMove: () => {
			hand.current = performance.now();
		},
		onWheel: () => {
			hand.current = performance.now();
		},
		children: pages.map((page, i) => /* @__PURE__ */ jsx("div", {
			className: "ui-page",
			inert: i !== index,
			"aria-label": `${i + 1} of ${count}`,
			role: "group",
			children: page
		}, i))
	});
}
var SAID = {
	open: "",
	done: ", done",
	skipped: ", skipped"
};
/**
* One dot per page. With `onIndex` each can be tapped, and `names` are read aloud. Without, they only show where I am: for a mode
* whose pages turn by swiping and by a list, where dots this small would be a target that is easy to miss. `states`: for steps
* that get done, filled once they are.
*/
function PagerDots({ index, onIndex, names, colours, states }) {
	const look = (i) => ({
		className: "ui-page-dot",
		"data-state": states?.[i],
		"aria-current": i === index ? "page" : void 0,
		style: colours?.[i] ? { "--dot": colours[i] } : void 0
	});
	if (!onIndex) return /* @__PURE__ */ jsx("div", {
		className: "ui-dots",
		"data-only-shown": "true",
		"aria-hidden": "true",
		children: names.map((_, i) => /* @__PURE__ */ jsx("span", { ...look(i) }, i))
	});
	return /* @__PURE__ */ jsx("div", {
		className: "ui-dots",
		role: "group",
		"aria-label": "Pages",
		children: names.map((name, i) => /* @__PURE__ */ jsx("button", {
			type: "button",
			...look(i),
			"aria-label": `${name}${states?.[i] ? SAID[states[i]] : ""}`,
			onClick: () => onIndex(i)
		}, i))
	});
}
// src/components/Camera.tsx
/** A flight lands so softly that the last bit of it, this many px, looks like standing still. */
var THERE = 12;
/** Everything that moves by itself: flights, momentum, springs. */
var Body = class {
	view = {
		x: 0,
		y: 0,
		z: 1
	};
	moving = false;
	now;
	still = false;
	frameId = 0;
	giveUp = null;
	arrive = null;
	surface;
	constructor(surface) {
		this.surface = surface;
	}
	use(options, still) {
		this.now = options;
		this.still = still;
	}
	show(next) {
		this.view = next;
		this.now.draw(next);
	}
	stop = () => {
		cancelAnimationFrame(this.frameId);
		this.moving = false;
		const g = this.giveUp;
		this.giveUp = this.arrive = null;
		g?.();
	};
	catching() {
		this.moving = true;
	}
	rest() {
		this.moving = false;
		this.now.onRest?.(this.view);
	}
	jump = (next) => {
		this.stop();
		this.show(next);
	};
	fly = (to) => new Promise((done) => {
		this.stop();
		if (this.still) {
			this.show(to);
			this.rest();
			done(true);
			this.surface.current?.animate?.([{ opacity: 0 }, { opacity: 1 }], motion.fast);
			return;
		}
		const way = flight(this.view, to, this.now.frame()), start = performance.now();
		this.moving = true;
		this.giveUp = () => done(false);
		this.arrive = {
			to,
			done: () => {
				cancelAnimationFrame(this.frameId);
				this.giveUp = this.arrive = null;
				this.show(to);
				this.rest();
				done(true);
			}
		};
		const step = (time) => {
			const t = Math.min(1, Math.max(0, (time - start) / way.ms));
			if (t === 1) {
				this.arrive?.done();
				return;
			}
			this.show(way.at(soft(t)));
			this.frameId = requestAnimationFrame(step);
		};
		this.frameId = requestAnimationFrame(step);
	});
	/** A finger comes down here. If a flight is as good as over, it is over, and the tap counts. */
	landUnder(x, y) {
		if (this.arrive && leftToGo(this.view, this.arrive.to, x, y) < THERE) this.arrive.done();
	}
	/** Rolls on after letting go, and springs back from beyond an edge. `mid`: the point a pinch was about. */
	coast(vx, vy, mid) {
		this.stop();
		const { view } = this, l = this.now.limits(view), f = this.now.frame();
		if (view.z < l.min || view.z > l.max) {
			const z = Math.min(l.max, Math.max(l.min, view.z)), at = mid ?? {
				x: (f.left + f.right) / 2,
				y: (f.top + f.bottom) / 2
			};
			this.fly(keepInside(zoomAbout(view, at.x, at.y, z), l, f));
			return;
		}
		const r = ranges(l, view.z, f);
		if (this.still) {
			this.show(keepInside(view, l, f));
			this.rest();
			return;
		}
		let x = {
			at: view.x,
			speed: vx
		}, y = {
			at: view.y,
			speed: vy
		}, last = performance.now();
		this.moving = true;
		const step = (time) => {
			const ms = Math.min(48, Math.max(0, time - last));
			last = time;
			x = roll(x, r.x, ms);
			y = roll(y, r.y, ms);
			this.show({
				...view,
				x: x.at,
				y: y.at
			});
			if (atRest(x, r.x) && atRest(y, r.y)) this.rest();
			else this.frameId = requestAnimationFrame(step);
		};
		this.frameId = requestAnimationFrame(step);
	}
	zoomBy = (factor) => {
		const { view } = this, l = this.now.limits(view), f = this.now.frame();
		const to = zoomAbout(view, (f.left + f.right) / 2, (f.top + f.bottom) / 2, Math.min(l.max, Math.max(l.min, view.z * factor)));
		this.fly(keepInside(to, this.now.limits(to), f));
	};
};
/** Moves a view over a large drawing: drag, pinch, wheel, momentum, soft edges and flights. The surface needs `touch-action: none`. */
function useCamera(surface, options) {
	const reduced = useReducedMotion() ?? false;
	const [camera] = useState(() => new Body(surface));
	useLayoutEffect(() => camera.use(options, reduced));
	useEffect(() => {
		const el = surface.current;
		if (!el) return;
		const at = /* @__PURE__ */ new Map();
		/** What a drag or pinch is measured from. */
		let base = null;
		let dragging = false, swallow = false, pinched = false, trail = [], tap = {
			t: 0,
			x: 0,
			y: 0
		}, wheelEnd;
		const middle = () => {
			const all = [...at.values()];
			return {
				x: all.reduce((s, p) => s + p.x, 0) / all.length,
				y: all.reduce((s, p) => s + p.y, 0) / all.length,
				apart: all.length > 1 ? Math.max(24, Math.hypot(all[0].x - all[1].x, all[0].y - all[1].y)) : 0
			};
		};
		/** Starts measuring again whenever a finger is added or lifted. */
		const rebase = () => {
			if (!at.size) {
				base = null;
				return;
			}
			const { limits, frame } = camera.now, v = camera.view, r = ranges(limits(v), v.z, frame()), f = frame();
			base = {
				...middle(),
				view: {
					...v,
					x: unrubber(v.x, r.x, widthOf(f)),
					y: unrubber(v.y, r.y, heightOf(f))
				}
			};
			trail = [];
		};
		/** Read once per touch: asking on every move would make the browser lay out the page every time. */
		let corner = {
			left: 0,
			top: 0
		};
		const place = (e) => {
			if (!at.size) corner = el.getBoundingClientRect();
			return {
				x: e.clientX - corner.left,
				y: e.clientY - corner.top
			};
		};
		const down = (e) => {
			if (e.button || at.size > 1 || e.target.closest?.("[data-no-pan]")) return;
			if (!at.size) {
				const p = place(e);
				camera.landUnder(p.x, p.y);
				swallow = camera.moving;
				dragging = camera.moving;
				pinched = false;
			}
			camera.stop();
			at.set(e.pointerId, place(e));
			if (at.size > 1) {
				dragging = true;
				pinched = true;
				for (const id of at.keys()) el.setPointerCapture(id);
			}
			rebase();
		};
		const move = (e) => {
			if (!base || !at.has(e.pointerId)) return;
			at.set(e.pointerId, place(e));
			const m = middle(), dx = m.x - base.x, dy = m.y - base.y;
			if (!dragging) {
				if (Math.hypot(dx, dy) < 7) return;
				dragging = true;
				el.setPointerCapture(e.pointerId);
			}
			swallow = true;
			camera.catching();
			trail = [...trail.filter((p) => e.timeStamp - p.t < 90), {
				t: e.timeStamp,
				...m
			}];
			const { limits, frame } = camera.now, f = frame(), l = limits(camera.view);
			if (base.apart) {
				const z = rubberZoom(base.view.z * (m.apart / base.apart), l.min, l.max);
				camera.show({
					x: m.x - (base.x - base.view.x) / base.view.z * z,
					y: m.y - (base.y - base.view.y) / base.view.z * z,
					z
				});
			} else {
				const r = ranges(l, base.view.z, f);
				camera.show({
					z: base.view.z,
					x: rubber(base.view.x + dx, r.x, widthOf(f)),
					y: rubber(base.view.y + dy, r.y, heightOf(f))
				});
			}
		};
		const up = (e) => {
			if (!at.delete(e.pointerId) || !base) return;
			const from = base, m = {
				x: from.x,
				y: from.y
			}, first = trail[0], last = trail.at(-1);
			if (at.size) {
				rebase();
				return;
			}
			base = null;
			if (!dragging) {
				const p = place(e), again = e.timeStamp - tap.t < 320 && Math.hypot(p.x - tap.x, p.y - tap.y) < 28, bare = !e.target.closest?.("button, a, [role=\"button\"]");
				tap = again || !bare ? {
					t: 0,
					x: 0,
					y: 0
				} : {
					t: e.timeStamp,
					...p
				};
				if (again && bare) {
					const v = camera.view, l = camera.now.limits(v), to = zoomAbout(v, p.x, p.y, Math.min(l.max, v.z * 2.2));
					camera.fly(keepInside(to, camera.now.limits(to), camera.now.frame()));
				}
				return;
			}
			dragging = false;
			const ms = first && last ? last.t - first.t : 0, fresh = last && e.timeStamp - last.t < 60 && ms > 0 && !pinched;
			const vx = fresh ? (last.x - first.x) / ms : 0, vy = fresh ? (last.y - first.y) / ms : 0;
			if (!pinched && e.type === "pointerup") {
				const f = camera.now.frame(), v = camera.view, r = ranges(camera.now.limits(v), v.z, f), pulled = from.view.x + ((last?.x ?? m.x) - from.x), wide = widthOf(f), sideways = Math.abs(vx) > Math.abs(vy);
				const right = r.x[0] - pulled, left = pulled - r.x[1];
				if ((right > wide * .22 || right > 24 && vx < -.5 && sideways) && camera.now.onSide?.("right")) return;
				if ((left > wide * .22 || left > 24 && vx > .5 && sideways) && camera.now.onSide?.("left")) return;
			}
			camera.coast(vx, vy, m);
		};
		const wheel = (e) => {
			e.preventDefault();
			camera.stop();
			const p = place(e), v = camera.view, l = camera.now.limits(v), f = camera.now.frame();
			const to = e.ctrlKey ? zoomAbout(v, p.x, p.y, Math.min(l.max, Math.max(l.min, v.z * Math.exp(-e.deltaY * .01)))) : {
				...v,
				x: v.x - e.deltaX,
				y: v.y - e.deltaY
			};
			camera.show(e.ctrlKey ? to : keepInside(to, l, f));
			clearTimeout(wheelEnd);
			wheelEnd = setTimeout(() => camera.coast(0, 0, p), 140);
		};
		const click = (e) => {
			if (swallow) {
				swallow = false;
				e.preventDefault();
				e.stopPropagation();
			}
		};
		const no = (e) => e.preventDefault();
		el.addEventListener("pointerdown", down);
		el.addEventListener("pointermove", move);
		el.addEventListener("pointerup", up);
		el.addEventListener("pointercancel", up);
		el.addEventListener("wheel", wheel, { passive: false });
		el.addEventListener("click", click, true);
		el.addEventListener("gesturestart", no);
		return () => {
			camera.stop();
			clearTimeout(wheelEnd);
			el.removeEventListener("pointerdown", down);
			el.removeEventListener("pointermove", move);
			el.removeEventListener("pointerup", up);
			el.removeEventListener("pointercancel", up);
			el.removeEventListener("wheel", wheel);
			el.removeEventListener("click", click, true);
			el.removeEventListener("gesturestart", no);
		};
	}, [surface, camera]);
	return camera;
}
// src/components/PullUp.tsx
var ORDER = [
	"peek",
	"half",
	"full"
];
/** Which stop a panel comes to rest at: the nearest one to where the push would carry it. `speed` in px per ms, up is negative. */
function stopFor(shown, speed, heights) {
	const goal = shown - speed * 160;
	return ORDER.reduce((best, s) => Math.abs(heights[s] - goal) < Math.abs(heights[best] - goal) ? s : best, "peek");
}
/**
* A panel that is always there, over a map for example. At `peek` only its head shows; pulled up it stops halfway and at the top.
* It never blocks the page behind it, except at the very top. The grabber is a button, for everyone who doesn't pull.
*/
function PullUp({ stop, onStop, head, children, label, onPeek, below = "calc(var(--tab-bar) + var(--safe-b) + var(--dock, 0px))" }) {
	const still = useReducedMotion() ?? false;
	const panel = useRef(null), top = useRef(null), list = useRef(null), inner = useRef(null);
	const [heights, setHeights] = useState({
		peek: 0,
		half: 0,
		full: 0
	});
	/** How much of it shows, in px. */
	const shown = useMotionValue(0);
	const y = useTransform(shown, (s) => heights.full - s), dim = useTransform(shown, [heights.half, Math.max(heights.half + 1, heights.full)], [0, 1]);
	const now = useRef({
		stop,
		onStop,
		onPeek,
		heights
	});
	useEffect(() => {
		now.current = {
			stop,
			onStop,
			onPeek,
			heights
		};
	});
	const measure = useCallback(() => {
		const el = panel.current;
		if (!el || !top.current) return;
		const room = parseFloat(getComputedStyle(el).getPropertyValue("max-height")) || innerHeight * .8;
		const peek = top.current.offsetHeight, all = peek + (inner.current?.offsetHeight ?? 0), full = Math.max(peek, Math.min(room, all)), half = Math.max(peek, Math.min(full, Math.round(room * .56)));
		setHeights((h) => h.peek === peek && h.half === half && h.full === full ? h : {
			peek,
			half,
			full
		});
	}, []);
	useLayoutEffect(() => {
		measure();
		if (typeof ResizeObserver === "undefined") return;
		const watch = new ResizeObserver(measure);
		if (top.current) watch.observe(top.current);
		if (inner.current) watch.observe(inner.current);
		addEventListener("resize", measure);
		return () => {
			watch.disconnect();
			removeEventListener("resize", measure);
		};
	}, [measure]);
	useLayoutEffect(measure);
	useEffect(() => {
		now.current.onPeek?.(heights.peek, heights.half);
	}, [heights.peek, heights.half]);
	const first = useRef(true);
	useLayoutEffect(() => {
		const to = heights[stop];
		if (stop === "peek" && list.current) list.current.scrollTop = 0;
		if (first.current || still) {
			first.current = !heights.peek;
			shown.set(to);
			return;
		}
		const run = animate(shown, to, motion.spring);
		return () => run.stop();
	}, [
		stop,
		heights,
		shown,
		still
	]);
	useEffect(() => {
		const el = panel.current;
		if (!el) return;
		let start = null, dragging = false, swallow = false, trail = [];
		const down = (e) => {
			swallow = false;
			if (e.button || start || e.target.closest("input, textarea")) return;
			start = {
				id: e.pointerId,
				x: e.clientX,
				y: e.clientY,
				from: shown.get(),
				inList: !!list.current?.contains(e.target)
			};
			dragging = false;
			trail = [];
		};
		const move = (e) => {
			if (!start || e.pointerId !== start.id) return;
			const dx = e.clientX - start.x, dy = e.clientY - start.y;
			if (!dragging) {
				if (Math.hypot(dx, dy) < 8) return;
				const scrolls = now.current.stop === "full" && start.inList && (dy < 0 || (list.current?.scrollTop ?? 0) > 0);
				if (Math.abs(dy) < Math.abs(dx) * 1.2 || scrolls) {
					start = null;
					return;
				}
				dragging = true;
				swallow = true;
				el.setPointerCapture(e.pointerId);
			}
			trail = [...trail.filter(([t]) => e.timeStamp - t < 90), [e.timeStamp, e.clientY]];
			const h = now.current.heights, to = start.from - dy;
			shown.set(to > h.full ? h.full + (to - h.full) * .15 : to < h.peek ? h.peek + (to - h.peek) * .25 : to);
		};
		const up = (e) => {
			if (!start || e.pointerId !== start.id) return;
			start = null;
			if (!dragging) return;
			dragging = false;
			const [t0, y0] = trail[0] ?? [0, 0], [t1, y1] = trail.at(-1) ?? [0, 0], speed = t1 > t0 && e.timeStamp - t1 < 60 ? (y1 - y0) / (t1 - t0) : 0;
			const { heights: h, stop: was, onStop: tell } = now.current, to = e.type === "pointerup" ? stopFor(shown.get(), speed, h) : was;
			if (to === was) animate(shown, h[to], motion.spring);
			else tell(to);
		};
		const click = (e) => {
			if (swallow) {
				swallow = false;
				e.preventDefault();
				e.stopPropagation();
			}
		};
		let touch = null;
		const touchStart = (e) => {
			const t = e.touches[0];
			touch = t ? {
				x: t.clientX,
				y: t.clientY
			} : null;
		};
		const touchMove = (e) => {
			const t = e.touches[0];
			if (!touch || !t || now.current.stop !== "full" || !e.cancelable) return;
			const dy = t.clientY - touch.y;
			if (dy > 0 && dy > Math.abs(t.clientX - touch.x) && (list.current?.scrollTop ?? 0) <= 0) e.preventDefault();
		};
		el.addEventListener("pointerdown", down);
		el.addEventListener("pointermove", move);
		el.addEventListener("pointerup", up);
		el.addEventListener("pointercancel", up);
		el.addEventListener("click", click, true);
		el.addEventListener("touchstart", touchStart, { passive: true });
		el.addEventListener("touchmove", touchMove, { passive: false });
		return () => {
			el.removeEventListener("pointerdown", down);
			el.removeEventListener("pointermove", move);
			el.removeEventListener("pointerup", up);
			el.removeEventListener("pointercancel", up);
			el.removeEventListener("click", click, true);
			el.removeEventListener("touchstart", touchStart);
			el.removeEventListener("touchmove", touchMove);
		};
	}, [shown]);
	const more = heights.full > heights.peek + 1;
	const next = stop === "peek" ? "half" : stop === "half" && heights.full > heights.half + 1 ? "full" : "peek";
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(motion$1.div, {
		className: "ui-pull-dim",
		style: {
			opacity: dim,
			pointerEvents: stop === "full" && heights.full > heights.half + 1 ? "auto" : "none"
		},
		onClick: () => onStop("peek")
	}), /* @__PURE__ */ jsxs(motion$1.section, {
		ref: panel,
		"aria-label": label,
		className: "ui-pull",
		"data-stop": stop,
		style: {
			y,
			height: heights.full || void 0,
			"--pull-below": below
		},
		onKeyDown: (e) => {
			if (e.key === "Escape" && stop !== "peek" && !e.defaultPrevented) {
				e.stopPropagation();
				onStop("peek");
			}
		},
		children: [/* @__PURE__ */ jsxs("div", {
			ref: top,
			className: "ui-pull-head",
			children: [more ? /* @__PURE__ */ jsx("button", {
				type: "button",
				className: "ui-pull-grab",
				"aria-expanded": stop !== "peek",
				"aria-label": next === "peek" ? `${label}: show less` : `${label}: show more`,
				onClick: () => onStop(next),
				children: /* @__PURE__ */ jsx("span", { className: "ui-grabber" })
			}) : /* @__PURE__ */ jsx("div", { className: "ui-pull-grab" }), head]
		}), /* @__PURE__ */ jsx("div", {
			ref: list,
			className: "ui-pull-list",
			inert: stop === "peek",
			children: /* @__PURE__ */ jsx("div", {
				ref: inner,
				children
			})
		})]
	})] });
}
// src/components/Hold.tsx
var HOLD_MS = 450;
/**
* Hold it to see everything that can be done with it. The same menu must also have a visible button (⋯) somewhere, because nobody can see a hold.
* A right click opens it too.
*/
function HoldMenu({ title, actions, children, className = "" }) {
	const [open, setOpen] = useState(false), [held, setHeld] = useState(false);
	const timer = useRef(0), start = useRef({
		x: 0,
		y: 0
	}), swallow = useRef(false);
	const stop = () => {
		window.clearTimeout(timer.current);
		setHeld(false);
	};
	useEffect(() => () => window.clearTimeout(timer.current), []);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("div", {
		className: `ui-hold ${className}`,
		"data-held": held || void 0,
		onPointerDown: (e) => {
			if (e.button) return;
			swallow.current = false;
			start.current = {
				x: e.clientX,
				y: e.clientY
			};
			setHeld(true);
			window.clearTimeout(timer.current);
			timer.current = window.setTimeout(() => {
				swallow.current = true;
				setHeld(false);
				setOpen(true);
			}, 450);
		},
		onPointerMove: (e) => {
			if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 8) stop();
		},
		onPointerUp: stop,
		onPointerCancel: stop,
		onPointerLeave: stop,
		onContextMenu: (e) => {
			e.preventDefault();
			if (!swallow.current) {
				stop();
				setOpen(true);
			}
		},
		onClickCapture: (e) => {
			if (swallow.current) {
				swallow.current = false;
				e.preventDefault();
				e.stopPropagation();
			}
		},
		children
	}), /* @__PURE__ */ jsx(ActionSheet, {
		open,
		onClose: () => setOpen(false),
		title,
		actions
	})] });
}
// src/components/Flow.tsx
/**
* The one thing that matters now. It's the only box on its screen, because it's the thing that grows into a mode:
* pass the mode's key as `source`. `onPress` opens it from anywhere on the card; `actions` are the buttons.
*/
function NowHero({ eyebrow, title, meta, colour, trail, source, onPress, pressLabel, actions, children }) {
	return /* @__PURE__ */ jsxs("section", {
		className: "ui-now",
		"data-mode-source": source,
		style: { "--tone": colour ?? "var(--accent-mark)" },
		"aria-label": "Now",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "ui-now-head",
				children: [eyebrow && /* @__PURE__ */ jsx("p", {
					className: "ui-now-eyebrow",
					children: eyebrow
				}), trail && /* @__PURE__ */ jsx("div", {
					className: "ui-now-trail",
					children: trail
				})]
			}),
			/* @__PURE__ */ jsx("h2", {
				className: "ui-now-title",
				children: onPress ? /* @__PURE__ */ jsx("button", {
					type: "button",
					className: "ui-now-open",
					"aria-label": pressLabel,
					onClick: onPress,
					children: title
				}) : title
			}),
			meta && /* @__PURE__ */ jsx("p", {
				className: "ui-now-meta",
				children: meta
			}),
			children,
			actions && /* @__PURE__ */ jsx("div", {
				className: "ui-now-actions",
				children: actions
			})
		]
	});
}
/** Things in order, on one line. Time or a mark on the left, no boxes. */
var Timeline = ({ children, label }) => /* @__PURE__ */ jsx("ol", {
	className: "ui-line",
	"aria-label": label,
	children
});
/**
* One entry. `mark` replaces the small dot (a checkbox, an icon). `state`: past is quiet, next stands out, open is a dashed place for something that isn't there yet.
*/
function TimelineItem({ time, title, sub, trail, mark, colour, state = "plain", onPress, menu, name, source, last }) {
	const text = /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
		className: "ui-line-title",
		children: title
	}), sub && /* @__PURE__ */ jsx("span", {
		className: "ui-line-sub",
		children: sub
	})] });
	const body = onPress ? /* @__PURE__ */ jsx("button", {
		type: "button",
		className: "ui-line-text",
		onClick: onPress,
		children: text
	}) : /* @__PURE__ */ jsx("span", {
		className: "ui-line-text",
		children: text
	});
	return /* @__PURE__ */ jsxs("li", {
		className: "ui-line-item",
		"data-state": state,
		"data-last": last || void 0,
		"data-mode-source": source,
		style: { "--tone": colour },
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "ui-line-time",
				children: time
			}),
			/* @__PURE__ */ jsx("span", {
				className: "ui-line-mark",
				children: mark ?? /* @__PURE__ */ jsx("span", { className: "ui-line-dot" })
			}),
			menu ? /* @__PURE__ */ jsx(HoldMenu, {
				title: name ?? "",
				actions: menu,
				children: body
			}) : body,
			trail && /* @__PURE__ */ jsx("span", {
				className: "ui-line-trail",
				children: trail
			})
		]
	});
}
/** Where now is. */
var TimelineNow = ({ time }) => /* @__PURE__ */ jsxs("li", {
	className: "ui-line-now",
	"aria-label": `Now, ${time}`,
	children: [/* @__PURE__ */ jsx("span", { children: time }), /* @__PURE__ */ jsx("i", {})]
});
/** Nothing planned: how long, in words. `size` 0 to 3 makes longer gaps look longer. */
var TimelineGap = ({ children, size = 1 }) => /* @__PURE__ */ jsxs("li", {
	className: "ui-line-gap",
	"data-size": size,
	children: [
		/* @__PURE__ */ jsx("span", {}),
		/* @__PURE__ */ jsx("i", {}),
		/* @__PURE__ */ jsx("span", { children })
	]
});
/** Where I am in a guided flow. Every step can be tapped, forward too. */
function StepProgress({ steps, current, onStep }) {
	return /* @__PURE__ */ jsx("nav", {
		className: "ui-steps",
		"aria-label": "Steps",
		children: steps.map((name, i) => /* @__PURE__ */ jsxs("button", {
			type: "button",
			className: "ui-step",
			"data-state": i < current ? "past" : i === current ? "now" : "ahead",
			"aria-current": i === current ? "step" : void 0,
			"aria-label": `Step ${i + 1} of ${steps.length}: ${name}`,
			onClick: () => onStep(i),
			children: [/* @__PURE__ */ jsx("i", {}), /* @__PURE__ */ jsx("span", { children: name })]
		}, name))
	});
}
// src/components/DayLine.tsx
/** Rows of a line with all its names, in px. */
var ROW = 22;
var EDGE = 4;
var percent = (part) => `${Math.round(part * 1e4) / 100}%`;
/** The width of something as it is on screen. A guess at first, right before anything is painted. */
function useOwnWidth(guess) {
	const ref = useRef(null), [width, setWidth] = useState(guess);
	useLayoutEffect(() => {
		const el = ref.current, read = () => {
			if (el.clientWidth > 0) setWidth(el.clientWidth);
		};
		read();
		if (typeof ResizeObserver === "undefined") return;
		const watch = new ResizeObserver(read);
		watch.observe(el);
		return () => watch.disconnect();
	}, []);
	return [ref, width];
}
/** A stretch in two when now lies in it: what is over, and what is still to come. */
var parted = (s, now, over) => cutAt([s], now === null ? [] : [now]).map((p, i, all) => ({
	...p,
	past: !!over || now !== null && p.end <= now,
	cut: all.length < 2 ? void 0 : i === 0 ? "end" : "start"
}));
/**
* A day as a line, from getting up to going to bed. What is planned are blocks as wide as they are long, what is free stays
* empty, what is taken is hatched, what is over is faded. Nothing else has a meaning. Several days with the same `scale` can
* be read against each other, because their hours stand below each other.
*
* A title stands in its block where it fits. Short blocks that stand together are one with a number. `names` gives every
* block its whole name instead, and as many rows as that takes. Where a list beside the line says it all, `words={false}`
* leaves only the colours, and `gathered={false}` draws every block by itself, however thin.
*/
function DayLine({ scale, day = scale.pieces, blocks, now = null, time, past = false, every = 3, height = 28, names = false, words = true, gathered = true, label, onPick, className = "", children }) {
	const [box, width] = useOwnWidth(345), gone = past ? 1e400 : now;
	const place = (s) => {
		const from = scale.at(s.start);
		return {
			left: percent(from),
			width: percent(scale.at(s.end) - from)
		};
	};
	const px = (s) => ({
		left: scale.at(s.start) * width,
		right: scale.at(s.end) * width
	});
	const drawn = useMemo(() => {
		const at = (s) => ({
			left: scale.at(s.start) * width,
			right: scale.at(s.end) * width
		}), isPast = (b) => !!b.over || gone !== null && b.end <= gone;
		const tasks = blocks.filter((b) => !b.busy), busy = blocks.filter((b) => b.busy);
		if (names) {
			const rows = placeNames([...busy.map((b) => ({
				id: b.id,
				...at(b),
				text: b.title ?? "",
				tall: true
			})), ...tasks.map((b) => ({
				id: b.id,
				...at(b),
				text: b.title ?? ""
			}))], width);
			const all = Math.max(1, rows.lanes);
			return {
				rows,
				marks: tasks.map((b) => {
					const { left, right } = at(b), row = rows.places.get(b.id).lane;
					return {
						ids: [b.id],
						left,
						right: Math.max(right, left + 4),
						top: row / all,
						bottom: (row + 1) / all,
						past: isPast(b)
					};
				}),
				height: all * ROW + 8
			};
		}
		return {
			rows: null,
			marks: gather(tasks.map((b) => ({
				id: b.id,
				...at(b),
				past: isPast(b),
				alone: !!b.alone,
				...b.lanes && b.lanes > 1 ? {
					top: (b.lane ?? 0) / b.lanes,
					bottom: ((b.lane ?? 0) + 1) / b.lanes
				} : {}
			})), width, height < 14 || !gathered ? { tiny: 0 } : {}),
			height
		};
	}, [
		scale,
		width,
		blocks,
		names,
		height,
		gone,
		gathered
	]);
	const busy = blocks.filter((b) => b.busy), byId = new Map(blocks.map((b) => [b.id, b]));
	/** With names, a finger on a name means its block. */
	const reach = (m) => {
		const row = drawn.rows?.places.get(m.ids[0]);
		return !row || row.side === "in" ? m : row.side === "right" ? {
			...m,
			right: m.right + 5 + row.room
		} : {
			...m,
			left: m.left - 5 - row.room
		};
	};
	const targets = [...drawn.marks.map(reach), ...busy.map((b) => ({
		ids: [b.id],
		...px(b),
		top: 0,
		bottom: 1,
		past: false
	}))];
	/** The words in a block: in the wider part of it, if now cuts it in two. */
	const parts = (b, room = drawn.height) => {
		const all = parted(b, gone, b.over), wide = (s) => (scale.at(s.end) - scale.at(s.start)) * width, best = all.reduce((x, y) => wide(y) > wide(x) ? y : x);
		return all.map((p) => ({
			...p,
			words: words && p === best && b.title && room >= 13 ? fitTitle(b.title, wide(p) - 8) : null
		}));
	};
	/** The name of a busy time stands where no task lies on it, in the widest place there is. */
	const taken = (b) => {
		const all = parted(b, gone, b.over).map((p) => {
			const { left, right } = px(p);
			return {
				p,
				left,
				right,
				gap: widestGap(left, right, drawn.marks)
			};
		});
		const best = all.reduce((x, y) => y.gap.to - y.gap.from > x.gap.to - x.gap.from ? y : x), text = words && b.title ? fitTitle(b.title, best.gap.to - best.gap.from - 8) : null;
		return all.map((a) => ({
			...a.p,
			words: a === best ? text : null,
			air: {
				paddingLeft: a.gap.from - a.left,
				paddingRight: a.right - a.gap.to
			}
		}));
	};
	const name = (b, row, isPast) => {
		if (!b.title) return null;
		const { left, right } = px(b), wide = Math.max(right, left + 4), y = EDGE + row.lane * ROW;
		const x = row.side === "in" ? { left: left + 5 } : row.side === "right" ? { left: wide + 5 } : { right: width - left + 5 };
		return /* @__PURE__ */ jsx("span", {
			"data-name": b.busy ? void 0 : b.id,
			className: "ui-day-name",
			"data-in": row.side === "in" && !b.busy || void 0,
			"data-past": isPast || void 0,
			style: {
				...x,
				top: y,
				maxWidth: row.room + 1,
				"--tone": b.colour ?? "var(--text-tertiary)"
			},
			children: row.text
		}, `${b.id}-name`);
	};
	const press = (e) => {
		const r = e.currentTarget.getBoundingClientRect(), line = box.current.getBoundingClientRect(), wide = line.width / width;
		const mark = markAt(targets, (e.clientX - r.left) / wide, (e.clientY - line.top) / line.height, width, drawn.height);
		if (!mark) return;
		e.stopPropagation();
		onPick({
			ids: mark.ids,
			at: {
				left: line.left + mark.left * wide,
				right: line.left + mark.right * wide,
				top: line.top + mark.top * line.height,
				bottom: line.top + mark.bottom * line.height
			}
		});
	};
	return /* @__PURE__ */ jsx("div", {
		className: `ui-day ${className}`,
		"data-names": names || void 0,
		style: { height: drawn.height },
		...label ? {
			role: "img",
			"aria-label": label
		} : { "aria-hidden": true },
		children: /* @__PURE__ */ jsxs("div", {
			ref: box,
			className: "ui-day-in",
			children: [
				day.flatMap((s) => parted(s, gone).map((p) => /* @__PURE__ */ jsx("i", {
					className: "ui-day-track",
					"data-past": p.past || void 0,
					"data-cut": p.cut,
					style: place(p)
				}, `${s.start}-${p.start}`))),
				busy.flatMap((b) => (names ? parted(b, gone, b.over).map((p) => ({
					...p,
					words: null,
					air: {}
				})) : taken(b)).map((p, i) => /* @__PURE__ */ jsx("i", {
					className: "ui-day-busy",
					"data-block": b.id,
					"data-look": "busy",
					"data-past": p.past || void 0,
					"data-cut": p.cut,
					"data-lit": b.lit || void 0,
					style: {
						...place(p),
						...p.words ? p.air : {},
						"--tone": b.colour ?? "var(--text-tertiary)"
					},
					children: p.words && /* @__PURE__ */ jsx("span", { children: p.words })
				}, `${b.id}-${i}`))),
				every > 0 && hourTicks(scale, every).map((m) => /* @__PURE__ */ jsx("i", {
					className: "ui-day-tick",
					"data-hour": m / 60,
					"data-out": !day.some((r) => r.start <= m && m <= r.end) || void 0,
					style: { left: percent(scale.at(m)) }
				}, `tick-${m}`)),
				drawn.marks.map((mark) => {
					if (mark.ids.length > 1) return /* @__PURE__ */ jsxs("i", {
						className: "ui-day-more",
						"data-more": mark.ids.length,
						"data-past": mark.past || void 0,
						"data-lit": mark.ids.some((id) => byId.get(id)?.lit) || void 0,
						style: {
							left: percent(mark.left / width),
							width: percent((mark.right - mark.left) / width)
						},
						children: [/* @__PURE__ */ jsxs("span", { children: ["+", mark.ids.length] }), mark.ids.map((id) => {
							const b = byId.get(id), { left, right } = px(b), wide = mark.right - mark.left;
							return /* @__PURE__ */ jsx("i", {
								"data-block": id,
								style: {
									left: percent((left - mark.left) / wide),
									width: percent((right - left) / wide),
									background: b.colour ?? "var(--text-tertiary)"
								}
							}, id);
						})]
					}, mark.ids[0]);
					const b = byId.get(mark.ids[0]), row = drawn.rows?.places.get(b.id);
					const high = row ? {
						top: EDGE + row.lane * ROW + 2,
						height: 18
					} : {
						top: percent(mark.top),
						height: percent(mark.bottom - mark.top)
					};
					return parts(b, row ? ROW : (mark.bottom - mark.top) * drawn.height).map((p, i) => /* @__PURE__ */ jsx("i", {
						className: "ui-day-block",
						"data-block": b.id,
						"data-past": p.past || void 0,
						"data-cut": p.cut,
						"data-lit": b.lit || void 0,
						style: {
							...place(p),
							...high,
							"--tone": b.colour ?? "var(--text-tertiary)"
						},
						children: !row && p.words && /* @__PURE__ */ jsx("span", { children: p.words })
					}, `${b.id}-${i}`));
				}),
				drawn.rows && blocks.map((b) => name(b, drawn.rows.places.get(b.id), !!b.over || gone !== null && b.end <= gone)),
				now !== null && !past && /* @__PURE__ */ jsx(NowMark, {
					at: scale.at(now),
					time
				}),
				children,
				onPick && /* @__PURE__ */ jsx("div", {
					className: "ui-day-hits",
					onClick: press,
					children: [...targets].reverse().map((m) => /* @__PURE__ */ jsx("span", {
						"data-hit": m.ids.join(" "),
						style: hitArea(m, width)
					}, m.ids.join()))
				})
			]
		})
	});
}
/** The moment: a needle through whatever shows time, with the time on it. `at` is its place, 0 to 1. `along="y"` for time that runs down. */
var NowMark = ({ at, along = "x", time }) => /* @__PURE__ */ jsx("i", {
	className: "ui-now-mark",
	"data-now": true,
	"data-along": along,
	style: along === "x" ? { left: percent(at) } : { top: percent(at) },
	children: time && /* @__PURE__ */ jsx("span", {
		className: "ui-now-time",
		"data-edge": along === "y" ? void 0 : nowEdge(at),
		children: time
	})
});
/** The hours of a line, above or below it. With `now` it leaves out the ones that would touch the time on the needle. */
function DayHours({ scale, every = 3, now, className = "" }) {
	const [box, width] = useOwnWidth(345);
	return /* @__PURE__ */ jsx("div", {
		ref: box,
		className: `ui-day-hours ${className}`,
		"aria-hidden": "true",
		children: hourLabels(scale, width, {
			every,
			now
		}).map((h) => /* @__PURE__ */ jsx("span", {
			"data-edge": h.edge,
			style: { left: percent(h.at) },
			children: h.text
		}, h.minute))
	});
}
/** What everything on a line means, drawn the way it is drawn there: a small sample of each, and its name. */
var LineKey = ({ entries, label = "What the line shows", className = "" }) => /* @__PURE__ */ jsx("ul", {
	className: `ui-key ${className}`,
	"aria-label": label,
	children: entries.map((e) => /* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsx("i", {
		"data-look": e.look,
		style: e.colour ? { "--tone": e.colour } : void 0,
		"aria-hidden": "true",
		children: e.look === "more" && "+3"
	}), e.label] }, `${e.look}-${e.label}`))
});
// src/components/Peek.tsx
/** Away from the sides, from what was tapped, from the clock at the top and from the edge at the bottom. */
var SIDE = 12;
var GAP = 10;
var TOP = 66;
var BOTTOM = 40;
/**
* A small look at something that was tapped, right beside it, without leaving the screen. It takes no room and holds nothing up:
* a tap anywhere else, a scroll or Escape closes it. For more than a look, use a sheet.
*
* `away` hides it but keeps it, while something is being dragged out of it.
*/
function Peek({ at, label, onClose, away = false, children }) {
	const box = useRef(null), close = useRef(onClose);
	useEffect(() => {
		close.current = onClose;
	}, [onClose]);
	useLayoutEffect(() => {
		const el = box.current, list = el.firstElementChild, scrolled = list.scrollTop;
		list.style.maxHeight = "";
		const over = at.top - GAP - TOP, under = innerHeight - at.bottom - GAP - BOTTOM, above = el.offsetHeight <= over || el.offsetHeight > under && over > under;
		list.style.maxHeight = `${Math.max(120, above ? over : under)}px`;
		list.scrollTop = scrolled;
		const w = el.offsetWidth, h = el.offsetHeight, middle = (at.left + at.right) / 2, left = Math.min(innerWidth - SIDE - w, Math.max(SIDE, middle - w / 2));
		el.dataset["side"] = above ? "above" : "below";
		Object.assign(el.style, {
			left: `${left}px`,
			top: `${above ? at.top - GAP - h : at.bottom + GAP}px`
		});
		el.style.setProperty("--tip", `${Math.min(w - 20, Math.max(20, middle - left))}px`);
	});
	useEffect(() => {
		if (away) return;
		let swallow = false;
		const free = (e) => {
			const t = e.target;
			return !!box.current?.contains(t) || !!t.closest?.(".ui-day-hits");
		};
		const down = (e) => {
			swallow = !free(e);
			if (swallow) close.current();
		};
		const click = (e) => {
			if (!swallow) return;
			swallow = false;
			e.preventDefault();
			e.stopPropagation();
		};
		const key = (e) => {
			if (e.key === "Escape") {
				e.stopPropagation();
				close.current();
			}
		};
		const scroll = (e) => {
			if (!box.current?.contains(e.target)) close.current();
		};
		document.addEventListener("pointerdown", down, true);
		document.addEventListener("click", click, true);
		document.addEventListener("keydown", key, true);
		document.addEventListener("scroll", scroll, true);
		return () => {
			document.removeEventListener("pointerdown", down, true);
			document.removeEventListener("keydown", key, true);
			document.removeEventListener("scroll", scroll, true);
			const done = () => {
				document.removeEventListener("click", click, true);
				document.removeEventListener("pointerdown", done, true);
			};
			if (!swallow) {
				done();
				return;
			}
			document.addEventListener("pointerdown", done, true);
			setTimeout(done, 700);
		};
	}, [away]);
	return createPortal(/* @__PURE__ */ jsx("div", {
		ref: box,
		role: "dialog",
		"aria-label": label,
		className: "ui-peek",
		"data-away": away || void 0,
		children: /* @__PURE__ */ jsx("div", {
			className: "ui-peek-in",
			children
		})
	}), document.body);
}
/** One line in it: what it is, and in smaller words the rest. With `onClick` it opens. */
function PeekItem({ title, sub, colour, busy, className = "", ...rest }) {
	const inside = /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("i", {
		"data-look": busy ? "busy" : "task",
		style: { "--tone": colour ?? "var(--text-tertiary)" },
		"aria-hidden": "true"
	}), /* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("span", {
		className: "ui-peek-title",
		children: title
	}), sub && /* @__PURE__ */ jsx("span", {
		className: "ui-peek-sub",
		children: sub
	})] })] });
	return rest.onClick ? /* @__PURE__ */ jsxs("button", {
		type: "button",
		...rest,
		className: `ui-peek-item ${className}`,
		children: [inside, rest.children]
	}) : /* @__PURE__ */ jsxs("div", {
		className: `ui-peek-item ${className}`,
		children: [inside, rest.children]
	});
}
// src/components/Timer.tsx
var CALM_AFTER = 6e3;
/** What a timer in an app on the Home Screen can't do. The same words wherever one runs, small and on the timer itself or in its menu. */
var TIMER_NOTE = "When the app is closed or the phone locked, the time keeps counting without a sound.";
/**
* A timer that fills the screen, for the inside of a `Mode`. The background rises slowly while time passes, so it can be read from across the room.
* With `total` it counts down (and on into overtime), otherwise up; `usual` then says when the background is full.
*/
function TimerScreen({ title, context, clock, total, usual, onToggle, onDone, doneLabel, onAdd, onClose, trail, line, note = TIMER_NOTE, children }) {
	const running = clock.since !== null, now = useNow(running ? 250 : null);
	useWakeLock(running);
	const done = elapsed(clock, Math.max(now, clock.since ?? 0)), left = total === void 0 ? 0 : total - done, over = total !== void 0 && left <= 0;
	const text = total === void 0 ? clockText(done) : over ? `+${clockText(-left)}` : clockText(left, false);
	const full = total ?? usual, part = full ? Math.min(1, done / full) : 0;
	const [touched, setTouched] = useState(0), [calm, setCalm] = useState(false);
	useEffect(() => {
		if (!running) return;
		const t = setTimeout(() => setCalm(true), CALM_AFTER);
		return () => {
			clearTimeout(t);
			setCalm(false);
		};
	}, [running, touched]);
	const wake = () => {
		setCalm(false);
		setTouched((n) => n + 1);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "ui-timer",
		"data-calm": calm || void 0,
		"data-running": running || void 0,
		onPointerDown: wake,
		onFocus: wake,
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "ui-timer-fill",
				style: { "--part": part },
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ jsx(ModeBar, {
				onClose,
				trail,
				children: context
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "ui-timer-middle",
				children: [
					/* @__PURE__ */ jsx("h2", {
						className: "ui-timer-title",
						children: title
					}),
					/* @__PURE__ */ jsx("p", {
						role: "timer",
						className: "ui-timer-time",
						"data-long": text.length > 5 || void 0,
						"data-over": over || void 0,
						children: text
					}),
					/* @__PURE__ */ jsx("p", {
						className: "ui-timer-line",
						children: !running ? "Paused" : line !== void 0 ? line : over ? `${clockText(total)} are over` : total !== void 0 ? `of ${clockText(total)}` : usual ? `Usually ${clockText(usual)}` : "Counting up"
					}),
					children
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "ui-timer-controls",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "ui-timer-buttons",
					children: [
						onAdd ? /* @__PURE__ */ jsx(Button, {
							className: "ui-timer-side",
							onClick: onAdd,
							children: "+5 min"
						}) : /* @__PURE__ */ jsx("span", { className: "ui-timer-side" }),
						/* @__PURE__ */ jsx(IconButton, {
							className: "ui-timer-main",
							variant: "filled",
							icon: running ? "pause" : "play",
							label: running ? "Pause" : "Resume",
							onClick: onToggle
						}),
						/* @__PURE__ */ jsx(Button, {
							className: "ui-timer-side",
							onClick: onDone,
							children: doneLabel
						})
					]
				}), note && /* @__PURE__ */ jsx("p", {
					className: "ui-timer-note",
					children: note
				})]
			})
		]
	});
}
// src/components/Backup.tsx
var MINUTE = 6e4;
/**
* The quiet reminder at the very end of an app's first page. It is only there when a backup is due, and gone at once after one.
* `count` and `words` say what a backup would save: "23 new entries".
*/
function BackupLine({ count = 0, words, busy = false, onBackUp, onHide, className = "", ...state }) {
	const now = useNow(MINUTE);
	if (!backupDue(state, now)) return null;
	return /* @__PURE__ */ jsxs("section", {
		className: `ui-backup ${className}`,
		"aria-label": "Backup reminder",
		children: [
			/* @__PURE__ */ jsx(Icon, {
				name: "save",
				size: 16
			}),
			/* @__PURE__ */ jsx("p", { children: backupText({
				last: state.last,
				count,
				words
			}, now).split(" · ").map((part, i) => /* @__PURE__ */ jsxs("span", { children: [i > 0 && /* @__PURE__ */ jsx("i", { children: " · " }), part] }, part)) }),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				className: "ui-backup-do",
				disabled: busy,
				onClick: onBackUp,
				children: "Back up"
			}),
			/* @__PURE__ */ jsx(IconButton, {
				icon: "close",
				size: 20,
				label: "Not now",
				onClick: onHide
			})
		]
	});
}
/** Real risk right now, so it stands at the top, unlike the reminder. */
function StorageBanner({ state, onBackUp, onClose }) {
	return /* @__PURE__ */ jsx(Banner, {
		compact: true,
		icon: "alert",
		onClose,
		action: /* @__PURE__ */ jsx(Button, {
			size: "m",
			onClick: onBackUp,
			children: "Back up"
		}),
		children: state === "almost-full" ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("b", { children: "Storage is almost full." }), " Make a backup and free some space on your phone."] }) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("b", { children: "Your phone may clear this data" }), " when space runs low. Add the app to the Home Screen and make backups."] })
	});
}
/** Backup in Settings: the same rows in the same order in every app. */
function BackupSettings({ backUp, busy, onRestore, last, every, onEvery, footer, icons = true, children }) {
	const now = useNow(MINUTE), [asking, setAsking] = useState(false);
	const lead = (name) => icons ? { lead: /* @__PURE__ */ jsx(Icon, { name }) } : {};
	return /* @__PURE__ */ jsxs(Section, {
		title: "Backup",
		footer: /* @__PURE__ */ jsxs(Fragment, { children: ["Everything is stored on this device only. A backup keeps it safe, or moves it to another device. ", footer] }),
		children: [
			/* @__PURE__ */ jsxs(Group, {
				leading: icons,
				children: [
					backUp.map(({ label = "Back up now", run }, i) => /* @__PURE__ */ jsx(Row, {
						as: "button",
						...lead("save"),
						title: label,
						disabled: !!busy,
						onClick: run,
						...busy && i === 0 ? { trail: /* @__PURE__ */ jsx("span", {
							role: "status",
							className: "ui-row-value text-footnote",
							children: busy
						}) } : {}
					}, label)),
					/* @__PURE__ */ jsx(Row, {
						as: "button",
						...lead("open"),
						title: "Restore a backup",
						subtitle: "Replaces everything on this device",
						onClick: onRestore
					}),
					/* @__PURE__ */ jsx(Row, {
						...lead("check"),
						title: "Last backup",
						value: backupDay(last, now)
					}),
					/* @__PURE__ */ jsx(Row, {
						as: "button",
						...lead("clock"),
						title: "Remind me after",
						value: remindText(every),
						"aria-haspopup": "dialog",
						onClick: () => setAsking(true),
						chevron: true
					})
				]
			}),
			children,
			/* @__PURE__ */ jsx(ActionSheet, {
				open: asking,
				onClose: () => setAsking(false),
				title: "Remind me after",
				note: "A quiet line at the end of the first page, when something changed since the last backup.",
				actions: REMIND_AFTER.map((days) => ({
					label: remindText(days),
					selected: days === every,
					onPress: () => onEvery(days)
				}))
			})
		]
	});
}
// src/components/Areas.tsx
/** What stands in front of an area: the icon of a life area, or a dot for one of my own. */
var AreaMark = ({ life, colour }) => {
	const shared = lifeArea(life);
	return shared ? /* @__PURE__ */ jsx("span", {
		className: "ui-area-mark",
		style: { color: areaVar(shared.colour) },
		children: /* @__PURE__ */ jsx(Icon, {
			name: shared.key,
			size: 24
		})
	}) : /* @__PURE__ */ jsx(Dot, { ...colour ? { colour } : {} });
};
/** The eight life areas, each with its switch. On means it exists in this app. `uses`: what uses it, in words. */
function LifeAreaList({ on, onToggle, uses }) {
	return /* @__PURE__ */ jsx(Group, {
		as: "ul",
		leading: true,
		children: LIFE_AREAS.map((a) => {
			const used = on.has(a.key) ? uses?.(a.key) : "";
			return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Row, {
				lead: /* @__PURE__ */ jsx(AreaMark, { life: a.key }),
				title: a.name,
				...used ? { subtitle: used } : {},
				trail: /* @__PURE__ */ jsx(Toggle, {
					label: a.name,
					checked: on.has(a.key),
					onChange: (to) => onToggle(a.key, to)
				})
			}) }, a.key);
		})
	});
}
/** Where everything goes when an area is turned off or deleted. For inside a sheet. `none`: it may also go nowhere. */
function MoveTo({ name, uses, areas, onPick, onCancel, none }) {
	const [busy, setBusy] = useState(false);
	const pick = async (id) => {
		setBusy(true);
		try {
			await onPick(id);
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "ui-areas",
		inert: busy,
		"aria-busy": busy || void 0,
		children: [
			/* @__PURE__ */ jsxs("p", {
				className: "text-secondary",
				children: [
					uses,
					" in ",
					name,
					". ",
					areas.length || none ? "Where should that go?" : "There is no other area for that yet. Turn one on first."
				]
			}),
			(areas.length > 0 || none) && /* @__PURE__ */ jsxs(Group, {
				leading: true,
				children: [areas.map((a) => /* @__PURE__ */ jsx(Row, {
					as: "button",
					lead: /* @__PURE__ */ jsx(AreaMark, {
						life: a.life,
						...a.colour ? { colour: a.colour } : {}
					}),
					title: a.name,
					onClick: () => void pick(a.id)
				}, a.id)), none && /* @__PURE__ */ jsx(Row, {
					as: "button",
					lead: /* @__PURE__ */ jsx(Icon, { name: "minus" }),
					title: none,
					onClick: () => void pick(null)
				})]
			}),
			/* @__PURE__ */ jsx(Button, {
				block: true,
				loading: busy,
				onClick: onCancel,
				children: busy ? "Moving" : "Cancel"
			})
		]
	});
}
var things = (n) => n === 1 ? "1 thing moves" : `${n.toLocaleString("en-US")} things move`;
/**
* One question per area of my own: which life area does it belong to? Then one page that says what will move. Nothing changes before
* its button. For inside a sheet, and only when there is something to match.
*/
function MatchAreas({ own, onMatch, onClose }) {
	const [areas] = useState(own), [at, setAt] = useState(0);
	const [picks, setPicks] = useState({}), [busy, setBusy] = useState(false);
	const area = areas[at];
	if (area) {
		const same = lifeAreaNamed(area.name)?.key, chosen = area.id in picks ? picks[area.id] : void 0;
		const pick = (key) => {
			setPicks((p) => ({
				...p,
				[area.id]: key
			}));
			setAt(at + 1);
		};
		return /* @__PURE__ */ jsxs("div", {
			className: "ui-areas",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "ui-areas-head",
					children: [
						/* @__PURE__ */ jsxs("p", {
							className: "text-footnote text-secondary",
							children: [
								at + 1,
								" of ",
								areas.length
							]
						}),
						/* @__PURE__ */ jsxs("h3", {
							className: "ui-areas-name",
							children: [area.mark ?? /* @__PURE__ */ jsx(AreaMark, { ...area.colour ? { colour: area.colour } : {} }), area.name]
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "text-secondary",
							children: [area.uses || "Nothing uses it", ". Which life area does it belong to?"]
						})
					]
				}),
				/* @__PURE__ */ jsx("div", {
					role: "group",
					"aria-label": `Life area for ${area.name}`,
					className: "ui-areas-grid",
					children: LIFE_AREAS.map((l) => /* @__PURE__ */ jsxs("button", {
						type: "button",
						className: "ui-area-tile",
						"aria-pressed": chosen === l.key,
						"data-same": chosen === void 0 && same === l.key || void 0,
						onClick: () => pick(l.key),
						children: [/* @__PURE__ */ jsx(AreaMark, { life: l.key }), l.name]
					}, l.key))
				}),
				/* @__PURE__ */ jsx(Button, {
					block: true,
					...chosen === null ? { "aria-pressed": true } : {},
					onClick: () => pick(null),
					children: "Keep as my own"
				}),
				at > 0 ? /* @__PURE__ */ jsx(Button, {
					block: true,
					variant: "plain",
					onClick: () => setAt(at - 1),
					children: "Back"
				}) : /* @__PURE__ */ jsx(Button, {
					block: true,
					variant: "plain",
					onClick: onClose,
					children: "Not now"
				})
			]
		});
	}
	const merge = async (matches) => {
		setBusy(true);
		try {
			await onMatch(matches);
		} finally {
			setBusy(false);
		}
	};
	const moves = areas.flatMap((a) => {
		const key = picks[a.id];
		return key ? [{
			area: a,
			life: lifeArea(key)
		}] : [];
	}), kept = areas.filter((a) => !picks[a.id]), total = moves.reduce((n, m) => n + m.area.count, 0);
	return /* @__PURE__ */ jsxs("div", {
		className: "ui-areas",
		children: [moves.length ? /* @__PURE__ */ jsxs(Fragment, { children: [
			/* @__PURE__ */ jsxs("p", {
				className: "text-secondary",
				children: [
					things(total),
					". ",
					moves.length === 1 ? "The old area goes" : `The ${moves.length} old areas go`,
					" to the archive. Nothing is deleted."
				]
			}),
			/* @__PURE__ */ jsx(Group, {
				as: "ul",
				leading: true,
				children: moves.map(({ area: a, life }) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Row, {
					lead: /* @__PURE__ */ jsx(AreaMark, { life: life.key }),
					title: /* @__PURE__ */ jsxs(Fragment, { children: [
						a.name,
						" ",
						/* @__PURE__ */ jsx("span", {
							className: "text-secondary",
							children: "to"
						}),
						" ",
						life.name
					] }),
					subtitle: a.uses || "Nothing uses it"
				}) }, a.id))
			}),
			kept.length > 0 && /* @__PURE__ */ jsxs("p", {
				className: "text-footnote text-secondary",
				children: [
					"Stays your own: ",
					kept.map((a) => a.name).join(", "),
					"."
				]
			}),
			/* @__PURE__ */ jsx(Button, {
				block: true,
				variant: "primary",
				loading: busy,
				onClick: () => void merge(moves.map((m) => ({
					id: m.area.id,
					key: m.life.key
				}))),
				children: moves.length === 1 ? `Merge ${moves[0].area.name}` : `Merge ${moves.length} areas`
			})
		] }) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("p", {
			className: "text-secondary",
			children: "Everything stays your own. You can come back to this any time."
		}), /* @__PURE__ */ jsx(Button, {
			block: true,
			variant: "primary",
			onClick: onClose,
			children: "Done"
		})] }), /* @__PURE__ */ jsx(Button, {
			block: true,
			variant: "plain",
			disabled: busy,
			onClick: () => setAt(areas.length - 1),
			children: "Back"
		})]
	});
}
// src/components/Crash.tsx
/**
* Reads every part of an app's data on its own, so that one broken part doesn't take the others with it.
* Fails only when nothing at all can be read.
*/
async function readWhatWorks(names, read) {
	const got = await Promise.allSettled(names.map((name) => read(name)));
	const lost = names.filter((_, i) => got[i].status === "rejected");
	if (names.length && lost.length === names.length) throw got[0].reason;
	return {
		data: Object.fromEntries(names.map((name, i) => {
			const g = got[i];
			return [name, g.status === "fulfilled" ? g.value : []];
		})),
		lost
	};
}
/** Instead of a white page: what happened, a way back, and a way to my data. */
function CrashScreen({ detail, onReload, onBackUp }) {
	const [state, setState] = useState("idle");
	const save = async () => {
		setState("busy");
		try {
			const lost = await onBackUp();
			setState(lost ? { lost } : "idle");
		} catch {
			setState("failed");
		}
	};
	return /* @__PURE__ */ jsxs("main", {
		className: "ui-crash",
		children: [
			/* @__PURE__ */ jsx("h1", {
				className: "text-title1",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-2 text-secondary",
				children: "What you saved is still on this phone. Reloading usually helps."
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-8 grid gap-2",
				children: [/* @__PURE__ */ jsx(Button, {
					block: true,
					variant: "primary",
					onClick: onReload,
					children: "Reload"
				}), /* @__PURE__ */ jsx(Button, {
					block: true,
					icon: "save",
					loading: state === "busy",
					onClick: () => void save(),
					children: "Download a backup"
				})]
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-3 min-h-[2lh] text-footnote text-secondary",
				role: "status",
				children: state === "failed" ? "That didn’t work. Reload first, then try again." : typeof state === "object" && (state.lost.length ? `Made, without the parts that can’t be read: ${state.lost.join(", ")}.` : "The backup was made.")
			}),
			detail && /* @__PURE__ */ jsxs("details", {
				className: "ui-crash-detail",
				children: [/* @__PURE__ */ jsx("summary", { children: "What happened" }), /* @__PURE__ */ jsx("p", { children: detail })]
			})
		]
	});
}
/** The app was updated while it was open, so a screen's file is gone from the server: the new version has it. */
var isStaleFile = (e) => /dynamically imported module|Importing a module script failed|module script/i.test(e.message);
/** Around a whole app. `app`: its short name, to tell its reloads from those of the others. */
var CrashBoundary = class extends Component {
	state = { error: null };
	static getDerivedStateFromError(error) {
		return { error: error instanceof Error ? error : new Error(String(error)) };
	}
	componentDidCatch(error) {
		const key = `${this.props.app}-reload`, last = Number(sessionStorage.getItem(key) ?? 0);
		if (!isStaleFile(error) || !navigator.onLine || Date.now() - last < 3e4) return;
		sessionStorage.setItem(key, String(Date.now()));
		location.reload();
	}
	render() {
		const { error } = this.state;
		return error ? /* @__PURE__ */ jsx(CrashScreen, {
			detail: error.message,
			onReload: () => location.assign("/"),
			onBackUp: this.props.onBackUp
		}) : this.props.children;
	}
};
// src/components/More.tsx
var KEY = "arsenal-more-";
var was = (id) => {
	try {
		return localStorage.getItem(KEY + id) === "open";
	} catch {
		return false;
	}
};
/**
* The rest of a form, behind one row. Closed at first; after that it is as I left it, for every form with this `id`.
* `hint` names what is inside, best of all what is filled in there.
*/
function More({ id, label = "More", hint, children }) {
	const [open, setOpen] = useState(() => was(id)), box = useId();
	const turn = () => {
		setOpen(!open);
		try {
			localStorage.setItem(KEY + id, open ? "closed" : "open");
		} catch {}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "ui-more",
		"data-open": open,
		children: [/* @__PURE__ */ jsxs("button", {
			type: "button",
			className: "ui-more-button",
			"aria-expanded": open,
			"aria-controls": box,
			onClick: turn,
			children: [/* @__PURE__ */ jsxs("span", {
				className: "ui-more-text",
				children: [/* @__PURE__ */ jsx("span", { children: label }), hint && !open && /* @__PURE__ */ jsx("span", {
					className: "ui-more-hint",
					children: hint
				})]
			}), /* @__PURE__ */ jsx(Icon, { name: open ? "up" : "down" })]
		}), /* @__PURE__ */ jsx("div", {
			id: box,
			hidden: !open,
			children: open && children
		})]
	});
}
// src/keyboard.ts
var MIN_KEYBOARD = 120;
/**
* iPhone puts the keyboard over the page without making it smaller, and slides the page up behind it. Only
* the visual viewport tells what is still visible. Null without a keyboard, and while zoomed in.
*/
function freeArea() {
	const view = window.visualViewport;
	if (!view || Math.abs(view.scale - 1) > .01 || window.innerHeight - view.height < MIN_KEYBOARD) return null;
	return `${Math.max(0, Math.round(view.offsetTop))} ${Math.round(view.height)}`;
}
function subscribe(changed) {
	const view = window.visualViewport;
	view?.addEventListener("resize", changed);
	view?.addEventListener("scroll", changed);
	return () => {
		view?.removeEventListener("resize", changed);
		view?.removeEventListener("scroll", changed);
	};
}
/** What is left of the screen while the keyboard is open, else null. */
function useKeyboardArea() {
	const area = useSyncExternalStore(subscribe, freeArea);
	if (area === null) return null;
	const [top, height] = area.split(" ").map(Number);
	return {
		top,
		height
	};
}
// src/components/Guide.tsx
/**
* The state of one guided flow. Every change goes into the draft, so leaving loses nothing. `start` gives the fields of a new one.
* `first`: where it opens without a draft; `steps` for short flows.
*/
function useGuide({ store, start, first = "start" }) {
	const [fresh] = useState(start), [waiting, setWaiting] = useState(() => store.read());
	const [now, setNow] = useState({
		place: waiting ? "start" : first,
		at: null,
		fields: fresh,
		text: ""
	});
	const touched = now.text.trim() !== "" || JSON.stringify(now.fields) !== JSON.stringify(fresh);
	const done = useRef(false);
	useEffect(() => {
		if (waiting || done.current) return;
		if (touched) store.write(now);
		else if (store.read()) store.clear();
	}, [
		now,
		touched,
		waiting,
		store
	]);
	return {
		...now,
		waiting,
		touched,
		first,
		set: (next) => setNow((n) => ({
			...n,
			fields: typeof next === "function" ? next(n.fields) : {
				...n.fields,
				...next
			}
		})),
		setText: (text) => setNow((n) => ({
			...n,
			text
		})),
		go: (place, at) => setNow((n) => ({
			...n,
			place,
			at: at === void 0 ? n.at : at
		})),
		put: (next) => setNow((n) => ({
			...n,
			...next
		})),
		resume: () => {
			if (waiting) {
				const { place, at, fields, text } = waiting;
				setNow({
					place: place === "start" || place === "templates" ? "steps" : place,
					at,
					fields,
					text
				});
				setWaiting(null);
			}
		},
		startOver: () => {
			store.clear();
			setWaiting(null);
			setNow({
				place: first,
				at: null,
				fields: fresh,
				text: ""
			});
		},
		finish: () => {
			done.current = true;
			store.clear();
		}
	};
}
var count = (text) => text.split("\n").filter((l) => l.trim()).length;
/** More than a name and an area: worth a question before it is thrown away. */
var much = (d) => JSON.stringify(d.fields).length > 800 || d.text.length > 300;
/** The inside of a `Mode` for adding something step by step, from a template or from a text. See GUIDE.md. */
function Guide({ guide, title, intro, steps, onClose, onSave, about, templatesTitle = "Start from a template", templatesSub = "A plan to change as you like", starters = [], mine = [], paste, onEditor, saveLabel = "Save" }) {
	const { place } = guide, [told, setTold] = useState(null), [saving, setSaving] = useState(false), [checked, setChecked] = useState(null), [line, setLine] = useState(null);
	const free = useKeyboardArea();
	const index = Math.max(0, steps.findIndex((s) => s.key === guide.at)), step = steps[index], last = index === steps.length - 1;
	const templates = starters.length + mine.length > 0;
	const result = place === "check" && paste ? checked ?? {
		fields: guide.fields,
		errors: []
	} : null;
	const resume = () => {
		const draft = guide.waiting;
		if (draft?.place === "check" && paste) setChecked({
			...paste.check(draft.text, draft.fields),
			fields: draft.fields
		});
		guide.resume();
	};
	const before = steps.findLastIndex((s, i) => i < index && !s.skip), after = steps.findIndex((s, i) => i > index && !s.skip);
	const toStep = (i) => {
		setTold(null);
		guide.go("steps", steps[i].key);
	};
	/** Forward up to the first step where something is missing. */
	const jump = (to) => {
		const stop = steps.findIndex((s, i) => i >= index && i < to && s.missing && !s.skip);
		if (stop < 0) return toStep(to);
		toStep(stop);
		setTold(steps[stop].missing);
	};
	const back = () => {
		setTold(null);
		if (place === "check") {
			setChecked(null);
			guide.go("paste");
		} else if (place === "steps" && before >= 0) toStep(before);
		else guide.go("start");
	};
	const save = async () => {
		const open = place === "check" ? paste?.missing : steps.find((s) => s.missing)?.missing;
		if (open) {
			if (place === "steps") jump(steps.length - 1);
			else setTold(open);
			return;
		}
		setSaving(true);
		const ok = await onSave().catch(() => false);
		setSaving(false);
		if (ok) guide.finish();
	};
	const check = () => {
		if (!paste) return;
		if (!guide.text.trim()) {
			setTold("Paste the text first.");
			return;
		}
		const found = paste.check(guide.text, guide.fields);
		setTold(null);
		setChecked(found);
		guide.put({
			place: "check",
			...found.fields ? { fields: found.fields } : {}
		});
	};
	const stepByStep = () => {
		const open = steps.findIndex((s) => s.missing);
		setChecked(null);
		toStep(open < 0 ? 0 : open);
	};
	const canGoBack = place !== "start" && !(guide.first === "steps" && place === "steps" && index === 0 && !templates && !paste);
	const page = free ? {
		position: "absolute",
		insetInline: 0,
		top: free.top,
		height: free.height,
		paddingBottom: 8
	} : void 0;
	return /* @__PURE__ */ jsxs("div", {
		className: "ui-mode-page ui-guide",
		style: page,
		"data-place": place,
		children: [
			/* @__PURE__ */ jsxs("header", {
				className: "ui-guide-bar",
				children: [
					/* @__PURE__ */ jsx(IconButton, {
						icon: "down",
						label: "Close, keep a draft",
						onClick: onClose
					}),
					/* @__PURE__ */ jsx("p", {
						className: "ui-guide-name",
						children: title
					}),
					onEditor && /* @__PURE__ */ jsx(Button, {
						variant: "plain",
						size: "m",
						onClick: onEditor,
						children: "Open editor"
					})
				]
			}),
			place === "steps" && steps.length > 1 && /* @__PURE__ */ jsx(GuideProgress, {
				steps,
				index,
				onStep: jump
			}),
			place === "start" && /* @__PURE__ */ jsx(Start, {
				guide,
				title,
				intro,
				about,
				templates: templates ? {
					title: templatesTitle,
					sub: templatesSub
				} : null,
				paste,
				onSteps: () => toStep(index),
				onResume: resume
			}),
			place === "templates" && /* @__PURE__ */ jsx(Screen, {
				id: "templates",
				title: templatesTitle,
				hint: "It fills in the steps. You can change everything before it is saved.",
				children: /* @__PURE__ */ jsx(Templates, {
					starters,
					mine
				})
			}),
			place === "paste" && paste && /* @__PURE__ */ jsx(Paste, {
				guide,
				paste,
				line,
				onLine: () => setLine(null)
			}),
			result && paste && /* @__PURE__ */ jsxs(Screen, {
				id: "check",
				title: result.errors.length ? "Some lines can’t be read" : "Check it before you save",
				hint: result.errors.length ? result.fields ? "Everything else is below. Fix the lines in the text, or go on step by step." : "Fix the lines in the text, then check again." : "Nothing is saved yet.",
				children: [
					/* @__PURE__ */ jsx(Lines, {
						title: "Fix these first",
						icon: "alert",
						tone: "danger",
						list: result.errors,
						onShow: (n) => {
							setLine(n);
							setChecked(null);
							guide.go("paste");
						}
					}),
					result.fields && paste.questions,
					/* @__PURE__ */ jsx(Lines, {
						title: "Worth a look",
						icon: "info",
						list: result.notes ?? [],
						onShow: (n) => {
							setLine(n);
							setChecked(null);
							guide.go("paste");
						}
					}),
					result.fields && paste.preview
				]
			}),
			place === "steps" && /* @__PURE__ */ jsx(Screen, {
				id: step.key,
				eyebrow: step.eyebrow,
				title: step.title,
				hint: step.hint,
				children: step.body
			}),
			place !== "start" && /* @__PURE__ */ jsxs("footer", {
				className: "ui-guide-foot",
				children: [
					told && (place !== "steps" || step.missing) && /* @__PURE__ */ jsx(InlineError, { children: place === "steps" ? step.missing : told }),
					result && !result.errors.length && /* @__PURE__ */ jsx(Button, {
						block: true,
						variant: "primary",
						loading: saving,
						onClick: () => void save(),
						children: saveLabel
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "ui-guide-buttons",
						children: [
							canGoBack && /* @__PURE__ */ jsx(Button, {
								onClick: back,
								className: "ui-guide-back",
								children: "Back"
							}),
							place === "paste" && /* @__PURE__ */ jsx(Button, {
								variant: "primary",
								onClick: check,
								children: "Check"
							}),
							result?.fields && /* @__PURE__ */ jsx(Button, {
								variant: result.errors.length ? "primary" : "secondary",
								onClick: stepByStep,
								children: "Continue step by step"
							}),
							place === "steps" && (last ? /* @__PURE__ */ jsx(Button, {
								variant: "primary",
								loading: saving,
								onClick: () => void save(),
								children: saveLabel
							}) : /* @__PURE__ */ jsx(Button, {
								variant: "primary",
								onClick: () => jump(after),
								children: step.next ?? "Next"
							}))
						]
					})
				]
			})
		]
	});
}
/** What a screen of a flow looks like: the question, then what there is to fill in. */
function Screen({ id, eyebrow, title, hint, children }) {
	const box = useRef(null), head = useRef(null);
	useLayoutEffect(() => {
		box.current?.scrollTo?.(0, 0);
		head.current?.focus({ preventScroll: true });
	}, [id]);
	useLayoutEffect(() => {
		const el = box.current;
		if (!el || typeof ResizeObserver === "undefined") return;
		const look = () => {
			el.dataset.still = String(el.scrollHeight <= el.clientHeight + 1);
		};
		const watch = new ResizeObserver(look);
		watch.observe(el);
		for (const child of el.children) watch.observe(child);
		look();
		return () => watch.disconnect();
	}, [id]);
	return /* @__PURE__ */ jsx("div", {
		ref: box,
		className: "ui-mode-scroll ui-guide-scroll",
		children: /* @__PURE__ */ jsxs("div", {
			className: "ui-guide-page",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "ui-guide-head",
				children: [
					eyebrow && /* @__PURE__ */ jsx("p", {
						className: "ui-eyebrow",
						children: eyebrow
					}),
					/* @__PURE__ */ jsx("h1", {
						ref: head,
						tabIndex: -1,
						className: "ui-guide-title",
						children: title
					}),
					hint && /* @__PURE__ */ jsx("p", {
						className: "ui-guide-hint",
						children: hint
					})
				]
			}), children]
		})
	}, id);
}
/** One piece per step, and below it where I am and what comes next. */
function GuideProgress({ steps, index, onStep }) {
	const parts = [];
	steps.forEach((s, i) => {
		const p = parts.at(-1);
		if (p && p.name === s.name) p.to = i;
		else parts.push({
			name: s.name,
			from: i,
			to: i,
			skip: s.skip ?? false
		});
	});
	const now = parts.findIndex((p) => index <= p.to), next = parts.find((p, i) => i > now && !p.skip);
	return /* @__PURE__ */ jsxs("nav", {
		className: "ui-guide-progress",
		"aria-label": "Steps",
		children: [/* @__PURE__ */ jsx("ol", { children: parts.map((p, i) => {
			const done = i < now ? 1 : i > now ? 0 : (index - p.from + 1) / (p.to - p.from + 1);
			return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("button", {
				type: "button",
				"aria-label": `Step ${i + 1} of ${parts.length}: ${p.name}`,
				"aria-current": i === now ? "step" : void 0,
				disabled: p.skip,
				onClick: () => {
					if (i !== now) onStep(p.from);
				},
				children: /* @__PURE__ */ jsx("i", {
					style: { "--done": done },
					"data-state": i < now ? "past" : i === now ? "now" : "ahead"
				})
			}) }, p.from);
		}) }), /* @__PURE__ */ jsxs("p", {
			"aria-hidden": "true",
			children: [/* @__PURE__ */ jsx("strong", { children: parts[now].name }), /* @__PURE__ */ jsx("span", { children: next ? `Next: ${next.name}` : "Last step" })]
		})]
	});
}
function Door({ icon, title, sub, main = false, onPress }) {
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		className: "ui-guide-door",
		"data-main": main || void 0,
		onClick: onPress,
		children: [
			/* @__PURE__ */ jsx(Icon, {
				name: icon,
				size: 24
			}),
			/* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("strong", { children: title }), /* @__PURE__ */ jsx("span", { children: sub })] }),
			/* @__PURE__ */ jsx(Icon, { name: "forward" })
		]
	});
}
function Start({ guide, title, intro, about, templates, paste, onSteps, onResume }) {
	const [asking, setAsking] = useState(false), { waiting } = guide, over = () => {
		setAsking(false);
		guide.startOver();
	};
	const inside = waiting && [about?.(waiting), waiting.text.trim() && waiting.place === "paste" ? `${count(waiting.text)} lines of pasted text` : ""].filter(Boolean).join(" · ");
	return /* @__PURE__ */ jsxs("div", {
		className: "ui-guide-start",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "ui-guide-head",
			children: [/* @__PURE__ */ jsx("h1", {
				className: "ui-guide-title",
				children: title
			}), /* @__PURE__ */ jsx("p", {
				className: "ui-guide-hint",
				children: intro
			})]
		}), waiting ? /* @__PURE__ */ jsxs("div", {
			className: "ui-guide-doors",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "ui-guide-draft",
					children: [/* @__PURE__ */ jsx("strong", { children: inside || "Just begun" }), /* @__PURE__ */ jsxs("span", { children: ["Draft, last changed ", draftDay(waiting.savedAt)] })]
				}),
				/* @__PURE__ */ jsx(Button, {
					block: true,
					variant: "primary",
					onClick: onResume,
					children: "Continue"
				}),
				/* @__PURE__ */ jsx(Button, {
					block: true,
					onClick: () => {
						if (much(waiting)) setAsking(true);
						else over();
					},
					children: "Start over"
				}),
				/* @__PURE__ */ jsx(ConfirmDialog, {
					open: asking,
					title: "Start over?",
					message: "What you filled in so far is thrown away.",
					confirm: "Start over",
					onConfirm: over,
					onCancel: () => setAsking(false)
				})
			]
		}) : /* @__PURE__ */ jsxs("div", {
			className: "ui-guide-doors",
			children: [
				/* @__PURE__ */ jsx(Door, {
					main: true,
					icon: "list",
					title: "Step by step",
					sub: guide.touched ? "Go on where you were" : "One question at a time",
					onPress: onSteps
				}),
				templates && /* @__PURE__ */ jsx(Door, {
					icon: "template",
					title: templates.title,
					sub: templates.sub,
					onPress: () => guide.go("templates")
				}),
				paste && /* @__PURE__ */ jsx(Door, {
					icon: "paste",
					title: "Paste from Claude",
					sub: "Plan it in a chat, paste the answer",
					onPress: () => guide.go("paste")
				})
			]
		})]
	});
}
function Templates({ starters, mine }) {
	const list = (title, all, foot) => all.length > 0 && /* @__PURE__ */ jsx(Section, {
		title,
		footer: foot,
		className: "m-0!",
		children: /* @__PURE__ */ jsx(Group, { children: all.map((t) => /* @__PURE__ */ jsxs("div", {
			className: "ui-guide-template",
			children: [/* @__PURE__ */ jsx(Row, {
				as: "button",
				title: t.name,
				subtitle: t.sub,
				chevron: true,
				onClick: t.onPick
			}), t.onDelete && /* @__PURE__ */ jsx(IconButton, {
				icon: "trash",
				label: `Delete the template ${t.name}`,
				onClick: t.onDelete
			})]
		}, t.id)) })
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [list("My templates", mine), list("Starters", starters, "Starters are only a beginning. Change what doesn’t fit you.")] });
}
function Lines({ title, icon, tone, list, onShow }) {
	if (!list.length) return null;
	return /* @__PURE__ */ jsxs("section", {
		"aria-label": title,
		children: [
			/* @__PURE__ */ jsxs("h2", {
				className: "ui-guide-lines-title",
				"data-tone": tone,
				children: [/* @__PURE__ */ jsx(Icon, {
					name: icon,
					size: 16
				}), title]
			}),
			/* @__PURE__ */ jsx(Group, { children: list.slice(0, 50).map((m, i) => /* @__PURE__ */ jsxs("button", {
				type: "button",
				className: "ui-row ui-guide-line",
				onClick: () => onShow(m.line),
				children: [/* @__PURE__ */ jsxs("span", { children: ["Line ", m.line] }), /* @__PURE__ */ jsx("span", {
					className: "ui-row-text",
					children: m.text
				})]
			}, i)) }),
			list.length > 50 && /* @__PURE__ */ jsxs("p", {
				className: "ui-section-foot",
				children: [
					"And ",
					list.length - 50,
					" more."
				]
			})
		]
	});
}
function Paste({ guide, paste, line, onLine }) {
	const field = useRef(null), id = useId(), [copied, setCopied] = useState("no"), [cant, setCant] = useState(false);
	useEffect(() => {
		const el = field.current;
		if (line === null || !el) return;
		const lines = el.value.split("\n"), from = lines.slice(0, line - 1).join("\n").length + (line > 1 ? 1 : 0);
		el.focus({ preventScroll: true });
		el.setSelectionRange(from, from + (lines[line - 1]?.length ?? 0));
		el.scrollTop = Math.max(0, (line - 4) * parseFloat(getComputedStyle(el).lineHeight || "22"));
		onLine();
	}, [line, onLine]);
	useEffect(() => {
		if (copied !== "yes") return;
		const t = setTimeout(() => setCopied("no"), 2500);
		return () => clearTimeout(t);
	}, [copied]);
	const fromClipboard = async () => {
		try {
			const text = await navigator.clipboard.readText();
			if (text.trim()) {
				guide.setText(text);
				setCant(false);
			} else setCant(true);
		} catch {
			setCant(true);
		}
	};
	return /* @__PURE__ */ jsxs(Screen, {
		id: "paste",
		title: "Paste from Claude",
		hint: "Copy the prompt, plan it in a chat with Claude, then paste the answer here.",
		children: [
			/* @__PURE__ */ jsx(Button, {
				block: true,
				icon: copied === "yes" ? "check" : "copy",
				onClick: () => void copyText(paste.prompt).then((ok) => setCopied(ok ? "yes" : "failed")),
				children: copied === "yes" ? "Prompt copied" : "Copy prompt for Claude"
			}),
			copied === "failed" && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
				className: "ui-guide-hint mb-2!",
				children: "This phone doesn’t allow copying here. Select the text below and copy it."
			}), /* @__PURE__ */ jsx("textarea", {
				readOnly: true,
				className: "ui-guide-text",
				rows: 5,
				"aria-label": "Prompt for Claude",
				value: paste.prompt,
				onFocus: (e) => e.target.select()
			})] }),
			/* @__PURE__ */ jsxs("div", { children: [
				/* @__PURE__ */ jsxs("div", {
					className: "ui-guide-label",
					children: [/* @__PURE__ */ jsx("label", {
						className: "ui-label",
						htmlFor: id,
						children: paste.label
					}), guide.text ? /* @__PURE__ */ jsx(Button, {
						variant: "plain",
						size: "m",
						onClick: () => guide.setText(""),
						children: "Clear"
					}) : /* @__PURE__ */ jsx(Button, {
						variant: "plain",
						size: "m",
						icon: "paste",
						onClick: () => void fromClipboard(),
						children: "Paste"
					})]
				}),
				/* @__PURE__ */ jsx("textarea", {
					ref: field,
					id,
					className: "ui-guide-text",
					"data-big": "true",
					value: guide.text,
					placeholder: paste.placeholder,
					spellCheck: false,
					autoCapitalize: "off",
					autoCorrect: "off",
					autoComplete: "off",
					onChange: (e) => guide.setText(e.target.value)
				}),
				cant && /* @__PURE__ */ jsx("p", {
					className: "ui-section-foot",
					children: "Nothing to paste was found. Hold the field and choose Paste."
				})
			] })
		]
	});
}
/** A question in the preview, with its answers: an exercise that isn't known, a name that exists already, an area that is off. */
function GuideNotice({ title, children, choices, open: asked }) {
	const open = asked ?? (choices !== void 0 && choices.some((c) => c.selected !== void 0) && !choices.some((c) => c.selected));
	return /* @__PURE__ */ jsxs("div", {
		className: "ui-guide-notice",
		"data-open": open || void 0,
		children: [
			/* @__PURE__ */ jsx("p", { children: /* @__PURE__ */ jsx("strong", { children: title }) }),
			children && /* @__PURE__ */ jsx("div", {
				className: "ui-guide-hint",
				children
			}),
			choices && /* @__PURE__ */ jsx("div", {
				className: "ui-guide-choices",
				children: choices.map((c) => /* @__PURE__ */ jsx("button", {
					type: "button",
					className: "ui-chip",
					"aria-pressed": c.selected,
					onClick: c.onPress,
					children: c.label
				}, c.label))
			})
		]
	});
}
/** On the first tab of an empty app: one thing to begin with. `source` makes the flow grow out of its button. See `useSetUpCard`. */
function SetUpCard({ title, children, action, source, onPress, onDismiss }) {
	return /* @__PURE__ */ jsxs("section", {
		className: "ui-setup",
		"aria-label": title,
		children: [
			/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", { children: title }), /* @__PURE__ */ jsx(IconButton, {
				icon: "close",
				size: 20,
				label: "Dismiss",
				onClick: onDismiss
			})] }),
			/* @__PURE__ */ jsx("p", { children }),
			/* @__PURE__ */ jsx(Button, {
				variant: "primary",
				block: true,
				"data-mode-source": source,
				onClick: onPress,
				children: action
			})
		]
	});
}
// src/components/GuideParts.tsx
/** The questions every guided flow asks the same way: which area, and what to do with a name that exists already. */
var same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
/** The area with this name, if it is on. */
var areaNamed = (areas, name) => areas.find((a) => same(a.name, name));
/** What is shown for it. */
var areaPickedName = (areas, value) => !value ? "" : "name" in value ? lifeAreaNamed(value.name)?.name ?? value.name : areas.find((a) => a.id === value.id)?.name ?? "";
/** Tiles to choose an area from: those that are on, the life areas that are off, and one of my own. Nothing is switched on before the flow is saved. */
function AreaTiles({ areas, value, onChange, label = "Area" }) {
	const typed = value && "name" in value && !lifeAreaNamed(value.name) ? value.name : null, [typing, setTyping] = useState(typed !== null);
	const off = LIFE_AREAS.filter((l) => !areas.some((a) => a.life === l.key || !lifeArea(a.life) && same(a.name, l.name))), chosen = value && "name" in value ? lifeAreaNamed(value.name) : void 0;
	const pick = (to) => {
		setTyping(false);
		onChange(to);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "ui-areas",
		children: [areas.length > 0 && /* @__PURE__ */ jsx("div", {
			role: "group",
			"aria-label": label,
			className: "ui-areas-grid",
			children: areas.map((a) => /* @__PURE__ */ jsxs("button", {
				type: "button",
				className: "ui-area-tile",
				"aria-pressed": !typing && value !== null && "id" in value && value.id === a.id,
				onClick: () => pick({ id: a.id }),
				children: [/* @__PURE__ */ jsx(AreaMark, {
					life: a.life,
					...a.colour ? { colour: a.colour } : {}
				}), /* @__PURE__ */ jsx("span", {
					className: "ui-area-tile-name",
					children: a.name
				})]
			}, a.id))
		}), /* @__PURE__ */ jsxs("div", { children: [
			off.length > 0 && /* @__PURE__ */ jsx("p", {
				className: "ui-label",
				children: areas.length ? "Not switched on yet" : "Life areas"
			}),
			/* @__PURE__ */ jsxs("div", {
				role: "group",
				"aria-label": "Not switched on yet",
				className: "ui-areas-grid",
				children: [off.map((l) => /* @__PURE__ */ jsxs("button", {
					type: "button",
					className: "ui-area-tile",
					"data-off": true,
					"aria-pressed": !typing && chosen?.key === l.key,
					onClick: () => pick({ name: l.name }),
					children: [/* @__PURE__ */ jsx(AreaMark, { life: l.key }), l.name]
				}, l.key)), /* @__PURE__ */ jsxs("button", {
					type: "button",
					className: "ui-area-tile",
					"data-off": true,
					"aria-pressed": typing,
					onClick: () => {
						setTyping(true);
						onChange(null);
					},
					children: [/* @__PURE__ */ jsx(Icon, {
						name: "plus",
						size: 24
					}), "Your own"]
				})]
			}),
			typing && /* @__PURE__ */ jsx("div", {
				className: "mt-3",
				children: /* @__PURE__ */ jsx(TextField, {
					label: "Name of the new area",
					value: typed ?? "",
					onChange: (e) => onChange(e.target.value.trim() ? { name: e.target.value } : null)
				})
			}),
			value && "name" in value && value.name.trim() && /* @__PURE__ */ jsxs("p", {
				className: "ui-section-foot",
				children: [chosen ? `${chosen.name} is switched on` : `“${value.name.trim()}” is created`, " when you save."]
			})
		] })]
	});
}
/**
* In the preview of a text: an area it names that is off or doesn't exist, or none at all. `ask` is the name from the text, null if
* it has none. Nothing is switched on or created without the answer.
*/
function AreaNotice({ ask, areas, value, onChange, what }) {
	const life = ask ? lifeAreaNamed(ask) : void 0, name = life?.name ?? ask;
	return /* @__PURE__ */ jsx(GuideNotice, {
		title: !name ? `Which area does ${what ? `“${what}”` : "it"} belong to?` : life ? `${name} is switched off` : `There is no area called “${name}”`,
		choices: [
			...name ? [{
				label: life ? "Switch it on" : "Create it",
				selected: value !== null && "name" in value,
				onPress: () => onChange({ name })
			}] : [],
			...areas.map((a) => ({
				label: name ? `Use ${a.name}` : a.name,
				selected: value !== null && "id" in value && value.id === a.id,
				onPress: () => onChange({ id: a.id })
			})),
			...!name ? LIFE_AREAS.filter((l) => !areas.some((a) => a.life === l.key)).map((l) => ({
				label: `Switch on ${l.name}`,
				selected: value !== null && "name" in value && value.name === l.name,
				onPress: () => onChange({ name: l.name })
			})) : []
		]
	});
}
/** A name that exists already: save a second one, or give it another name right here. Show it while `taken`; it stays while I'm typing. */
function NameNotice({ what, name, taken, accepted, onAccept, onName }) {
	const [renaming, setRenaming] = useState(false);
	if (!taken && !renaming) return null;
	return /* @__PURE__ */ jsx(GuideNotice, {
		open: taken && !accepted,
		title: taken ? `You already have a ${what} called “${name.trim()}”` : `It will be called “${name.trim()}”`,
		choices: [{
			label: "Save as a new one",
			selected: taken && accepted,
			onPress: () => {
				setRenaming(false);
				onAccept();
			}
		}, {
			label: "Change the name",
			selected: renaming,
			onPress: () => setRenaming(true)
		}],
		children: renaming && /* @__PURE__ */ jsxs("div", {
			className: "mt-2 flex items-end gap-2",
			children: [/* @__PURE__ */ jsx("div", {
				className: "min-w-0 flex-1",
				children: /* @__PURE__ */ jsx(TextField, {
					label: "Name",
					value: name,
					onChange: (e) => onName(e.target.value)
				})
			}), !taken && name.trim() && /* @__PURE__ */ jsx(Button, {
				onClick: () => setRenaming(false),
				children: "Done"
			})]
		})
	});
}
// src/components/RowList.tsx
var made = 0;
var nextId = () => `row-${Date.now().toString(36)}-${made += 1}`;
/** "- Kana", "2. Kana" and "• Kana" from a list somewhere else. */
var plain = (line) => line.replace(/^\s*(?:[-*•–]|\d+[.)])\s+/, "").trim();
/**
* A list to type: one thing per row, Return goes to the next one. There is always an empty row at the end; typing in it makes it
* a real one, so nothing has to be confirmed. An empty row goes when it is left. Several lines pasted at once become several rows.
*/
function RowList({ rows, onChange, create, name, placeholder, lead, trail, depth, under, arrange, sortable = true, clear = true, max = 1e400 }) {
	const box = useRef(null), [newId, setNewId] = useState(nextId);
	const focus = (index) => box.current?.querySelectorAll("input[data-row]")[index]?.focus();
	const type = (index, text) => {
		if (index < rows.length) return onChange(rows.map((r, i) => i === index ? {
			...r,
			text
		} : r));
		if (!text) return;
		onChange([...rows, create(text, newId)]);
		setNewId(nextId());
	};
	const paste = (index, text) => {
		const lines = text.split(/\r?\n/).map(plain).filter(Boolean).slice(0, max - rows.length + 1);
		const had = rows[index], first = had && !had.text.trim() ? {
			...had,
			text: lines[0]
		} : null;
		const more = (first ? lines.slice(1) : lines).map((l) => create(l, nextId()));
		onChange([
			...rows.slice(0, index),
			...first ? [first] : had ? [had] : [],
			...more,
			...rows.slice(index + 1)
		]);
	};
	const keys = (e, index) => {
		if (e.nativeEvent.isComposing) return;
		if (e.key === "Enter") {
			e.preventDefault();
			if (index < rows.length) focus(index + 1);
			else e.currentTarget.blur();
		}
		if (e.key === "Backspace" && !e.currentTarget.value && index > 0) {
			e.preventDefault();
			focus(index - 1);
			if (index < rows.length) onChange(rows.filter((_, i) => i !== index));
		}
	};
	const [lifted, setLifted] = useState(null);
	const branchOf = (index) => rows.slice(index + 1, index + 1 + (under?.(rows, index) ?? 0));
	const folded = new Set(lifted?.branch.map((r) => r.id));
	/** `others`: the order without the branch, which goes back in below its row. */
	const order = (others, was, branch) => {
		const at = others.findIndex((r) => r.id === was.id) + 1, next = [
			...others.slice(0, at - 1),
			was,
			...branch,
			...others.slice(at)
		];
		onChange(arrange ? arrange(next, was.id, was, branch.length) : next);
	};
	const move = (index, by) => {
		const row = rows[index], branch = branchOf(index), others = rows.filter((r) => !branch.includes(r)), to = index + by;
		if (to < 0 || to >= others.length) return;
		others.splice(to, 0, ...others.splice(index, 1));
		order(others, row, branch);
	};
	const real = rows.filter((r) => !folded.has(r.id)), shown = rows.length < max ? [...real, {
		id: newId,
		text: ""
	}] : real;
	return /* @__PURE__ */ jsx("div", {
		ref: box,
		className: "ui-rowlist",
		role: "group",
		"aria-label": `${name}s`,
		children: /* @__PURE__ */ jsx(Reorder.Group, {
			axis: "y",
			values: shown,
			onReorder: (next) => {
				if (lifted) order(next.filter((r) => r.id !== newId), lifted.was, lifted.branch);
			},
			as: "div",
			children: shown.map((row) => {
				const at = rows.findIndex((r) => r.id === row.id), real = at >= 0, i = real ? at : rows.length, item = row;
				return /* @__PURE__ */ jsxs(Line, {
					value: row,
					depth: real ? depth?.(item) ?? 0 : 0,
					grip: real && sortable && rows.length > 1 ? `Move ${row.text || `${name} ${i + 1}`}` : null,
					onMove: (by) => move(i, by),
					onLift: () => setLifted({
						was: item,
						branch: branchOf(i)
					}),
					onDrop: () => setLifted(null),
					children: [
						real ? lead?.(item, i) : lead && /* @__PURE__ */ jsx("span", {
							className: "ui-rowlist-gap",
							children: /* @__PURE__ */ jsx(Icon, { name: "plus" })
						}),
						/* @__PURE__ */ jsx("input", {
							"data-row": true,
							className: "ui-rowlist-input",
							"aria-label": real ? `${name} ${i + 1}` : `Add: ${name}`,
							value: row.text,
							placeholder: placeholder(i),
							autoComplete: "off",
							enterKeyHint: real ? "next" : "done",
							onChange: (e) => type(i, e.target.value),
							onKeyDown: (e) => keys(e, i),
							onBlur: () => {
								if (real && !row.text.trim()) onChange(rows.filter((r) => r.id !== row.id));
							},
							onPaste: (e) => {
								const text = e.clipboardData.getData("text");
								if (/\n\s*\S/.test(text.trim())) {
									e.preventDefault();
									paste(i, text);
								}
							}
						}),
						real && trail?.(item, i),
						real && clear && /* @__PURE__ */ jsx("button", {
							type: "button",
							className: "ui-rowlist-clear",
							"aria-label": `Remove ${row.text || `${name} ${i + 1}`}`,
							onPointerDown: (e) => e.preventDefault(),
							onClick: () => {
								focus(i + 1);
								onChange(rows.filter((r) => r.id !== row.id));
							},
							children: /* @__PURE__ */ jsx(Icon, { name: "close" })
						})
					]
				}, row.id);
			})
		})
	});
}
function Line({ value, depth, grip, onMove, onLift, onDrop, children }) {
	const drag = useDragControls(), [lifted, setLifted] = useState(false);
	return /* @__PURE__ */ jsxs(Reorder.Item, {
		as: "div",
		value,
		dragListener: false,
		dragControls: drag,
		"data-lifted": lifted || void 0,
		onDragStart: () => {
			setLifted(true);
			onLift();
		},
		onDragEnd: () => {
			setLifted(false);
			onDrop();
		},
		className: "ui-rowlist-row",
		style: { paddingLeft: 4 + Math.min(depth, 5) * 20 },
		layout: "position",
		children: [children, grip && /* @__PURE__ */ jsx("button", {
			type: "button",
			className: "ui-rowlist-grip",
			"data-no-drag": true,
			"aria-label": grip,
			"aria-roledescription": "Drag, or use the arrow keys",
			onPointerDown: (e) => {
				e.preventDefault();
				drag.start(e);
			},
			onKeyDown: (e) => {
				const by = {
					ArrowUp: -1,
					ArrowDown: 1
				}[e.key];
				if (by) {
					e.preventDefault();
					onMove(by);
				}
			},
			children: /* @__PURE__ */ jsx(Icon, { name: "grip" })
		})]
	});
}
export { ACCENT_HUES, APPS, AREA_COLOURS, ActionSheet, Amount, AreaMark, AreaNotice, AreaTiles, BackupLine, BackupSettings, Banner, BarChart, BigNumber, Button, Check, Chip, ChipRow, ConfirmDialog, CrashBoundary, CrashScreen, DayHours, DayLine, Dock, Dot, EmptyState, FINGER, FloatingAction, Group, Guide, GuideNotice, HOLD_MS, HoldMenu, ICON_NAMES, ICON_STROKE, Icon, IconButton, InlineError, LIFE_AREAS, LargeHeader, LifeAreaList, LineChart, LineKey, MatchAreas, Mode, ModeBar, More, MoveTo, NameNotice, NowHero, NowMark, NumberField, Pager, PagerDots, Peek, PeekItem, Progress, PullUp, REMIND_AFTER, REMIND_DEFAULT, Ring, Row, RowList, SOFT, SearchField, Section, Segmented, SetUpCard, Sheet, Sparkline, Stat, StepProgress, Stepper, StorageBanner, SwipeRow, TIMER_NOTE, TRACK, Tab, TabBar, TextField, Timeline, TimelineGap, TimelineItem, TimelineNow, TimerScreen, ToastHost, Toggle, Toolbar, UpdatePrompt, Wordmark, accent, areaNamed, areaPickedName, areaVar, atRest, backupDay, backupDue, backupText, clockText, closes, colours, copyText, cutAt, dayScale, draftDay, draftStore, elapsed, fitTitle, fitView, flight, fonts, forget, formatNumber, gather, heightOf, hitArea, hourLabels, hourText, hourTicks, iconSizes, intent, jumped, keepFocus, keepInside, leftToGo, lifeArea, lifeAreaNamed, lookAt, markAt, motion, nowEdge, pageAt, parseNumber, pastedLines, pauseClock, placeNames, radius, ranges, readWhatWorks, remaining, remindText, resumeClock, roll, rubber, rubberZoom, soft, soften, space, startClock, stopFor, textWidth, ticks, toast, type, unrubber, useCamera, useDraft, useGuide, useKept, useNow, useResume, useSetUpCard, useWakeLock, usesText, widestGap, widthOf, zoomAbout };
