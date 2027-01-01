import { useSyncExternalStore } from 'react';

/** The part of the screen the on-screen keyboard leaves free, in pixels from the top of the page's window. */
export interface FreeArea { top: number; height: number }

const MIN_KEYBOARD = 120; // less than this is a browser toolbar

/**
 * iPhone puts the keyboard over the page without making it smaller, and slides the page up behind it. Only
 * the visual viewport tells what is still visible. Null without a keyboard, and while zoomed in.
 */
function freeArea(): string | null {
  const view = window.visualViewport;
  if (!view || Math.abs(view.scale - 1) > 0.01 || window.innerHeight - view.height < MIN_KEYBOARD) return null;
  return `${Math.max(0, Math.round(view.offsetTop))} ${Math.round(view.height)}`; // text, so an unchanged area compares equal
}
function subscribe(changed: () => void) {
  const view = window.visualViewport;
  view?.addEventListener('resize', changed); view?.addEventListener('scroll', changed);
  return () => { view?.removeEventListener('resize', changed); view?.removeEventListener('scroll', changed); };
}
/** What is left of the screen while the keyboard is open, else null. */
export function useKeyboardArea(): FreeArea | null {
  const area = useSyncExternalStore(subscribe, freeArea);
  if (area === null) return null;
  const [top, height] = area.split(' ').map(Number) as [number, number];
  return { top, height };
}
