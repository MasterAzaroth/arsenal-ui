import { animate, AnimatePresence, motion, useMotionValue, usePresence, useReducedMotion, useTransform } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { closes, intent } from '../session.ts';
import { motion as timing } from '../tokens.ts';
import { IconButton } from './Controls.tsx';

/** Keeps Tab inside a layer. */
export function keepFocus(e: KeyboardEvent, layer: HTMLElement | null): void {
  if (e.key !== 'Tab' || !layer) return;
  const all = [...layer.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled), textarea, select, [tabindex="0"]')].filter(el => el.offsetParent !== null && !el.closest('[inert]'));
  const first = all[0], last = all.at(-1), now = document.activeElement;
  if (e.shiftKey && (now === first || now === layer)) { e.preventDefault(); last?.focus(); }
  else if (!e.shiftKey && now === last) { e.preventDefault(); first?.focus(); }
}

interface Hole { top: number; right: number; bottom: number; left: number; radius: number }
/** Where the mode grows from: the element marked `data-mode-source="<source>"`, looked up again on the way back. */
function findSource(source: string | undefined): HTMLElement | null {
  if (!source) return null;
  const all = [...document.querySelectorAll<HTMLElement>(`[data-mode-source="${CSS.escape(source)}"]`)];
  return all.find(el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; }) ?? null;
}
const NOWHERE = (): Hole => ({ top: innerHeight * 0.86, right: 16, bottom: 24, left: 16, radius: 22 });
function holeOf(el: HTMLElement | null): Hole {
  if (!el) return NOWHERE();
  const r = el.getBoundingClientRect();
  return { top: r.top, right: innerWidth - r.right, bottom: innerHeight - r.bottom, left: r.left, radius: Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 14, r.height / 2) };
}

const apart = (a: Hole, b: Hole) => Math.abs(a.top - b.top) + Math.abs(a.left - b.left) + Math.abs(a.bottom - b.bottom) + Math.abs(a.right - b.right);
const towards = (a: Hole, b: Hole, by: number): Hole => ({ top: a.top + (b.top - a.top) * by, right: a.right + (b.right - a.right) * by, bottom: a.bottom + (b.bottom - a.bottom) * by, left: a.left + (b.left - a.left) * by, radius: b.radius });

/**
 * A full screen for one activity. It grows out of the card that was tapped and shrinks back into it.
 * Pull it down or use the button to leave; what's inside keeps its place with `useResume`.
 *
 * Mark the card with `data-mode-source="some-key"` and pass the same key as `source`. Without a card on screen it rises from below.
 */
export function Mode({ open, onClose, source, label, colour, children }: {
  open: boolean; onClose: () => void; source?: string; label: string; /** The area this belongs to; `var(--tone)` inside. */ colour?: string; children: ReactNode;
}) {
  return createPortal(<AnimatePresence>{open && <ModePanel key="mode" {...{ onClose, source, label, colour, children }} />}</AnimatePresence>, document.body);
}

