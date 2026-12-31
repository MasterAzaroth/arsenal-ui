/** Where things lie on the line of a day, in minutes and in pixels. No drawing here, so all of it can be tested. */

/** Minutes after midnight, from and to. */
export interface Stretch { start: number; end: number }

export interface DayScale {
  pieces: Stretch[];
  /** 0 is the left end, 1 the right one. What lies in a fold is in its middle, what lies outside is at the end. */
  at: (minute: number) => number;
  /** The other way round, for a finger on the line. */
  minuteAt: (place: number) => number;
}

/** So wide is a night that lies between two pieces, in minutes of the line. */
const FOLD = 24;

/**
 * The line from getting up to going to bed. Most days are one piece. Someone who is up until 02:00 has two on each date:
 * the end of the night before, then the day. The hours asleep in between are folded.
 */
export function dayScale(pieces: Stretch[], fold = FOLD): DayScale {
  const list = [...pieces].filter(p => p.end > p.start).sort((a, b) => a.start - b.start);
  if (list.length === 0) list.push({ start: 0, end: 1440 });
  const total = list.reduce((sum, p) => sum + p.end - p.start, 0) + fold * (list.length - 1);
  const offsets = list.map((_, i) => list.slice(0, i).reduce((sum, p) => sum + p.end - p.start + fold, 0));
  const at = (minute: number) => {
    for (const [i, p] of list.entries()) {
      if (minute < p.start) return i === 0 ? 0 : (offsets[i]! - fold / 2) / total;
      if (minute <= p.end) return (offsets[i]! + minute - p.start) / total;
    }
    return 1;
  };
  const minuteAt = (place: number) => {
    const x = Math.min(1, Math.max(0, place)) * total;
    for (const [i, p] of list.entries()) {
      if (x < offsets[i]!) return p.start; // in the fold before it
      if (x <= offsets[i]! + p.end - p.start) return p.start + x - offsets[i]!;
    }
    return list.at(-1)!.end;
  };
  return { pieces: list, at, minuteAt };
}

/** Stretches cut at these minutes: where now is, or where a part of the day begins. */
export const cutAt = (stretches: Stretch[], cuts: number[]): Stretch[] => stretches.flatMap(s => {
  const inside = [s.start, ...cuts.filter(c => c > s.start && c < s.end), s.end];
  return inside.slice(1).map((end, i) => ({ start: inside[i]!, end }));
});

// ---------- words ----------

