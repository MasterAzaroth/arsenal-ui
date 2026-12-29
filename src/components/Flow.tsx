import type { CSSProperties, ReactNode } from 'react';
import { HoldMenu } from './Hold.tsx';
import type { SheetAction } from './Overlays.tsx';

/**
 * The one thing that matters now. It's the only box on its screen, because it's the thing that grows into a mode:
 * pass the mode's key as `source`. `onPress` opens it from anywhere on the card; `actions` are the buttons.
 */
export function NowHero({ eyebrow, title, meta, colour, trail, source, onPress, pressLabel, actions, children }: {
  eyebrow?: ReactNode; title: ReactNode; meta?: ReactNode; colour?: string; trail?: ReactNode; source?: string; onPress?: () => void; pressLabel?: string; actions?: ReactNode; children?: ReactNode;
}) {
  return (
    <section className="ui-now" data-mode-source={source} style={{ '--tone': colour ?? 'var(--accent-mark)' } as CSSProperties} aria-label="Now">
      <div className="ui-now-head">
        {eyebrow && <p className="ui-now-eyebrow">{eyebrow}</p>}
        {trail && <div className="ui-now-trail">{trail}</div>}
      </div>
      <h2 className="ui-now-title">{onPress ? <button type="button" className="ui-now-open" aria-label={pressLabel} onClick={onPress}>{title}</button> : title}</h2>
      {meta && <p className="ui-now-meta">{meta}</p>}
      {children}
      {actions && <div className="ui-now-actions">{actions}</div>}
    </section>
  );
}

/** Things in order, on one line. Time or a mark on the left, no boxes. */
export const Timeline = ({ children, label }: { children: ReactNode; label: string }) => <ol className="ui-line" aria-label={label}>{children}</ol>;

/**
 * One entry. `mark` replaces the small dot (a checkbox, an icon). `state`: past is quiet, next stands out, open is a dashed place for something that isn't there yet.
 */
export function TimelineItem({ time, title, sub, trail, mark, colour, state = 'plain', onPress, menu, name, source, last }: {
  time?: ReactNode; title: ReactNode; sub?: ReactNode; trail?: ReactNode; mark?: ReactNode; colour?: string; state?: 'plain' | 'past' | 'next' | 'open'; onPress?: () => void; source?: string; last?: boolean;
  /** What holding it offers. The same must be reachable by tapping. `name` is the menu's title. */
  menu?: SheetAction[]; name?: string;
}) {
  const text = <><span className="ui-line-title">{title}</span>{sub && <span className="ui-line-sub">{sub}</span>}</>;
  const body = onPress ? <button type="button" className="ui-line-text" onClick={onPress}>{text}</button> : <span className="ui-line-text">{text}</span>;
  return (
    <li className="ui-line-item" data-state={state} data-last={last || undefined} data-mode-source={source} style={{ '--tone': colour } as CSSProperties}>
      <span className="ui-line-time">{time}</span>
      <span className="ui-line-mark">{mark ?? <span className="ui-line-dot" />}</span>
      {menu ? <HoldMenu title={name ?? ''} actions={menu}>{body}</HoldMenu> : body}
      {trail && <span className="ui-line-trail">{trail}</span>}
    </li>
  );
}
/** Where now is. */
export const TimelineNow = ({ time }: { time: string }) => <li className="ui-line-now" aria-label={`Now, ${time}`}><span>{time}</span><i /></li>;
/** Nothing planned: how long, in words. `size` 0 to 3 makes longer gaps look longer. */
export const TimelineGap = ({ children, size = 1 }: { children?: ReactNode; size?: 0 | 1 | 2 | 3 }) => <li className="ui-line-gap" data-size={size}><span /><i /><span>{children}</span></li>;

/** Where I am in a guided flow. Every step can be tapped, forward too. */
export function StepProgress({ steps, current, onStep }: { steps: string[]; current: number; onStep: (index: number) => void }) {
  return (
    <nav className="ui-steps" aria-label="Steps">
      {steps.map((name, i) => (
        <button key={name} type="button" className="ui-step" data-state={i < current ? 'past' : i === current ? 'now' : 'ahead'} aria-current={i === current ? 'step' : undefined} aria-label={`Step ${i + 1} of ${steps.length}: ${name}`} onClick={() => onStep(i)}>
          <i /><span>{name}</span>
        </button>
      ))}
    </nav>
  );
}
