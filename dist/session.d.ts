/** Nothing ticks here: the time is worked out from when it started. Locking the phone or reloading loses nothing. */
export interface Clock {
    since: number | null; /** ms from the runs before. */
    before: number;
}
export declare const startClock: (now: number) => Clock;
export declare const elapsed: (c: Clock, now: number) => number;
export declare const pauseClock: (c: Clock, now: number) => Clock;
export declare const resumeClock: (c: Clock, now: number) => Clock;
/** Below zero once the time is over. */
export declare const remaining: (c: Clock, total: number, now: number) => number;
/** 4:05 or 1:04:05. A countdown shows started seconds, so it begins with the full time and ends at 0:00. */
export declare function clockText(ms: number, up?: boolean): string;
/** The current time, again every `every` ms. null stands still. It catches up at once when the app comes back. */
export declare function useNow(every?: number | null): number;
/** Which page a sideways scroll shows. */
export declare const pageAt: (left: number, step: number, count: number) => number;
/** From one page right onto another, with nothing in between. A finger takes a scroll step by step. */
export declare const jumped: (from: number, to: number, step: number) => boolean;
/** Does letting go close it? A long way down, or a short quick flick. `speed` in px per second. */
export declare const closes: (offset: number, speed: number, height: number) => boolean;
/** What a finger is doing after the first few pixels. Down has to be clearly down, so a slanted swipe still turns the page. */
export declare function intent(dx: number, dy: number, slack?: number): 'none' | 'down' | 'other';
/** Like useState, but it stays when the mode closes. Opening it again shows exactly what was there. Lives in memory. */
export declare function useResume<T>(key: string, initial: T | (() => T)): [T, (next: T | ((now: T) => T)) => void];
/** Is there something to come back to? */
export declare const useKept: (key: string) => boolean;
/** Forgets everything whose key starts with this. Call it when the session is really over. */
export declare function forget(prefix?: string): void;
/** Keeps the screen on while `on`. Installed apps on the iPhone can do this since iOS 18.4; elsewhere nothing happens. */
export declare function useWakeLock(on: boolean): void;
