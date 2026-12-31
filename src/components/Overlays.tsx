import { animate, AnimatePresence, motion, useDragControls, useIsPresent, useMotionValue } from 'motion/react';
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion as timing } from '../tokens.ts';
import { Button } from './Controls.tsx';
import { Icon, type IconName } from './Icon.tsx';

const enter = { duration: timing.sheet / 1000, ease: timing.enter as unknown as [number, number, number, number] };
const leave = { duration: timing.base / 1000, ease: timing.leave as unknown as [number, number, number, number] };

export type Detent = 'medium' | 'large';

/**
 * A bottom sheet. `medium` is as tall as its content, up to half the screen, and grows to `large` when pulled up;
 * `large` leaves a strip of the page visible. Pull down, tap outside or press Escape to close.
 */
export function Sheet({ open, onClose, title, children, detent = 'large' }: { open: boolean; onClose: () => void; title: string; children: ReactNode; detent?: Detent }) {
  return createPortal(<AnimatePresence>{open && <SheetPanel key="sheet" {...{ onClose, title, children, detent }} />}</AnimatePresence>, document.body);
}

function SheetPanel({ onClose, title, children, detent }: { onClose: () => void; title: string; children: ReactNode; detent: Detent }) {
  const [size, setSize] = useState<Detent>(detent);
  const drag = useDragControls(), y = useMotionValue(0), panel = useRef<HTMLDivElement>(null), id = useId(), present = useIsPresent();
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null, page = document.documentElement, overflow = page.style.overflow;
    panel.current?.focus({ preventScroll: true });
    page.style.overflow = 'hidden';
    // Above a mode the page stays still after the sheet is gone.
    return () => { page.style.overflow = overflow; before?.focus?.({ preventScroll: true }); };
  }, []);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
    if (e.key !== 'Tab') return;
    // The focus stays inside while the sheet is open.
    const all = [...panel.current!.querySelectorAll<HTMLElement>('button,a[href],input,select,textarea,[tabindex="0"]')].filter(x => !x.hasAttribute('disabled') && x.tabIndex >= 0);
    const first = all[0], last = all.at(-1);
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last?.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
  };
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <motion.div className="ui-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: enter }} exit={{ opacity: 0, transition: leave }} onClick={onClose} />
      <motion.div ref={panel} role="dialog" aria-modal={present} aria-labelledby={id} tabIndex={-1} className="ui-sheet" onKeyDown={onKeyDown}
        style={{ y, outline: 'none', maxHeight: size === 'large' ? 'calc(100% - var(--safe-t) - 24px)' : '50%', height: size === 'large' && detent === 'medium' ? 'calc(100% - var(--safe-t) - 24px)' : undefined }}
        initial={{ y: '100%' }} animate={{ y: 0, transition: enter }} exit={{ y: '100%', transition: leave }}
        drag="y" dragControls={drag} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.04, bottom: 0.9 }}
        onDragEnd={(_, { offset, velocity }) => {
          if (detent === 'medium' && size === 'medium' && (offset.y < -24 || velocity.y < -300)) setSize('large');
          else if (offset.y > 120 || velocity.y > 600) { if (size === 'large' && detent === 'medium' && offset.y < 320) setSize('medium'); else return onClose(); }
          void animate(y, 0, timing.spring as object);
        }}>
        <div className="ui-sheet-grab" onPointerDown={e => drag.start(e)}><div className="ui-grabber" /><h2 id={id} className="ui-sheet-title">{title}</h2></div>
        <div className="ui-sheet-body">{children}</div>
      </motion.div>
    </div>
  );
}

