import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { formatNumber, NumberField, parseNumber, Ring, Segmented, Sheet, Stepper, Tab, TabBar, ticks, toast, ToastHost, soften } from '../src/index.ts';

describe('numbers', () => {
  it('reads comma and dot', () => {
    expect(['72,5', '72.5', ' 1 234 ', '0', '', 'kg', '1,2,3', '−5', '80.'].map(parseNumber)).toEqual([72.5, 72.5, 1234, 0, null, undefined, undefined, -5, 80]);
  });
  it('writes thousands and a real minus sign', () => expect([1234.5, 0, -0.3].map(v => formatNumber(v))).toEqual(['1,234.5', '0', '−0.3']));
  it('puts chart lines on round values', () => { expect(ticks(72.1, 74.3)).toEqual([73, 74]); expect(ticks(0, 100)).toEqual([0, 50, 100]); });
});

function Weight({ start = 80, seen = () => undefined }: { start?: number; seen?: (v: number) => void }) {
  const [v, set] = useState(start);
  return <Stepper label="Weight" unit="kg" step={2.5} max={100} value={v} onChange={n => { set(n); seen(n); }} />;
}
describe('Stepper', () => {
  it('steps, stops at its limits and accepts typing', async () => {
    render(<Weight start={97.5} />);
    const input = screen.getByRole('textbox', { name: 'Weight in kg' }), more = screen.getByRole('button', { name: 'Weight: more' });
    await userEvent.click(more);
    expect(input).toHaveValue('100');
    expect(more).toBeDisabled();
    await userEvent.clear(input); await userEvent.type(input, '62,5'); fireEvent.blur(input);
    expect(input).toHaveValue('62.5');
  });
  it('repeats while held', () => {
    vi.useFakeTimers();
    const seen = vi.fn();
    render(<Weight seen={seen} />);
    const more = screen.getByRole('button', { name: 'Weight: more' });
    fireEvent.pointerDown(more); vi.advanceTimersByTime(1200); fireEvent.pointerUp(more);
    const count = seen.mock.calls.length;
    expect(count).toBeGreaterThan(2);
    vi.advanceTimersByTime(1000);
    expect(seen).toHaveBeenCalledTimes(count);
    vi.useRealTimers();
  });
});

it('NumberField keeps what is typed until it is left', async () => {
  const seen = vi.fn();
  render(<NumberField label="Body weight" unit="kg" value={null} onChange={seen} />);
  await userEvent.type(screen.getByLabelText('Body weight'), '72,');
  expect(screen.getByLabelText('Body weight')).toHaveValue('72,');
  expect(seen).toHaveBeenLastCalledWith(72);
});

it('Segmented moves with the arrow keys', async () => {
  const seen = vi.fn();
  render(<Segmented label="Range" value="a" onChange={seen} options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]} />);
  screen.getByRole('radio', { name: 'A' }).focus();
  await userEvent.keyboard('{ArrowRight}');
  expect(seen).toHaveBeenCalledWith('b');
  expect(screen.getByRole('radio', { name: 'B' })).toHaveFocus();
});

it('Sheet takes the focus, closes with Escape and gives the focus back', async () => {
  function Demo() { const [open, set] = useState(false); return <><button onClick={() => set(true)}>Open</button><Sheet open={open} onClose={() => set(false)} title="Set 3"><button>Inside</button></Sheet></>; }
  render(<Demo />);
  await userEvent.click(screen.getByRole('button', { name: 'Open' }));
  const sheet = await screen.findByRole('dialog', { name: 'Set 3' });
  expect(sheet).toHaveFocus();
  await userEvent.tab({ shift: true });
  expect(screen.getByRole('button', { name: 'Inside' })).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
});

it('a toast can be undone once', async () => {
  const undo = vi.fn();
  render(<ToastHost />);
  toast('Deleted', undo);
  await userEvent.click(await screen.findByRole('button', { name: 'Undo' }));
  expect(undo).toHaveBeenCalledOnce();
  await waitFor(() => expect(screen.queryByText('Deleted')).not.toBeInTheDocument());
});

it('names what a picture shows', () => {
  render(<><Ring parts={[{ label: 'Done', value: 2, max: 8 }]} /><TabBar><Tab icon="today" label="Today" aria-current="page" href="/" /></TabBar></>);
  expect(screen.getByRole('img', { name: 'Done: 2 of 8' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Today' })).toHaveAttribute('aria-current', 'page');
});

it('a colour from the data keeps its hue and gets the softness of the set', () => {
  expect(soften('#ff0000')).toBe('oklch(var(--soft-l) min(var(--soft-c), 0.258) 29.2)');
  expect(soften('#808080')).toMatch(/min\(var\(--soft-c\), 0\.000\)/);
  expect(soften('tomato')).toBe('tomato');
});