function ModePanel({ onClose, source, label, colour, children }: { onClose: () => void; source?: string; label: string; colour?: string; children: ReactNode }) {
  const still = useReducedMotion() ?? false;
  const [present, remove] = usePresence();
  const panel = useRef<HTMLDivElement>(null), ghost = useRef<HTMLDivElement>(null), hole = useRef<Hole>(null!), goal = useRef<Hole>(null!);
  /** 0: lies in the card. 1: fills the screen. */
  const grown = useMotionValue(0), y = useMotionValue(0);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);

  /** A still copy of the card, so its words fade while the window opens instead of vanishing. */
  const copyCard = useCallback(() => {
    const card = findSource(source), box = ghost.current;
    goal.current = holeOf(card);
    // Far from the card the target can change at once. Near it the window glides over, so nothing jumps.
    if (!hole.current || grown.get() === 0 || grown.get() > 0.9) hole.current = goal.current;
    if (!box) return;
    box.replaceChildren();
    if (!card) return;
    const copy = card.cloneNode(true) as HTMLElement, r = card.getBoundingClientRect();
    copy.removeAttribute('data-mode-source');
    for (const el of [copy, ...copy.querySelectorAll('[id]')]) el.removeAttribute('id');
    Object.assign(copy.style, { position: 'absolute', top: `${r.top}px`, left: `${r.left}px`, width: `${r.width}px`, height: `${r.height}px`, margin: '0', visibility: 'visible' });
    box.append(copy);
  }, [source, grown]);

  useLayoutEffect(() => {
    copyCard();
    if (still) { grown.set(1); return; }
    const run = animate(grown, 1, timing.spring as object);
    return () => run.stop();
  }, [copyCard, grown, still]);

  const leaving = useRef(false);
  useEffect(() => {
    if (present) {
      if (!leaving.current) return;
      // Called back while it was still shrinking, for example by an undo.
      leaving.current = false;
      const run = animate(grown, 1, timing.spring as object);
      return () => run.stop();
    }
    leaving.current = true;
    if (still) { const t = setTimeout(remove, timing.fast); return () => clearTimeout(t); }
    copyCard();
    const runs = [animate(grown, 0, timing.spring as object), animate(y, 0, timing.spring as object)];
    const stop = grown.on('change', v => {
      // What just ended may move its card, and the page behind may need a moment for that.
      if (apart(holeOf(findSource(source)), goal.current) > 2) copyCard();
      hole.current = towards(hole.current, goal.current, 0.3);
      // The last pixels take a spring long; by then nothing can be seen moving.
      if (v < 0.004) { stop(); remove(); }
    });
    return () => { runs.forEach(r => r.stop()); stop(); };
  }, [present, still, remove, copyCard, source, grown, y]);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null, page = document.documentElement;
    const overflow = page.style.overflow;
    panel.current?.focus({ preventScroll: true });
    page.style.overflow = 'hidden';
    return () => { page.style.overflow = overflow; before?.focus?.({ preventScroll: true }); };
  }, []);

  // Listens on the element itself: React would also report touches from sheets that lie above this mode.
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    let start: { x: number; y: number; id: number } | null = null, dragging = false, trail: [t: number, y: number][] = [];
    const down = (e: PointerEvent) => {
      if (e.button || (e.target as Element).closest('input, textarea, [data-no-drag]')) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId }; dragging = false; trail = [];
    };
    const move = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return;
      const dy = e.clientY - start.y;
      if (!dragging) {
        const what = intent(e.clientX - start.x, dy);
        if (what === 'none') return;
        if (what === 'other') { start = null; return; }
        dragging = true;
        el.setPointerCapture(e.pointerId);
      }
      trail = [...trail.slice(-4), [e.timeStamp, dy]];
      if (!still) y.set(Math.max(0, dy));
    };
    const up = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return;
      const dy = e.clientY - start.y, [from, was] = trail[0] ?? [e.timeStamp, dy], time = e.timeStamp - from;
      start = null;
      if (!dragging) return;
      dragging = false;
      if (e.type === 'pointerup' && closes(dy, time > 0 ? ((dy - was) / time) * 1000 : 0, el.clientHeight)) close.current();
      else void animate(y, 0, timing.spring as object);
    };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, [y, still]);

  const clipPath = useTransform([grown, y], ([g, d]: number[]) => {
    const p = 1 - Math.min(1, Math.max(0, g!)), h = hole.current ?? NOWHERE(), round = p * h.radius + (1 - p) * Math.min(36, d! / 3);
    return `inset(${p * h.top}px ${p * h.right}px ${p * h.bottom}px ${p * h.left}px round ${round}px)`;
  });
  const scale = useTransform(y, d => 1 - Math.min(0.14, d / 2400));
  const inside = useTransform(grown, [0.12, 0.6], [0, 1]), rise = useTransform(grown, [0.12, 1], [24, 0]), card = useTransform(grown, [0, 0.55], [1, 0]);
  const edge = useTransform(y, [0, 40], [0, 1]), round = useTransform(y, d => Math.min(36, d / 3));
  const dim = useTransform([grown, y], ([g, d]: number[]) => g! * (1 - Math.min(0.7, d! / 700)));

  return (
    <motion.div className="ui-mode-layer" animate={{ opacity: present || !still ? 1 : 0 }} initial={{ opacity: still ? 0 : 1 }} transition={{ duration: timing.fast / 1000 }}>
      <motion.div className="ui-scrim" style={{ opacity: dim }} />
      <motion.div ref={panel} role="dialog" aria-modal={present} aria-label={label} tabIndex={-1} className="ui-mode" style={{ clipPath, y, scale, '--tone': colour ?? 'var(--accent-mark)' } as unknown as CSSProperties}
        onKeyDown={e => {
          // React also brings keys here that were pressed in a sheet over the session. They belong to the sheet.
          if ((e.target as Element).closest('dialog, [role="dialog"], [role="alertdialog"]') !== panel.current) return;
          if (e.key === 'Escape' && !e.defaultPrevented) { e.stopPropagation(); onClose(); }
          keepFocus(e, panel.current);
        }}>
        <motion.div className="ui-mode-card" style={{ opacity: card }} aria-hidden="true" inert><div ref={ghost} /></motion.div>
        <motion.div className="ui-mode-body" style={{ opacity: inside, y: rise }}>{children}</motion.div>
        <motion.div className="ui-mode-edge" style={{ opacity: edge, borderRadius: round }} aria-hidden="true" />
      </motion.div>
    </motion.div>
  );
}

/** The top of a mode: the way out on the left, where I am in the middle, at most one thing on the right. */
export function ModeBar({ children, onClose, closeLabel = 'Close, keep my place', trail }: { children?: ReactNode; onClose: () => void; closeLabel?: string; trail?: ReactNode }) {
  return (
    <header className="ui-mode-bar">
      <IconButton icon="down" label={closeLabel} onClick={onClose} />
      <div className="ui-mode-where">{children}</div>
      <div className="ui-mode-trail">{trail}</div>
    </header>
  );
}
