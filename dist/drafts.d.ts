export type GuidePlace = 'start' | 'templates' | 'paste' | 'check' | 'steps';
export interface Draft<T> {
    savedAt: string;
    place: GuidePlace;
    /** The step I was on. */
    at: string | null;
    fields: T;
    /** What was pasted, as it is in the field. */
    text: string;
}
export interface DraftStore<T> {
    read: () => Draft<T> | null;
    write: (draft: Omit<Draft<T>, 'savedAt'>) => void;
    clear: () => void;
    subscribe: (changed: () => void) => () => void;
}
/**
 * One draft per `key`. `clean` gets what was stored, perhaps by an older version of the app, and returns what still fits, or null
 * if nothing does. It may throw: then there is no draft. Without storage (a private window) a flow simply isn't remembered.
 */
export declare function draftStore<T>({ key, clean }: {
    key: string;
    clean: (fields: unknown) => T | null;
}): DraftStore<T>;
/** The draft that is waiting, for a button that says "Continue". */
export declare const useDraft: <T>(store: DraftStore<T>) => Draft<T> | null;
/** "today", "yesterday", "on 3 December", with the year if it's another one. */
export declare function draftDay(savedAt: string, now?: Date): string;
/**
 * The lines of a text from a chat. With a code block in it only the block counts, without its marks. Line numbers stay the same,
 * so an error can be shown where it is.
 */
export declare function pastedLines(text: string): string[];
/** Puts text on the clipboard. False if the phone doesn't allow it. */
export declare function copyText(text: string): Promise<boolean>;
/**
 * Whether the "Set up" card of an empty app is shown, and how to dismiss it. `empty` is undefined while that isn't known yet.
 * Dismissed, it stays away until the app had something in it and is empty again.
 */
export declare function useSetUpCard(key: string, empty: boolean | undefined): [shown: boolean, dismiss: () => void];
