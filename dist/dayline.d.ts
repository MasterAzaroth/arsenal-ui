/** Where a minute lies on the line of a day. No drawing here, so all of it can be tested. */
/** Minutes after midnight, from and to. */
export interface Stretch {
    start: number;
    end: number;
}
export interface DayScale {
    pieces: Stretch[];
    /** 0 is the left end, 1 the right one. What lies in a fold is in its middle, what lies outside is at the end. */
    at: (minute: number) => number;
    /** The other way round, for a finger on the line. */
    minuteAt: (place: number) => number;
}
/**
 * The line from getting up to going to bed. Most days are one piece. Someone who is up until 02:00 has two on each date:
 * the end of the night before, then the day. The hours asleep in between are folded.
 */
export declare function dayScale(pieces: Stretch[], fold?: number): DayScale;
/** Stretches cut where a part of the day begins. */
export declare const cutAt: (stretches: Stretch[], cuts: number[]) => Stretch[];
