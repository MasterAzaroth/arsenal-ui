import { type ReactNode } from 'react';
import { type IconName } from './Icon.tsx';
export type Detent = 'medium' | 'large';
/**
 * A bottom sheet. `medium` is as tall as its content, up to half the screen, and grows to `large` when pulled up;
 * `large` leaves a strip of the page visible. Pull down, tap outside or press Escape to close.
 */
export declare function Sheet({ open, onClose, title, children, detent }: {
    open: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    detent?: Detent;
}): import("react").ReactPortal;
export interface SheetAction {
    label: string;
    icon?: IconName;
    onPress: () => void;
    destructive?: boolean;
    disabled?: boolean;
}
/** A short list of things to do with one item. As tall as it is: a menu whose end is cut off looks broken. */
export declare function ActionSheet({ open, onClose, title, actions }: {
    open: boolean;
    onClose: () => void;
    title: string;
    actions: SheetAction[];
}): import("react").JSX.Element;
/** Only for what can't be undone. Everything else happens at once and offers Undo. */
export declare function ConfirmDialog({ open, title, message, confirm, onConfirm, onCancel }: {
    open: boolean;
    title: string;
    message: string;
    confirm: string;
    onConfirm: () => void;
    onCancel: () => void;
}): import("react").JSX.Element;
/** Shows one line for a moment. With `undo`, a button that takes the change back. */
export declare function toast(text: string, undo?: () => void): void;
export declare function ToastHost({ above }: {
    above?: string;
}): import("react").JSX.Element;
