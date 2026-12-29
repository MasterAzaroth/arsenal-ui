import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ActionSheet, type SheetAction } from './Overlays.tsx';

export const HOLD_MS = 450;
/**
 * Hold it to see everything that can be done with it. The same menu must also have a visible button (⋯) somewhere, because nobody can see a hold.
 * A right click opens it too.
 */
export function HoldMenu({ title, actions, children, className = '' }: { title: string; actions: SheetAction[]; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false), [held, setHeld] = useState(false);
  const timer = useRef(0), start = useRef({ x: 0, y: 0 }), swallow = useRef(false);
  const stop = () => { window.clearTimeout(timer.current); setHeld(false); };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <>
      <div className={`ui-hold ${className}`} data-held={held || undefined}
        onPointerDown={e => {
          if (e.button) return;
          swallow.current = false; start.current = { x: e.clientX, y: e.clientY }; setHeld(true);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => { swallow.current = true; setHeld(false); setOpen(true); }, HOLD_MS);
        }}
        onPointerMove={e => { if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 8) stop(); }}
        onPointerUp={stop} onPointerCancel={stop} onPointerLeave={stop}
        onContextMenu={e => { e.preventDefault(); if (!swallow.current) { stop(); setOpen(true); } }}
        // Letting go after a hold isn't a tap.
        onClickCapture={e => { if (swallow.current) { swallow.current = false; e.preventDefault(); e.stopPropagation(); } }}>
        {children}
      </div>
      <ActionSheet open={open} onClose={() => setOpen(false)} title={title} actions={actions} />
    </>
  );
}
