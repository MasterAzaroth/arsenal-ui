import { useId, useState, type ReactNode } from 'react';
import { formatNumber } from '../numbers.ts';

export interface RingPart { value: number; max: number; colour?: string; label: string }
/** One ring, or several inside each other (the first is the outermost). Over the goal stays a full ring: the number beside it says how far. */
export function Ring({ parts, size = 96, width = 8, children }: { parts: RingPart[]; size?: number; width?: number; children?: ReactNode }) {
  const gap = 3;
  return (
    <div className="relative grid flex-none place-items-center" style={{ width: size, height: size }} role="img" aria-label={parts.map(p => `${p.label}: ${formatNumber(p.value)} of ${formatNumber(p.max)}`).join(', ')}>
      <svg className="ui-ring absolute inset-0" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" style={{ transform: 'rotate(-90deg)' }}>
        {parts.map((p, i) => {
          const r = size / 2 - width / 2 - i * (width + gap), round = 2 * Math.PI * r, done = p.max > 0 ? Math.min(1, Math.max(0, p.value / p.max)) : 0;
          const colour = p.colour ?? 'var(--text-primary)';
          return (
            <g key={p.label} fill="none" stroke={colour} strokeWidth={width}>
              <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--surface-3)" />
              {done > 0 && <circle cx={size / 2} cy={size / 2} r={r} strokeLinecap="round" strokeDasharray={round} strokeDashoffset={round * (1 - done)} />}
            </g>
          );
        })}
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  );
}

export function Progress({ value, max, label, colour }: { value: number; max: number; label: string; colour?: string }) {
  const part = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return <div className="ui-progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(value, max)}><span style={{ width: `${part * 100}%`, '--mark': colour } as React.CSSProperties} /></div>;
}

const line = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
const range = (values: number[]): [number, number] => { const lo = Math.min(...values), hi = Math.max(...values); const pad = (hi - lo || Math.abs(hi) || 1) * 0.15; return [lo - pad, hi + pad]; };

/** The shape of a trend, without axes. The last point is marked, because it's now. */
export function Sparkline({ values, label, width = 96, height = 32, colour = 'var(--accent-mark)' }: { values: number[]; label: string; width?: number; height?: number; colour?: string }) {
  if (values.length < 2) return null;
  const [lo, hi] = range(values);
  const points = values.map((v, i): [number, number] => [4 + (i / (values.length - 1)) * (width - 8), 4 + (1 - (v - lo) / (hi - lo)) * (height - 8)]);
  const [x, y] = points.at(-1)!;
  return <svg role="img" aria-label={label} width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="flex-none overflow-visible"><path d={line(points)} fill="none" stroke={colour} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /><circle cx={x} cy={y} r={3.5} fill={colour} /></svg>;
}

/** Round steps for the lines of a chart: 1, 2, 2.5 or 5 times a power of ten. */
export function ticks(lo: number, hi: number, count = 3): number[] {
  const rough = (hi - lo) / count, power = 10 ** Math.floor(Math.log10(rough || 1));
  const step = [1, 2, 2.5, 5, 10].map(m => m * power).find(s => s >= rough) ?? power;
  const out: number[] = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi + step / 1e6; t += step) out.push(Math.round(t * 1e6) / 1e6);
  return out;
}

export interface Point { label: string; value: number }
interface ChartProps { points: Point[]; unit?: string; label: string; height?: number; colour?: string }
const W = 345, RIGHT = 40, BOTTOM = 20;

/** The value under the finger, or the latest. */
function Reading({ point, unit, latest }: { point: Point; unit?: string; latest: boolean }) {
  return <p className="mb-3" aria-live="polite"><span className="ui-stat-label block">{latest ? 'Latest' : 'Selected'} · {point.label}</span><span className="ui-number ui-number-s">{formatNumber(point.value)}{unit && <> <span className="ui-unit">{unit}</span></>}</span></p>;
}
function useFinger(count: number, at: (x: number) => number) {
  const [picked, setPicked] = useState<number | null>(null);
  const move = (e: React.PointerEvent<SVGSVGElement>) => { const box = e.currentTarget.getBoundingClientRect(); setPicked(Math.min(count - 1, Math.max(0, at(((e.clientX - box.left) / box.width) * W)))); };
  return { picked, on: { onPointerDown: move, onPointerMove: move, onPointerLeave: () => setPicked(null), onPointerUp: () => setPicked(null), onPointerCancel: () => setPicked(null) } };
}

