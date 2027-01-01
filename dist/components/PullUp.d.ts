import { type ReactNode } from 'react';
export type PullStop = 'peek' | 'half' | 'full';
/** Which stop a panel comes to rest at: the nearest one to where the push would carry it. `speed` in px per ms, up is negative. */
export declare function stopFor(shown: number, speed: number, heights: Record<PullStop, number>): PullStop;
/**
 * A panel that is always there, over a map for example. At `peek` only its head shows; pulled up it stops halfway and at the top.
 * It never blocks the page behind it, except at the very top. The grabber is a button, for everyone who doesn't pull.
 */
export declare function PullUp({ stop, onStop, head, children, label, onPeek, below }: {
    stop: PullStop;
    onStop: (stop: PullStop) => void; /** What shows at `peek`. */
    head: ReactNode;
    children?: ReactNode;
    label: string;
    /** Tells how tall it is at `peek` and half open, in px, so the page can keep clear of it. */
    onPeek?: (peek: number, half: number) => void;
    /** What it stands on: the tab bar, and the `Dock` if there is one. */
    below?: string;
}): import("react").JSX.Element;
