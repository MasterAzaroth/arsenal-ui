import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { cutAt, DayHours, DayLine, dayScale, Dock, FINGER, fitTitle, gather, hitArea, hourLabels, hourTicks, LineKey, markAt, NowMark, Peek, PeekItem, placeNames, Segmented, textWidth, widestGap, type DayBlock, type Span } from '../src/index.ts';

const h = (hours: number) => hours * 60;
const DAY = dayScale([{ start: h(7), end: h(23) }]), LATE = dayScale([{ start: 0, end: h(2) }, { start: h(10), end: h(24) }]);

describe('where a minute lies', () => {
  it('goes from getting up to going to bed', () => {
    expect([h(7), h(15), h(23)].map(DAY.at)).toEqual([0, 0.5, 1]);
    expect([h(3), h(24)].map(DAY.at)).toEqual([0, 1]); // asleep: at the ends
  });
  it('folds the night of someone who is up until two', () => {
    const all = h(16) + 24;
    expect(LATE.at(0)).toBe(0);
    expect(LATE.at(h(2))).toBeCloseTo(h(2) / all);
    expect(LATE.at(h(10))).toBeCloseTo((h(2) + 24) / all);
    expect(LATE.at(h(6))).toBeCloseTo((h(2) + 12) / all); // in the middle of the fold
    expect(LATE.at(h(24))).toBe(1);
  });
  it('reads a place back as a minute, also outside and in the fold', () => {
    for (const m of [0, 45, h(2), h(10), h(13.5), h(24)]) expect(LATE.minuteAt(LATE.at(m))).toBeCloseTo(m);
    expect(LATE.minuteAt(LATE.at(h(6)))).toBe(h(10));
    expect([LATE.minuteAt(-1), LATE.minuteAt(2)]).toEqual([0, h(24)]);
  });
  it('sorts its pieces, leaves out empty ones, and has the whole day without any', () => {
    expect(dayScale([{ start: h(10), end: h(24) }, { start: 5, end: 5 }, { start: 0, end: h(1) }]).pieces).toEqual([{ start: 0, end: h(1) }, { start: h(10), end: h(24) }]);
    expect(dayScale([]).pieces).toEqual([{ start: 0, end: 1440 }]);
  });
  it('cuts a stretch where now is', () => {
    expect(cutAt([{ start: h(7), end: h(23) }], [h(12), h(17)])).toEqual([{ start: h(7), end: h(12) }, { start: h(12), end: h(17) }, { start: h(17), end: h(23) }]);
    expect(cutAt([{ start: h(13), end: h(16) }], [h(12), h(17)])).toEqual([{ start: h(13), end: h(16) }]);
  });
});

