import type { ReactNode } from 'react';
/** A big value with its unit, smaller and quieter. Digits keep their width, so nothing jumps while counting. */
export declare function BigNumber({ value, unit, size, className }: {
    value: ReactNode;
    unit?: ReactNode;
    size?: 's' | 'm' | 'l';
    className?: string;
}): import("react").JSX.Element;
/** "1 h 30" or "80 kg × 6": the digits in full, everything between them small and quiet. */
export declare function Amount({ text }: {
    text: string;
}): import("react").JSX.Element;
/** A value with its label, for one or several side by side. */
export declare function Stat({ label, value, unit, detail, size }: {
    label: ReactNode;
    value: ReactNode;
    unit?: ReactNode;
    detail?: ReactNode;
    size?: 's' | 'm' | 'l';
}): import("react").JSX.Element;
