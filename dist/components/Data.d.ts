import { type ReactNode } from 'react';
export interface RingPart {
    value: number;
    max: number;
    colour?: string;
    label: string;
}
/** One ring, or several inside each other (the first is the outermost). Over the goal stays a full ring: the number beside it says how far. */
export declare function Ring({ parts, size, width, children }: {
    parts: RingPart[];
    size?: number;
    width?: number;
    children?: ReactNode;
}): import("react").JSX.Element;
export declare function Progress({ value, max, label, colour }: {
    value: number;
    max: number;
    label: string;
    colour?: string;
}): import("react").JSX.Element;
/** The shape of a trend, without axes. The last point is marked, because it's now. */
export declare function Sparkline({ values, label, width, height, colour }: {
    values: number[];
    label: string;
    width?: number;
    height?: number;
    colour?: string;
}): import("react").JSX.Element | null;
/** Round steps for the lines of a chart: 1, 2, 2.5 or 5 times a power of ten. */
export declare function ticks(lo: number, hi: number, count?: number): number[];
export interface Point {
    label: string;
    value: number;
}
interface ChartProps {
    points: Point[];
    unit?: string;
    label: string;
    height?: number;
    colour?: string;
}
export declare function LineChart({ points, unit, label, height, colour }: ChartProps): import("react").JSX.Element | null;
export declare function BarChart({ points, unit, label, height, colour, goal }: ChartProps & {
    goal?: number;
}): import("react").JSX.Element | null;
export {};