describe('the hours', () => {
  it('marks every third hour of the clock, but not the ends', () => {
    expect(hourTicks(DAY)).toEqual([9, 12, 15, 18, 21].map(h));
    expect(hourTicks(DAY, 1)).toEqual(Array.from({ length: 15 }, (_, i) => h(8 + i)));
    expect(hourTicks(dayScale([{ start: h(9), end: h(18) }]))).toEqual([12, 15].map(h));
  });
  it('marks nothing in the night that is folded', () => { expect(hourTicks(LATE)).toEqual([12, 15, 18, 21].map(h)); });
  it('has the same marks on days that begin at another time', () => {
    const late = hourTicks(dayScale([{ start: h(8.5), end: h(24) }])), early = hourTicks(DAY);
    expect(late.filter(m => early.includes(m))).toEqual(early);
  });
  it('writes where the day begins and ends, and the marks in between', () => {
    expect(hourLabels(DAY, 361).map(l => [l.text, l.edge])).toEqual([['7', 'start'], ['9', undefined], ['12', undefined], ['15', undefined], ['18', undefined], ['21', undefined], ['23', 'end']]);
    expect(hourLabels(LATE, 361).map(l => l.text)).toEqual(['0', '2', '10', '12', '15', '18', '21', '24']);
    expect(hourLabels(dayScale([{ start: h(8.5), end: h(24) }]), 361)[0]).toMatchObject({ text: '8:30', at: 0 });
  });
  it.each([361, 343, 280, 180, 90])('never lets two of them touch at %i px', width => {
    for (const scale of [DAY, LATE, dayScale([{ start: h(8.5), end: h(24) }]), dayScale([])]) for (const every of [1, 3]) for (const now of [null, h(8), h(13.6), h(22.9)]) {
      const boxes = hourLabels(scale, width, { every, now }).map(l => { const w = textWidth(l.text), x = l.at * width; return l.edge === 'start' ? [x, x + w] : l.edge === 'end' ? [x - w, x] : [x - w / 2, x + w / 2]; });
      boxes.slice(1).forEach((b, i) => expect(b[0]! - boxes[i]![1]!).toBeGreaterThanOrEqual(5));
      expect(boxes.every(([a, b]) => a! >= -0.01 && b! <= width + 0.01)).toBe(true);
    }
  });
  it('leaves room for the time of now', () => {
    expect(hourLabels(DAY, 361, { now: h(12.2) }).map(l => l.text)).toEqual(['7', '9', '15', '18', '21', '23']);
    expect(hourLabels(DAY, 361, { now: h(7.1) }).map(l => l.text)[0]).toBe('9');
    expect(hourLabels(LATE, 361, { now: h(0.66) }).map(l => l.text)[0]).toBe('10'); // it stands beside its needle there, where the 2 would be
    expect(hourLabels(LATE, 361, { now: h(23.5) }).map(l => l.text).at(-1)).toBe('21');
  });
  it('writes every second hour when each one would be too close', () => {
    expect(hourLabels(DAY, 361, { every: 1 })).toHaveLength(16); // 22 would touch the end
    expect(hourLabels(DAY, 200, { every: 1 }).slice(1, -1).every(l => l.minute % 120 === 0)).toBe(true);
  });
});

describe('a title in its block', () => {
  it('is written whole, or as many words as fit', () => {
    expect(fitTitle('Guitar practice', 200)).toBe('Guitar practice');
    expect(fitTitle('Water the plants on the balcony', 90)).toBe('Water the…');
    expect(fitTitle('Gym: upper body', 72)).toBe('Gym: upper…');
  });
  it('leaves only the first word when that is all there is room for', () => { expect(fitTitle('Gym: upper body', 26)).toBe('Gym'); });
  it('is left out rather than cut in the middle of a word', () => {
    expect(fitTitle('Stretching', 40)).toBeNull();
    expect(fitTitle('Stretching the legs', 30)).toBeNull();
    expect(fitTitle('Try the gouache', 40)).toBeNull(); // "Try" says nothing
    expect(fitTitle('A walk', 8)).toBeNull();
    expect(fitTitle('  ', 100)).toBeNull();
  });
  it('never takes more room than there is', () => {
    for (let room = 5; room < 220; room += 5) { const t = fitTitle('Organize the music library: 2010s', room); if (t) expect(textWidth(t)).toBeLessThanOrEqual(room); }
  });
});

describe('several short blocks', () => {
  const span = (id: string, left: number, width: number, more: Partial<Span> = {}): Span => ({ id, left, right: left + width, ...more });
  const ids = (spans: Span[], width = 361) => gather(spans, width).map(m => m.ids.join(''));
  it('are one mark when they stand together', () => {
    expect(ids([span('a', 10, 5), span('b', 16, 5), span('c', 22, 5)])).toEqual(['abc']);
    expect(ids([span('a', 10, 5), span('b', 60, 5)])).toEqual(['a', 'b']);
  });
  it('leaves alone what can be told apart, what is over from what is to come, and the one being spoken of', () => {
    expect(ids([span('a', 10, 5), span('b', 15, 40), span('c', 55, 5)])).toEqual(['a', 'b', 'c']);
    expect(ids([span('a', 10, 5, { past: true }), span('b', 15, 5), span('c', 20, 5)])).toEqual(['a', 'bc']);
    expect(ids([span('a', 10, 5), span('b', 15, 5, { alone: true }), span('c', 20, 5)])).toEqual(['a', 'b', 'c']);
  });
  it('is wide enough for its number and stays on the line', () => {
    for (const at of [0, 100, 350]) {
      const [m] = gather([span('a', at, 4), span('b', at + 4, 4)], 361);
      expect(m!.right - m!.left).toBeGreaterThanOrEqual(20);
      expect(m!.left).toBeGreaterThanOrEqual(0);
      expect(m!.right).toBeLessThanOrEqual(361);
    }
  });
  it('takes the free side first, so a neighbour stays whole', () => {
    const marks = gather([span('big', 0, 100), span('a', 100, 5), span('b', 105, 5)], 361);
    expect(marks[1]).toMatchObject({ ids: ['a', 'b'], left: 100, right: 120 });
  });
  it('keeps fifteen in a row apart from nothing but themselves', () => {
    const many = Array.from({ length: 15 }, (_, i) => span(String.fromCharCode(97 + i), 20 + i * 6, 5));
    expect(gather(many, 361)).toHaveLength(1);
    expect(gather(many, 361)[0]!.ids).toHaveLength(15);
  });
});

