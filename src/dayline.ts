/** Where a minute lies on the line of a day. No drawing here, so all of it can be tested. */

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

/** Stretches cut where a part of the day begins. */
export const cutAt = (stretches: Stretch[], cuts: number[]): Stretch[] => stretches.flatMap(s => {
  const inside = [s.start, ...cuts.filter(c => c > s.start && c < s.end), s.end];
  return inside.slice(1).map((end, i) => ({ start: inside[i]!, end }));
});
