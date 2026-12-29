import { type ReactNode } from 'react';
import { type Clock } from '../session.ts';
/**
 * A timer that fills the screen, for the inside of a `Mode`. The background rises slowly while time passes, so it can be read from across the room.
 * With `total` it counts down (and on into overtime), otherwise up; `usual` then says when the background is full.
 */
export declare function TimerScreen({ title, context, clock, total, usual, onToggle, onDone, doneLabel, onAdd, onClose, trail, line, note, children }: {
    title: ReactNode;
    context?: ReactNode;
    clock: Clock;
    total?: number;
    usual?: number;
    onToggle: () => void;
    onDone: () => void;
    doneLabel: string;
    onAdd?: () => void;
    onClose: () => void;
    trail?: ReactNode;
    /** Instead of “of 3:00” below the time, while it runs. */ line?: ReactNode; /** The small line below the buttons. */
    note?: ReactNode;
    children?: ReactNode;
}): import("react").JSX.Element;
