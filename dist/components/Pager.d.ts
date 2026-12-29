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
/** One dot per page. Each can be tapped. `names` are read aloud. */
export declare function PagerDots({ index, onIndex, names, colours }: {
    index: number;
    onIndex: (index: number) => void;
    names: string[];
    colours?: (string | undefined)[];
}): import("react").JSX.Element;
