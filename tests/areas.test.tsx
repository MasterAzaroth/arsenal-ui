import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AREA_COLOURS, CrashBoundary, ICON_NAMES, LIFE_AREAS, lifeArea, LifeAreaList, lifeAreaNamed, MatchAreas, More, MoveTo, PagerDots, readWhatWorks, usesText, type OwnArea } from '../src/index.ts';

describe('the list of life areas', () => {
  it('has the eight areas, under the keys the apps store', () => expect(LIFE_AREAS.map(a => a.key)).toEqual(['body', 'mind', 'creative', 'people', 'home', 'craft', 'money', 'nature']));
  it('gives every area its own colour and an icon', () => {
    expect([...LIFE_AREAS].map(a => a.colour).sort()).toEqual([...AREA_COLOURS].sort());
    for (const a of LIFE_AREAS) expect(ICON_NAMES).toContain(a.key);
  });
  it('finds an area by key and by name', () => {
    expect(lifeArea('mind')?.name).toBe('Mind');
    expect([lifeArea(null), lifeArea(undefined), lifeArea(''), lifeArea('space')]).toEqual([undefined, undefined, undefined, undefined]);
    expect(lifeAreaNamed(' creative ')?.key).toBe('creative');
    expect(lifeAreaNamed('Guitar')).toBeUndefined();
  });
  it('says what uses an area, without what is not there', () => {
    expect(usesText([[1, 'task', 'tasks'], [0, 'goal', 'goals'], [1200, 'clock', 'clocks']])).toBe('1 task, 1,200 clocks');
    expect(usesText([[0, 'task', 'tasks']])).toBe('');
  });
});

describe('turning them on and off', () => {
  it('has a switch each, and says what uses the ones that are on', () => {
    const turn = vi.fn();
    render(<LifeAreaList on={new Set(['body'])} onToggle={turn} uses={() => '3 tasks'} />);
    expect(screen.getAllByRole('switch')).toHaveLength(8);
    expect(screen.getByRole('switch', { name: 'Body' })).toBeChecked();
    expect(screen.getAllByText('3 tasks')).toHaveLength(1);
    fireEvent.click(screen.getByRole('switch', { name: 'Mind' }));
    fireEvent.click(screen.getByRole('switch', { name: 'Body' }));
    expect(turn.mock.calls).toEqual([['mind', true], ['body', false]]);
  });
  it('asks where the things of an area go', () => {
    const pick = vi.fn();
    const { rerender } = render(<MoveTo name="Body" uses="3 tasks" areas={[{ id: 'a', name: 'Mind', life: 'mind' }, { id: 'b', name: 'Gym', colour: '#fff' }]} onPick={pick} onCancel={vi.fn()} none="No area" />);
    expect(screen.getByText('3 tasks in Body. Where should that go?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Gym' }));
    fireEvent.click(screen.getByRole('button', { name: 'No area' }));
    expect(pick.mock.calls).toEqual([['b'], [null]]);
    rerender(<MoveTo name="Body" uses="3 tasks" areas={[]} onPick={pick} onCancel={vi.fn()} />);
    expect(screen.getByText(/There is no other area for that yet/)).toBeInTheDocument();
  });
});

