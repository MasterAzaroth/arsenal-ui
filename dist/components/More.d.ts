import { type ReactNode } from 'react';
/**
 * The rest of a form, behind one row. Closed at first; after that it is as I left it, for every form with this `id`.
 * `hint` names what is inside, best of all what is filled in there.
 */
export declare function More({ id, label, hint, children }: {
    id: string;
    label?: string;
    hint?: ReactNode;
    children: ReactNode;
}): import("react").JSX.Element;
