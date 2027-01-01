import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { motion as timing } from '../tokens.ts';

export type PullStop = 'peek' | 'half' | 'full';
const ORDER: PullStop[] = ['peek', 'half', 'full'];

/** Which stop a panel comes to rest at: the nearest one to where the push would carry it. `speed` in px per ms, up is negative. */
export function stopFor(shown: number, speed: number, heights: Record<PullStop, number>): PullStop {
  const goal = shown - speed * 160;
  return ORDER.reduce((best, s) => (Math.abs(heights[s] - goal) < Math.abs(heights[best] - goal) ? s : best), 'peek' as PullStop);
}

/**
 * A panel that is always there, over a map for example. At `peek` only its head shows; pulled up it stops halfway and at the top.
 * It never blocks the page behind it, except at the very top. The grabber is a button, for everyone who doesn't pull.
 */
export function PullUp({ stop, onStop, head, children, label, onPeek, below = 'calc(var(--tab-bar) + var(--safe-b) + var(--dock, 0px))' }: {
  stop: PullStop; onStop: (stop: PullStop) => void; /** What shows at `peek`. */ head: ReactNode; children?: ReactNode; label: string;
  /** Tells how tall it is at `peek` and half open, in px, so the page can keep clear of it. */
  onPeek?: (peek: number, half: number) => void;
  /** What it stands on: the tab bar, and the `Dock` if there is one. */
  below?: string;
}) {
  const still = useReducedMotion() ?? false;
  const panel = useRef<HTMLElement>(null), top = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null);
  const [heights, setHeights] = useState<Record<PullStop, number>>({ peek: 0, half: 0, full: 0 });
  /** How much of it shows, in px. */
  const shown = useMotionValue(0);
  const y = useTransform(shown, s => heights.full - s), dim = useTransform(shown, [heights.half, Math.max(heights.half + 1, heights.full)], [0, 1]);
  const now = useRef({ stop, onStop, onPeek, heights });
  useEffect(() => { now.current = { stop, onStop, onPeek, heights }; });

  const measure = useCallback(() => {
    const el = panel.current;
    if (!el || !top.current) return;
    const room = parseFloat(getComputedStyle(el).getPropertyValue('max-height')) || innerHeight * 0.8;
    const peek = top.current.offsetHeight, all = peek + (inner.current?.offsetHeight ?? 0), full = Math.max(peek, Math.min(room, all)), half = Math.max(peek, Math.min(full, Math.round(room * 0.56)));
    setHeights(h => (h.peek === peek && h.half === half && h.full === full ? h : { peek, half, full }));
  }, []);
  useLayoutEffect(() => {
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    if (top.current) watch.observe(top.current);
    if (inner.current) watch.observe(inner.current);
    addEventListener('resize', measure);
    return () => { watch.disconnect(); removeEventListener('resize', measure); };
  }, [measure]);
  // A dock that comes or goes changes the room above it.
  useLayoutEffect(measure);
  // Only when they change, not on every render of the page.
  useEffect(() => { now.current.onPeek?.(heights.peek, heights.half); }, [heights.peek, heights.half]);

  const first = useRef(true);
  useLayoutEffect(() => {
    const to = heights[stop];
    if (stop === 'peek' && list.current) list.current.scrollTop = 0;
    if (first.current || still) { first.current = !heights.peek; shown.set(to); return; }
    const run = animate(shown, to, timing.spring as object);
    return () => run.stop();
  }, [stop, heights, shown, still]);

  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    let start: { id: number; x: number; y: number; from: number; inList: boolean } | null = null, dragging = false, swallow = false, trail: [t: number, y: number][] = [];
    const down = (e: PointerEvent) => {
      swallow = false;
      if (e.button || start || (e.target as Element).closest('input, textarea')) return;
      start = { id: e.pointerId, x: e.clientX, y: e.clientY, from: shown.get(), inList: !!list.current?.contains(e.target as Node) };
      dragging = false; trail = [];
    };
    const move = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!dragging) {
        if (Math.hypot(dx, dy) < 8) return;
        // Sideways belongs to the rows. At the top the list scrolls; only pulling down from its beginning moves the panel.
        const scrolls = now.current.stop === 'full' && start.inList && (dy < 0 || (list.current?.scrollTop ?? 0) > 0);
        if (Math.abs(dy) < Math.abs(dx) * 1.2 || scrolls) { start = null; return; }
        dragging = true; swallow = true;
        el.setPointerCapture(e.pointerId);
      }
      trail = [...trail.filter(([t]) => e.timeStamp - t < 90), [e.timeStamp, e.clientY]];
      const h = now.current.heights, to = start.from - dy;
      shown.set(to > h.full ? h.full + (to - h.full) * 0.15 : to < h.peek ? h.peek + (to - h.peek) * 0.25 : to);
    };
    const up = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return;
      start = null;
      if (!dragging) return;
      dragging = false;
      const [t0, y0] = trail[0] ?? [0, 0], [t1, y1] = trail.at(-1) ?? [0, 0], speed = t1 > t0 && e.timeStamp - t1 < 60 ? (y1 - y0) / (t1 - t0) : 0;
      const { heights: h, stop: was, onStop: tell } = now.current, to = e.type === 'pointerup' ? stopFor(shown.get(), speed, h) : was;
      if (to === was) void animate(shown, h[to], timing.spring as object); else tell(to);
    };
    const click = (e: MouseEvent) => { if (swallow) { swallow = false; e.preventDefault(); e.stopPropagation(); } };
    // At the top the list may scroll by touch, except when it's pulled down from its beginning.
    let touch: { x: number; y: number } | null = null;
    const touchStart = (e: TouchEvent) => { const t = e.touches[0]; touch = t ? { x: t.clientX, y: t.clientY } : null; };
    const touchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!touch || !t || now.current.stop !== 'full' || !e.cancelable) return;
      const dy = t.clientY - touch.y;
      if (dy > 0 && dy > Math.abs(t.clientX - touch.x) && (list.current?.scrollTop ?? 0) <= 0) e.preventDefault();
    };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('click', click, true); el.addEventListener('touchstart', touchStart, { passive: true }); el.addEventListener('touchmove', touchMove, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      el.removeEventListener('click', click, true); el.removeEventListener('touchstart', touchStart); el.removeEventListener('touchmove', touchMove);
    };
  }, [shown]);

  const more = heights.full > heights.peek + 1;
  const next: PullStop = stop === 'peek' ? 'half' : stop === 'half' && heights.full > heights.half + 1 ? 'full' : 'peek';
  return (
    <>
      <motion.div className="ui-pull-dim" style={{ opacity: dim, pointerEvents: stop === 'full' && heights.full > heights.half + 1 ? 'auto' : 'none' }} onClick={() => onStop('peek')} />
      <motion.section ref={panel} aria-label={label} className="ui-pull" data-stop={stop} style={{ y, height: heights.full || undefined, '--pull-below': below } as unknown as CSSProperties}
        onKeyDown={e => { if (e.key === 'Escape' && stop !== 'peek' && !e.defaultPrevented) { e.stopPropagation(); onStop('peek'); } }}>
        <div ref={top} className="ui-pull-head">
          {more ? <button type="button" className="ui-pull-grab" aria-expanded={stop !== 'peek'} aria-label={next === 'peek' ? `${label}: show less` : `${label}: show more`} onClick={() => onStop(next)}><span className="ui-grabber" /></button> : <div className="ui-pull-grab" />}
          {head}
        </div>
        <div ref={list} className="ui-pull-list" inert={stop === 'peek'}><div ref={inner}>{children}</div></div>
      </motion.section>
    </>
  );
}
