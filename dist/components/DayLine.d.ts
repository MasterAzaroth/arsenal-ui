import { type ReactNode } from 'react';
import { type DayScale, type Stretch } from '../dayline.ts';
/** Something on the line. In its area's colour it is planned; `busy` is time that is taken. */
export interface DayBlock extends Stretch {
    id: string; /** Written into it where it fits. */
    title?: string | undefined;
    colour?: string | undefined;
    busy?: boolean;
    /** Over, whatever the time is: it steps back like everything before now. */ over?: boolean;
    /** Side by side with others at the same time. */ lane?: number;
    lanes?: number;
    /** The one that is being spoken of. */ lit?: boolean; /** Never one of several under a number. */
    alone?: boolean;
}
/** What was tapped: one block, or several short ones that stand together. `at` is where it is in the window. */
export interface DayPick {
    ids: string[];
    at: {
        left: number;
        right: number;
        top: number;
        bottom: number;
    };
}
/**
 * A day as a line, from getting up to going to bed. What is planned are blocks as wide as they are long, what is free stays
 * empty, what is taken is hatched, what is over is faded. Nothing else has a meaning. Several days with the same `scale` can
 * be read against each other, because their hours stand below each other.
 *
 * A title stands in its block where it fits. Short blocks that stand together are one with a number. `names` gives every
 * block its whole name instead, and as many rows as that takes. Where a list beside the line says it all, `words={false}`
 * leaves only the colours, and `gathered={false}` draws every block by itself, however thin.
 */
export declare function DayLine({ scale, day, blocks, now, time, past, every, height, names, words, gathered, label, onPick, className, children }: {
    scale: DayScale; /** The hours this day has, if that is not the whole scale. */
    day?: Stretch[];
    blocks: DayBlock[];
    /** The needle, and what lies before it steps back. */ now?: number | null | undefined; /** Written on the needle. */
    time?: string | undefined; /** All of it is over. */
    past?: boolean;
    /** Hours between two marks. 0: none. */ every?: number;
    height?: number;
    names?: boolean; /** Titles in the blocks where they fit. */
    words?: boolean; /** Short ones that stand together become one with a number. */
    gathered?: boolean;
    /** Read aloud. Without it the line is only decoration. */ label?: string | undefined;
    /** A tap on a block. Every one can be hit in 44 px. The same must be reachable without the line, in a list. */ onPick?: ((pick: DayPick) => void) | undefined;
    className?: string;
    children?: ReactNode;
}): import("react").JSX.Element;
/** The moment: a needle through whatever shows time, with the time on it. `at` is its place, 0 to 1. `along="y"` for time that runs down. */
export declare const NowMark: ({ at, along, time }: {
    at: number;
    along?: "x" | "y";
    time?: string | undefined;
}) => import("react").JSX.Element;
/** The hours of a line, above or below it. With `now` it leaves out the ones that would touch the time on the needle. */
export declare function DayHours({ scale, every, now, className }: {
    scale: DayScale;
    every?: number;
    now?: number | null | undefined;
    className?: string;
}): import("react").JSX.Element;
export type KeyLook = 'task' | 'busy' | 'free' | 'past' | 'now' | 'more' | 'thin';
export interface KeyEntry {
    look: KeyLook;
    label: string;
    colour?: string | undefined;
}
/** What everything on a line means, drawn the way it is drawn there: a small sample of each, and its name. */
export declare const LineKey: ({ entries, label, className }: {
    entries: KeyEntry[];
    label?: string;
    className?: string;
}) => import("react").JSX.Element;
