import type { ReactNode } from 'react';
import { type DayScale, type Stretch } from '../dayline.ts';
/** `missed`: planned, but it didn't happen. `ghost`: would go here. `busy`: time that is taken. */
export type DayLook = 'open' | 'done' | 'missed' | 'ghost' | 'busy';
export interface DayBlock extends Stretch {
    id: string;
    colour?: string | undefined;
    look?: DayLook; /** Side by side with others at the same time. */
    lane?: number;
    lanes?: number; /** The one that is being spoken of. */
    lit?: boolean;
}
/**
 * A day as a line, from getting up to going to bed. What is planned are blocks as wide as they are long, what is free stays
 * empty, what is taken is hatched. Several days with the same `scale` can be read against each other.
 */
export declare function DayLine({ scale, day, blocks, now, past, over, cuts, size, label, className, children }: {
    scale: DayScale; /** The hours this day has, if that is not the whole scale. */
    day?: Stretch[];
    blocks: DayBlock[];
    /** The needle, and what lies before it steps back. */ now?: number | null | undefined; /** All of it is over. */
    past?: boolean;
    /** Minutes that don't fit any more. The line runs over its end. */ over?: number; /** Where parts of the day begin. */
    cuts?: number[];
    size?: 's' | 'm' | 'l'; /** Read aloud. Without it the line is only decoration. */
    label?: string;
    className?: string;
    children?: ReactNode;
}): import("react").JSX.Element;
/** The moment: a needle through whatever shows time. `at` is its place, 0 to 1. `along="y"` for time that runs down. */
export declare const NowMark: ({ at, along }: {
    at: number;
    along?: "x" | "y";
}) => import("react").JSX.Element;
/** A few hours below a line, so it can be read: `10` or `17:30`. The outer ones stay inside. */
export declare function DayHours({ scale, hours, className }: {
    scale: DayScale;
    hours: number[];
    className?: string;
}): import("react").JSX.Element;
