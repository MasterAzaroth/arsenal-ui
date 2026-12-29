import { useEffect, useRef, useState, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon.tsx';

/**
 * The top of a screen: a large title that shrinks into the bar while scrolling.
 * `lead` is the back button; with one, the large title moves below the bar.
 * `inline` leaves the large title out, for screens that need the room.
 */
export function LargeHeader({ title, eyebrow, trail, lead, inline = false, below, trailWidth = 88 }: {
  title: string; eyebrow?: ReactNode; trail?: ReactNode; lead?: ReactNode; inline?: boolean; below?: ReactNode;
  /** Room kept free next to the large title for the buttons, in px. */
  trailWidth?: number;
}) {
  const large = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (inline || !large.current || typeof IntersectionObserver === 'undefined') return;
    const bar = 44 + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-t')) || 0);
    const watch = new IntersectionObserver(([entry]) => setGone(!!entry && !entry.isIntersecting && entry.boundingClientRect.top < bar), { rootMargin: `-${bar}px 0px 0px 0px` });
    watch.observe(large.current);
    return () => watch.disconnect();
  }, [inline]);
  const shown = inline || gone;
  return (
    <>
      <header className="ui-bar" data-solid={shown}>
        <div className="ui-bar-lead">{lead}</div>
        {inline
          ? <h1 className="ui-bar-title" data-shown="true">{title}</h1>
          : <div className="ui-bar-title" data-shown={shown} aria-hidden="true">{title}</div>}
        <div className="ui-bar-trail">{trail}</div>
      </header>
      {!inline && (
        <div className="ui-large" data-lead={!!lead}>
          <div className="ui-large-row" style={{ '--trail': `${trail ? trailWidth : 0}px` } as React.CSSProperties}>
            {eyebrow && <div className="ui-eyebrow">{eyebrow}</div>}
            <h1 ref={large} className="ui-large-title">{title}</h1>
          </div>
          {below}
        </div>
      )}
    </>
  );
}

/** The bar at the bottom. `action` is the one thing this app is opened for; docked here it never covers content. */
export function TabBar({ children, action, label = 'Main' }: { children: ReactNode; action?: ReactNode; label?: string }) {
  return (
    <nav className="ui-tabs" aria-label={label}>
      {children}
      {action && <div className="ui-tab-action">{action}</div>}
    </nav>
  );
}

type TabProps<T extends ElementType> = { as?: T; icon: IconName; label: string; active?: boolean } & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children' | 'className'>;
/** Works with any link component: `<Tab as={NavLink} to="/" …>`. A link that sets `aria-current="page"` lights up by itself. */
export function Tab<T extends ElementType = 'a'>({ as, icon, label, active, ...rest }: TabProps<T>) {
  const Link: ElementType = as ?? 'a';
  return <Link {...rest} className="ui-tab" data-active={active || undefined}><Icon name={icon} size={24} />{label}</Link>;
}

/** A row of small controls above a list. */
export const Toolbar = ({ children, className = '' }: { children: ReactNode; className?: string }) => <div className={`ui-toolbar ${className}`}>{children}</div>;
