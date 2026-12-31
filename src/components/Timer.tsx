import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { clockText, elapsed, useNow, useWakeLock, type Clock } from '../session.ts';
import { Button, IconButton } from './Controls.tsx';
import { ModeBar } from './Mode.tsx';

const CALM_AFTER = 6000;
/** What a timer in an app on the Home Screen can't do. The same words wherever one runs, small and on the timer itself or in its menu. */
export const TIMER_NOTE = 'When the app is closed or the phone locked, the time keeps counting without a sound.';
/**
 * A timer that fills the screen, for the inside of a `Mode`. The background rises slowly while time passes, so it can be read from across the room.
 * With `total` it counts down (and on into overtime), otherwise up; `usual` then says when the background is full.
 */
export function TimerScreen({ title, context, clock, total, usual, onToggle, onDone, doneLabel, onAdd, onClose, trail, line, note = TIMER_NOTE, children }: {
  title: ReactNode; context?: ReactNode; clock: Clock; total?: number; usual?: number; onToggle: () => void; onDone: () => void; doneLabel: string; onAdd?: () => void; onClose: () => void; trail?: ReactNode;
  /** Instead of “of 3:00” below the time, while it runs. */ line?: ReactNode; /** The small line below the buttons. */ note?: ReactNode; children?: ReactNode;
}) {
  const running = clock.since !== null, now = useNow(running ? 250 : null);
  useWakeLock(running);
  // `now` can be a tick old right after a tap; the clock never runs backwards.
  const done = elapsed(clock, Math.max(now, clock.since ?? 0)), left = total === undefined ? 0 : total - done, over = total !== undefined && left <= 0;
  const text = total === undefined ? clockText(done) : over ? `+${clockText(-left)}` : clockText(left, false);
  const full = total ?? usual, part = full ? Math.min(1, done / full) : 0;

  const [touched, setTouched] = useState(0), [calm, setCalm] = useState(false);
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setCalm(true), CALM_AFTER);
    return () => { clearTimeout(t); setCalm(false); };
  }, [running, touched]);
  const wake = () => { setCalm(false); setTouched(n => n + 1); };

  return (
    <div className="ui-timer" data-calm={calm || undefined} data-running={running || undefined} onPointerDown={wake} onFocus={wake}>
      <div className="ui-timer-fill" style={{ '--part': part } as CSSProperties} aria-hidden="true" />
      <ModeBar onClose={onClose} trail={trail}>{context}</ModeBar>
      <div className="ui-timer-middle">
        <h2 className="ui-timer-title">{title}</h2>
        <p role="timer" className="ui-timer-time" data-long={text.length > 5 || undefined} data-over={over || undefined}>{text}</p>
        <p className="ui-timer-line">{!running ? 'Paused' : line !== undefined ? line : over ? `${clockText(total!)} are over` : total !== undefined ? `of ${clockText(total)}` : usual ? `Usually ${clockText(usual)}` : 'Counting up'}</p>
        {children}
      </div>
      <div className="ui-timer-controls">
        <div className="ui-timer-buttons">
          {onAdd ? <Button className="ui-timer-side" onClick={onAdd}>+5 min</Button> : <span className="ui-timer-side" />}
          <IconButton className="ui-timer-main" variant="filled" icon={running ? 'pause' : 'play'} label={running ? 'Pause' : 'Resume'} onClick={onToggle} />
          <Button className="ui-timer-side" onClick={onDone}>{doneLabel}</Button>
        </div>
        {note && <p className="ui-timer-note">{note}</p>}
      </div>
    </div>
  );
}
