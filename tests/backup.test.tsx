import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ActionSheet, BackupLine, BackupSettings, backupDay, backupDue, backupText, Banner, REMIND_AFTER, REMIND_DEFAULT, remindText, StorageBanner, TIMER_NOTE, UpdatePrompt, type BackupState } from '../src/index.ts';

/** Local time, because days are the days on this phone. */
const at = (month: number, day: number, hour = 12, year = 2026) => new Date(year, month - 1, day, hour);
const iso = (...args: Parameters<typeof at>) => at(...args).toISOString();
const NOW = at(12, 20).getTime();
const words = ['new entry', 'new entries'] as const;

describe('when a backup is due', () => {
  const due = (p: Partial<BackupState>, now = NOW) => backupDue({ last: iso(12, 10), changed: true, every: 7, hidden: null, ...p }, now);
  it('never backed up: at once, as soon as there is something of one’s own', () => { expect(due({ last: null })).toBe(true); expect(due({ last: null, changed: false })).toBe(false); });
  it('nothing changed: never, however old it is', () => expect(due({ last: iso(1, 1), changed: false })).toBe(false));
  it('changed, but too recent', () => expect([14, 20].map(day => due({ last: iso(12, day) }))).toEqual([false, false]));
  it('changed and old enough, by days and not by hours', () => {
    expect(due({ last: iso(12, 13, 23) }, at(12, 20, 1).getTime())).toBe(true);
    expect(due({ last: iso(12, 14, 1) }, at(12, 20, 23).getTime())).toBe(false);
  });
  it('keeps to the number of days one chose', () => expect(REMIND_AFTER.map(every => due({ every, last: iso(12, 6) }))).toEqual([true, true, true, false, false]));
  it('Never means never', () => { expect(due({ every: 0 })).toBe(false); expect(due({ every: 0, last: null })).toBe(false); });
  it('a clock that jumped: a backup from the future was made just now', () => expect([iso(12, 21), iso(3, 1, 12, 2031)].map(last => due({ last }))).toEqual([false, false]));
  it('put away: gone for as many days, then due again', () => {
    expect(due({ hidden: iso(12, 20, 11) })).toBe(false);
    expect(due({ hidden: iso(12, 14) })).toBe(false);
    expect(due({ hidden: iso(12, 13) })).toBe(true);
    expect(due({ last: null, hidden: iso(12, 14) })).toBe(false);
  });
  it('put away on a clock that was wrong doesn’t hide it for good', () => expect(due({ hidden: iso(3, 1, 12, 2031) })).toBe(true));
  it('counts days across both clock changes', () => {
    expect(due({ last: iso(3, 22, 23) }, at(3, 29, 23).getTime())).toBe(true);
    expect(due({ last: iso(10, 19, 0) }, at(10, 25, 23).getTime())).toBe(false);
  });
  it('a time that can’t be read counts as none', () => { expect(due({ last: 'soon' })).toBe(true); expect(due({ hidden: '' })).toBe(true); });
  it('offers the days in Settings', () => { expect(REMIND_AFTER.map(remindText)).toEqual(['3 days', '7 days', '14 days', '30 days', 'Never']); expect(REMIND_DEFAULT).toBe(7); });
});

describe('what it says', () => {
  const text = (last: string | null, count?: number) => backupText({ last, words, ...(count === undefined ? {} : { count }) }, NOW);
  it('names the days, and what is new', () => expect([text(iso(12, 11), 23), text(iso(12, 11), 1), text(iso(12, 11), 1234), text(iso(12, 11))]).toEqual(['Last backup 9 days ago · 23 new entries', 'Last backup 9 days ago · 1 new entry', 'Last backup 9 days ago · 1,234 new entries', 'Last backup 9 days ago']));
  it('never shows fewer than no days', () => expect([iso(12, 19), iso(12, 20, 1), iso(12, 23)].map(last => text(last))).toEqual(['Last backup yesterday', 'Last backup today', 'Last backup today']));
  it('says so when there never was one', () => expect(text(null, 23)).toBe('Not backed up yet'));
  it('gives the day in Settings', () => expect([iso(12, 23), iso(12, 20, 1), iso(12, 19), iso(12, 4), iso(12, 24, 12, 2025), null].map(last => backupDay(last, NOW))).toEqual(['today', 'today', 'yesterday', '4 December', '24 December 2025', 'never']));
});

