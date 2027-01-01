import { type ReactNode } from 'react';
/**
 * Neighbours side by side: days, exercises, skills. The scrolling is the phone's own, so it follows the finger and can be caught halfway.
 * `peek` lets that many px of the neighbours show. Put `PagerDots` or a strip next to it: a swipe always has a visible twin.
 */
export declare function Pager({ index, onIndex, label, peek, gap, className, children }: {
    index: number;
    onIndex: (index: number) => void;
    label: string;
    peek?: number;
    gap?: number;
    className?: string;
    children: ReactNode;
}): import("react").JSX.Element;
export type PageState = 'open' | 'done' | 'skipped';
/**
 * One dot per page. With `onIndex` each can be tapped, and `names` are read aloud. Without, they only show where I am: for a mode
 * whose pages turn by swiping and by a list, where dots this small would be a target that is easy to miss. `states`: for steps
 * that get done, filled once they are.
 */
export declare function PagerDots({ index, onIndex, names, colours, states }: {
    index: number;
    onIndex?: (index: number) => void;
    names: string[];
    colours?: (string | undefined)[];
    states?: PageState[];
}): import("react").JSX.Element;