describe('a finger', () => {
  it('has 44 px for every block, also at the ends', () => {
    for (const [left, right] of [[0, 4], [100, 104], [357, 361], [50, 150]] as const) {
      const a = hitArea({ left, right }, 361);
      expect(a.width).toBeGreaterThanOrEqual(FINGER);
      expect(a.left).toBeGreaterThanOrEqual(0);
      expect(a.left + a.width).toBeLessThanOrEqual(361);
      expect(a.left).toBeLessThanOrEqual(left);
      expect(a.left + a.width).toBeGreaterThanOrEqual(right);
    }
  });
  it('means what is below it, or the closest within reach', () => {
    const marks = gather([{ id: 'thin', left: 100, right: 104 }, { id: 'wide', left: 120, right: 200 }], 361), at = (x: number) => markAt(marks, x, 0.5, 361)?.ids[0];
    expect([at(102), at(85), at(110), at(114), at(160)]).toEqual(['thin', 'thin', 'thin', 'wide', 'wide']);
    expect(at(40)).toBeUndefined();
  });
  it('tells two apart that lie at the same time', () => {
    const marks = gather([{ id: 'up', left: 100, right: 180, top: 0, bottom: 0.5 }, { id: 'down', left: 100, right: 180, top: 0.5, bottom: 1 }], 361);
    expect([markAt(marks, 120, 0.2, 361)?.ids[0], markAt(marks, 120, 0.9, 361)?.ids[0]]).toEqual(['up', 'down']);
  });
});

describe('every name', () => {
  const item = (id: string, left: number, width: number, text: string, tall = false) => ({ id, left, right: left + width, text, tall });
  it('stands in its block, or else beside it', () => {
    const { places, lanes } = placeNames([item('a', 0, 120, 'Reading'), item('b', 150, 8, 'Dishes'), item('c', 350, 8, 'Vocabulary')], 361);
    expect([...places.values()].map(p => p.side)).toEqual(['in', 'right', 'left']);
    expect(lanes).toBe(1);
  });
  it('goes a row further down instead of touching another one', () => {
    const { places, lanes } = placeNames([item('a', 100, 6, 'Stretching'), item('b', 108, 6, 'Vocabulary'), item('c', 116, 6, 'Dishes')], 361);
    expect(new Set([...places.values()].map(p => p.lane)).size).toBe(3);
    expect(lanes).toBe(3);
  });
  it('lets a task run beside the name of a busy time', () => {
    const { places } = placeNames([item('w', 50, 200, 'Work', true), item('a', 200, 20, 'Walk')], 361);
    expect(places.get('w')!.lane).toBe(0);
    expect(places.get('a')!.lane).toBe(0);
  });
  it('cuts a name that is too long for any place between two words', () => {
    const { places } = placeNames([item('a', 300, 20, 'Call the insurance about the water damage in the kitchen and ask which forms they need')], 361);
    expect(places.get('a')!.side).toBe('left');
    expect(places.get('a')!.text).toMatch(/^Call the insurance( \w+)*…$/);
    expect(textWidth(places.get('a')!.text, 13)).toBeLessThanOrEqual(places.get('a')!.room);
  });
});

