import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { cutAt, DayHours, DayLine, dayScale, Dock, NowMark, Segmented } from '../src/index.ts';

const h = (hours: number) => hours * 60;

describe('where a minute lies', () => {
  it('goes from getting up to going to bed', () => {
    const s = dayScale([{ start: h(7), end: h(23) }]);
    expect([h(7), h(15), h(23)].map(s.at)).toEqual([0, 0.5, 1]);
    expect([h(3), h(24)].map(s.at)).toEqual([0, 1]); // asleep: at the ends
  });
  it('folds the night of someone who is up until two', () => {
    const s = dayScale([{ start: 0, end: h(2) }, { start: h(10), end: h(24) }]), all = h(16) + 24;
    expect(s.at(0)).toBe(0);
    expect(s.at(h(2))).toBeCloseTo(h(2) / all);
    expect(s.at(h(10))).toBeCloseTo((h(2) + 24) / all);
    expect(s.at(h(6))).toBeCloseTo((h(2) + 12) / all); // in the middle of the fold
    expect(s.at(h(24))).toBe(1);
  });
  it('reads a place back as a minute, also outside and in the fold', () => {
    const s = dayScale([{ start: 0, end: h(2) }, { start: h(10), end: h(24) }]);
    for (const m of [0, 45, h(2), h(10), h(13.5), h(24)]) expect(s.minuteAt(s.at(m))).toBeCloseTo(m);
    expect(s.minuteAt(s.at(h(6)))).toBe(h(10));
    expect([s.minuteAt(-1), s.minuteAt(2)]).toEqual([0, h(24)]);
  });
  it('sorts its pieces, leaves out empty ones, and has the whole day without any', () => {
    expect(dayScale([{ start: h(10), end: h(24) }, { start: 5, end: 5 }, { start: 0, end: h(1) }]).pieces).toEqual([{ start: 0, end: h(1) }, { start: h(10), end: h(24) }]);
    expect(dayScale([]).pieces).toEqual([{ start: 0, end: 1440 }]);
  });
  it('cuts a day into its parts', () => {
    expect(cutAt([{ start: h(7), end: h(23) }], [h(12), h(17)])).toEqual([{ start: h(7), end: h(12) }, { start: h(12), end: h(17) }, { start: h(17), end: h(23) }]);
    expect(cutAt([{ start: h(13), end: h(16) }], [h(12), h(17)])).toEqual([{ start: h(13), end: h(16) }]);
  });
});

describe('the line', () => {
  const scale = dayScale([{ start: h(7), end: h(23) }]);
  const block = (id: string) => document.querySelector<HTMLElement>(`[data-block="${id}"]`)!;
  it('has blocks at their time, as wide as they are long', () => {
    render(<DayLine scale={scale} label="Wednesday" cuts={[h(12), h(17)]} blocks={[{ id: 'a', start: h(9), end: h(11), colour: 'red' }, { id: 'b', start: h(9), end: h(10), look: 'busy', lane: 1, lanes: 2 }]} />);
    expect(screen.getByRole('img', { name: 'Wednesday' })).toBeInTheDocument();
    expect(block('a')).toHaveStyle({ left: '12.5%', width: '12.5%' });
    expect(block('b').dataset['look']).toBe('busy');
    expect(block('b').style.getPropertyValue('--lane')).toBe('1');
    expect(document.querySelectorAll('.ui-day-track')).toHaveLength(3);
  });
  it('is decoration without a label', () => {
    const { container } = render(<DayLine scale={scale} blocks={[]} />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });
  it('has the needle where now is, and dims what lies before it', () => {
    const { container, rerender } = render(<DayLine scale={scale} blocks={[]} now={h(15)} />);
    expect(container.querySelector('[data-now]')).toHaveStyle({ left: '50%' });
    expect(container.querySelector('.ui-day-gone')).toHaveStyle({ width: '50%' });
    rerender(<DayLine scale={scale} blocks={[]} now={0} />);
    expect(container.querySelector('[data-now]')).toHaveStyle({ left: '0%' });
    rerender(<DayLine scale={scale} blocks={[]} />);
    expect(container.querySelector('[data-now]')).toBeNull();
  });
  it('runs over its end when there is too much', () => {
    const { container, rerender } = render(<DayLine scale={scale} day={[{ start: h(7), end: h(22) }]} blocks={[]} over={90} />);
    expect(container.querySelector('.ui-day-over')).toHaveStyle({ left: '93.75%' });
    rerender(<DayLine scale={scale} blocks={[]} over={0} />);
    expect(container.querySelector('.ui-day-over')).toBeNull();
  });
  it('is the same needle in time that runs down', () => {
    const { container } = render(<NowMark along="y" at={0.25} />);
    expect(container.firstElementChild).toHaveStyle({ top: '25%' });
  });
  it('writes hours below it, also after midnight and between them', () => {
    render(<DayHours scale={dayScale([{ start: 0, end: h(2) }, { start: h(10), end: h(24) }])} hours={[0, h(10), h(17.5), h(24)]} />);
    expect([...document.querySelectorAll('.ui-day-hours span')].map(s => s.textContent)).toEqual(['0', '10', '17:30', '0']);
    expect(document.querySelector('.ui-day-hours span')).toHaveAttribute('data-edge', 'start');
  });
});

it('a dock is a named group of what changes the page', async () => {
  const seen = vi.fn();
  render(<Dock label="Week"><Segmented label="View" value="a" onChange={seen} options={[{ value: 'a', label: 'Lines' }, { value: 'b', label: 'Hours' }]} /></Dock>);
  expect(screen.getByRole('group', { name: 'Week' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('radio', { name: 'Hours' }));
  expect(seen).toHaveBeenCalledWith('b');
});
