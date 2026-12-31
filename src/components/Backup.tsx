import { useState, type ReactNode } from 'react';
import { backupDay, backupDue, backupText, REMIND_AFTER, remindText, type BackupState, type CountWords } from '../backup.ts';
import { useNow } from '../session.ts';
import { Button, IconButton } from './Controls.tsx';
import { Banner } from './Feedback.tsx';
import { Icon } from './Icon.tsx';
import { Group, Row, Section } from './List.tsx';
import { ActionSheet } from './Overlays.tsx';

const MINUTE = 60_000;

/**
 * The quiet reminder at the very end of an app's first page. It is only there when a backup is due, and gone at once after one.
 * `count` and `words` say what a backup would save: "23 new entries".
 */
export function BackupLine({ count = 0, words, busy = false, onBackUp, onHide, className = '', ...state }: BackupState & {
  count?: number; words: CountWords; /** One is being made. */ busy?: boolean; onBackUp: () => void; onHide: () => void; className?: string;
}) {
  const now = useNow(MINUTE);
  if (!backupDue(state, now)) return null;
  return (
    <section className={`ui-backup ${className}`} aria-label="Backup reminder">
      <Icon name="save" size={16} />
      {/* On a narrow phone it breaks between the two, without the dot, and stays as tall as it is. */}
      <p>{backupText({ last: state.last, count, words }, now).split(' · ').map((part, i) => <span key={part}>{i > 0 && <i> · </i>}{part}</span>)}</p>
      <button type="button" className="ui-backup-do" disabled={busy} onClick={onBackUp}>Back up</button>
      <IconButton icon="close" size={20} label="Not now" onClick={onHide} />
    </section>
  );
}

/** Whether the browser promises to keep the data. */
export type StorageState = 'safe' | 'not-protected' | 'almost-full';
/** Real risk right now, so it stands at the top, unlike the reminder. */
export function StorageBanner({ state, onBackUp, onClose }: { state: Exclude<StorageState, 'safe'>; onBackUp: () => void; onClose: () => void }) {
  return (
    <Banner compact icon="alert" onClose={onClose} action={<Button size="m" onClick={onBackUp}>Back up</Button>}>
      {state === 'almost-full'
        ? <><b>Storage is almost full.</b> Make a backup and free some space on your phone.</>
        : <><b>Your phone may clear this data</b> when space runs low. Add the app to the Home Screen and make backups.</>}
    </Banner>
  );
}

/** Backup in Settings: the same rows in the same order in every app. */
export function BackupSettings({ backUp, busy, onRestore, last, every, onEvery, footer, icons = true, children }: {
  /** One way to make a backup, or two: with and without photos. */
  backUp: readonly { label?: string; run: () => void }[];
  /** Said next to the first one while a backup is being made. */ busy?: string | false;
  onRestore: () => void; last: string | null; every: number; onEvery: (days: number) => void;
  /** What a backup of this app holds. */ footer?: ReactNode; /** Off where the other rows on the page have none. */ icons?: boolean; children?: ReactNode;
}) {
  const now = useNow(MINUTE), [asking, setAsking] = useState(false);
  const lead = (name: 'save' | 'open' | 'check' | 'clock') => (icons ? { lead: <Icon name={name} /> } : {});
  return (
    <Section title="Backup" footer={<>Everything is stored on this device only. A backup keeps it safe, or moves it to another device. {footer}</>}>
      <Group leading={icons}>
        {backUp.map(({ label = 'Back up now', run }, i) => (
          <Row key={label} as="button" {...lead('save')} title={label} disabled={!!busy} onClick={run} {...(busy && i === 0 ? { trail: <span role="status" className="ui-row-value text-footnote">{busy}</span> } : {})} />
        ))}
        <Row as="button" {...lead('open')} title="Restore a backup" subtitle="Replaces everything on this device" onClick={onRestore} />
        <Row {...lead('check')} title="Last backup" value={backupDay(last, now)} />
        <Row as="button" {...lead('clock')} title="Remind me after" value={remindText(every)} aria-haspopup="dialog" onClick={() => setAsking(true)} chevron />
      </Group>
      {children}
      <ActionSheet open={asking} onClose={() => setAsking(false)} title="Remind me after" note="A quiet line at the end of the first page, when something changed since the last backup."
        actions={REMIND_AFTER.map(days => ({ label: remindText(days), selected: days === every, onPress: () => onEvery(days) }))} />
    </Section>
  );
}
