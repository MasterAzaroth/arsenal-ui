import { type ReactNode } from 'react';
import { type BackupState, type CountWords } from '../backup.ts';
/**
 * The quiet reminder at the very end of an app's first page. It is only there when a backup is due, and gone at once after one.
 * `count` and `words` say what a backup would save: "23 new entries".
 */
export declare function BackupLine({ count, words, busy, onBackUp, onHide, className, ...state }: BackupState & {
    count?: number;
    words: CountWords; /** One is being made. */
    busy?: boolean;
    onBackUp: () => void;
    onHide: () => void;
    className?: string;
}): import("react").JSX.Element | null;
/** Whether the browser promises to keep the data. */
export type StorageState = 'safe' | 'not-protected' | 'almost-full';
/** Real risk right now, so it stands at the top, unlike the reminder. */
export declare function StorageBanner({ state, onBackUp, onClose }: {
    state: Exclude<StorageState, 'safe'>;
    onBackUp: () => void;
    onClose: () => void;
}): import("react").JSX.Element;
/** Backup in Settings: the same rows in the same order in every app. */
export declare function BackupSettings({ backUp, busy, onRestore, last, every, onEvery, footer, icons, children }: {
    /** One way to make a backup, or two: with and without photos. */
    backUp: readonly {
        label?: string;
        run: () => void;
    }[];
    /** Said next to the first one while a backup is being made. */ busy?: string | false;
    onRestore: () => void;
    last: string | null;
    every: number;
    onEvery: (days: number) => void;
    /** What a backup of this app holds. */ footer?: ReactNode; /** Off where the other rows on the page have none. */
    icons?: boolean;
    children?: ReactNode;
}): import("react").JSX.Element;
