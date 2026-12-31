import type { ReactNode } from 'react';
import { type IconName } from './Icon.tsx';
/** What is missing here, and the one way to change that. Left-aligned like everything else. */
export declare function EmptyState({ icon, title, children, action }: {
    icon: IconName;
    title?: string;
    children: ReactNode;
    action?: ReactNode;
}): import("react").JSX.Element;
/** `compact`: small text in one block, for a warning on top of a page. Its first words may be a `<b>`. */
export declare function Banner({ icon, tone, title, compact, children, action, onClose }: {
    icon?: IconName;
    tone?: 'warning' | 'danger';
    title?: string;
    compact?: boolean;
    children?: ReactNode;
    action?: ReactNode;
    onClose?: () => void;
}): import("react").JSX.Element;
/** For About and Settings only, never in a header. */
export declare const Wordmark: ({ app }: {
    app: string;
}) => import("react").JSX.Element;
