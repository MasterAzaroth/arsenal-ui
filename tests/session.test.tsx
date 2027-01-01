import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  clockText, closes, elapsed, forget, HOLD_MS, HoldMenu, intent, jumped, Mode, ModeBar, pageAt, Pager, PagerDots, pauseClock, remaining, resumeClock, startClock, StepProgress, Stepper, Tab, TabBar, TIMER_NOTE, TimerScreen, useKept, useResume, type Clock,
} from '../src/index.ts';

afterEach(() => { vi.useRealTimers(); forget(); });
const MIN = 60_000;

describe('clock', () => {
  it('counts from timestamps, so an hour with the phone locked is an hour', () => {
    const c = startClock(1000);
    expect(elapsed(c, 1000)).toBe(0);
    expect(elapsed(c, 1000 + 60 * MIN)).toBe(60 * MIN);
  });
  it('leaves breaks out, however often it is paused', () => {
    let c = startClock(0);
    c = pauseClock(c, 10 * MIN); expect(elapsed(c, 99 * MIN)).toBe(10 * MIN);
    c = pauseClock(c, 50 * MIN); expect(elapsed(c, 99 * MIN)).toBe(10 * MIN);   // pausing twice changes nothing
    c = resumeClock(c, 100 * MIN); expect(elapsed(c, 105 * MIN)).toBe(15 * MIN);
    c = resumeClock(c, 105 * MIN); expect(elapsed(c, 105 * MIN)).toBe(15 * MIN); // nor does resuming twice
    c = pauseClock(c, 107 * MIN); expect(c).toEqual({ since: null, before: 17 * MIN });
  });
  it('never runs backwards when the phone corrects its clock', () => expect(elapsed({ since: 5000, before: 3000 }, 4000)).toBe(3000));
  it('goes below zero after the end', () => { const c = startClock(0); expect(remaining(c, 25 * MIN, 24 * MIN)).toBe(MIN); expect(remaining(c, 25 * MIN, 27 * MIN)).toBe(-2 * MIN); });
  it('writes minutes, and hours when there are any', () => {
    expect([0, 999, 65_000, 3_599_999, 3_845_000, -5].map(ms => clockText(ms))).toEqual(['0:00', '0:00', '1:05', '59:59', '1:04:05', '0:00']);
    expect([25 * MIN, 25 * MIN - 1, 1, 0].map(ms => clockText(ms, false))).toEqual(['25:00', '25:00', '0:01', '0:00']);
  });
});

describe('gestures', () => {
  it('finds the page a scroll shows, and stays inside', () => {
    expect([-40, 0, 180, 200, 393, 700, 5000].map(left => pageAt(left, 393, 3))).toEqual([0, 0, 0, 1, 1, 2, 2]);
    expect(pageAt(100, 0, 3)).toBe(0); expect(pageAt(100, 393, 0)).toBe(0);
  });
  it('closes after a long way or a quick flick, not after a nudge', () => {
    expect(closes(200, 0, 852)).toBe(true); expect(closes(60, 900, 852)).toBe(true);
    expect(closes(100, 100, 852)).toBe(false); expect(closes(10, 2000, 852)).toBe(false); expect(closes(-300, -900, 852)).toBe(false);
  });
  it('tells down from sideways', () => {
    expect(intent(3, 4)).toBe('none'); expect(intent(4, 20)).toBe('down'); expect(intent(20, 21)).toBe('other'); expect(intent(-30, 4)).toBe('other'); expect(intent(0, -20)).toBe('other');
  });
});