describe('the widest place', () => {
  it('is all of it when nothing stands there, and else the widest between two', () => {
    expect(widestGap(10, 110, [])).toEqual({ from: 10, to: 110 });
    expect(widestGap(10, 110, [{ left: 200, right: 210 }, { left: 0, right: 5 }])).toEqual({ from: 10, to: 110 });
    expect(widestGap(10, 110, [{ left: 90, right: 130 }, { left: 20, right: 40 }])).toEqual({ from: 40, to: 90 });
    expect(widestGap(10, 110, [{ left: 0, right: 200 }])).toEqual({ from: 10, to: 10 });
  });
});

describe('the line', () => {
  const block = (id: string) => document.querySelector<HTMLElement>(`[data-block="${id}"]`)!;
  const task = (id: string, from: number, to: number, more: Partial<DayBlock> = {}): DayBlock => ({ id, title: `Task ${id}`, start: h(from), end: h(to), colour: 'red', ...more });
  it('has blocks at their time, as wide as they are long, with their names where they fit', () => {
    render(<DayLine scale={DAY} label="Wednesday" blocks={[task('a', 9, 12), task('b', 13, 13.5), { id: 'w', title: 'Work', start: h(14), end: h(18), busy: true }]} />);
    expect(screen.getByRole('img', { name: 'Wednesday' })).toBeInTheDocument();
    expect(block('a')).toHaveStyle({ left: '12.5%', width: '18.75%' });
    expect([block('a').textContent, block('b').textContent, block('w').textContent]).toEqual(['Task a', '', 'Work']);
    expect(block('w').dataset['look']).toBe('busy');
  });
  it('writes the name of a busy time where no task lies on it', () => {
    render(<DayLine scale={DAY} blocks={[{ id: 'w', title: 'Work from home', start: h(9), end: h(18), busy: true }, task('a', 12, 13)]} />);
    const el = block('w'), left = parseFloat(el.style.paddingLeft), right = parseFloat(el.style.paddingRight);
    expect(el).toHaveTextContent('Work from home');
    expect([left / 345, right / 345].map(x => Math.round(x * 16 * 100) / 100)).toEqual([4, 0]); // from 13:00 on, not under the task
  });
  it('shows colours only without words, and every block by itself when they are not gathered', () => {
    const blocks = [{ id: 'w', title: 'Work', start: h(9), end: h(17), busy: true }, task('long', 18, 21), task('a', 7, 7.1), task('b', 7.2, 7.3)];
    const { container, rerender } = render(<DayLine scale={DAY} blocks={blocks} />);
    expect(block('w')).toHaveTextContent('Work');
    expect(container.querySelector('[data-more]')).toHaveTextContent('+2');
    rerender(<DayLine scale={DAY} blocks={blocks} words={false} />);
    expect(container.querySelector('.ui-day')).toHaveTextContent(/^\+2$/);
    rerender(<DayLine scale={DAY} blocks={blocks} words={false} gathered={false} />);
    expect(container.querySelector('.ui-day')).toHaveTextContent('');
    expect(container.querySelector('.ui-day')!.textContent).toBe('');
    expect(container.querySelector('[data-more]')).toBeNull();
    for (const id of ['w', 'long', 'a', 'b']) expect(block(id)).toBeInTheDocument();
  });
  it('puts two at the same time below each other', () => {
    render(<DayLine scale={DAY} blocks={[task('a', 9, 12, { lane: 0, lanes: 2 }), task('b', 9, 12, { lane: 1, lanes: 2 })]} />);
    expect([block('a').style.top, block('b').style.top]).toEqual(['0%', '50%']);
  });
  it('is decoration without a label', () => {
    const { container } = render(<DayLine scale={DAY} blocks={[]} />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });
  it('has the needle with its time where now is, and fades what lies before it', () => {
    const { container, rerender } = render(<DayLine scale={DAY} blocks={[task('a', 9, 10), task('b', 14, 17)]} now={h(15)} time="15:00" />);
    expect(container.querySelector('[data-now]')).toHaveStyle({ left: '50%' });
    expect(container.querySelector('[data-now]')).toHaveTextContent('15:00');
    expect(block('a')).toHaveAttribute('data-past');
    expect([...container.querySelectorAll('[data-block="b"]')].map(el => el.hasAttribute('data-past'))).toEqual([true, false]); // it is going on
    expect([...container.querySelectorAll('.ui-day-track')].map(el => el.hasAttribute('data-past'))).toEqual([true, false]);
    rerender(<DayLine scale={DAY} blocks={[task('a', 9, 10)]} />);
    expect(container.querySelector('[data-now]')).toBeNull();
    expect(container.querySelector('[data-past]')).toBeNull();
    rerender(<DayLine scale={DAY} blocks={[task('a', 9, 10)]} past />);
    expect(container.querySelector('[data-now]')).toBeNull();
    expect(block('a')).toHaveAttribute('data-past');
  });
  it('fades what is over, whatever the time is', () => {
    render(<DayLine scale={DAY} blocks={[task('a', 9, 10, { over: true }), task('b', 9, 10)]} />);
    expect([block('a').hasAttribute('data-past'), block('b').hasAttribute('data-past')]).toEqual([true, false]);
  });
  it('has the same marks at the same place on every line of a scale', () => {
    const { container } = render(<><DayLine scale={DAY} blocks={[]} /><DayLine scale={DAY} day={[{ start: h(10), end: h(20) }]} blocks={[task('a', 9, 10)]} /></>);
    const [one, two] = [...container.querySelectorAll('.ui-day')].map(l => [...l.querySelectorAll<HTMLElement>('.ui-day-tick')].map(t => `${t.dataset['hour']} ${t.style.left}`));
    expect(one).toEqual(['9 12.5%', '12 31.25%', '15 50%', '18 68.75%', '21 87.5%']);
    expect(two).toEqual(one);
  });
  it('makes one of several short ones, with their number and colours', () => {
    const { container } = render(<DayLine scale={DAY} blocks={[task('a', 9, 9.25), task('b', 9.25, 9.5, { colour: 'blue' }), task('c', 9.5, 9.75)]} />);
    expect(container.querySelector('[data-more]')).toHaveTextContent('+3');
    expect(container.querySelectorAll('[data-more] [data-block]')).toHaveLength(3);
  });
  it('has every whole name when it is asked for them', () => {
    const { container } = render(<DayLine names scale={DAY} blocks={[task('a', 9, 9.25), task('b', 9.25, 9.5), task('c', 9.5, 9.75), { id: 'w', title: 'Work', start: h(12), end: h(18), busy: true }]} />);
    expect([...container.querySelectorAll('.ui-day-name')].map(n => n.textContent).sort()).toEqual(['Task a', 'Task b', 'Task c', 'Work']);
    expect(container.querySelector('[data-more]')).toBeNull();
    expect(container.querySelector<HTMLElement>('.ui-day')!.style.height).toBe('74px'); // three rows
  });
  it('says what was tapped, also ten minutes, and nothing where nothing is', () => {
    const seen = vi.fn(), { container } = render(<DayLine scale={DAY} blocks={[task('a', 9, 9.1), task('b', 14, 14.1), task('c', 14.1, 14.2)]} onPick={seen} />);
    const line = container.querySelector('.ui-day-in')!, hits = container.querySelector('.ui-day-hits')!;
    line.getBoundingClientRect = hits.getBoundingClientRect = () => ({ left: 20, right: 365, top: 100, bottom: 128, width: 345, height: 28, x: 20, y: 100, toJSON: () => '' });
    fireEvent.click(hits, { clientX: 20 + 345 * 0.125 + 18, clientY: 110 }); // 18 px beside it
    expect(seen).toHaveBeenLastCalledWith(expect.objectContaining({ ids: ['a'] }));
    fireEvent.click(hits, { clientX: 20 + 345 * (7 / 16), clientY: 110 });
    expect(seen).toHaveBeenLastCalledWith(expect.objectContaining({ ids: ['b', 'c'] }));
    fireEvent.click(hits, { clientX: 20 + 345 * 0.8, clientY: 110 });
    expect(seen).toHaveBeenCalledTimes(2);
    for (const hit of container.querySelectorAll<HTMLElement>('[data-hit]')) expect(parseFloat(hit.style.width)).toBeGreaterThanOrEqual(44);
  });
  it('is the same needle in time that runs down', () => {
    const { container } = render(<NowMark along="y" at={0.25} time="13:00" />);
    expect(container.firstElementChild).toHaveStyle({ top: '25%' });
    expect(container).toHaveTextContent('13:00');
  });
  it('writes hours below it, also after midnight and between them', () => {
    render(<DayHours scale={LATE} />);
    expect([...document.querySelectorAll('.ui-day-hours span')].map(s => s.textContent)).toEqual(['0', '2', '10', '12', '15', '18', '21', '24']);
    expect(document.querySelector('.ui-day-hours span')).toHaveAttribute('data-edge', 'start');
  });
});

it('a key shows a sample of everything and says what it is', () => {
  render(<LineKey entries={[{ look: 'busy', label: 'Busy' }, { look: 'more', label: 'Several' }, { look: 'task', label: 'Music', colour: 'red' }]} />);
  const list = screen.getByRole('list', { name: 'What the line shows' });
  expect(within(list).getAllByRole('listitem').map(li => li.textContent)).toEqual(['Busy', '+3Several', 'Music']);
  expect(list.querySelector('[data-look="task"]')).toHaveStyle({ '--tone': 'red' });
});

describe('a small look', () => {
  const at = { left: 100, right: 110, top: 300, bottom: 328 };
  it('has what was tapped, opens it, and goes away with Escape, a tap beside it or a scroll', async () => {
    const close = vi.fn(), open = vi.fn(), beside = vi.fn();
    render(<><button type="button" onClick={beside}>Beside</button><Peek at={at} label="Two tasks" onClose={close}><PeekItem title="Dishes" sub="21:00, 15 min" colour="red" onClick={open} /></Peek></>);
    expect(screen.getByRole('dialog', { name: 'Two tasks' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Dishes/ }));
    expect(open).toHaveBeenCalledOnce();
    expect(close).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(close).toHaveBeenCalledTimes(1);
    fireEvent.scroll(document);
    expect(close).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByRole('button', { name: 'Beside' }));
    expect(close).toHaveBeenCalledTimes(3);
    expect(beside).not.toHaveBeenCalled(); // that tap was for closing it
  });
  it('is never taller than the room beside what was tapped, and scrolls instead', () => {
    const all = (at: { top: number; bottom: number }) => { const { unmount } = render(<Peek at={{ left: 100, right: 130, ...at }} label="Nine tasks" onClose={() => undefined}>{Array.from({ length: 9 }, (_, i) => <PeekItem key={i} title={`Task ${i}`} />)}</Peek>); const el = screen.getByRole('dialog'), max = parseFloat((el.firstElementChild as HTMLElement).style.maxHeight), { side } = el.dataset; unmount(); return { max, side }; };
    const height = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(480);
    expect(all({ top: 300, bottom: 330 })).toEqual({ side: 'below', max: innerHeight - 330 - 50 });
    expect(all({ top: 560, bottom: 590 })).toEqual({ side: 'above', max: 560 - 76 });
    height.mockRestore();
  });
  it('is kept but not seen while something is carried out of it', () => {
    const close = vi.fn();
    render(<Peek at={at} label="A task" away onClose={close}><PeekItem title="Dishes" /></Peek>);
    fireEvent.scroll(document);
    expect(close).not.toHaveBeenCalled();
    expect(document.querySelector('.ui-peek')).toHaveAttribute('data-away');
  });
});

it('a dock is a named group of what changes the page', async () => {
  const seen = vi.fn();
  render(<Dock label="Week"><Segmented label="View" value="a" onChange={seen} options={[{ value: 'a', label: 'Lines' }, { value: 'b', label: 'Hours' }]} /></Dock>);
  expect(screen.getByRole('group', { name: 'Week' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('radio', { name: 'Hours' }));
  expect(seen).toHaveBeenCalledWith('b');
});
