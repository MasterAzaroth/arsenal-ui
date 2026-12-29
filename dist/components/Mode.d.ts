import { type KeyboardEvent, type ReactNode } from 'react';
/** Keeps Tab inside a layer. */
export declare function keepFocus(e: KeyboardEvent, layer: HTMLElement | null): void;
/**
 * A full screen for one activity. It grows out of the card that was tapped and shrinks back into it.
 * Pull it down or use the button to leave; what's inside keeps its place with `useResume`.
 *
 * Mark the card with `data-mode-source="some-key"` and pass the same key as `source`. Without a card on screen it rises from below.
 */
export declare function Mode({ open, onClose, source, label, colour, children }: {
    open: boolean;
    onClose: () => void;
    source?: string;
    label: string; /** The area this belongs to; `var(--tone)` inside. */
    colour?: string;
    children: ReactNode;
}): import("react").ReactPortal;
/** The top of a mode: the way out on the left, where I am in the middle, at most one thing on the right. */
export declare function ModeBar({ children, onClose, closeLabel, trail }: {
    children?: ReactNode;
    onClose: () => void;
    closeLabel?: string;
    trail?: ReactNode;
}): import("react").JSX.Element;
