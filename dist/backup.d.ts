/** Days to choose from in Settings. 0 means never. */
export declare const REMIND_AFTER: readonly [3, 7, 14, 30, 0];
export declare const REMIND_DEFAULT = 7;
export declare const remindText: (days: number) => string;
export interface BackupState {
    /** When the last backup was made, or `null` if there never was one. */
    last: string | null;
    /** Something of one's own was entered or changed since then. */
    changed: boolean;
    /** Days after which to remind. 0 means never. */
    every: number;
    /** When the reminder was last put away. It stays away for just as many days, and a new backup ends that. */
    hidden: string | null;
}
export declare function backupDue({ last, changed, every, hidden }: BackupState, now: number): boolean;
/** One of them, and any other number of them: `['new entry', 'new entries']`. */
export type CountWords = readonly [one: string, many: string];
/** "Last backup 9 days ago · 23 new entries" */
export declare function backupText({ last, count, words }: {
    last: string | null;
    count?: number;
    words: CountWords;
}, now: number): string;
/** For Settings: "today", "yesterday", "24 December", "24 December 2025", or "never". */
export declare function backupDay(last: string | null, now: number): string;
