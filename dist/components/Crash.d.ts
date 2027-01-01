import { Component, type ReactNode } from 'react';
/** Saves what can be read. Gives the parts that couldn't be, by name, or null when the saving was cancelled. */
export type Rescue = () => Promise<readonly string[] | null>;
/**
 * Reads every part of an app's data on its own, so that one broken part doesn't take the others with it.
 * Fails only when nothing at all can be read.
 */
export declare function readWhatWorks<T>(names: readonly string[], read: (name: string) => Promise<T[]>): Promise<{
    data: Record<string, T[]>;
    lost: string[];
}>;
/** Instead of a white page: what happened, a way back, and a way to my data. */
export declare function CrashScreen({ detail, onReload, onBackUp }: {
    detail?: string;
    onReload: () => void;
    onBackUp: Rescue;
}): import("react").JSX.Element;
/** Around a whole app. `app`: its short name, to tell its reloads from those of the others. */
export declare class CrashBoundary extends Component<{
    app: string;
    onBackUp: Rescue;
    children: ReactNode;
}, {
    error: Error | null;
}> {
    state: {
        error: Error | null;
    };
    static getDerivedStateFromError(error: unknown): {
        error: Error;
    };
    componentDidCatch(error: Error): void;
    render(): string | number | bigint | boolean | import("react").JSX.Element | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined;
}
