import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { cutAt, fitTitle, gather, hitArea, hourLabels, hourTicks, markAt, nowEdge, placeNames, widestGap, type DayScale, type Mark, type NamePlace, type Span, type Stretch } from '../dayline.ts';

/** Something on the line. In its area's colour it is planned; `busy` is time that is taken. */
export interface DayBlock extends Stretch {
  id: string; /** Written into it where it fits. */ title?: string | undefined; colour?: string | undefined; busy?: boolean;
  /** Over, whatever the time is: it steps back like everything before now. */ over?: boolean;
  /** Side by side with others at the same time. */ lane?: number; lanes?: number;
  /** The one that is being spoken of. */ lit?: boolean; /** Never one of several under a number. */ alone?: boolean;
}
/** What was tapped: one block, or several short ones that stand together. `at` is where it is in the window. */
export interface DayPick { ids: string[]; at: { left: number; right: number; top: number; bottom: number } }

/** Rows of a line with all its names, in px. */
const ROW = 22, EDGE = 4;
/** Air between the words in a block and its ends, in px. */
const INSET = 4;
const percent = (part: number) => `${Math.round(part * 1e4) / 100}%`;

/** The width of something as it is on screen. A guess at first, right before anything is painted. */
function useOwnWidth(guess: number) {
  const ref = useRef<HTMLDivElement>(null), [width, setWidth] = useState(guess);
  useLayoutEffect(() => {
    const el = ref.current!, read = () => { if (el.clientWidth > 0) setWidth(el.clientWidth); };
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return [ref, width] as const;
}

/** A stretch in two when now lies in it: what is over, and what is still to come. */
const parted = (s: Stretch, now: number | null, over?: boolean) => cutAt([s], now === null ? [] : [now]).map((p, i, all) => ({
  ...p, past: !!over || (now !== null && p.end <= now), cut: all.length < 2 ? undefined : i === 0 ? 'end' as const : 'start' as const,
}));

/**
 * A day as a line, from getting up to going to bed. What is planned are blocks as wide as they are long, what is free stays
 * empty, what is taken is hatched, what is over is faded. Nothing else has a meaning. Several days with the same `scale` can
 * be read against each other, because their hours stand below each other.
 *
 * A title stands in its block where it fits. Short blocks that stand together are one with a number. `names` gives every
 * block its whole name instead, and as many rows as that takes. Where a list beside the line says it all, `words={false}`
 * leaves only the colours, and `gathered={false}` draws every block by itself, however thin.
 */
export function DayLine({ scale, day = scale.pieces, blocks, now = null, time, past = false, every = 3, height = 28, names = false, words = true, gathered = true, label, onPick, className = '', children }: {
  scale: DayScale; /** The hours this day has, if that is not the whole scale. */ day?: Stretch[]; blocks: DayBlock[];
  /** The needle, and what lies before it steps back. */ now?: number | null | undefined; /** Written on the needle. */ time?: string | undefined; /** All of it is over. */ past?: boolean;
  /** Hours between two marks. 0: none. */ every?: number; height?: number; names?: boolean; /** Titles in the blocks where they fit. */ words?: boolean; /** Short ones that stand together become one with a number. */ gathered?: boolean;
  /** Read aloud. Without it the line is only decoration. */ label?: string | undefined;
  /** A tap on a block. Every one can be hit in 44 px. The same must be reachable without the line, in a list. */ onPick?: ((pick: DayPick) => void) | undefined;
  className?: string; children?: ReactNode;
}) {
  const [box, width] = useOwnWidth(345), gone = past ? Infinity : now;
  const place = (s: Stretch): CSSProperties => { const from = scale.at(s.start); return { left: percent(from), width: percent(scale.at(s.end) - from) }; };
  const px = (s: Stretch) => ({ left: scale.at(s.start) * width, right: scale.at(s.end) * width });

  const drawn = useMemo(() => {
    const at = (s: Stretch) => ({ left: scale.at(s.start) * width, right: scale.at(s.end) * width }), isPast = (b: DayBlock) => !!b.over || (gone !== null && b.end <= gone);
    const tasks = blocks.filter(b => !b.busy), busy = blocks.filter(b => b.busy);
    if (names) {
      const rows = placeNames([...busy.map(b => ({ id: b.id, ...at(b), text: b.title ?? '', tall: true })), ...tasks.map(b => ({ id: b.id, ...at(b), text: b.title ?? '' }))], width);
      const all = Math.max(1, rows.lanes), marks = tasks.map((b): Mark => { const { left, right } = at(b), row = rows.places.get(b.id)!.lane; return { ids: [b.id], left, right: Math.max(right, left + 4), top: row / all, bottom: (row + 1) / all, past: isPast(b) }; });
      return { rows, marks, height: all * ROW + 2 * EDGE };
    }
    const marks = gather(tasks.map((b): Span => ({ id: b.id, ...at(b), past: isPast(b), alone: !!b.alone, ...(b.lanes && b.lanes > 1 ? { top: (b.lane ?? 0) / b.lanes, bottom: ((b.lane ?? 0) + 1) / b.lanes } : {}) })), width, height < 14 || !gathered ? { tiny: 0 } : {});
    return { rows: null, marks, height };
  }, [scale, width, blocks, names, height, gone, gathered]);
  const busy = blocks.filter(b => b.busy), byId = new Map(blocks.map(b => [b.id, b]));
  /** With names, a finger on a name means its block. */
  const reach = (m: Mark): Mark => { const row = drawn.rows?.places.get(m.ids[0]!); return !row || row.side === 'in' ? m : row.side === 'right' ? { ...m, right: m.right + 5 + row.room } : { ...m, left: m.left - 5 - row.room }; };
  const targets: Mark[] = [...drawn.marks.map(reach), ...busy.map(b => ({ ids: [b.id], ...px(b), top: 0, bottom: 1, past: false }))];

  /** The words in a block: in the wider part of it, if now cuts it in two. */
  const parts = (b: DayBlock, room = drawn.height) => {
    const all = parted(b, gone, b.over), wide = (s: Stretch) => (scale.at(s.end) - scale.at(s.start)) * width, best = all.reduce((x, y) => (wide(y) > wide(x) ? y : x));
    return all.map(p => ({ ...p, words: words && p === best && b.title && room >= 13 ? fitTitle(b.title, wide(p) - 2 * INSET) : null }));
  };
  /** The name of a busy time stands where no task lies on it, in the widest place there is. */
  const taken = (b: DayBlock) => {
    const all = parted(b, gone, b.over).map(p => { const { left, right } = px(p); return { p, left, right, gap: widestGap(left, right, drawn.marks) }; });
    const best = all.reduce((x, y) => (y.gap.to - y.gap.from > x.gap.to - x.gap.from ? y : x)), text = words && b.title ? fitTitle(b.title, best.gap.to - best.gap.from - 2 * INSET) : null;
    return all.map(a => ({ ...a.p, words: a === best ? text : null, air: { paddingLeft: a.gap.from - a.left, paddingRight: a.right - a.gap.to } }));
  };
  const name = (b: DayBlock, row: NamePlace, isPast: boolean) => {
    if (!b.title) return null;
    const { left, right } = px(b), wide = Math.max(right, left + 4), y = EDGE + row.lane * ROW;
    const x: CSSProperties = row.side === 'in' ? { left: left + 5 } : row.side === 'right' ? { left: wide + 5 } : { right: width - left + 5 };
    return <span key={`${b.id}-name`} data-name={b.busy ? undefined : b.id} className="ui-day-name" data-in={(row.side === 'in' && !b.busy) || undefined} data-past={isPast || undefined} style={{ ...x, top: y, maxWidth: row.room + 1, '--tone': b.colour ?? 'var(--text-tertiary)' } as CSSProperties}>{row.text}</span>;
  };

  const press = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), line = box.current!.getBoundingClientRect(), wide = line.width / width;
    const mark = markAt(targets, (e.clientX - r.left) / wide, (e.clientY - line.top) / line.height, width, drawn.height);
    if (!mark) return;
    e.stopPropagation();
    onPick!({ ids: mark.ids, at: { left: line.left + mark.left * wide, right: line.left + mark.right * wide, top: line.top + mark.top * line.height, bottom: line.top + mark.bottom * line.height } });
  };

  return (
    <div className={`ui-day ${className}`} data-names={names || undefined} style={{ height: drawn.height }} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <div ref={box} className="ui-day-in">
        {day.flatMap(s => parted(s, gone).map(p => <i key={`${s.start}-${p.start}`} className="ui-day-track" data-past={p.past || undefined} data-cut={p.cut} style={place(p)} />))}
        {busy.flatMap(b => (names ? parted(b, gone, b.over).map(p => ({ ...p, words: null, air: {} })) : taken(b)).map((p, i) => (
          <i key={`${b.id}-${i}`} className="ui-day-busy" data-block={b.id} data-look="busy" data-past={p.past || undefined} data-cut={p.cut} data-lit={b.lit || undefined} style={{ ...place(p), ...(p.words ? p.air : {}), '--tone': b.colour ?? 'var(--text-tertiary)' } as CSSProperties}>{p.words && <span>{p.words}</span>}</i>
        )))}
        {every > 0 && hourTicks(scale, every).map(m => <i key={`tick-${m}`} className="ui-day-tick" data-hour={m / 60} data-out={!day.some(r => r.start <= m && m <= r.end) || undefined} style={{ left: percent(scale.at(m)) }} />)}
        {drawn.marks.map(mark => {
          if (mark.ids.length > 1) {
            // Several short ones: one mark with their number, and below it their colours where they really are.
            return (
              <i key={mark.ids[0]} className="ui-day-more" data-more={mark.ids.length} data-past={mark.past || undefined} data-lit={mark.ids.some(id => byId.get(id)?.lit) || undefined} style={{ left: percent(mark.left / width), width: percent((mark.right - mark.left) / width) }}>
                <span>+{mark.ids.length}</span>
                {mark.ids.map(id => { const b = byId.get(id)!, { left, right } = px(b), wide = mark.right - mark.left; return <i key={id} data-block={id} style={{ left: percent((left - mark.left) / wide), width: percent((right - left) / wide), background: b.colour ?? 'var(--text-tertiary)' }} />; })}
              </i>
            );
          }
          const b = byId.get(mark.ids[0]!)!, row = drawn.rows?.places.get(b.id);
          const high: CSSProperties = row ? { top: EDGE + row.lane * ROW + 2, height: ROW - 4 } : { top: percent(mark.top), height: percent(mark.bottom - mark.top) };
          return parts(b, row ? ROW : (mark.bottom - mark.top) * drawn.height).map((p, i) => (
            <i key={`${b.id}-${i}`} className="ui-day-block" data-block={b.id} data-past={p.past || undefined} data-cut={p.cut} data-lit={b.lit || undefined} style={{ ...place(p), ...high, '--tone': b.colour ?? 'var(--text-tertiary)' } as CSSProperties}>{!row && p.words && <span>{p.words}</span>}</i>
          ));
        })}
        {drawn.rows && blocks.map(b => name(b, drawn.rows.places.get(b.id)!, !!b.over || (gone !== null && b.end <= gone)))}
        {now !== null && !past && <NowMark at={scale.at(now)} time={time} />}
        {children}
        {onPick && <div className="ui-day-hits" onClick={press}>{[...targets].reverse().map(m => <span key={m.ids.join()} data-hit={m.ids.join(' ')} style={hitArea(m, width)} />)}</div>}
      </div>
    </div>
  );
}

