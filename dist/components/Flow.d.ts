import type { ReactNode } from 'react';
import type { SheetAction } from './Overlays.tsx';
/**
 * The one thing that matters now. It's the only box on its screen, because it's the thing that grows into a mode:
 * pass the mode's key as `source`. `onPress` opens it from anywhere on the card; `actions` are the buttons.
 */
export declare function NowHero({ eyebrow, title, meta, colour, trail, source, onPress, pressLabel, actions, children }: {
    eyebrow?: ReactNode;
    title: ReactNode;
    meta?: ReactNode;
    colour?: string;
    trail?: ReactNode;
    source?: string;
    onPress?: () => void;
    pressLabel?: string;
    actions?: ReactNode;
    children?: ReactNode;
}): import("react").JSX.Element;
/** Things in order, on one line. Time or a mark on the left, no boxes. */
export declare const Timeline: ({ children, label }: {
    children: ReactNode;
    label: string;
}) => import("react").JSX.Element;
/**
 * One entry. `mark` replaces the small dot (a checkbox, an icon). `state`: past is quiet, next stands out, open is a dashed place for something that isn't there yet.
 */
export declare function TimelineItem({ time, title, sub, trail, mark, colour, state, onPress, menu, name, source, last }: {
    time?: ReactNode;
    title: ReactNode;
    sub?: ReactNode;
    trail?: ReactNode;
    mark?: ReactNode;
    colour?: string;
    state?: 'plain' | 'past' | 'next' | 'open';
    onPress?: () => void;
    source?: string;
    last?: boolean;
    /** What holding it offers. The same must be reachable by tapping. `name` is the menu's title. */
    menu?: SheetAction[];
    name?: string;
}): import("react").JSX.Element;
/** Where now is. */
export declare const TimelineNow: ({ time }: {
    time: string;
}) => import("react").JSX.Element;
/** Nothing planned: how long, in words. `size` 0 to 3 makes longer gaps look longer. */
export declare const TimelineGap: ({ children, size }: {
    children?: ReactNode;
    size?: 0 | 1 | 2 | 3;
}) => import("react").JSX.Element;
/** Where I am in a guided flow. Every step can be tapped, forward too. */
export declare function StepProgress({ steps, current, onStep }: {
    steps: string[];
    current: number;
    onStep: (index: number) => void;
}): import("react").JSX.Element;