describe('matching my own areas', () => {
  const own: OwnArea[] = [{ id: '1', name: 'Guitar', count: 12, uses: '12 tasks' }, { id: '2', name: 'body', count: 30, uses: '30 tasks' }, { id: '3', name: 'Gym', count: 0, uses: '' }];
  const tap = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
  it('asks once per area, says what will move, and changes nothing before that', () => {
    const match = vi.fn();
    render(<MatchAreas own={own} onMatch={match} onClose={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'Guitar' })).toBeInTheDocument();
    expect(screen.getByText(/^12 tasks\./)).toBeInTheDocument();
    tap('Creative');
    // The same name is suggested, not chosen.
    expect(screen.getByRole('button', { name: 'Body' })).toHaveAttribute('data-same', 'true');
    tap('Body'); tap('Keep as my own');
    expect(match).not.toHaveBeenCalled();
    expect(screen.getByText('42 things move. The 2 old areas go to the archive. Nothing is deleted.')).toBeInTheDocument();
    expect(screen.getByText('Stays your own: Gym.')).toBeInTheDocument();
    tap('Merge 2 areas');
    expect(match).toHaveBeenCalledExactlyOnceWith([{ id: '1', key: 'creative' }, { id: '2', key: 'body' }]);
  });
  it('goes back, and remembers what I said', () => {
    render(<MatchAreas own={own} onMatch={vi.fn()} onClose={vi.fn()} />);
    tap('Creative'); tap('Back');
    expect(screen.getByRole('button', { name: 'Creative' })).toHaveAttribute('aria-pressed', 'true');
    tap('Mind'); tap('Back');
    expect(screen.getByRole('button', { name: 'Mind' })).toHaveAttribute('aria-pressed', 'true');
  });
  it('merges once, however often I tap while it works', async () => {
    let done: () => void = () => undefined;
    const match = vi.fn(() => new Promise<void>(r => { done = r; }));
    render(<MatchAreas own={own.slice(0, 1)} onMatch={match} onClose={vi.fn()} />);
    tap('Creative'); tap('Merge Guitar');
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /Merge Guitar/ }));
    expect(match).toHaveBeenCalledTimes(1);
    done();
    await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Back' })).toBeEnabled());
  });
  it('has nothing to do when everything stays', () => {
    const match = vi.fn(), close = vi.fn();
    render(<MatchAreas own={own.slice(0, 1)} onMatch={match} onClose={close} />);
    tap('Keep as my own');
    expect(screen.getByText(/Everything stays your own/)).toBeInTheDocument();
    tap('Done');
    expect(close).toHaveBeenCalledTimes(1);
    expect(match).not.toHaveBeenCalled();
  });
});

describe('the rest of a form', () => {
  beforeEach(() => localStorage.clear());
  it('is closed at first and then as I left it', () => {
    const { unmount } = render(<More id="t" hint="Cues"><p>inside</p></More>);
    expect(screen.queryByText('inside')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /More/ }));
    expect(screen.getByText('inside')).toBeVisible();
    expect(screen.queryByText('Cues')).toBeNull();
    unmount();
    render(<><More id="t"><p>inside</p></More><More id="other"><p>elsewhere</p></More></>);
    expect(screen.getByText('inside')).toBeVisible();
    expect(screen.queryByText('elsewhere')).toBeNull();
  });
});

describe('dots that only show where I am', () => {
  it('can’t be tapped and aren’t read aloud', () => {
    const { container } = render(<PagerDots index={1} names={['A', 'B']} states={['done', 'open']} />);
    expect(screen.queryAllByRole('button')).toEqual([]);
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('.ui-page-dot')).toHaveLength(2);
  });
});

describe('when a screen breaks', () => {
  beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => undefined); });
  afterEach(() => vi.restoreAllMocks());
  const Broken = () => { throw new Error('No such thing'); };
  const show = (onBackUp: () => Promise<readonly string[] | null>) => render(<CrashBoundary app="test" onBackUp={onBackUp}><Broken /></CrashBoundary>);
  it('says so calmly, with a way back and a way to the data', async () => {
    show(() => Promise.resolve([]));
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Download a backup' }));
    expect(await screen.findByText('The backup was made.')).toBeInTheDocument();
    expect(within(screen.getByRole('group')).getByText('No such thing')).toBeInTheDocument();
  });
  it('says nothing when I put the saving away', async () => {
    const back = vi.fn().mockResolvedValue(null);
    show(back);
    fireEvent.click(screen.getByRole('button', { name: 'Download a backup' }));
    await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Download a backup' })).toBeEnabled());
    expect(back).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(/The backup was made|didn’t work/)).toBeNull();
  });
  it('names what is missing, and says when it didn’t work', async () => {
    const back = vi.fn<() => Promise<readonly string[]>>().mockResolvedValueOnce(['photos']).mockRejectedValueOnce(new Error('closed'));
    show(back);
    fireEvent.click(screen.getByRole('button', { name: 'Download a backup' }));
    expect(await screen.findByText('Made, without the parts that can’t be read: photos.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Download a backup' }));
    expect(await screen.findByText(/That didn’t work/)).toBeInTheDocument();
  });
  it('reads what still works, and fails only when nothing does', async () => {
    const read = (name: string) => (name === 'photos' ? Promise.reject(new Error('broken')) : Promise.resolve([{ id: name }]));
    expect(await readWhatWorks(['tasks', 'photos'], read)).toEqual({ data: { tasks: [{ id: 'tasks' }], photos: [] }, lost: ['photos'] });
    await expect(readWhatWorks(['photos'], read)).rejects.toThrow('broken');
  });
});
