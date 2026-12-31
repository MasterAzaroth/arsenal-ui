import { useEffect, useLayoutEffect, useRef, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export interface PeekPlace { left: number; right: number; top: number; bottom: number }
/** Away from the sides, from what was tapped, from the clock at the top and from the edge at the bottom. */
const SIDE = 12, GAP = 10, TOP = 66, BOTTOM = 40;

/**
 * A small look at something that was tapped, right beside it, without leaving the screen. It takes no room and holds nothing up:
 * a tap anywhere else, a scroll or Escape closes it. For more than a look, use a sheet.
 *
 * `away` hides it but keeps it, while something is being dragged out of it.
 */
export function Peek({ at, label, onClose, away = false, children }: { at: PeekPlace; label: string; onClose: () => void; away?: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);
  useLayoutEffect(() => {
    const el = box.current!, list = el.firstElementChild as HTMLElement, scrolled = list.scrollTop;
    list.style.maxHeight = '';
    // Above if it fits there, or else where there is more room. What still doesn't fit scrolls in it.
    const over = at.top - GAP - TOP, under = innerHeight - at.bottom - GAP - BOTTOM, above = el.offsetHeight <= over || (el.offsetHeight > under && over > under);
    list.style.maxHeight = `${Math.max(120, above ? over : under)}px`;
    list.scrollTop = scrolled;
    const w = el.offsetWidth, h = el.offsetHeight, middle = (at.left + at.right) / 2, left = Math.min(innerWidth - SIDE - w, Math.max(SIDE, middle - w / 2));
    el.dataset['side'] = above ? 'above' : 'below';
    Object.assign(el.style, { left: `${left}px`, top: `${above ? at.top - GAP - h : at.bottom + GAP}px` });
    el.style.setProperty('--tip', `${Math.min(w - 20, Math.max(20, middle - left))}px`);
  });
  useEffect(() => {
    if (away) return;
    let swallow = false;
    // On a line the next tap may mean another block, so the line decides itself.
    const free = (e: Event) => { const t = e.target as Element; return !!box.current?.contains(t) || !!t.closest?.('.ui-day-hits'); };
    const down = (e: Event) => { swallow = !free(e); if (swallow) close.current(); };
    // The tap that closes it does nothing else.
    const click = (e: Event) => { if (!swallow) return; swallow = false; e.preventDefault(); e.stopPropagation(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close.current(); } };
    const scroll = (e: Event) => { if (!box.current?.contains(e.target as Node)) close.current(); };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('click', click, true);
    document.addEventListener('keydown', key, true);
    document.addEventListener('scroll', scroll, true);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('keydown', key, true);
      document.removeEventListener('scroll', scroll, true);
      // The click of that tap comes when this is already gone. It is the only one that is meant.
      const done = () => { document.removeEventListener('click', click, true); document.removeEventListener('pointerdown', done, true); };
      if (!swallow) { done(); return; }
      document.addEventListener('pointerdown', done, true);
      setTimeout(done, 700);
    };
  }, [away]);
  return createPortal(<div ref={box} role="dialog" aria-label={label} className="ui-peek" data-away={away || undefined}><div className="ui-peek-in">{children}</div></div>, document.body);
}

type PeekItemProps = { title: ReactNode; sub?: ReactNode; colour?: string | undefined; busy?: boolean } & Omit<ComponentPropsWithRef<'button'>, 'title'>;
/** One line in it: what it is, and in smaller words the rest. With `onClick` it opens. */
export function PeekItem({ title, sub, colour, busy, className = '', ...rest }: PeekItemProps) {
  const inside = (
    <>
      <i data-look={busy ? 'busy' : 'task'} style={{ '--tone': colour ?? 'var(--text-tertiary)' } as CSSProperties} aria-hidden="true" />
      <span><span className="ui-peek-title">{title}</span>{sub && <span className="ui-peek-sub">{sub}</span>}</span>
    </>
  );
  return rest.onClick ? <button type="button" {...rest} className={`ui-peek-item ${className}`}>{inside}{rest.children}</button> : <div className={`ui-peek-item ${className}`}>{inside}{rest.children}</div>;
}
