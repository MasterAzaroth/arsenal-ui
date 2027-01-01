import { Reorder, useDragControls } from 'motion/react';
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from './Icon.tsx';

export interface RowItem { id: string; text: string }
interface Props<T extends RowItem> {
  rows: T[];
  onChange: (rows: T[]) => void;
  /** A new row with this text and id. */
  create: (text: string, id: string) => T;
  /** What one row is called: "Phase". Screen readers hear "Phase 2". */
  name: string;
  placeholder: (index: number) => string;
  /** In front of and behind the text, for example the kind of a step. `index` is its place. */
  lead?: (row: T, index: number) => ReactNode;
  trail?: (row: T, index: number) => ReactNode;
  /** How far a row stands in, from 0. */
  depth?: (row: T) => number;
  /** How many of the rows below this one hang under it. They fold away while it is dragged and come along. */
  under?: (rows: readonly T[], index: number) => number;
  /** The last word on the order after a move, for example to make a row stand in less. `was`: the moved row when the move began, `under`: how many came along. */
  arrange?: (rows: T[], moved: string, was: T, under: number) => T[];
  /** False: in the order they were typed. */
  sortable?: boolean;
  /** A small × in the row I'm typing in. False if the rows have a menu with Delete. */
  clear?: boolean;
  max?: number;
}
let made = 0;
const nextId = () => `row-${Date.now().toString(36)}-${(made += 1)}`;
/** "- Kana", "2. Kana" and "• Kana" from a list somewhere else. */
const plain = (line: string) => line.replace(/^\s*(?:[-*•–]|\d+[.)])\s+/, '').trim();

/**
 * A list to type: one thing per row, Return goes to the next one. There is always an empty row at the end; typing in it makes it
 * a real one, so nothing has to be confirmed. An empty row goes when it is left. Several lines pasted at once become several rows.
 */
export function RowList<T extends RowItem>({ rows, onChange, create, name, placeholder, lead, trail, depth, under, arrange, sortable = true, clear = true, max = Infinity }: Props<T>) {
  const box = useRef<HTMLDivElement>(null), [newId, setNewId] = useState(nextId);
  const focus = (index: number) => box.current?.querySelectorAll<HTMLInputElement>('input[data-row]')[index]?.focus();
  const type = (index: number, text: string) => {
    if (index < rows.length) return onChange(rows.map((r, i) => (i === index ? { ...r, text } : r)));
    if (!text) return;
    onChange([...rows, create(text, newId)]);
    setNewId(nextId());
  };
  const paste = (index: number, text: string) => {
    const lines = text.split(/\r?\n/).map(plain).filter(Boolean).slice(0, max - rows.length + 1);
    const had = rows[index], first = had && !had.text.trim() ? { ...had, text: lines[0]! } : null;
    const more = (first ? lines.slice(1) : lines).map(l => create(l, nextId()));
    onChange([...rows.slice(0, index), ...(first ? [first] : had ? [had] : []), ...more, ...rows.slice(index + 1)]);
  };
  const keys = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter') { e.preventDefault(); if (index < rows.length) focus(index + 1); else e.currentTarget.blur(); }
    if (e.key === 'Backspace' && !e.currentTarget.value && index > 0) { e.preventDefault(); focus(index - 1); if (index < rows.length) onChange(rows.filter((_, i) => i !== index)); }
  };
  const [lifted, setLifted] = useState<{ was: T; branch: T[] } | null>(null);
  const branchOf = (index: number) => rows.slice(index + 1, index + 1 + (under?.(rows, index) ?? 0));
  const folded = new Set(lifted?.branch.map(r => r.id));
  /** `others`: the order without the branch, which goes back in below its row. */
  const order = (others: T[], was: T, branch: readonly T[]) => {
    const at = others.findIndex(r => r.id === was.id) + 1, next = [...others.slice(0, at - 1), was, ...branch, ...others.slice(at)];
    onChange(arrange ? arrange(next, was.id, was, branch.length) : next);
  };
  const move = (index: number, by: number) => {
    const row = rows[index]!, branch = branchOf(index), others = rows.filter(r => !branch.includes(r)), to = index + by;
    if (to < 0 || to >= others.length) return;
    others.splice(to, 0, ...others.splice(index, 1));
    order(others, row, branch);
  };
  const real = rows.filter(r => !folded.has(r.id)), shown: (T | RowItem)[] = rows.length < max ? [...real, { id: newId, text: '' }] : real;
  return (
    <div ref={box} className="ui-rowlist" role="group" aria-label={`${name}s`}>
      <Reorder.Group axis="y" values={shown} onReorder={next => { if (lifted) order((next as T[]).filter(r => r.id !== newId), lifted.was, lifted.branch); }} as="div">
        {shown.map(row => {
          const at = rows.findIndex(r => r.id === row.id), real = at >= 0, i = real ? at : rows.length, item = row as T;
          return (
            <Line key={row.id} value={row} depth={real ? depth?.(item) ?? 0 : 0} grip={real && sortable && rows.length > 1 ? `Move ${row.text || `${name} ${i + 1}`}` : null} onMove={by => move(i, by)} onLift={() => setLifted({ was: item, branch: branchOf(i) })} onDrop={() => setLifted(null)}>
              {real ? lead?.(item, i) : lead && <span className="ui-rowlist-gap"><Icon name="plus" /></span>}
              <input data-row className="ui-rowlist-input" aria-label={real ? `${name} ${i + 1}` : `Add: ${name}`} value={row.text} placeholder={placeholder(i)} autoComplete="off" enterKeyHint={real ? 'next' : 'done'}
                onChange={e => type(i, e.target.value)} onKeyDown={e => keys(e, i)}
                onBlur={() => { if (real && !row.text.trim()) onChange(rows.filter(r => r.id !== row.id)); }}
                onPaste={e => { const text = e.clipboardData.getData('text'); if (/\n\s*\S/.test(text.trim())) { e.preventDefault(); paste(i, text); } }} />
              {real && trail?.(item, i)}
              {real && clear && <button type="button" className="ui-rowlist-clear" aria-label={`Remove ${row.text || `${name} ${i + 1}`}`} onPointerDown={e => e.preventDefault()} onClick={() => { focus(i + 1); onChange(rows.filter(r => r.id !== row.id)); }}><Icon name="close" /></button>}
            </Line>
          );
        })}
      </Reorder.Group>
    </div>
  );
}

function Line({ value, depth, grip, onMove, onLift, onDrop, children }: { value: RowItem; depth: number; grip: string | null; onMove: (by: number) => void; onLift: () => void; onDrop: () => void; children: ReactNode }) {
  const drag = useDragControls(), [lifted, setLifted] = useState(false);
  return (
    <Reorder.Item as="div" value={value} dragListener={false} dragControls={drag} data-lifted={lifted || undefined} onDragStart={() => { setLifted(true); onLift(); }} onDragEnd={() => { setLifted(false); onDrop(); }} className="ui-rowlist-row" style={{ paddingLeft: 4 + Math.min(depth, 5) * 20 }} layout="position">
      {children}
      {grip && (
        <button type="button" className="ui-rowlist-grip" data-no-drag aria-label={grip} aria-roledescription="Drag, or use the arrow keys" onPointerDown={e => { e.preventDefault(); drag.start(e); }}
          onKeyDown={e => { const by = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (by) { e.preventDefault(); onMove(by); } }}><Icon name="grip" /></button>
      )}
    </Reorder.Item>
  );
}