function Counter() { const [n, set] = useResume('step:kana', 11); return <button onClick={() => set(v => v + 1)}>{n} of 30</button>; }
function Practice() {
  const [open, setOpen] = useState(false), kept = useKept('step:kana');
  return <><button data-mode-source="kana" onClick={() => setOpen(true)}>{kept ? 'Continue' : 'Practise'}</button>
    <Mode open={open} onClose={() => setOpen(false)} source="kana" label="Practice"><ModeBar onClose={() => setOpen(false)}>Japanese</ModeBar><Counter /></Mode></>;
}
describe('Mode', () => {
  it('comes back exactly as it was left, and starts fresh once forgotten', async () => {
    render(<Practice />);
    const open = screen.getByRole('button', { name: 'Practise' });
    await userEvent.click(open);
    await userEvent.click(screen.getByRole('button', { name: '11 of 30' }));
    await userEvent.click(screen.getByRole('button', { name: '12 of 30' }));
    await userEvent.click(screen.getByRole('button', { name: 'Close, keep my place' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('button', { name: '13 of 30' })).toBeInTheDocument();
    act(() => forget('step:'));
    expect(screen.getByRole('button', { name: '11 of 30' })).toBeInTheDocument();
  });
  it('grows back when it is called back while it is still closing', async () => {
    render(<Practice />);
    const open = screen.getByRole('button', { name: 'Practise' });
    await userEvent.click(open);
    const body = document.querySelector<HTMLElement>('.ui-mode-body')!;
    await waitFor(() => expect(body.style.opacity).toBe('1'));
    fireEvent.click(screen.getByRole('button', { name: 'Close, keep my place' }));
    await waitFor(() => expect(Number(body.style.opacity)).toBeLessThan(1));
    fireEvent.click(open);
    await waitFor(() => expect(document.querySelector<HTMLElement>('.ui-mode-body')!.style.opacity).toBe('1'));
    expect(screen.getByRole('dialog', { name: 'Practice' })).toBeVisible();
  });
  it('stays open when Escape is pressed in a sheet over it', () => {
    const close = vi.fn();
    render(<Mode open onClose={close} label="Practice"><dialog open aria-label="Count"><input aria-label="Reached" /></dialog><button>Done</button></Mode>);
    fireEvent.keyDown(screen.getByLabelText('Reached'), { key: 'Escape' });
    expect(close).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole('button', { name: 'Done' }), { key: 'Escape' });
    expect(close).toHaveBeenCalledOnce();
  });
  it('closes with Escape and gives the focus back', async () => {
    render(<Practice />);
    const open = screen.getByRole('button', { name: 'Practise' });
    await userEvent.click(open);
    expect(screen.getByRole('dialog', { name: 'Practice' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(open).toHaveFocus();
  });
});

function Days() {
  const [i, set] = useState(1);
  return <><Pager index={i} onIndex={set} label="Days">{['Mon', 'Tue', 'Wed'].map(d => <button key={d}>{d}</button>)}</Pager><PagerDots index={i} onIndex={set} names={['Monday', 'Tuesday', 'Wednesday']} /></>;
}
describe('Pager', () => {
  it('has dots and arrow keys, and hides the neighbours from the keyboard', async () => {
    render(<Days />);
    const page = (name: string) => screen.getByText(name).closest('.ui-page');
    expect(page('Tue')).not.toHaveAttribute('inert'); expect(page('Mon')).toHaveAttribute('inert');
    await userEvent.click(screen.getByRole('button', { name: 'Wednesday' }));
    expect(page('Wed')).not.toHaveAttribute('inert');
    fireEvent.keyDown(screen.getByRole('group', { name: 'Days' }), { key: 'ArrowLeft' });
    expect(page('Tue')).not.toHaveAttribute('inert');
  });
  it('turns with a finger, but not when the browser brings something into view by itself', () => {
    render(<Days />);
    const pager = screen.getByRole('group', { name: 'Days' }), now = () => screen.getAllByRole('button').find(b => b.closest('.ui-page:not([inert])'))!.textContent;
    Object.defineProperty(pager, 'clientWidth', { value: 393 });
    const scroll = (left: number) => { pager.scrollLeft = left; fireEvent.scroll(pager); };
    scroll(393);
    expect(now()).toBe('Tue');
    scroll(0); // at once, and nobody touched it
    expect(now()).toBe('Tue');
    expect(pager.scrollLeft).toBe(393);
    for (const left of [380, 300, 150, 20, 0]) scroll(left); // step by step, as with VoiceOver
    expect(now()).toBe('Mon');
    fireEvent.pointerDown(pager);
    scroll(393); // a finger, on a phone too busy to report the way
    expect(now()).toBe('Tue');
  });
  it('arrives where a tap sent it, also when the glide takes too long', () => {
    vi.useFakeTimers();
    try {
      render(<Days />);
      const pager = screen.getByRole('group', { name: 'Days' }), now = () => screen.getAllByRole('button').find(b => b.closest('.ui-page:not([inert])'))!.textContent;
      Object.defineProperty(pager, 'clientWidth', { value: 393 });
      fireEvent.keyDown(pager, { key: 'ArrowRight' });
      pager.scrollLeft = 430; fireEvent.scroll(pager); // hardly on its way
      act(() => { vi.advanceTimersByTime(901); });
      expect(pager.scrollLeft).toBe(786);
      fireEvent.scroll(pager);
      expect(now()).toBe('Wed');
    } finally { vi.useRealTimers(); }
  });
  it('knows a jump from a swipe', () => {
    expect([jumped(786, 393, 393), jumped(786, 0, 393), jumped(786, 392.4, 393)]).toEqual([true, true, true]);
    expect([jumped(786, 783, 393), jumped(786, 500, 393), jumped(400, 393, 393), jumped(786, 786, 393), jumped(100, 0, 0)]).toEqual([false, false, false, false, false]);
  });
});

describe('PagerDots', () => {
  it('says which steps are done or skipped', () => {
    render(<PagerDots index={2} onIndex={() => undefined} names={['Squat', 'Plank', 'Stretch']} states={['done', 'skipped', 'open']} />);
    expect(screen.getByRole('button', { name: 'Squat, done' })).toHaveAttribute('data-state', 'done');
    expect(screen.getByRole('button', { name: 'Plank, skipped' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Stretch' })).toHaveAttribute('aria-current', 'page');
  });
});

describe('HoldMenu', () => {
  it('opens after a hold, and a tap stays a tap', () => {
    vi.useFakeTimers();
    const tap = vi.fn(), park = vi.fn();
    render(<HoldMenu title="Kana" actions={[{ label: 'Park', onPress: park }]}><button onClick={tap}>Kana</button></HoldMenu>);
    const card = screen.getByRole('button', { name: 'Kana' });
    fireEvent.pointerDown(card); act(() => { vi.advanceTimersByTime(HOLD_MS - 50); }); fireEvent.pointerUp(card); fireEvent.click(card);
    expect(tap).toHaveBeenCalledTimes(1); expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.pointerDown(card); act(() => { vi.advanceTimersByTime(HOLD_MS + 10); }); fireEvent.pointerUp(card); fireEvent.click(card);
    expect(tap).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Park' }));
    expect(park).toHaveBeenCalledTimes(1);
  });
  it('gives up when the finger moves', () => {
    vi.useFakeTimers();
    render(<HoldMenu title="Kana" actions={[]}><button>Kana</button></HoldMenu>);
    const card = screen.getByRole('button', { name: 'Kana' });
    fireEvent.pointerDown(card, { clientX: 10, clientY: 10 }); fireEvent.pointerMove(card, { clientX: 10, clientY: 40 }); act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

function Focus({ total }: { total?: number }) {
  const [clock, set] = useState<Clock>(() => startClock(Date.now()));
  return <TimerScreen title="Grammar" clock={clock} total={total} onClose={() => undefined} onDone={() => undefined} doneLabel="Done" onToggle={() => set(c => (c.since === null ? resumeClock(c, Date.now()) : pauseClock(c, Date.now())))} />;
}
describe('TimerScreen', () => {
  it('counts down, pauses, resumes and goes on after the end', () => {
    vi.useFakeTimers();
    render(<Focus total={25 * MIN} />);
    const time = screen.getByRole('timer'), pass = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
    expect(time).toHaveTextContent('25:00');
    pass(5 * MIN); expect(time).toHaveTextContent('20:00');
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    pass(30 * MIN); expect(time).toHaveTextContent('20:00'); expect(screen.getByText('Paused')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Resume' }));
    pass(21 * MIN); expect(time).toHaveTextContent('+1:00');
  });
  it('says honestly what it can’t do', () => { render(<Focus />); expect(screen.getByText(TIMER_NOTE)).toBeInTheDocument(); });
});

it('puts the action between the tabs', () => {
  render(<TabBar centre action={<button>Add</button>}><Tab icon="today" label="Today" /><Tab icon="plan" label="Plan" /><Tab icon="book" label="Library" /><Tab icon="chart" label="Stats" /></TabBar>);
  expect(screen.getByRole('navigation')).toHaveTextContent(/TodayPlanAddLibraryStats/);
});
it('lets every step be reached, forward too', async () => {
  const go = vi.fn();
  render(<StepProgress steps={['Last week', 'Goals', 'The week']} current={0} onStep={go} />);
  await userEvent.click(screen.getByRole('button', { name: 'Step 3 of 3: The week' }));
  expect(go).toHaveBeenCalledWith(2);
});
it('has the big stepper work like the small one', async () => {
  const set = vi.fn();
  render(<Stepper size="l" label="Weight" unit="kg" step={2.5} value={80} onChange={set} />);
  await userEvent.click(screen.getByRole('button', { name: 'Weight: more' }));
  expect(set).toHaveBeenCalledWith(82.5);
});