const NARROW = /[iljI|.,:;'’!()[\] ]/, SLIM = /[frt\-–]/, WIDE = /[mwMW@%…—]/, CAPITAL = /[A-ZÄÖÜ&+]/, DIGIT = /\d/, PICTURE = /\p{Extended_Pictographic}/u;
/** Without a browser that draws: about how wide it is, a little generous. */
const guess = (text: string, size = 11): number => [...text].reduce((sum, c) => sum + (NARROW.test(c) ? 0.3 : SLIM.test(c) ? 0.4 : WIDE.test(c) ? 0.92 : CAPITAL.test(c) ? 0.7 : DIGIT.test(c) ? 0.63 : PICTURE.test(c) ? 1.4 : 0.58), 0) * size;
let pen: CanvasRenderingContext2D | null | undefined;
const known = new Map<string, number>();
/** How wide a short text is in the font of this phone, in px. */
export function textWidth(text: string, size = 11): number {
  if (pen === undefined) {
    pen = typeof CanvasRenderingContext2D === 'undefined' ? null : document.createElement('canvas').getContext('2d');
    if (pen) pen.font = `500 100px ${getComputedStyle(document.body).fontFamily}`;
  }
  if (!pen) return guess(text, size);
  const key = `${size} ${text}`;
  let w = known.get(key);
  if (w === undefined) {
    // Measured at the size it is drawn in: small letters stand further apart in Apple's font.
    pen.font = pen.font.replace(/[\d.]+px/, `${size}px`);
    known.set(key, w = pen.measureText(text).width + 1);
  }
  return w;
}

/**
 * What of a title can stand in so many px: all of it, or as many whole words as fit. The first word alone only when it says
 * something: "Gym" of "Gym: legs", but not "Try" of "Try gouache". Null otherwise. A word is never cut in the middle.
 */
export function fitTitle(title: string, room: number, size = 11): string | null {
  const text = title.trim().replace(/\s+/g, ' ');
  if (!text) return null;
  if (textWidth(text, size) <= room) return text;
  const words = text.split(' '), bare = (n: number) => words.slice(0, n).join(' ').replace(/[\s:;,.–—-]+$/, '');
  const says = (n: number) => bare(n).length >= 5 || (bare(n).length > 1 && /[:,–—-]$/.test(words.slice(0, n).join(' ')));
  for (let n = words.length - 1; n > 0; n--) if (says(n) && textWidth(`${bare(n)}…`, size) <= room) return `${bare(n)}…`;
  return words.length > 1 && says(1) && textWidth(bare(1), size) <= room ? bare(1) : null;
}

/** The widest place in a stretch that nothing else stands on, in px. */
export function widestGap(from: number, to: number, taken: { left: number; right: number }[]): { from: number; to: number } {
  let best = { from, to: from }, x = from;
  for (const t of [...taken.filter(t => t.right > from && t.left < to).sort((a, b) => a.left - b.left), { left: to, right: to }]) {
    if (t.left - x > best.to - best.from) best = { from: x, to: t.left };
    x = Math.max(x, t.right);
  }
  return best;
}

// ---------- hours ----------

/** `10` or `17:30`. The end of the day is 24, not 0. */
export const hourText = (minute: number) => (minute % 60 ? `${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, '0')}` : String(minute / 60));

/** The marks on a line: every so many hours of the clock, so they are the same on every day. Its ends need none. */
export function hourTicks(scale: DayScale, every = 3): number[] {
  const step = every * 60;
  return scale.pieces.flatMap(p => { const first = Math.floor(p.start / step) * step + step; return Array.from({ length: Math.max(0, Math.ceil((p.end - first) / step)) }, (_, i) => first + i * step); });
}

/** Near an end the time of now stands beside its needle, not over it. */
export const nowEdge = (at: number): 'start' | 'end' | undefined => (at < 0.05 ? 'start' : at > 0.95 ? 'end' : undefined);

export interface HourLabel { minute: number; text: string; /** Its place on the line, 0 to 1. */ at: number; /** The outer ones stay inside. */ edge?: 'start' | 'end' | undefined }
/**
 * The hours to write beside a line that is so many px wide: where the day begins and ends, then the marks in between. None
 * touches another one, or the time of now. When they would stand too close, every second or third is written.
 */
export function hourLabels(scale: DayScale, width: number, { every = 3, now, size = 11, air = 5 }: { every?: number; now?: number | null | undefined; size?: number; air?: number } = {}): HourLabel[] {
  const { pieces } = scale, day = pieces.at(-1)!, taken: { from: number; to: number }[] = [];
  const box = (at: number, text: string, edge?: 'start' | 'end') => { const w = textWidth(text, size), x = at * width, from = edge === 'start' ? x : edge === 'end' ? x - w : x - w / 2; return { from, to: from + w }; };
  if (now != null) { const at = scale.at(now), x = at * width, side = nowEdge(at); taken.push(side === 'start' ? { from: x - 5, to: x + 28 } : side === 'end' ? { from: x - 28, to: x + 5 } : { from: x - 16, to: x + 16 }); }
  const out: HourLabel[] = [];
  const write = (minute: number, edge?: 'start' | 'end') => {
    const at = scale.at(minute), text = hourText(minute), b = box(at, text, edge);
    if (out.some(h => h.minute === minute) || taken.some(t => b.from < t.to + air && b.to > t.from - air)) return;
    taken.push(b);
    out.push({ minute, text, at, edge });
  };
  write(pieces[0]!.start, 'start');
  write(day.end, 'end');
  for (const p of pieces) { write(p.start, 'start'); write(p.end, 'end'); }
  const perHour = ((scale.at(day.end) - scale.at(day.start)) / (day.end - day.start)) * 60 * width;
  const step = [1, 2, 3, 4, 6, 12].find(n => n >= every && n * perHour >= 13 + air) ?? 12;
  for (const m of hourTicks(scale, step)) write(m);
  return out.sort((a, b) => a.minute - b.minute);
}

// ---------- blocks and fingers ----------

/** What a finger can hit for sure, in px. */
export const FINGER = 44;

export interface Span { id: string; left: number; right: number; /** Its part of the height, 0 to 1. */ top?: number; bottom?: number; past?: boolean; /** Never put together with others. */ alone?: boolean }
/** Something on the line that can be tapped: one block, or several short ones as one. All in px, `top` and `bottom` as parts of the height. */
export interface Mark { ids: string[]; left: number; right: number; top: number; bottom: number; past: boolean }

/** A block is at least this wide, or ten minutes couldn't be seen. */
const THIN = 4;

/**
 * Blocks too narrow to be told apart that stand together become one mark with a number. The rest stay on their own. A mark
 * is wide enough for its number: it takes the free room beside it first, and only then a little of its neighbours.
 */
export function gather(spans: Span[], width: number, { tiny = 14, apart = 6, least = 20 } = {}): Mark[] {
  const all = spans.map(s => { const left = Math.max(0, Math.min(s.left, width - THIN)); return { ...s, left, right: Math.max(s.right, left + THIN) }; }).sort((a, b) => a.left - b.left || a.right - b.right);
  const small = (s: Span) => !s.alone && s.right - s.left < tiny, runs: (typeof all)[] = [];
  for (const s of all) {
    const run = runs.at(-1), before = run?.at(-1);
    if (before && small(before) && small(s) && !before.past === !s.past && s.left - Math.max(...run!.map(r => r.right)) <= apart) run!.push(s);
    else runs.push([s]);
  }
  return runs.map((run): Mark => {
    const one = run[0]!, past = !!one.past, left = one.left, right = Math.max(...run.map(s => s.right)), ids = run.map(s => s.id);
    if (run.length === 1) return { ids, left, right, top: one.top ?? 0, bottom: one.bottom ?? 1, past };
    const need = Math.max(0, least - (right - left)), others = all.filter(s => !run.includes(s));
    const before = Math.max(0, left - Math.max(0, ...others.filter(s => s.left < left).map(s => s.right))), after = Math.max(0, Math.min(width, ...others.filter(s => s.left >= left).map(s => s.left)) - right);
    const toLeft = Math.min(before, Math.max(need / 2, need - after)), toRight = Math.min(after, need - toLeft), rest = need - toLeft - toRight;
    const from = Math.min(width - Math.max(least, right - left), Math.max(0, left - toLeft - rest / 2));
    return { ids, left: from, right: from + (right - left) + need, top: 0, bottom: 1, past };
  });
}

/** The room in which a finger means this mark: never less than 44 px, also for ten minutes, and never beside the line. */
export const hitArea = ({ left, right }: Pick<Mark, 'left' | 'right'>, width: number): { left: number; width: number } => {
  const w = Math.min(width, Math.max(FINGER, right - left));
  return { left: Math.min(width - w, Math.max(0, (left + right - w) / 2)), width: w };
};

/** What a finger means at this place: what is below it, or else the closest within reach. `y` goes from 0 to 1. */
export function markAt<M extends Mark>(marks: M[], x: number, y: number, width: number, height = 28): M | null {
  const away = (m: Mark) => Math.hypot(Math.max(0, m.left - x, x - m.right), Math.max(0, m.top - y, y - m.bottom) * height);
  if (!marks.some(m => { const h = hitArea(m, width); return x >= h.left && x <= h.left + h.width; })) return null;
  return [...marks].sort((a, b) => away(a) - away(b) || a.right - a.left - (b.right - b.left))[0]!;
}

// ---------- every name ----------

export interface NameItem { id: string; left: number; right: number; text: string; /** Its block has the whole height, so only the words need a row. */ tall?: boolean }
export interface NamePlace { lane: number; side: 'in' | 'right' | 'left'; /** Room for the words, in px. */ room: number; /** The name, or as many of its words as fit. */ text: string }
/** Air between a block and its name, and between two in one row. */
const BESIDE = 5, BETWEEN = 8;

/**
 * Every block with its whole name: in it if there is room, or else beside it. What would touch goes one row further down,
 * so a day is as tall as it is full.
 */
export function placeNames(items: NameItem[], width: number, size = 13): { places: Map<string, NamePlace>; lanes: number } {
  const lanes: { from: number; to: number }[][] = [], places = new Map<string, NamePlace>();
  const laneFor = (from: number, to: number) => { const i = lanes.findIndex(l => l.every(t => to + BETWEEN <= t.from || from >= t.to + BETWEEN)); return i < 0 ? lanes.length : i; };
  for (const item of [...items].sort((a, b) => Number(!!b.tall) - Number(!!a.tall) || a.left - b.left || a.right - b.right)) {
    const text = Math.ceil(textWidth(item.text, size)), { left } = item, right = Math.max(item.right, left + THIN), block = item.tall ? right : left;
    const right_ = { side: 'right' as const, room: Math.min(text, width - right - BESIDE), from: item.tall ? right : left, to: Math.min(width, right + BESIDE + text) };
    const left_ = { side: 'left' as const, room: Math.min(text, left - BESIDE), from: Math.max(0, left - BESIDE - text), to: item.tall ? left : right };
    // What has the whole height begins in it, however long its name is: the words then run on over free time.
    const inside = { side: 'in' as const, room: item.tall ? Math.min(text, width - left - 2 * BESIDE) : right - left - 2 * BESIDE, from: left, to: item.tall ? left + 2 * BESIDE + text : right };
    const whole = [right_, left_].filter(p => p.room >= text);
    const ways = inside.room >= text ? [inside] : whole.length ? whole : [right_.room >= left_.room ? right_ : left_];
    const best = ways.map(w => ({ ...w, lane: laneFor(w.from, w.to) })).sort((a, b) => a.lane - b.lane)[0]!;
    (lanes[best.lane] ??= []).push({ from: Math.min(best.from, block), to: best.to });
    places.set(item.id, { lane: best.lane, side: best.side, room: best.room, text: best.room >= text ? item.text : fitTitle(item.text, best.room, size) ?? item.text });
  }
  return { places, lanes: lanes.length };
}
