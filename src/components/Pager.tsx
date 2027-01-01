import { useReducedMotion } from 'motion/react';
import { Children, useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { jumped, pageAt } from '../session.ts';

/** So long after a touch or the wheel a scroll is still mine, also when the phone is too busy to report every step. */
const HAND_MS = 1500;

/**
 * Neighbours side by side: days, exercises, skills. The scrolling is the phone's own, so it follows the finger and can be caught halfway.
 * `peek` lets that many px of the neighbours show. Put `PagerDots` or a strip next to it: a swipe always has a visible twin.
 */
export function Pager({ index, onIndex, label, peek = 0, gap = 0, className = '', children }: {
  index: number; onIndex: (index: number) => void; label: string; peek?: number; gap?: number; className?: string; children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null), still = useReducedMotion() ?? false;
  const pages = Children.toArray(children), count = pages.length;
  /** Where a tap is taking us. Pages on the way there aren't reported. */
  const target = useRef<number | null>(null), shown = useRef(index), first = useRef(true);
  /** Where it stood at the last scroll, and when it was touched last. */
  const stood = useRef(0), hand = useRef(-HAND_MS);
  const step = useCallback(() => { const el = box.current; return el ? el.clientWidth - 2 * peek + gap : 0; }, [peek, gap]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    if (first.current) { first.current = false; el.scrollLeft = stood.current = index * step(); shown.current = index; return; }
    if (index === shown.current) return;
    shown.current = index; target.current = index;
    el.scrollTo?.({ left: index * step(), behavior: still ? 'auto' : 'smooth' });
    // A busy phone may still be on its way. Then it arrives at once, or the rest of the way would be taken for a swipe back.
    const late = setTimeout(() => { if (target.current === null) return; target.current = null; el.scrollLeft = stood.current = shown.current * step(); }, 900);
    return () => clearTimeout(late);
  }, [index, step, still]);

  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(() => { el.scrollLeft = stood.current = shown.current * step(); });
    watch.observe(el);
    return () => watch.disconnect();
  }, [step]);

  const onScroll = () => {
    const el = box.current;
    if (!el) return;
    const from = stood.current;
    stood.current = el.scrollLeft;
    if (target.current !== null) { if (Math.abs(el.scrollLeft - target.current * step()) < 2) target.current = null; return; }
    const now = pageAt(el.scrollLeft, step(), count);
    if (now === shown.current) return;
    // A browser brings things into view by itself, for example a button that gets the focus while the page is still opening. That isn't a swipe, and must not be remembered as one.
    if (performance.now() - hand.current > HAND_MS && jumped(from, el.scrollLeft, step())) { el.scrollLeft = stood.current = shown.current * step(); return; }
    shown.current = now; onIndex(now);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by || (e.target as Element).closest('input, textarea, [role=radiogroup], [role=slider]')) return;
    const to = Math.min(count - 1, Math.max(0, index + by));
    if (to !== index) { e.preventDefault(); onIndex(to); }
  };
  /** Tapping the edge of a neighbour brings it in. */
  const onClick = (e: MouseEvent) => {
    if (!peek || !box.current || (e.target as Element).closest('.ui-page:not([inert])')) return;
    const x = e.clientX - box.current.getBoundingClientRect().left;
    const to = x < peek + gap ? index - 1 : x > box.current.clientWidth - peek - gap ? index + 1 : index;
    if (to >= 0 && to < count && to !== index) onIndex(to);
  };
  return (
    <div ref={box} role="group" aria-roledescription="pages" aria-label={label} className={`ui-pager ${className}`} style={{ '--peek': `${peek}px`, '--gap': `${gap}px` } as CSSProperties}
      onScroll={onScroll} onKeyDown={onKeyDown} onClick={onClick} onPointerDown={() => { target.current = null; hand.current = performance.now(); }} onTouchMove={() => { hand.current = performance.now(); }} onWheel={() => { hand.current = performance.now(); }}>
      {pages.map((page, i) => <div key={i} className="ui-page" inert={i !== index} aria-label={`${i + 1} of ${count}`} role="group">{page}</div>)}
    </div>
  );
}

export type PageState = 'open' | 'done' | 'skipped';
const SAID: Record<PageState, string> = { open: '', done: ', done', skipped: ', skipped' };
/**
 * One dot per page. With `onIndex` each can be tapped, and `names` are read aloud. Without, they only show where I am: for a mode
 * whose pages turn by swiping and by a list, where dots this small would be a target that is easy to miss. `states`: for steps
 * that get done, filled once they are.
 */
export function PagerDots({ index, onIndex, names, colours, states }: { index: number; onIndex?: (index: number) => void; names: string[]; colours?: (string | undefined)[]; states?: PageState[] }) {
  const look = (i: number) => ({ className: 'ui-page-dot', 'data-state': states?.[i], 'aria-current': i === index ? 'page' as const : undefined, style: colours?.[i] ? { '--dot': colours[i] } as CSSProperties : undefined });
  if (!onIndex) return <div className="ui-dots" data-only-shown="true" aria-hidden="true">{names.map((_, i) => <span key={i} {...look(i)} />)}</div>;
  return (
    <div className="ui-dots" role="group" aria-label="Pages">
      {names.map((name, i) => <button key={i} type="button" {...look(i)} aria-label={`${name}${states?.[i] ? SAID[states[i]] : ''}`} onClick={() => onIndex(i)} />)}
    </div>
  );
}
