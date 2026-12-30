import { type RefObject } from 'react';
import { type Box, type Limits, type View } from '../camera.ts';
export interface CameraOptions {
    /** Called on every frame. Move things here directly; rendering again would be too slow. */
    draw: (view: View) => void;
    /** The free part of the surface in px, for example without a header and a panel that lie on it. */
    frame: () => Box;
    limits: (view: View) => Limits;
    /** Let go while pulled well past the left or right edge. Return true if that leads somewhere, for example to a neighbour. */
    onSide?: (side: 'left' | 'right') => boolean;
    /** It came to a stop. */
    onRest?: (view: View) => void;
}
export interface Camera {
    readonly view: View;
    /** True while a finger, a flight or momentum moves it. */
    readonly moving: boolean;
    jump: (view: View) => void;
    /** Resolves to false if something else took over on the way. */
    fly: (view: View) => Promise<boolean>;
    zoomBy: (factor: number) => void;
    stop: () => void;
}
/** Moves a view over a large drawing: drag, pinch, wheel, momentum, soft edges and flights. The surface needs `touch-action: none`. */
export declare function useCamera(surface: RefObject<HTMLElement | null>, options: CameraOptions): Camera;
