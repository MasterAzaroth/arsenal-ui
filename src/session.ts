/** What a mode has to remember, and the sums behind gestures and timers. No drawing here, so all of it can be tested. */
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

/* ---- a clock made of timestamps ---- */

/** Nothing ticks here: the time is worked out from when it started. Locking the phone or reloading loses nothing. */
export interface Clock { /** When the current run began, or null while paused. */ since: number | null; /** ms from the runs before. */ before: number }
export const startClock = (now: number): Clock => ({ since: now, before: 0 });
export const elapsed = (c: Clock, now: number): number => c.before + (c.since === null ? 0 : Math.max(0, now - c.since));
export const pauseClock = (c: Clock, now: number): Clock => ({ since: null, before: elapsed(c, now) });
export const resumeClock = (c: Clock, now: number): Clock => (c.since === null ? { since: now, before: c.before } : c);
/** Below zero once the time is over. */
export const remaining = (c: Clock, total: number, now: number): number => total - elapsed(c, now);

/** 4:05 or 1:04:05. A countdown shows started seconds, so it begins with the full time and ends at 0:00. */
export function clockText(ms: number, up = true): string {
  const all = up ? Math.floor(Math.max(0, ms) / 1000) : Math.ceil(Math.max(0, ms) / 1000);
  const h = Math.floor(all / 3600), m = Math.floor((all % 3600) / 60), s = String(all % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

/** The current time, again every `every` ms. null stands still. It catches up at once when the app comes back. */
export function useNow(every: number | null = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (every === null) return;
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, every);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', tick); };
  }, [every]);
  return now;
}

/* ---- gestures ---- */

/** Which page a sideways scroll shows. */
export const pageAt = (left: number, step: number, count: number): number => (step > 0 && count > 0 ? Math.min(count - 1, Math.max(0, Math.round(left / step))) : 0);

/** From one page right onto another, with nothing in between. A finger takes a scroll step by step. */
export const jumped = (from: number, to: number, step: number): boolean => step > 0 && Math.abs(to - from) > step - 2 && Math.abs(to - Math.round(to / step) * step) < 2;

/** Does letting go close it? A long way down, or a short quick flick. `speed` in px per second. */
export const closes = (offset: number, speed: number, height: number): boolean => offset > height * 0.22 || (offset > 24 && speed > 600);

/** What a finger is doing after the first few pixels. Down has to be clearly down, so a slanted swipe still turns the page. */
export function intent(dx: number, dy: number, slack = 8): 'none' | 'down' | 'other' {
  if (Math.hypot(dx, dy) < slack) return 'none';
  return dy > 0 && dy > Math.abs(dx) * 1.2 ? 'down' : 'other';
}

/* ---- coming back ---- */

const kept = new Map<string, unknown>();
const watchers = new Set<() => void>();
const changed = () => watchers.forEach(w => w());
const watch = (w: () => void) => { watchers.add(w); return () => { watchers.delete(w); }; };

/** Like useState, but it stays when the mode closes. Opening it again shows exactly what was there. Lives in memory. */
export function useResume<T>(key: string, initial: T | (() => T)): [T, (next: T | ((now: T) => T)) => void] {
  const [first] = useState(initial);
  const read = useCallback(() => (kept.has(key) ? (kept.get(key) as T) : first), [key, first]);
  // Opening it is enough to have something to come back to: a clock that started must not start again.
  useEffect(() => { if (!kept.has(key)) { kept.set(key, first); changed(); } }, [key, first]);
  const value = useSyncExternalStore(watch, read);
  const set = useCallback((next: T | ((now: T) => T)) => {
    kept.set(key, typeof next === 'function' ? (next as (now: T) => T)(read()) : next);
    changed();
  }, [key, read]);
  return [value, set];
}
/** Is there something to come back to? */
export const useKept = (key: string): boolean => useSyncExternalStore(watch, () => kept.has(key));
/** Forgets everything whose key starts with this. Call it when the session is really over. */
export function forget(prefix = ''): void {
  for (const key of [...kept.keys()]) if (key.startsWith(prefix)) kept.delete(key);
  changed();
}

/** Keeps the screen on while `on`. Installed apps on the iPhone can do this since iOS 18.4; elsewhere nothing happens. */
export function useWakeLock(on: boolean): void {
  useEffect(() => {
    const screenLock = (navigator as { wakeLock?: { request: (kind: 'screen') => Promise<{ release: () => Promise<void> }> } }).wakeLock;
    if (!on || !screenLock) return;
    let lock: { release: () => Promise<void> } | undefined, over = false;
    // iOS lets go of it whenever the app goes to the background, so ask again on the way back.
    const ask = () => { if (document.visibilityState === 'visible') screenLock.request('screen').then(l => { if (over) void l.release(); else lock = l; }, () => undefined); };
    ask();
    document.addEventListener('visibilitychange', ask);
    return () => { over = true; document.removeEventListener('visibilitychange', ask); void lock?.release().catch(() => undefined); };
  }, [on]);
}
