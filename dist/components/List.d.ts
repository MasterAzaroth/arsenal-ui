import { type ComponentPropsWithoutRef, type ElementType, type ReactNode } from 'react';
import { type IconName } from './Icon.tsx';
/** A titled part of a screen. */
export declare function Section({ title, trail, footer, children, className, label }: {
    title?: ReactNode;
    trail?: ReactNode;
    footer?: ReactNode;
    children: ReactNode;
    className?: string;
    label?: string;
}): import("react").JSX.Element;
/** Rows on one shared surface, divided by hairlines. The only box a screen needs. `leading`: the rows start with a mark. */
export declare function Group({ as: Box, children, leading, className, ...rest }: {
    as?: 'div' | 'ul' | 'ol';
    children: ReactNode;
    leading?: boolean;
} & ComponentPropsWithoutRef<'div'>): import("react").JSX.Element;
type RowProps<T extends ElementType> = {
    as?: T;
    title: ReactNode;
    subtitle?: ReactNode;
    /** On the right, in the second grey. */
    value?: ReactNode;
    /** A mark on the left: an icon, a dot, a checkbox. */
    lead?: ReactNode;
    /** A control on the right. */
    trail?: ReactNode;
    chevron?: boolean;
    selected?: boolean;
    /** The one row that matters most right now. */
    strong?: boolean;
    /** Lines the title may take before it is cut. */
    lines?: number;
    className?: string;
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'title' | 'children' | 'className'>;
export declare function Row<T extends ElementType = 'div'>({ as, title, subtitle, value, lead, trail, chevron, selected, strong, lines, className, ...rest }: RowProps<T>): import("react").JSX.Element;
export declare const Dot: ({ colour }: {
    colour?: string;
}) => import("react").JSX.Element;
export interface SwipeAction {
    label: string;
    icon: IconName;
    onPress: () => void;
    tone?: 'accent' | 'danger';
}
/** Swipe left for actions. They are real buttons, so a keyboard and VoiceOver reach them too. */
export declare function SwipeRow({ children, actions }: {
    children: ReactNode;
    actions: SwipeAction[];
}): import("react").JSX.Element;
export {};
