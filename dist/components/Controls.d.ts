import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { type IconName } from './Icon.tsx';
export type ButtonVariant = 'primary' | 'secondary' | 'plain' | 'quiet' | 'destructive';
export declare function Button({ variant, size, icon, loading, block, disabled, children, className, ...rest }: {
    variant?: ButtonVariant;
    size?: 'm' | 'l';
    icon?: IconName;
    loading?: boolean;
    block?: boolean;
} & ComponentPropsWithoutRef<'button'>): import("react").JSX.Element;
/** The label is what VoiceOver says; it's required because there is no text. */
export declare function IconButton({ icon, label, variant, size, className, ...rest }: {
    icon: IconName;
    label: string;
    variant?: 'plain' | 'soft' | 'filled';
    size?: 20 | 24;
} & Omit<ComponentPropsWithoutRef<'button'>, 'children'>): import("react").JSX.Element;
export declare function Segmented<T extends string | number>({ value, options, onChange, label }: {
    value: T;
    options: readonly {
        value: T;
        label: ReactNode;
        name?: string;
    }[];
    onChange: (value: T) => void;
    label: string;
}): import("react").JSX.Element;
/** For filters and quick choices. Selected is a stronger grey with bold text; the accent stays free for what matters. */
export declare function Chip({ selected, dot, icon, children, className, ...rest }: {
    selected?: boolean;
    dot?: string;
    icon?: IconName;
} & ComponentPropsWithoutRef<'button'>): import("react").JSX.Element;
/** Chips in one line that scrolls to the screen's edge. */
export declare const ChipRow: ({ children, label }: {
    children: ReactNode;
    label: string;
}) => import("react").JSX.Element;
export declare function Toggle({ checked, onChange, label, disabled }: {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: string;
    disabled?: boolean;
}): import("react").JSX.Element;
/** The round tick of a task, a set or a step. `colour` is the area it belongs to. */
export declare function Check({ checked, onChange, label, colour, disabled, size }: {
    checked: boolean;
    onChange: (e: React.MouseEvent<HTMLButtonElement>) => void;
    label: string;
    colour?: string;
    disabled?: boolean; /** 28 where it's tapped in a hurry. */
    size?: 24 | 28;
}): import("react").JSX.Element;
/** `size="l"`: big digits with wide buttons below, for modes, where it's read at arm's length and tapped without looking. */
export declare function Stepper({ value, onChange, label, unit, step, min, max, size }: {
    value: number;
    onChange: (value: number) => void;
    label: string;
    unit?: string;
    step?: number;
    min?: number;
    max?: number;
    size?: 'm' | 'l';
}): import("react").JSX.Element;
interface FieldProps {
    label?: string;
    hideLabel?: boolean;
    error?: string;
    icon?: IconName;
    unit?: string;
    trail?: ReactNode;
}
export declare function TextField({ label, hideLabel, error, icon, trail, ...rest }: FieldProps & {
    label: string;
} & Omit<ComponentPropsWithoutRef<'input'>, 'className'>): import("react").JSX.Element;
export declare function NumberField({ label, hideLabel, error, icon, unit, value, onChange, ...rest }: FieldProps & {
    label: string;
    value: number | null;
    onChange: (value: number | null) => void;
} & Omit<ComponentPropsWithoutRef<'input'>, 'className' | 'value' | 'onChange'>): import("react").JSX.Element;
export declare function SearchField({ label, value, onChange, ...rest }: {
    label: string;
    value: string;
    onChange: (value: string) => void;
} & Omit<ComponentPropsWithoutRef<'input'>, 'className' | 'value' | 'onChange'>): import("react").JSX.Element;
export declare const InlineError: ({ children, id }: {
    children: ReactNode;
    id?: string;
}) => import("react").JSX.Element;
export {};
