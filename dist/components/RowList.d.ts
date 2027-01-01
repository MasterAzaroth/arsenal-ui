import { type ReactNode } from 'react';
export interface RowItem {
    id: string;
    text: string;
}
interface Props<T extends RowItem> {
    rows: T[];
    onChange: (rows: T[]) => void;
    /** A new row with this text and id. */
    create: (text: string, id: string) => T;
    /** What one row is called: "Phase". Screen readers hear "Phase 2". */
    name: string;
    placeholder: (index: number) => string;
    /** In front of and behind the text, for example the kind of a step. `index` is its place. */
    lead?: (row: T, index: number) => ReactNode;
    trail?: (row: T, index: number) => ReactNode;
    /** How far a row stands in, from 0. */
    depth?: (row: T) => number;
    /** How many of the rows below this one hang under it. They fold away while it is dragged and come along. */
    under?: (rows: readonly T[], index: number) => number;
    /** The last word on the order after a move, for example to make a row stand in less. `was`: the moved row when the move began, `under`: how many came along. */
    arrange?: (rows: T[], moved: string, was: T, under: number) => T[];
    /** False: in the order they were typed. */
    sortable?: boolean;
    /** A small × in the row I'm typing in. False if the rows have a menu with Delete. */
    clear?: boolean;
    max?: number;
}
/**
 * A list to type: one thing per row, Return goes to the next one. There is always an empty row at the end; typing in it makes it
 * a real one, so nothing has to be confirmed. An empty row goes when it is left. Several lines pasted at once become several rows.
 */
export declare function RowList<T extends RowItem>({ rows, onChange, create, name, placeholder, lead, trail, depth, under, arrange, sortable, clear, max }: Props<T>): import("react").JSX.Element;
export {};
