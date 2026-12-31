import { type ComponentPropsWithRef, type ReactNode } from 'react';
export interface PeekPlace {
    left: number;
    right: number;
    top: number;
    bottom: number;
}
/**
 * A small look at something that was tapped, right beside it, without leaving the screen. It takes no room and holds nothing up:
 * a tap anywhere else, a scroll or Escape closes it. For more than a look, use a sheet.
 *
 * `away` hides it but keeps it, while something is being dragged out of it.
 */
export declare function Peek({ at, label, onClose, away, children }: {
    at: PeekPlace;
    label: string;
    onClose: () => void;
    away?: boolean;
    children: ReactNode;
}): import("react").ReactPortal;
type PeekItemProps = {
    title: ReactNode;
    sub?: ReactNode;
    colour?: string | undefined;
    busy?: boolean;
} & Omit<ComponentPropsWithRef<'button'>, 'title'>;
/** One line in it: what it is, and in smaller words the rest. With `onClick` it opens. */
export declare function PeekItem({ title, sub, colour, busy, className, ...rest }: PeekItemProps): import("react").JSX.Element;
export {};