describe('the parts', () => {
  beforeEach(() => { vi.useFakeTimers({ now: NOW }); });
  afterEach(() => { vi.useRealTimers(); });

  it('is one quiet line with a button, and goes when it is put away', () => {
    const backUp = vi.fn();
    function Home() { const [hidden, setHidden] = useState<string | null>(null); return <BackupLine last={iso(12, 11)} changed every={7} hidden={hidden} count={23} words={words} onBackUp={backUp} onHide={() => setHidden(new Date().toISOString())} />; }
    render(<Home />);
    const line = screen.getByRole('region', { name: 'Backup reminder' });
    expect(line).toHaveTextContent('Last backup 9 days ago · 23 new entries');
    fireEvent.click(within(line).getByRole('button', { name: 'Back up' }));
    expect(backUp).toHaveBeenCalledTimes(1);
    fireEvent.click(within(line).getByRole('button', { name: 'Not now' }));
    expect(screen.queryByRole('region')).toBeNull();
    act(() => { vi.advanceTimersByTime(7 * 86_400_000); });
    expect(screen.getByRole('region')).toHaveTextContent('Last backup 16 days ago');
  });
  it('comes by itself on the day it is due, in an app that stays open', () => {
    render(<BackupLine last={iso(12, 14)} changed every={7} hidden={null} words={words} onBackUp={vi.fn()} onHide={vi.fn()} />);
    expect(screen.queryByRole('region')).toBeNull();
    act(() => { vi.advanceTimersByTime(86_400_000); });
    expect(screen.getByRole('region')).toBeInTheDocument();
  });

  function Settings({ backUp = [{ run: vi.fn() }], start = 7, busy = false as string | false }: { backUp?: { label?: string; run: () => void }[]; start?: number; busy?: string | false }) {
    const [every, setEvery] = useState(start);
    return <BackupSettings backUp={backUp} busy={busy} onRestore={vi.fn()} last={iso(12, 4)} every={every} onEvery={setEvery} footer="Photos are in it." />;
  }
  const rows = () => [...screen.getByRole('heading', { name: 'Backup' }).closest('.ui-section')!.querySelectorAll('.ui-row')].map(r => r.querySelector('.ui-row-title')!.textContent);
  it('has the same rows in the same order in every app', () => {
    const { unmount } = render(<Settings />);
    expect(rows()).toEqual(['Back up now', 'Restore a backup', 'Last backup', 'Remind me after']);
    expect(screen.getByText('4 December')).toBeInTheDocument();
    expect(screen.getByText(/This device only|this device only/)).toHaveTextContent('Photos are in it.');
    unmount();
    const [withPhotos, without] = [vi.fn(), vi.fn()];
    render(<Settings backUp={[{ label: 'Back up now, with photos', run: withPhotos }, { label: 'Back up now, without photos', run: without }]} />);
    expect(rows()).toEqual(['Back up now, with photos', 'Back up now, without photos', 'Restore a backup', 'Last backup', 'Remind me after']);
    fireEvent.click(screen.getByRole('button', { name: 'Back up now, without photos' }));
    expect(without).toHaveBeenCalledTimes(1); expect(withPhotos).not.toHaveBeenCalled();
  });
  it('waits while a backup is being made', () => {
    render(<Settings busy="Preparing…" />);
    expect(screen.getByRole('button', { name: /^Back up now/ })).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Preparing…');
  });
  it('asks after how many days, and marks the choice', () => {
    render(<Settings start={14} />);
    fireEvent.click(screen.getByRole('button', { name: /Remind me after/ }));
    const sheet = screen.getByRole('dialog', { name: 'Remind me after' });
    const chosen = () => within(sheet).getAllByRole('button').filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.textContent);
    expect(within(sheet).getAllByRole('button').map(b => b.textContent)).toEqual(['3 days', '7 days', '14 days', '30 days', 'Never', 'Cancel']);
    expect(chosen()).toEqual(['14 days']);
    fireEvent.click(within(sheet).getByRole('button', { name: 'Never' }));
    expect(screen.getAllByRole('button', { name: /Remind me after/, hidden: true })[0]).toHaveTextContent('Never');
  });

  it('warns of the storage at the top, with a way to do something', () => {
    const [backUp, close] = [vi.fn(), vi.fn()];
    const { rerender } = render(<StorageBanner state="almost-full" onBackUp={backUp} onClose={close} />);
    expect(screen.getByRole('status')).toHaveTextContent('Storage is almost full.');
    rerender(<StorageBanner state="not-protected" onBackUp={backUp} onClose={close} />);
    expect(screen.getByRole('status')).toHaveTextContent('Your phone may clear this data');
    fireEvent.click(screen.getByRole('button', { name: 'Back up' })); fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(backUp).toHaveBeenCalledTimes(1); expect(close).toHaveBeenCalledTimes(1);
  });
  it('leaves a banner without a way to close it as it was', () => { render(<Banner icon="alert" title="No backup yet">One</Banner>); expect(screen.queryByRole('button')).toBeNull(); });

  it('tells of a new version, and waits to be tapped', () => {
    const update = vi.fn();
    const { rerender } = render(<UpdatePrompt ready={false} onUpdate={update} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    rerender(<UpdatePrompt ready onUpdate={update} />);
    act(() => { vi.advanceTimersByTime(3_600_000); });
    expect(screen.getByRole('status')).toHaveTextContent('A new version is ready.');
    expect(screen.getAllByRole('button')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(update).toHaveBeenCalledTimes(1);
  });
  it('can say something small below a menu', () => { render(<ActionSheet open onClose={vi.fn()} title="More" actions={[]} note={TIMER_NOTE} />); expect(screen.getByRole('dialog')).toHaveTextContent(TIMER_NOTE); });
});
