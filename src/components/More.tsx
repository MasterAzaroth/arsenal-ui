import { useId, useState, type ReactNode } from 'react';
import { Icon } from './Icon.tsx';

const KEY = 'arsenal-more-';
const was = (id: string) => { try { return localStorage.getItem(KEY + id) === 'open'; } catch { return false; } };

/**
 * The rest of a form, behind one row. Closed at first; after that it is as I left it, for every form with this `id`.
 * `hint` names what is inside, best of all what is filled in there.
 */
export function More({ id, label = 'More', hint, children }: { id: string; label?: string; hint?: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(() => was(id)), box = useId();
  const turn = () => { setOpen(!open); try { localStorage.setItem(KEY + id, open ? 'closed' : 'open'); } catch { /* It forgets, nothing more. */ } };
  return (
    <div className="ui-more" data-open={open}>
      <button type="button" className="ui-more-button" aria-expanded={open} aria-controls={box} onClick={turn}>
        <span className="ui-more-text"><span>{label}</span>{hint && !open && <span className="ui-more-hint">{hint}</span>}</span><Icon name={open ? 'up' : 'down'} />
      </button>
      <div id={box} hidden={!open}>{open && children}</div>
    </div>
  );
}
