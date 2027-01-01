import { type AreaChoice } from './Areas.tsx';
/** An area that is there, or the name of one to switch on or create when the flow is saved. */
export type AreaPicked = {
    id: string;
} | {
    name: string;
};
/** The area with this name, if it is on. */
export declare const areaNamed: <T extends {
    name: string;
}>(areas: readonly T[], name: string) => T | undefined;
/** What is shown for it. */
export declare const areaPickedName: (areas: readonly AreaChoice[], value: AreaPicked | null) => string;
/** Tiles to choose an area from: those that are on, the life areas that are off, and one of my own. Nothing is switched on before the flow is saved. */
export declare function AreaTiles({ areas, value, onChange, label }: {
    areas: readonly AreaChoice[];
    value: AreaPicked | null;
    onChange: (value: AreaPicked | null) => void;
    label?: string;
}): import("react").JSX.Element;
/**
 * In the preview of a text: an area it names that is off or doesn't exist, or none at all. `ask` is the name from the text, null if
 * it has none. Nothing is switched on or created without the answer.
 */
export declare function AreaNotice({ ask, areas, value, onChange, what }: {
    ask: string | null;
    areas: readonly AreaChoice[];
    value: AreaPicked | null;
    onChange: (value: AreaPicked) => void; /** What needs the area, if it isn't clear: "Stretching". */
    what?: string;
}): import("react").JSX.Element;
/** A name that exists already: save a second one, or give it another name right here. Show it while `taken`; it stays while I'm typing. */
export declare function NameNotice({ what, name, taken, accepted, onAccept, onName }: {
    what: string;
    name: string;
    taken: boolean;
    accepted: boolean;
    onAccept: () => void;
    onName: (name: string) => void;
}): import("react").JSX.Element | null;
