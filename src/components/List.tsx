import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { useEffect, useRef, useState, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from 'react';
import { motion as timing } from '../tokens.ts';
import { Icon, type IconName } from './Icon.tsx';

/** A titled part of a screen. */
export function Section({ title, trail, footer, children, className = '', label }: { title?: ReactNode; trail?: ReactNode; footer?: ReactNode; children: ReactNode; className?: string; label?: string }) {
  return (
    <section className={`ui-section ${className}`} aria-label={label}>
      {(title || trail) && <div className="ui-section-head"><h2>{title}</h2>{trail}</div>}
      {children}
      {footer && <p className="ui-section-foot">{footer}</p>}
    </section>
  );
}

/** Rows on one shared surface, divided by hairlines. The only box a screen needs. `leading`: the rows start with a mark. */
export function Group({ as: Box = 'div', children, leading = false, className = '', ...rest }: { as?: 'div' | 'ul' | 'ol'; children: ReactNode; leading?: boolean } & ComponentPropsWithoutRef<'div'>) {
  return <Box {...rest as object} className={`ui-group ${className}`} data-leading={leading}>{children}</Box>;
}

type RowProps<T extends ElementType> = {
  as?: T;
  title: ReactNode;
  subtitle?: ReactNode;
  /** On the right, in the second grey. */
  value?: ReactNode;
  /** A mark on the left: an icon, a dot, a checkbox. */
  lead?: ReactNode;
  /** A control on the right. */
  trail?: ReactNode;
  chevron?: boolean;
  selected?: boolean;
  /** The one row that matters most right now. */
  strong?: boolean;
  /** Lines the title may take before it is cut. */
  lines?: number;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'title' | 'children' | 'className'>;

export function Row<T extends ElementType = 'div'>({ as, title, subtitle, value, lead, trail, chevron, selected, strong, lines = 2, className = '', ...rest }: RowProps<T>) {
  const Box: ElementType = as ?? 'div';
  return (
    <Box {...rest} className={`ui-row ${subtitle ? 'ui-row-two' : ''} ${className}`} data-selected={selected || undefined} data-strong={strong || undefined} {...(Box === 'button' ? { type: 'button' } : {})}>
      {lead && <span className="ui-row-lead">{lead}</span>}
      <span className="ui-row-text">
        <span className="ui-row-title" style={{ '--lines': lines } as React.CSSProperties}>{title}</span>
        {subtitle && <span className="ui-row-sub">{subtitle}</span>}
      </span>
      {value !== undefined && <span className="ui-row-value">{value}</span>}
      {trail}
      {chevron && <Icon name="chevronRight" size={16} className="ui-row-chevron" />}
    </Box>
  );
}

export const Dot = ({ colour }: { colour?: string }) => <span className="ui-dot" style={{ '--dot': colour } as React.CSSProperties} aria-hidden="true" />;

export interface SwipeAction { label: string; icon: IconName; onPress: () => void; tone?: 'accent' | 'danger' }
/** Swipe left for actions. They are real buttons, so a keyboard and VoiceOver reach them too. */
export function SwipeRow({ children, actions }: { children: ReactNode; actions: SwipeAction[] }) {
  const x = useMotionValue(0), width = actions.length * 76, box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const shown = useTransform(x, v => (v < 0 ? 'visible' : 'hidden'));
  const go = (to: boolean) => { setOpen(to); void animate(x, to ? -width : 0, timing.spring as object); };
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) { setOpen(false); void animate(x, 0, timing.spring as object); } };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open, x]);
  return (
    <div ref={box} className="ui-swipe">
      <motion.div className="ui-swipe-actions" style={{ visibility: shown }}>
        {actions.map(a => (
          <button key={a.label} type="button" className="ui-swipe-action" data-tone={a.tone} onFocus={() => go(true)} onClick={() => { go(false); a.onPress(); }}>
            <Icon name={a.icon} />{a.label}
          </button>
        ))}
      </motion.div>
      <motion.div style={{ x }} drag="x" dragDirectionLock dragConstraints={{ left: -width, right: 0 }} dragElastic={0.08} dragMomentum={false}
        onDragEnd={(_, info) => go(info.velocity.x < -300 || (info.velocity.x < 300 && x.get() < -width / 2))}>
        {children}
      </motion.div>
    </div>
  );
}
