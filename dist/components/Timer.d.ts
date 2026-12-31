import { type ReactNode } from 'react';
import { type Clock } from '../session.ts';
/** What a timer in an app on the Home Screen can't do. The same words wherever one runs, small and on the timer itself or in its menu. */
export declare const TIMER_NOTE = "When the app is closed or the phone locked, the time keeps counting without a sound.";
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
