import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type KeyboardEvent, type ReactNode } from 'react';
import { formatNumber, parseNumber } from '../numbers.ts';
import { Icon, type IconName } from './Icon.tsx';

export type ButtonVariant = 'primary' | 'secondary' | 'plain' | 'quiet' | 'destructive';
export function Button({ variant = 'secondary', size = 'l', icon, loading = false, block = false, disabled, children, className = '', ...rest }:
  { variant?: ButtonVariant; size?: 'm' | 'l'; icon?: IconName; loading?: boolean; block?: boolean } & ComponentPropsWithoutRef<'button'>) {
  return (
    <button type="button" {...rest} disabled={disabled} aria-busy={loading || undefined} onClick={loading ? undefined : rest.onClick}
      className={`ui-button ${className}`} data-variant={variant} data-size={size} data-block={block}>
      {loading ? <span className="ui-spinner" aria-hidden="true" /> : icon && <Icon name={icon} />}{children}
    </button>
  );
}

/** The label is what VoiceOver says; it's required because there is no text. */
export function IconButton({ icon, label, variant = 'plain', size = 24, className = '', ...rest }:
  { icon: IconName; label: string; variant?: 'plain' | 'soft' | 'filled'; size?: 20 | 24 } & Omit<ComponentPropsWithoutRef<'button'>, 'children'>) {
  return <button type="button" {...rest} aria-label={label} className={`ui-icon-button ${className}`} data-variant={variant}><Icon name={icon} size={size} /></button>;
}

export function Segmented<T extends string | number>({ value, options, onChange, label }: { value: T; options: readonly { value: T; label: ReactNode; name?: string }[]; onChange: (value: T) => void; label: string }) {
  const index = options.findIndex(o => o.value === value);
  const box = useRef<HTMLDivElement>(null);
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const to = (index + step + options.length) % options.length;
    onChange(options[to]!.value);
    box.current?.querySelectorAll<HTMLButtonElement>('[role=radio]')[to]?.focus();
  };
  return (
    <div ref={box} role="radiogroup" aria-label={label} className="ui-segmented" onKeyDown={onKeyDown} style={{ '--count': options.length, '--index': Math.max(0, index) } as React.CSSProperties}>
      {index >= 0 && <span className="ui-segmented-thumb" aria-hidden="true" />}
      {options.map((o, i) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} aria-label={o.name} tabIndex={i === Math.max(0, index) ? 0 : -1} className="ui-segment" onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

/** For filters and quick choices. Selected is a stronger grey with bold text; the accent stays free for what matters. */
export function Chip({ selected = false, dot, icon, children, className = '', ...rest }: { selected?: boolean; dot?: string; icon?: IconName } & ComponentPropsWithoutRef<'button'>) {
  return (
    <button type="button" aria-pressed={selected} {...rest} className={`ui-chip ${className}`}>
      {dot && <span className="ui-dot" style={{ '--dot': dot } as React.CSSProperties} aria-hidden="true" />}{icon && <Icon name={icon} size={16} />}{children}
    </button>
  );
}
/** Chips in one line that scrolls to the screen's edge. */
export const ChipRow = ({ children, label }: { children: ReactNode; label: string }) => <div className="ui-chips" role="group" aria-label={label}>{children}</div>;

export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (checked: boolean) => void; label: string; disabled?: boolean }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} className="ui-toggle" onClick={() => onChange(!checked)} />;
}

/** The round tick of a task, a set or a step. `colour` is the area it belongs to. */
export function Check({ checked, onChange, label, colour, disabled, size = 24 }: { checked: boolean; onChange: (e: React.MouseEvent<HTMLButtonElement>) => void; label: string; colour?: string; disabled?: boolean; /** 28 where it's tapped in a hurry. */ size?: 24 | 28 }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} aria-label={label} disabled={disabled} className="ui-check" data-size={size} onClick={onChange} style={colour ? { '--check': colour } as React.CSSProperties : undefined}>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 7.4 2.7 2.7L11 4.6" /></svg>
    </button>
  );
}

/** Typing accepts comma and dot. The text stays as typed until the field is left. */
function useNumberText(value: number | null, onChange: (value: number | null) => void) {
  const [draft, setDraft] = useState<string | null>(null);
  return {
    value: draft ?? (value === null ? '' : formatNumber(value)),
    onFocus: (e: React.FocusEvent<HTMLInputElement>) => {
      const field = e.target, text = value === null ? '' : formatNumber(value, false);
      setDraft(text);
      // iOS drops a selection made during the tap. By then something may be typed already: leave that alone.
      requestAnimationFrame(() => { if (field.value === text) field.select(); });
    },
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setDraft(e.target.value);
      const parsed = parseNumber(e.target.value);
      if (parsed !== undefined) onChange(parsed);
    },
    onBlur: () => setDraft(null),
  };
}

