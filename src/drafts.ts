/** What a guided flow remembers until it is finished. On this phone only: outside the app's data, and never in a backup. */
import { useEffect, useSyncExternalStore } from 'react';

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

const PLACES: readonly unknown[] = ['start', 'templates', 'paste', 'check', 'steps'] satisfies GuidePlace[];
const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

/**
 * One draft per `key`. `clean` gets what was stored, perhaps by an older version of the app, and returns what still fits, or null
 * if nothing does. It may throw: then there is no draft. Without storage (a private window) a flow simply isn't remembered.
 */
export function draftStore<T>({ key, clean }: { key: string; clean: (fields: unknown) => T | null }): DraftStore<T> {
  const watchers = new Set<() => void>();
  const changed = () => watchers.forEach(w => w());
  let known: string | null = null, draft: Draft<T> | null = null;
  const parse = (raw: string): Draft<T> | null => {
    try {
      const all: unknown = JSON.parse(raw);
      if (!isObject(all)) return null;
      const fields = clean(all.fields);
      if (fields === null) return null;
      const saved = typeof all.savedAt === 'string' && !Number.isNaN(Date.parse(all.savedAt)) ? all.savedAt : new Date(0).toISOString();
      return { savedAt: saved, place: PLACES.includes(all.place) ? all.place as GuidePlace : 'steps', at: typeof all.at === 'string' ? all.at : null, fields, text: typeof all.text === 'string' ? all.text : '' };
    } catch { return null; }
  };
  return {
    read: () => {
      let raw: string | null = null;
      try { raw = localStorage.getItem(key); } catch { /* No storage, no draft. */ }
      // The same object as long as nothing changed, so screens can watch it.
      if (raw !== known) { known = raw; draft = raw === null ? null : parse(raw); }
      return draft;
    },
    write: next => {
      try { localStorage.setItem(key, JSON.stringify({ savedAt: new Date().toISOString(), ...next })); } catch { /* Full or blocked: the flow goes on, it just can't be continued later. */ }
      changed();
    },
    clear: () => { try { localStorage.removeItem(key); } catch { /* There was none. */ } changed(); },
    subscribe: w => { watchers.add(w); return () => { watchers.delete(w); }; },
  };
}
/** The draft that is waiting, for a button that says "Continue". */
export const useDraft = <T,>(store: DraftStore<T>): Draft<T> | null => useSyncExternalStore(store.subscribe, store.read);

/** "today", "yesterday", "on 3 December", with the year if it's another one. */
export function draftDay(savedAt: string, now = new Date()): string {
  const then = new Date(savedAt), day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), ago = Math.round((day(now) - day(then)) / 86_400_000);
  if (ago <= 0) return 'today';
  if (ago === 1) return 'yesterday';
  return `on ${then.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', ...(then.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) })}`;
}

const FENCE = /^\s*(```|~~~)[\w-]*\s*$/;
/**
 * The lines of a text from a chat. With a code block in it only the block counts, without its marks. Line numbers stay the same,
 * so an error can be shown where it is.
 */
export function pastedLines(text: string): string[] {
  const lines = text.replace(/\r\n?/g, '\n').replace(/[\u00a0\u2007\u202f]/g, ' ').replace(/[\u200b\u2060\ufeff]/g, '').split('\n');
  const blocks = lines.filter(l => FENCE.test(l)).length > 1;
  let inside = !blocks;
  return lines.map(l => {
    if (!FENCE.test(l)) return inside ? l.trimEnd() : '';
    if (blocks) inside = !inside;
    return '';
  });
}

/** Puts text on the clipboard. False if the phone doesn't allow it. */
export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

const CARD = 'arsenal-setup-';
const cardWatchers = new Set<() => void>();
const wasDismissed = (key: string) => { try { return localStorage.getItem(CARD + key) === 'dismissed'; } catch { return false; } };
const setDismissed = (key: string, to: boolean) => {
  if (wasDismissed(key) === to) return;
  try { if (to) localStorage.setItem(CARD + key, 'dismissed'); else localStorage.removeItem(CARD + key); } catch { /* It shows again, nothing worse. */ }
  cardWatchers.forEach(w => w());
};
const watchCards = (w: () => void) => { cardWatchers.add(w); return () => { cardWatchers.delete(w); }; };
/**
 * Whether the "Set up" card of an empty app is shown, and how to dismiss it. `empty` is undefined while that isn't known yet.
 * Dismissed, it stays away until the app had something in it and is empty again.
 */
export function useSetUpCard(key: string, empty: boolean | undefined): [shown: boolean, dismiss: () => void] {
  const gone = useSyncExternalStore(watchCards, () => wasDismissed(key));
  useEffect(() => { if (empty === false) setDismissed(key, false); }, [key, empty]);
  return [empty === true && !gone, () => setDismissed(key, true)];
}