export interface SheetAction { label: string; icon?: IconName; onPress: () => void; destructive?: boolean; disabled?: boolean; /** For a list of choices: whether this is the one that counts now. */ selected?: boolean }
/** A short list of things to do with one item. As tall as it is: a menu whose end is cut off looks broken. */
export function ActionSheet({ open, onClose, title, actions, note }: { open: boolean; onClose: () => void; title: string; actions: SheetAction[]; /** A small line below them. */ note?: ReactNode }) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <div className="ui-group" data-leading={actions.some(a => a.icon)}>
        {actions.map(a => (
          <button key={a.label} type="button" className="ui-row" disabled={a.disabled} aria-pressed={a.selected} style={a.destructive ? { color: 'var(--danger)' } : undefined} onClick={() => { onClose(); a.onPress(); }}>
            {a.icon && <span className="ui-row-lead" style={a.destructive ? { color: 'inherit' } : undefined}><Icon name={a.icon} /></span>}<span className="ui-row-text">{a.label}</span>{a.selected && <Icon name="check" className="text-accent" />}
          </button>
        ))}
      </div>
      {note && <p className="ui-section-foot px-4">{note}</p>}
      <Button block className="mt-3" onClick={onClose}>Cancel</Button>
    </Sheet>
  );
}

/** Only for what can't be undone. Everything else happens at once and offers Undo. */
export function ConfirmDialog({ open, title, message, confirm, onConfirm, onCancel }: { open: boolean; title: string; message: string; confirm: string; onConfirm: () => void; onCancel: () => void }) {
  const box = useRef<HTMLDialogElement>(null), id = useId();
  useEffect(() => { const d = box.current; if (!d) return; if (open && !d.open) d.showModal?.(); if (!open && d.open) d.close(); }, [open]);
  return (
    <dialog ref={box} className="ui-dialog" role="alertdialog" aria-labelledby={id} aria-describedby={`${id}-text`} onCancel={e => { e.preventDefault(); onCancel(); }}>
      <h2 id={id} className="text-headline">{title}</h2>
      <p id={`${id}-text`} className="mt-1 text-subhead text-secondary">{message}</p>
      <div className="mt-5 grid gap-2"><Button variant="destructive" block onClick={onConfirm}>{confirm}</Button><Button block onClick={onCancel}>Cancel</Button></div>
    </dialog>
  );
}

interface ToastState { id: number; text: string; undo?: () => void }
let toastNow: ToastState | null = null, toastId = 0, toastTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();
const setToast = (t: ToastState | null) => { toastNow = t; listeners.forEach(l => l()); };
/** Shows one line for a moment. With `undo`, a button that takes the change back. */
export function toast(text: string, undo?: () => void) {
  clearTimeout(toastTimer);
  setToast({ id: ++toastId, text, undo });
  toastTimer = setTimeout(() => setToast(null), undo ? 6000 : 3000);
}
export function ToastHost({ above = 'calc(var(--tab-bar) + var(--safe-b) + 8px + var(--update, 0px))' }: { above?: string }) {
  const now = useSyncExternalStore(useCallback(l => { listeners.add(l); return () => { listeners.delete(l); }; }, []), () => toastNow);
  return (
    <div className="pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4" style={{ bottom: above }} role="status" aria-live="polite">
      <AnimatePresence mode="popLayout">
        {now && (
          <motion.div key={now.id} className="ui-toast pointer-events-auto" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { duration: timing.base / 1000 } }} exit={{ opacity: 0, transition: { duration: timing.fast / 1000 } }}>
            <span className="min-w-0 flex-1">{now.text}</span>{now.undo && <button type="button" onClick={() => { now.undo?.(); setToast(null); }}>Undo</button>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * A new version is complete on the phone. It waits above the tab bar, and above whatever lies on that, until it is tapped or
 * the app is closed: under sheets and modes, and not at all where there is no tab bar, so it never disturbs what I'm doing.
 */
export function UpdatePrompt({ ready, onUpdate }: { ready: boolean; onUpdate: () => void }) {
  return <div className="ui-update" role="status">{ready && <div className="ui-toast"><span>A new version is ready.</span><button type="button" onClick={onUpdate}>Update</button></div>}</div>;
}