export function LineChart({ points, unit, label, height = 160, colour = 'var(--accent-mark)' }: ChartProps) {
  const id = useId(), last = points.length - 1, w = W - RIGHT;
  const { picked, on } = useFinger(points.length, x => Math.round(((x - 4) / (w - 8)) * last));
  if (points.length < 2) return null;
  const [lo, hi] = range(points.map(p => p.value)), plot = height - BOTTOM;
  const xy = points.map((p, i): [number, number] => [4 + (i / last) * (w - 8), 8 + (1 - (p.value - lo) / (hi - lo)) * (plot - 16)]);
  const y = (v: number) => 8 + (1 - (v - lo) / (hi - lo)) * (plot - 16), show = picked ?? last, [cx, cy] = xy[show]!;
  return (
    <figure>
      <Reading point={points[show]!} unit={unit} latest={picked === null} />
      <svg className="ui-chart" viewBox={`0 0 ${W} ${height}`} role="img" aria-label={`${label}. ${points[0]!.label}: ${formatNumber(points[0]!.value)}, ${points[last]!.label}: ${formatNumber(points[last]!.value)}${unit ? ` ${unit}` : ''}`} {...on}>
        <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={colour} stopOpacity="0.12" /><stop offset="1" stopColor={colour} stopOpacity="0" /></linearGradient></defs>
        {ticks(lo, hi).map(t => <g key={t}><line x1={0} x2={w} y1={y(t)} y2={y(t)} stroke="var(--hairline)" /><text x={W} y={y(t) + 4} textAnchor="end">{formatNumber(t)}</text></g>)}
        <path d={`${line(xy)}L${xy[last]![0]} ${plot}L${xy[0]![0]} ${plot}Z`} fill={`url(#${id})`} />
        <path d={line(xy)} fill="none" stroke={colour} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        {picked !== null && <line x1={cx} x2={cx} y1={0} y2={plot} stroke="var(--hairline-strong)" />}
        <circle cx={cx} cy={cy} r={5} fill={colour} stroke="var(--surface-1)" strokeWidth={2} />
        <text x={0} y={height - 4}>{points[0]!.label}</text><text x={w} y={height - 4} textAnchor="end">{points[last]!.label}</text>
      </svg>
    </figure>
  );
}

export function BarChart({ points, unit, label, height = 160, colour = 'var(--accent-mark)', goal }: ChartProps & { goal?: number }) {
  const w = W - RIGHT, slot = w / Math.max(1, points.length), bar = Math.min(28, Math.max(2, slot - Math.max(2, slot * 0.35)));
  const { picked, on } = useFinger(points.length, x => Math.floor(x / slot));
  if (!points.length) return null;
  const hi = Math.max(...points.map(p => p.value), goal ?? 0, 1) * 1.08, plot = height - BOTTOM, y = (v: number) => 4 + (1 - v / hi) * (plot - 4);
  const show = picked ?? points.length - 1, every = Math.ceil(points.length / 8);
  return (
    <figure>
      <Reading point={points[show]!} unit={unit} latest={picked === null} />
      <svg className="ui-chart" viewBox={`0 0 ${W} ${height}`} role="img" aria-label={`${label}. ${points.map(p => `${p.label}: ${formatNumber(p.value)}`).join(', ')}`} {...on}>
        {ticks(0, hi).map(t => <g key={t}><line x1={0} x2={w} y1={y(t)} y2={y(t)} stroke="var(--hairline)" /><text x={W} y={y(t) + 4} textAnchor="end">{formatNumber(t)}</text></g>)}
        {points.map((p, i) => {
          const top = y(p.value), left = i * slot + (slot - bar) / 2, r = Math.min(4, bar / 2, plot - top);
          return <g key={`${p.label}${i}`}>{p.value > 0 && <path d={`M${left} ${plot}V${top + r}q0 ${-r} ${r} ${-r}h${bar - 2 * r}q${r} 0 ${r} ${r}V${plot}Z`} fill={i === show ? colour : 'color-mix(in oklab, var(--text-tertiary) 50%, var(--surface-1))'} />}{i % every === 0 && <text x={left + bar / 2} y={height - 4} textAnchor="middle">{p.label}</text>}</g>;
        })}
        {goal !== undefined && <line x1={0} x2={w} y1={y(goal)} y2={y(goal)} stroke="var(--text-secondary)" strokeWidth={1} strokeDasharray="2 4" />}
      </svg>
    </figure>
  );
}
