import { formatNumber } from './numbers.ts';

/**
 * When an app reminds of a backup, and in which words. The same rule in Weekly, Ledger and skilltree: something changed
 * since the last backup, and that one is so many days old or there never was one. An app only says what it knows.
 */

const DAY = 86_400_000;

/** Days to choose from in Settings. 0 means never. */
export const REMIND_AFTER = [3, 7, 14, 30, 0] as const;
export const REMIND_DEFAULT = 7;
export const remindText = (days: number): string => (days <= 0 ? 'Never' : days === 1 ? '1 day' : `${days} days`);

const midnight = (time: number) => new Date(time).setHours(0, 0, 0, 0);
/** Calendar days from then to now on this phone, also across a clock change. Below zero: still to come. `null`: no time at all. */
function daysSince(at: string | null, now: number): number | null {
  const time = at === null ? NaN : Date.parse(at);
  return Number.isNaN(time) ? null : Math.round((midnight(now) - midnight(time)) / DAY);
}

export interface BackupState {
  /** When the last backup was made, or `null` if there never was one. */
  last: string | null;
  /** Something of one's own was entered or changed since then. */
  changed: boolean;
  /** Days after which to remind. 0 means never. */
  every: number;
  /** When the reminder was last put away. It stays away for just as many days, and a new backup ends that. */
  hidden: string | null;
}

export function backupDue({ last, changed, every, hidden }: BackupState, now: number): boolean {
  if (!changed || every <= 0) return false;
  // A backup from the future means that the clock was changed: it counts as made just now.
  const made = daysSince(last, now), put = daysSince(hidden, now);
  if (made !== null && made < every) return false;
  // Put away in the future would mean gone for good, so that doesn't count.
  return put === null || put < -1 || put >= every;
}

/** One of them, and any other number of them: `['new entry', 'new entries']`. */
export type CountWords = readonly [one: string, many: string];

/** "Last backup 9 days ago · 23 new entries" */
export function backupText({ last, count = 0, words }: { last: string | null; count?: number; words: CountWords }, now: number): string {
  const days = daysSince(last, now);
  if (days === null) return 'Not backed up yet';
  const ago = days <= 0 ? 'today' : days === 1 ? 'yesterday' : `${formatNumber(days)} days ago`;
  return `Last backup ${ago}${count > 0 ? ` · ${formatNumber(count)} ${words[count === 1 ? 0 : 1]}` : ''}`;
}

/** For Settings: "today", "yesterday", "24 December", "24 December 2025", or "never". */
export function backupDay(last: string | null, now: number): string {
  const days = daysSince(last, now);
  if (days === null) return 'never';
  if (days <= 1) return days === 1 ? 'yesterday' : 'today';
  const day = new Date(last!), sameYear = day.getFullYear() === new Date(now).getFullYear();
  return day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', ...(sameYear ? {} : { year: 'numeric' }) });
}
