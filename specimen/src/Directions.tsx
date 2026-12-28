/** Three ways to lay out Weekly's Today, with the same made-up day. Pictures only: nothing here works. */
import { useState, type ReactNode } from 'react';
import { BigNumber, Check, Chip, ChipRow, Dot, Group, Icon, IconButton, LargeHeader, Ring, Row, Section, Segmented, Tab, TabBar } from '../../src/index.ts';

interface Task { title: string; area: string; colour: string; time?: string; min: string; done?: boolean }
const c = (n: string) => `var(--area-${n})`;
const NEXT: Task = { title: 'Reply to the vocal coach', area: 'Singing', colour: c('pink'), min: '15 min' };
const PARTS: [string, Task[]][] = [
  ['Afternoon', [{ title: 'Pick up new guitar strings', area: 'Guitar', colour: c('orange'), time: '16:30', min: '30 min' }]],
  ['Evening', [
    { title: 'Gym: upper body', area: 'Gym', colour: c('blue'), time: '18:30', min: '1 h 15' },
    { title: 'Skincare', area: 'Self-care', colour: c('teal'), time: '22:00', min: '15 min' },
    { title: 'Sketch 3 hands', area: 'Drawing', colour: c('yellow'), min: '30 min' }]],
  ['Any time', [{ title: 'Drink 2L water', area: 'Nutrition', colour: c('green'), min: '5 min' }]],
];
const DONE: Task[] = [{ title: 'Anki reviews', area: 'Japanese', colour: c('red'), time: '08:00', min: '20 min', done: true }, { title: 'Vocal warm-up', area: 'Singing', colour: c('pink'), min: '15 min', done: true }];

const Meta = ({ t, time = true }: { t: Task; time?: boolean }) => <><Dot colour={t.colour} />{t.area} · {time && t.time ? `${t.time} · ` : ''}{t.min}</>;
const TaskRow = ({ t, value }: { t: Task; value?: ReactNode }) => <Row lead={<Check checked={!!t.done} onChange={() => undefined} label={t.title} colour={t.colour} />} title={<span className={t.done ? 'text-tertiary' : ''}>{t.title}</span>} subtitle={<Meta t={t} />} value={value} />;
const icons = <><IconButton icon="search" label="Search" /><IconButton icon="gear" label="Settings" /></>;
const Page = ({ children, quietAdd = false }: { children: ReactNode; quietAdd?: boolean }) => (
  <div data-app="weekly" className="min-h-dvh pb-32">
    {children}
    <TabBar action={<IconButton icon="plus" label="Add task" variant={quietAdd ? 'soft' : 'filled'} />}>
      <Tab icon="today" label="Today" active /><Tab icon="plan" label="Plan" /><Tab icon="book" label="Library" /><Tab icon="chart" label="Stats" />
    </TabBar>
  </div>
);
const View = () => { const [v, set] = useState('list'); return <div className="w-24"><Segmented label="View" value={v} onChange={set} options={[{ value: 'list', label: <Icon name="list" />, name: 'List' }, { value: 'time', label: <Icon name="timeline" />, name: 'Timeline' }]} /></div>; };

/** A: the list is the screen. One line of facts, then tasks. */
export const DirectionA = () => (
  <Page>
    <LargeHeader title="Today" eyebrow="Tuesday, 29 December" trail={icons} below={<p className="mt-1 text-body text-secondary">6 left, 5 h free</p>} />
    <div className="px-4 pb-4"><ChipRow label="Areas"><Chip selected>All</Chip><Chip dot={c('orange')}>Guitar</Chip><Chip dot={c('pink')}>Singing</Chip><Chip dot={c('red')}>Japanese</Chip><Chip dot={c('blue')}>Gym</Chip></ChipRow></div>
    <Section title="Next"><Group leading><TaskRow t={NEXT} /></Group></Section>
    {PARTS.map(([name, tasks]) => <Section key={name} title={name}><Group leading>{tasks.map(t => <TaskRow key={t.title} t={t} />)}</Group></Section>)}
  </Page>
);

/** B: one number leads, with the day's ring. Then what's next, then the rest. */
export const DirectionB = ({ accentRing = false }: { accentRing?: boolean }) => (
  <Page quietAdd={accentRing}>
    <LargeHeader title="Today" eyebrow="Tuesday, 29 December" trail={icons} />
    <div className="flex items-center justify-between px-4 pb-6">
      <div><BigNumber size="l" value="5" unit="h free" /><p className="text-body text-secondary">6 tasks left</p></div>
      <Ring size={88} width={8} parts={[{ label: 'Done', value: 2, max: 8, colour: accentRing ? 'var(--accent-mark)' : undefined }]}><span className="ui-number text-headline">2<span className="font-normal text-secondary">/8</span></span></Ring>
    </div>
    <Section title="Next"><Group leading><Row strong lead={<Check checked={false} onChange={() => undefined} label={NEXT.title} />} title={NEXT.title} subtitle={<Meta t={NEXT} />} /></Group></Section>
    {PARTS.map(([name, tasks]) => <Section key={name} title={name}><Group leading>{tasks.map(t => <TaskRow key={t.title} t={t} />)}</Group></Section>)}
  </Page>
);

/** C: the day as one line from morning to night. Times on the left, no boxes, a mark where now is. */
export const DirectionC = () => {
  const line = (t: Task, last = false) => (
    <div key={t.title} className="relative flex min-h-16 items-start gap-3 py-2">
      <span className="w-12 pt-0.5 text-right text-footnote text-secondary tabular-nums">{t.time ?? ''}</span>
      <span className="relative flex w-6 justify-center self-stretch"><span className={`absolute top-8 w-px bg-hairline-strong ${last ? 'h-0' : '-bottom-2'}`} /><Check checked={!!t.done} onChange={() => undefined} label={t.title} colour={t.colour} /></span>
      <span className="min-w-0 flex-1"><span className={`block ${t.done ? 'text-tertiary' : ''}`}>{t.title}</span><span className="flex items-center gap-1.5 text-footnote text-secondary"><Meta t={t} time={false} /></span></span>
    </div>
  );
  return (
    <Page>
      <LargeHeader title="Today" eyebrow="Tuesday, 29 December" trail={icons} />
      <div className="flex items-center justify-between px-4 pb-4"><p className="text-body text-secondary"><span className="font-semibold text-primary">5 h</span> free, 6 tasks left</p><View /></div>
      <div className="px-4">
        {DONE.map(t => line(t))}
        <div className="flex h-8 items-center gap-3"><span className="w-12 text-right text-footnote font-semibold text-accent tabular-nums">15:20</span><span className="h-0.5 flex-1 rounded-pill bg-accent-mark" /></div>
        {line(NEXT)}
        {PARTS.flatMap(([name, tasks], i) => [<p key={name} className="flex h-10 items-end gap-3 pb-1 text-footnote font-semibold text-secondary"><span className="w-12 text-right" /><span className="ml-9">{name}</span></p>, ...tasks.map((t, j) => line(t, i === 2 && j === tasks.length - 1))])}
      </div>
    </Page>
  );
};
