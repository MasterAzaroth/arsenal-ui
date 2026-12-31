import type { ReactNode } from 'react';
import { IconButton } from './Controls.tsx';
import { Icon, type IconName } from './Icon.tsx';

/** What is missing here, and the one way to change that. Left-aligned like everything else. */
export function EmptyState({ icon, title, children, action }: { icon: IconName; title?: string; children: ReactNode; action?: ReactNode }) {
  return <div className="ui-empty"><span className="ui-empty-icon"><Icon name={icon} size={24} /></span><p>{title && <strong>{title}</strong>}{children}</p>{action}</div>;
}

/** `compact`: small text in one block, for a warning on top of a page. Its first words may be a `<b>`. */
export function Banner({ icon, tone, title, compact = false, children, action, onClose }: { icon?: IconName; tone?: 'warning' | 'danger'; title?: string; compact?: boolean; children?: ReactNode; action?: ReactNode; onClose?: () => void }) {
  const close = onClose && <IconButton icon="close" size={20} label="Dismiss" onClick={onClose} />;
  if (compact) return <div className="ui-banner" data-compact="true" role="status">{icon && <span className="ui-row-lead"><Icon name={icon} /></span>}<div className="ui-banner-text">{children}</div>{action}{close}</div>;
  return (
    <div className="ui-banner" data-tone={tone} role={tone ? 'alert' : 'status'}>
      {icon && <span style={{ color: tone ? `var(--${tone})` : 'var(--text-secondary)' }}><Icon name={icon} /></span>}
      <div className="min-w-0 flex-1">{title && <p className="text-headline">{title}</p>}{children && <p className="text-footnote text-secondary">{children}</p>}</div>
      {action}{close}
    </div>
  );
}

/** For About and Settings only, never in a header. */
export const Wordmark = ({ app }: { app: string }) => <span className="ui-wordmark"><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="var(--lilac-mark)" /></svg>{app} · part of Arsenal</span>;
