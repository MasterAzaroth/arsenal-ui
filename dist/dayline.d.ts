/** Where things lie on the line of a day, in minutes and in pixels. No drawing here, so all of it can be tested. */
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
/** Stretches cut at these minutes: where now is, or where a part of the day begins. */
export declare const cutAt: (stretches: Stretch[], cuts: number[]) => Stretch[];
/** How wide a short text is in the font of this phone, in px. */
export declare function textWidth(text: string, size?: number): number;
/**
 * What of a title can stand in so many px: all of it, or as many whole words as fit. The first word alone only when it says
 * something: "Gym" of "Gym: legs", but not "Try" of "Try gouache". Null otherwise. A word is never cut in the middle.
 */
export declare function fitTitle(title: string, room: number, size?: number): string | null;
/** The widest place in a stretch that nothing else stands on, in px. */
export declare function widestGap(from: number, to: number, taken: {
    left: number;
    right: number;
}[]): {
    from: number;
    to: number;
};
/** `10` or `17:30`. The end of the day is 24, not 0. */
export declare const hourText: (minute: number) => string;
/** The marks on a line: every so many hours of the clock, so they are the same on every day. Its ends need none. */
export declare function hourTicks(scale: DayScale, every?: number): number[];
/** Near an end the time of now stands beside its needle, not over it. */
export declare const nowEdge: (at: number) => "start" | "end" | undefined;
export interface HourLabel {
    minute: number;
    text: string; /** Its place on the line, 0 to 1. */
    at: number; /** The outer ones stay inside. */
    edge?: 'start' | 'end' | undefined;
}
/**
 * The hours to write beside a line that is so many px wide: where the day begins and ends, then the marks in between. None
 * touches another one, or the time of now. When they would stand too close, every second or third is written.
 */
export declare function hourLabels(scale: DayScale, width: number, { every, now, size, air }?: {
    every?: number;
    now?: number | null | undefined;
    size?: number;
    air?: number;
}): HourLabel[];
/** What a finger can hit for sure, in px. */
export declare const FINGER = 44;
export interface Span {
    id: string;
    left: number;
    right: number; /** Its part of the height, 0 to 1. */
    top?: number;
    bottom?: number;
    past?: boolean; /** Never put together with others. */
    alone?: boolean;
}
/** Something on the line that can be tapped: one block, or several short ones as one. All in px, `top` and `bottom` as parts of the height. */
export interface Mark {
    ids: string[];
    left: number;
    right: number;
    top: number;
    bottom: number;
    past: boolean;
}
/**
 * Blocks too narrow to be told apart that stand together become one mark with a number. The rest stay on their own. A mark
 * is wide enough for its number: it takes the free room beside it first, and only then a little of its neighbours.
 */
export declare function gather(spans: Span[], width: number, { tiny, apart, least }?: {
    tiny?: number | undefined;
    apart?: number | undefined;
    least?: number | undefined;
}): Mark[];
/** The room in which a finger means this mark: never less than 44 px, also for ten minutes, and never beside the line. */
export declare const hitArea: ({ left, right }: Pick<Mark, "left" | "right">, width: number) => {
    left: number;
    width: number;
};
/** What a finger means at this place: what is below it, or else the closest within reach. `y` goes from 0 to 1. */
export declare function markAt<M extends Mark>(marks: M[], x: number, y: number, width: number, height?: number): M | null;
export interface NameItem {
    id: string;
    left: number;
    right: number;
    text: string; /** Its block has the whole height, so only the words need a row. */
    tall?: boolean;
}
export interface NamePlace {
    lane: number;
    side: 'in' | 'right' | 'left'; /** Room for the words, in px. */
    room: number; /** The name, or as many of its words as fit. */
    text: string;
}
/**
 * Every block with its whole name: in it if there is room, or else beside it. What would touch goes one row further down,
 * so a day is as tall as it is full.
 */
export declare function placeNames(items: NameItem[], width: number, size?: number): {
    places: Map<string, NamePlace>;
    lanes: number;
};