/** `size="l"`: big digits with wide buttons below, for modes, where it's read at arm's length and tapped without looking. */
export function Stepper({ value, onChange, label, unit, step = 1, min = 0, max = Infinity, size = 'm' }: { value: number; onChange: (value: number) => void; label: string; unit?: string; step?: number; min?: number; max?: number; size?: 'm' | 'l' }) {
  const now = useRef(value), timer = useRef(0);
  useEffect(() => { now.current = value; }, [value]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n * 1000) / 1000));
  const move = (by: number) => { const to = clamp(now.current + by); if (to !== now.current) { now.current = to; onChange(to); } };
  // Holding repeats, faster and faster.
  const hold = (by: number) => { let wait = 400; const again = () => { move(by); wait = Math.max(60, wait * 0.75); timer.current = window.setTimeout(again, wait); }; timer.current = window.setTimeout(again, wait); };
  const stop = () => window.clearTimeout(timer.current);
  const text = useNumberText(value, v => { if (v !== null) { now.current = clamp(v); onChange(now.current); } });
  const side = (by: number, icon: IconName, name: string, off: boolean) => (
    <button type="button" className="ui-stepper-button" aria-label={`${label}: ${name}`} disabled={off} onClick={() => move(by)} onPointerDown={() => hold(by)} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={e => e.preventDefault()}>
      <Icon name={icon} size={size === 'l' ? 24 : 20} />
    </button>
  );
  return (
    <div className="ui-stepper" role="group" aria-label={label} data-size={size} data-long={text.value.length > 4 || undefined}>
      {side(-step, 'minus', 'less', value <= min)}
      <label className="ui-stepper-value"><input className="ui-stepper-input" inputMode="decimal" autoComplete="off" aria-label={unit ? `${label} in ${unit}` : label} size={Math.max(1, text.value.length)} {...text} />{unit && <span className="ui-unit" style={{ marginLeft: 0 }}>{unit}</span>}</label>
      {side(step, 'plus', 'more', value >= max)}
    </div>
  );
}

interface FieldProps { label?: string; hideLabel?: boolean; error?: string; icon?: IconName; unit?: string; trail?: ReactNode }
function Field({ id, label, hideLabel, error, icon, unit, trail, disabled, children }: FieldProps & { id: string; disabled?: boolean; children: ReactNode }) {
  return (
    <div>
      {label && !hideLabel && <label className="ui-label" htmlFor={id}>{label}</label>}
      <div className="ui-field" data-error={!!error} data-disabled={!!disabled}>
        {icon && <Icon name={icon} className="text-tertiary" />}{children}{unit && <span className="text-secondary">{unit}</span>}{trail}
      </div>
      {error && <InlineError id={`${id}-error`}>{error}</InlineError>}
    </div>
  );
}
const described = (id: string, error?: string) => ({ 'aria-invalid': !!error || undefined, 'aria-describedby': error ? `${id}-error` : undefined });

export function TextField({ label, hideLabel, error, icon, trail, ...rest }: FieldProps & { label: string } & Omit<ComponentPropsWithoutRef<'input'>, 'className'>) {
  const id = useId();
  return <Field {...{ id, label, hideLabel, error, icon, trail }} disabled={rest.disabled}><input autoComplete="off" {...rest} id={id} aria-label={hideLabel ? label : undefined} {...described(id, error)} className="ui-input" /></Field>;
}

export function NumberField({ label, hideLabel, error, icon, unit, value, onChange, ...rest }: FieldProps & { label: string; value: number | null; onChange: (value: number | null) => void } & Omit<ComponentPropsWithoutRef<'input'>, 'className' | 'value' | 'onChange'>) {
  const id = useId(), text = useNumberText(value, onChange);
  return <Field {...{ id, label, hideLabel, error, icon, unit }} disabled={rest.disabled}><input inputMode="decimal" autoComplete="off" {...rest} {...text} id={id} aria-label={hideLabel ? label : undefined} {...described(id, error)} className="ui-input" data-number="true" /></Field>;
}

export function SearchField({ label, value, onChange, ...rest }: { label: string; value: string; onChange: (value: string) => void } & Omit<ComponentPropsWithoutRef<'input'>, 'className' | 'value' | 'onChange'>) {
  const id = useId();
  return (
    <Field id={id} icon="search" trail={value && <button type="button" aria-label="Clear" className="ui-hit text-tertiary" onClick={() => onChange('')}><Icon name="close" /></button>}>
      <input type="text" inputMode="search" enterKeyHint="search" autoComplete="off" {...rest} id={id} aria-label={label} value={value} onChange={e => onChange(e.target.value)} className="ui-input" />
    </Field>
  );
}

export const InlineError = ({ children, id }: { children: ReactNode; id?: string }) => <p className="ui-error" id={id} role="alert"><Icon name="alert" size={16} />{children}</p>;
