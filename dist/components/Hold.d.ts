import { type ReactNode } from 'react';
import { type SheetAction } from './Overlays.tsx';
export declare const HOLD_MS = 450;
/**
 * Hold it to see everything that can be done with it. The same menu must also have a visible button (⋯) somewhere, because nobody can see a hold.
 * A right click opens it too.
 */
export declare function HoldMenu({ title, actions, children, className }: {
    title: string;
    actions: SheetAction[];
    children: ReactNode;
    className?: string;
}): import("react").JSX.Element;
