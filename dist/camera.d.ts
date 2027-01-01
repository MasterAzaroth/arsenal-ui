/** The sums behind a map you can walk around in: where the view is, how far it may go, how it flies. No drawing here, so all of it can be tested. */
/** screen = world × z + (x, y) */
export interface View {
    x: number;
    y: number;
    z: number;
}
export interface Box {
    left: number;
    top: number;
    right: number;
    bottom: number;
}
/** How far the view may go: the zoom, and the part of the world that has to stay in sight. */
export interface Limits {
    min: number;
    max: number;
    box: Box;
}
export declare const widthOf: (b: Box) => number;
export declare const heightOf: (b: Box) => number;
/** The view that shows a point of the world in the middle of the frame. */
export declare const lookAt: (x: number, y: number, z: number, frame: Box) => View;
/** The view that shows a whole box, as large as `max` allows. */
export declare function fitView(box: Box, frame: Box, max?: number): View;
/** Zooms so that what lies under a point of the screen stays there. */
export declare const zoomAbout: (v: View, sx: number, sy: number, z: number) => View;
export type Range = [lo: number, hi: number];
/** Where x and y may be at this zoom. Something smaller than the frame sits in its middle. */
export declare function ranges({ box }: Limits, z: number, frame: Box): {
    x: Range;
    y: Range;
};
export declare function keepInside(v: View, limits: Limits, frame: Box): View;
/** Past the edge everything follows more and more slowly, like a rubber band. `size`: of the frame, in px. */
export declare function rubber(value: number, [lo, hi]: Range, size: number): number;
/** The way back: where the finger has to be for the band to stand here. */
export declare function unrubber(value: number, [lo, hi]: Range, size: number): number;
/** The same for the zoom. */
export declare const rubberZoom: (z: number, min: number, max: number) => number;
export interface Rolling {
    at: number;
    speed: number;
}
/** One frame of rolling on after letting go. Past the edge a spring pulls it back. `speed` in px per ms. */
export declare function roll({ at, speed }: Rolling, [lo, hi]: Range, ms: number): Rolling;
/** Stands still, inside its range. */
export declare const atRest: ({ at, speed }: Rolling, [lo, hi]: Range) => boolean;
/**
 * The way from one view to another: out, across and in again, so it never feels like a jump (van Wijk and Nuij, 2003).
 * `at(0)` is the start and `at(1)` the goal, both exactly. `ms` is longer the further it goes, within reason.
 */
export declare function flight(from: View, to: View, frame: Box): {
    ms: number;
    at: (t: number) => View;
};
/** How far what lies under a point of the screen still has to go, in px, on the way from one view to another. */
export declare const leftToGo: (v: View, to: View, x: number, y: number) => number;
/** Starts and lands softly. */
export declare const soft: (t: number) => number;
