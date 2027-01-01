import { type ReactNode } from 'react';
import { type AreaMatch, type LifeAreaKey } from '../areas.ts';
/** What stands in front of an area: the icon of a life area, or a dot for one of my own. */
export declare const AreaMark: ({ life, colour }: {
    life?: string | null | undefined;
    colour?: string;
}) => import("react").JSX.Element;
/** The eight life areas, each with its switch. On means it exists in this app. `uses`: what uses it, in words. */
export declare function LifeAreaList({ on, onToggle, uses }: {
    on: ReadonlySet<string>;
    onToggle: (key: LifeAreaKey, on: boolean) => void;
    uses?: (key: LifeAreaKey) => string;
}): import("react").JSX.Element;
export interface AreaChoice {
    id: string;
    name: string;
    life?: string | null | undefined;
    colour?: string;
}
/** Where everything goes when an area is turned off or deleted. For inside a sheet. `none`: it may also go nowhere. */
export declare function MoveTo({ name, uses, areas, onPick, onCancel, none }: {
    name: string; /** "12 tasks, 2 goals" */
    uses: string;
    areas: AreaChoice[];
    onPick: (id: string | null) => void | Promise<void>;
    onCancel: () => void;
    none?: string;
}): import("react").JSX.Element;
export interface OwnArea {
    id: string;
    name: string;
    colour?: string; /** An app may have its own mark for it. */
    mark?: ReactNode; /** How many things would move. */
    count: number; /** The same in words: "12 tasks, 2 goals". */
    uses: string;
}
/**
 * One question per area of my own: which life area does it belong to? Then one page that says what will move. Nothing changes before
 * its button. For inside a sheet, and only when there is something to match.
 */
export declare function MatchAreas({ own, onMatch, onClose }: {
    own: readonly OwnArea[];
    onMatch: (matches: AreaMatch[]) => void | Promise<void>;
    onClose: () => void;
}): import("react").JSX.Element;
