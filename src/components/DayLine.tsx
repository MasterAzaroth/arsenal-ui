import type { CSSProperties, ReactNode } from 'react';
import { cutAt, type DayScale, type Stretch } from '../dayline.ts';

/** `missed`: planned, but it didn't happen. `ghost`: would go here. `busy`: time that is taken. */
export type DayLook = 'open' | 'done' | 'missed' | 'ghost' | 'busy';
export interface DayBlock extends Stretch { id: string; colour?: string | undefined; look?: DayLook; /** Side by side with others at the same time. */ lane?: number; lanes?: number; /** The one that is being spoken of. */ lit?: boolean }

const percent = (part: number) => `${Math.round(part * 1e4) / 100}%`;

/**
 * A day as a line, from getting up to going to bed. What is planned are blocks as wide as they are long, what is free stays
 * empty, what is taken is hatched. Several days with the same `scale` can be read against each other.
 */
export function DayLine({ scale, day = scale.pieces, blocks, now, past = false, over = 0, cuts = [], size = 'm', label, className = '', children }: {
  scale: DayScale; /** The hours this day has, if that is not the whole scale. */ day?: Stretch[]; blocks: DayBlock[];
  /** The needle, and what lies before it steps back. */ now?: number | null | undefined; /** All of it is over. */ past?: boolean;
  /** Minutes that don't fit any more. The line runs over its end. */ over?: number; /** Where parts of the day begin. */ cuts?: number[]; size?: 's' | 'm' | 'l'; /** Read aloud. Without it the line is only decoration. */ label?: string; className?: string; children?: ReactNode;
}) {
  const span = (s: Stretch): CSSProperties => { const from = scale.at(s.start); return { left: percent(from), width: percent(scale.at(s.end) - from) }; };
  const end = scale.at(day.at(-1)?.end ?? 1440), all = scale.pieces.reduce((sum, p) => sum + p.end - p.start, 0);
  return (
    <div className={`ui-day ${className}`} data-size={size} data-past={past || undefined} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <div className="ui-day-in">
        {cutAt(day, cuts).map(s => <i key={s.start} className="ui-day-track" style={span(s)} />)}
        {blocks.map(b => <i key={b.id} className="ui-day-block" data-look={b.look ?? 'open'} data-lit={b.lit || undefined} data-block={b.id} style={{ ...span(b), ...(b.lanes && b.lanes > 1 ? { '--lane': b.lane, '--lanes': b.lanes } : {}), '--tone': b.colour ?? 'var(--text-tertiary)' } as CSSProperties} />)}
        {now != null && !past && <i className="ui-day-gone" style={{ width: percent(scale.at(now)) }} />}
        {over > 0 && <i className="ui-day-over" style={{ left: percent(end), width: `min(${percent(over / all)}, calc(${percent(1 - end)} + var(--reserve, 0px)))` }} />}
        {now != null && <NowMark at={scale.at(now)} />}
        {children}
      </div>
    </div>
  );
}

/** The moment: a needle through whatever shows time. `at` is its place, 0 to 1. `along="y"` for time that runs down. */
export const NowMark = ({ at, along = 'x' }: { at: number; along?: 'x' | 'y' }) => <i className="ui-now-mark" data-now data-along={along} style={along === 'x' ? { left: percent(at) } : { top: percent(at) }} />;

/** A few hours below a line, so it can be read: `10` or `17:30`. The outer ones stay inside. */
export function DayHours({ scale, hours, className = '' }: { scale: DayScale; hours: number[]; className?: string }) {
  const text = (m: number) => (m % 60 ? `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}` : String((m / 60) % 24));
  return <div className={`ui-day-hours ${className}`} aria-hidden="true">{hours.map(h => { const at = scale.at(h); return <span key={h} data-edge={at < 0.03 ? 'start' : at > 0.97 ? 'end' : undefined} style={{ left: percent(at) }}>{text(h)}</span>; })}</div>;
}
