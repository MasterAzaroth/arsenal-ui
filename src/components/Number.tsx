import type { ReactNode } from 'react';

/** A big value with its unit, smaller and quieter. Digits keep their width, so nothing jumps while counting. */
export function BigNumber({ value, unit, size = 's', className = '' }: { value: ReactNode; unit?: ReactNode; size?: 's' | 'm' | 'l'; className?: string }) {
  return <span className={`ui-number ui-number-${size} ${className}`}>{value}{unit !== undefined && unit !== '' && <span className="ui-unit">{' '}{unit}</span>}</span>;
}

/** "1 h 30" or "80 kg × 6": the digits in full, everything between them small and quiet. */
export function Amount({ text }: { text: string }) {
  return <>{text.split(/(\d[\d.,:]*)/).map((part, i) => part && <span key={i} className={i % 2 ? undefined : 'ui-unit'}>{part}</span>)}</>;
}

/** A value with its label, for one or several side by side. */
export function Stat({ label, value, unit, detail, size = 's' }: { label: ReactNode; value: ReactNode; unit?: ReactNode; detail?: ReactNode; size?: 's' | 'm' | 'l' }) {
  return (
    <div>
      <p className="ui-stat-label">{label}</p>
      <p><BigNumber value={value} unit={unit} size={size} /></p>
      {detail && <p className="ui-stat-detail">{detail}</p>}
    </div>
  );
}