/** The moment: a needle through whatever shows time, with the time on it. `at` is its place, 0 to 1. `along="y"` for time that runs down. */
export const NowMark = ({ at, along = 'x', time }: { at: number; along?: 'x' | 'y'; time?: string | undefined }) => (
  <i className="ui-now-mark" data-now data-along={along} style={along === 'x' ? { left: percent(at) } : { top: percent(at) }}>
    {time && <span className="ui-now-time" data-edge={along === 'y' ? undefined : nowEdge(at)}>{time}</span>}
  </i>
);

/** The hours of a line, above or below it. With `now` it leaves out the ones that would touch the time on the needle. */
export function DayHours({ scale, every = 3, now, className = '' }: { scale: DayScale; every?: number; now?: number | null | undefined; className?: string }) {
  const [box, width] = useOwnWidth(345);
  return <div ref={box} className={`ui-day-hours ${className}`} aria-hidden="true">{hourLabels(scale, width, { every, now }).map(h => <span key={h.minute} data-edge={h.edge} style={{ left: percent(h.at) }}>{h.text}</span>)}</div>;
}

export type KeyLook = 'task' | 'busy' | 'free' | 'past' | 'now' | 'more' | 'thin';
export interface KeyEntry { look: KeyLook; label: string; colour?: string | undefined }
/** What everything on a line means, drawn the way it is drawn there: a small sample of each, and its name. */
export const LineKey = ({ entries, label = 'What the line shows', className = '' }: { entries: KeyEntry[]; label?: string; className?: string }) => (
  <ul className={`ui-key ${className}`} aria-label={label}>
    {entries.map(e => <li key={`${e.look}-${e.label}`}><i data-look={e.look} style={e.colour ? { '--tone': e.colour } as CSSProperties : undefined} aria-hidden="true">{e.look === 'more' && '+3'}</i>{e.label}</li>)}
  </ul>
);
