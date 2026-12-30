import { type ComponentPropsWithoutRef, type ElementType, type ReactNode } from 'react';
import { type IconName } from './Icon.tsx';
/**
 * The top of a screen: a large title that shrinks into the bar while scrolling.
 * `lead` is the back button; with one, the large title moves below the bar.
 * `inline` leaves the large title out, for screens that need the room.
 */
export declare function LargeHeader({ title, eyebrow, trail, lead, inline, below, trailWidth }: {
    title: string;
    eyebrow?: ReactNode;
    trail?: ReactNode;
    lead?: ReactNode;
    inline?: boolean;
    below?: ReactNode;
    /** Room kept free next to the large title for the buttons, in px. */
    trailWidth?: number;
}): import("react").JSX.Element;
/**
 * The bar at the bottom. `action` is the one thing this app is opened for; docked here it never covers content.
 * `centre` puts it between the tabs instead of at the end. Use an even number of tabs then.
 */
export declare function TabBar({ children, action, centre, label }: {
    children: ReactNode;
    action?: ReactNode;
    centre?: boolean;
    label?: string;
}): import("react").JSX.Element;
type TabProps<T extends ElementType> = {
    as?: T;
    icon: IconName;
    label: string;
    active?: boolean;
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children' | 'className'>;
/** Works with any link component: `<Tab as={NavLink} to="/" …>`. A link that sets `aria-current="page"` lights up by itself. */
export declare function Tab<T extends ElementType = 'a'>({ as, icon, label, active, ...rest }: TabProps<T>): import("react").JSX.Element;
/**
 * The one thing an app is opened for, in reach of the thumb. Only on the screen it belongs to, and never two.
 * `above` lifts it over a strip that sits on the tab bar.
 */
export declare function FloatingAction({ icon, label, above, ...rest }: {
    icon?: IconName;
    label: string;
    above?: string;
} & Omit<ComponentPropsWithoutRef<'button'>, 'children' | 'className' | 'style'>): import("react").JSX.Element;
/** A row of small controls above a list. */
export declare const Toolbar: ({ children, className }: {
    children: ReactNode;
    className?: string;
}) => import("react").JSX.Element;
/**
 * What changes the page as a whole, where the thumb is: which view, which week. It lies on the tab bar and belongs to one page,
 * so it is never a way to another place. The page below gets the room by itself (`--dock`).
 */
export declare const Dock: ({ children, label }: {
    children: ReactNode;
    label: string;
}) => import("react").JSX.Element;
export {};
