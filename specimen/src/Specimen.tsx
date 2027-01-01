/** Every token and every component in every state. `?theme=light`, `?app=ledger`. */
import { useState, type ReactNode } from 'react';
import {
  ACCENT_HUES, ActionSheet, Amount, APPS, AREA_COLOURS, BackupLine, BackupSettings, Banner, BarChart, BigNumber, Button, Check, Chip, ChipRow, ConfirmDialog, DayHours, DayLine, dayScale, Dock, Dot, EmptyState, Group, hourText, Icon, ICON_NAMES, IconButton, LargeHeader, LifeAreaList, LineChart, LineKey, MatchAreas, More, MoveTo, CrashScreen, Peek, PeekItem,
  FloatingAction, NumberField, Progress, Ring, Row, SearchField, Section, Segmented, Sheet, Sparkline, Stat, Stepper, StorageBanner, SwipeRow, Tab, TabBar, TextField, toast, ToastHost, Toggle, type, Wordmark, radius, space, type DayBlock, type DayPick,
} from '../../src/index.ts';

const Part = ({ title, children, wide = false }: { title: string; children: ReactNode; wide?: boolean }) => (
  <section className={`break-inside-avoid pb-12 ${wide ? '' : ''}`}><h2 className="mb-4 text-title3">{title}</h2>{children}</section>
);
const Note = ({ children }: { children: ReactNode }) => <p className="mt-3 mb-2 text-footnote text-secondary">{children}</p>;
const Swatch = ({ name, colour, ring = true }: { name: string; colour: string; ring?: boolean }) => (
  <div><div className={`h-12 rounded-control ${ring ? 'border border-hairline' : ''}`} style={{ background: colour }} /><p className="mt-1 text-caption2 text-secondary">{name}</p></div>
);
const noop = () => undefined;
const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const long = 'Write down everything I still remember from last week’s grammar chapter about conditional forms and compare it with the book';
const hour = (h: number) => h * 60, DAY = dayScale([{ start: hour(7), end: hour(23) }]), LATE = dayScale([{ start: 0, end: hour(2) }, { start: hour(10), end: hour(24) }]);
const block = (id: string, from: number, to: number, colour: string, title: string, more: Partial<DayBlock> = {}): DayBlock => ({ id, title, start: hour(from), end: hour(to), colour: `var(--area-${colour})`, ...more });
const MADE_UP: DayBlock[] = [block('a', 7.5, 8, 'teal', 'Stretching'), block('b', 8.5, 10, 'violet', 'Reading'), { id: 'c', title: 'Class', start: hour(10), end: hour(14.5), busy: true }, block('d', 15.5, 17, 'orange', 'Guitar practice'), block('e', 18, 20, 'blue', 'Dinner', { lane: 0, lanes: 2 }), block('f', 18, 19, 'pink', 'Call', { lane: 1, lanes: 2 }), block('g', 21, 21.25, 'red', 'Vocabulary'), block('h', 21.25, 21.5, 'yellow', 'Dishes'), block('i', 21.5, 21.75, 'teal', 'Plan tomorrow')];
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function Specimen() {
  const [on, setOn] = useState(true), [seg, setSeg] = useState('week'), [chip, setChip] = useState('All'), [kg, setKg] = useState(82.5), [reps, setReps] = useState(0), [done, setDone] = useState(true);
  const [peek, setPeek] = useState<DayPick | null>(null), [weight, setWeight] = useState<number | null>(72.4), [search, setSearch] = useState('oat'), [every, setEvery] = useState(7), [sheet, setSheet] = useState<'medium' | 'large' | 'actions' | 'confirm' | null>(null);
  const weights = [74.1, 73.8, 73.9, 73.2, 73.4, 72.9, 73, 72.6, 72.8, 72.4];
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <header className="mb-12"><p className="text-body text-secondary">Design system</p><h1 className="text-large-title">Arsenal</h1></header>
      <div className="gap-12 [column-width:345px]">
        <Part title="Greys">
          <div className="grid grid-cols-4 gap-2"><Swatch name="bg" colour="var(--bg)" /><Swatch name="surface-1" colour="var(--surface-1)" /><Swatch name="surface-2" colour="var(--surface-2)" /><Swatch name="surface-3" colour="var(--surface-3)" /></div>
          <p className="mt-4">Primary text</p><p className="text-secondary">Secondary text</p><p className="text-tertiary">Tertiary text</p>
        </Part>
        <Part title="Accents">
          <div className="grid gap-3">
            {(Object.keys(ACCENT_HUES) as (keyof typeof ACCENT_HUES)[]).map(a => (
              <div key={a}><div className="grid grid-cols-4 gap-2">
                <div className="grid h-12 place-items-center rounded-control text-headline" style={{ background: `var(--${a})`, color: `var(--${a}-on)` }}>Aa</div>
                <div className="grid h-12 place-items-center rounded-control text-headline" style={{ background: `var(--${a}-tint)`, color: `var(--${a}-ink)` }}>Aa</div>
                <div className="grid h-12 place-items-center text-headline" style={{ color: `var(--${a}-ink)` }}>Aa</div>
                <div className="grid h-12 place-items-center"><div className="h-2 w-full rounded-pill" style={{ background: `var(--${a}-mark)` }} /></div>
              </div><p className="mt-1 text-caption2 text-secondary">{a}: fill, tint, ink, mark</p></div>
            ))}
          </div>
        </Part>
        <Part title="Meaning and areas">
          <div className="flex gap-4"><span className="text-success">Success</span><span className="text-warning">Warning</span><span className="text-danger">Danger</span></div>
          <div className="mt-4 grid grid-cols-4 gap-x-2 gap-y-3 text-footnote text-secondary">{AREA_COLOURS.map(a => <span key={a} className="flex items-center gap-2"><Dot colour={`var(--area-${a})`} />{a}</span>)}</div>
          <div className="mt-4 flex h-3 gap-0.5">{AREA_COLOURS.map(a => <span key={a} className="flex-1 first:rounded-l-pill last:rounded-r-pill" style={{ background: `var(--area-${a})` }} />)}</div>
        </Part>
        <Part title="Type">
          {Object.entries(type).map(([name, [size, line, weight]]) => <div key={name} className="mb-2 flex items-baseline justify-between gap-3 overflow-hidden whitespace-nowrap"><span style={{ fontSize: size, lineHeight: `${line}px`, fontWeight: weight, letterSpacing: name.startsWith('display') ? '-0.02em' : undefined }}>{name.startsWith('display') ? '1,234' : name}</span><span className="text-caption2 text-tertiary">{size}/{line} · {weight}</span></div>)}
        </Part>
        <Part title="Big numbers: default and rounded">
          <div className="grid grid-cols-2 gap-6">
            {['var(--font-text)', 'var(--font-rounded)'].map((font, i) => (
              <div key={font} style={{ '--font-number': font } as React.CSSProperties}><p className="text-footnote text-secondary">{i ? 'Rounded' : 'Default'}</p><p><BigNumber size="l" value="72.4" unit="kg" /></p><p><BigNumber size="m" value="1:22" /></p><p><BigNumber size="s" value="1,234.5" unit="kg" /></p></div>
            ))}
          </div>
        </Part>
        <Part title="Numbers in text"><p className="text-headline tabular-nums"><Amount text="80 kg × 6" /></p><p className="text-headline tabular-nums"><Amount text="1 h 30" /></p></Part>
        <Part title="Stats"><div className="grid grid-cols-3 gap-4"><Stat label="Time" value="1:11" unit="h" /><Stat label="Sets" value="10" /><Stat label="Volume" value="5,620" unit="kg" detail="+120 kg" /></div></Part>
        <Part title="Space and shape">
          <div className="flex items-end gap-2">{space.map(s => <div key={s} className="text-center"><div className="bg-surface-3" style={{ width: Math.min(s, 28), height: s }} /><span className="text-caption2 text-tertiary">{s}</span></div>)}</div>
          <div className="mt-4 flex gap-3">{Object.entries(radius).map(([n, r]) => <div key={n} className="text-center"><div className="h-12 w-12 border border-hairline-strong bg-surface" style={{ borderRadius: r }} /><span className="text-caption2 text-tertiary">{n}</span></div>)}</div>
        </Part>
        <Part title="Icons">
          <div className="grid grid-cols-10 gap-3 text-secondary">{ICON_NAMES.map(n => <span key={n} title={n}><Icon name={n} size={24} /></span>)}</div>
          <div className="mt-4 flex items-center gap-4"><Icon name="calendar" size={16} /><Icon name="calendar" size={20} /><Icon name="calendar" size={24} /></div>
        </Part>
        <Part title="Buttons">
          <div className="grid grid-cols-2 gap-3">
            <Button variant="primary" icon="play">Primary</Button><Button>Secondary</Button><Button variant="plain">Plain</Button><Button variant="quiet">Quiet</Button><Button variant="destructive" icon="trash">Delete</Button><Button variant="primary" loading>Saving</Button>
            <Button variant="primary" disabled>Disabled</Button><Button disabled>Disabled</Button><Button variant="primary" className="[transform:scale(.98)] opacity-70">Pressed</Button><Button className="outline-2 outline-offset-2 outline-lilac">Focus</Button>
          </div>
          <Note>Medium</Note><div className="flex flex-wrap gap-2"><Button size="m" variant="primary">Start</Button><Button size="m" icon="plus">Add</Button><Button size="m" variant="plain">Undo</Button><Button size="m" variant="destructive">Remove</Button></div>
          <Note>Icon buttons</Note><div className="flex gap-2"><IconButton icon="search" label="Search" /><IconButton icon="more" label="More" variant="soft" /><IconButton icon="plus" label="Add" variant="filled" /><IconButton icon="gear" label="Settings" disabled /><IconButton icon="gear" label="Settings, focused" className="outline-2 outline-lilac" /></div>
        </Part>
        <Part title="Choosing">
          <Segmented label="Range" value={seg} onChange={setSeg} options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year' }]} />
          <div className="mt-3"><ChipRow label="Areas">{['All', 'Guitar', 'Singing', 'Japanese', 'Gym'].map((c, i) => <Chip key={c} selected={c === chip} dot={i ? `var(--area-${AREA_COLOURS[i]})` : undefined} onClick={() => setChip(c)}>{c}</Chip>)}</ChipRow></div>
          <div className="mt-3 flex items-center gap-4"><Toggle label="On" checked={on} onChange={setOn} /><Toggle label="Off" checked={!on} onChange={v => setOn(!v)} /><Toggle label="Disabled" checked={false} onChange={noop} disabled />
            <Check label="Done" checked={done} onChange={() => setDone(!done)} /><Check label="Open" checked={!done} onChange={() => setDone(!done)} /><Check label="Area" checked onChange={noop} colour="var(--area-teal)" /></div>
        </Part>
        <Part title="Entering">
          <div className="grid grid-cols-2 gap-3"><Stepper label="Weight" unit="kg" value={kg} step={2.5} onChange={setKg} /><Stepper label="Reps" value={reps} onChange={setReps} /></div>
          <div className="mt-4 grid gap-4"><TextField label="Name" placeholder="What do you want to do?" /><NumberField label="Body weight" unit="kg" value={weight} onChange={setWeight} /><TextField label="Link" defaultValue="htp:/deck" error="This link doesn’t work. Check the start." /><TextField label="Disabled" defaultValue="Can’t change" disabled /><SearchField label="Search foods" placeholder="Foods" value={search} onChange={setSearch} /></div>
        </Part>
        <Part title="Lists">
          <div className="-mx-4">
            <Section title="Evening" trail={<Button size="m" variant="plain">Add</Button>} footer="Swipe a row to the left for more.">
              <Group leading>
                <Row strong lead={<Check label="Gym" checked={false} onChange={noop} />} title="Gym: upper body" subtitle={<><Dot colour="var(--area-blue)" />Gym · 18:30 · 1 h 15</>} />
                <SwipeRow actions={[{ label: 'Tomorrow', icon: 'arrowRight', onPress: noop }, { label: 'Delete', icon: 'trash', tone: 'danger', onPress: noop }]}><Row lead={<Check label="Skincare" checked onChange={noop} colour="var(--area-teal)" />} title={<span className="text-tertiary">Skincare</span>} subtitle={<><Dot colour="var(--area-teal)" />Self-care · 22:00</>} /></SwipeRow>
                <Row lead={<Check label="Long" checked={false} onChange={noop} />} title={long} subtitle={<><Dot colour="var(--area-red)" />Japanese · 1 h 35</>} />
              </Group>
            </Section>
            <Section title="Settings"><Group leading>
              <Row as="button" lead={<Icon name="clock" />} title="Available hours" chevron /><Row as="button" lead={<Icon name="target" />} title="Areas" value="10" chevron /><Row lead={<Icon name="sound" />} title="Sound" trail={<Toggle label="Sound" checked={on} onChange={setOn} />} />
              <Row as="button" lead={<Icon name="lock" />} title="Selected" selected chevron /><Row as="button" lead={<Icon name="archive" />} title="Disabled" disabled />
            </Group></Section>
            <Section title="Numbers"><Group><Row title="Oats" subtitle="80 g" value={<span className="text-primary">296 <span className="ui-unit">kcal</span></span>} /><Row title="Basmati rice" subtitle="220 g" value={<span className="text-primary">1,286 <span className="ui-unit">kcal</span></span>} /></Group></Section>
          </div>
        </Part>
        <Part title="Rings and bars">
          <div className="flex items-center justify-between"><Ring parts={[{ label: 'Done', value: 2, max: 8 }]}><span className="ui-number text-headline">2<span className="font-normal text-secondary">/8</span></span></Ring><Ring parts={[{ label: 'Protein', value: 95, max: 150, colour: 'var(--area-blue)' }, { label: 'Carbs', value: 129, max: 270, colour: 'var(--area-orange)' }, { label: 'Fat', value: 25, max: 75, colour: 'var(--area-pink)' }]} /><Ring size={64} width={6} parts={[{ label: 'Empty', value: 0, max: 8 }]} /><Ring size={64} width={6} parts={[{ label: 'Full', value: 9, max: 8 }]}><Icon name="check" /></Ring></div>
          <div className="mt-6 grid gap-4"><Progress label="Level" value={140} max={500} /><Progress label="Protein" value={95} max={150} colour="var(--area-blue)" /><Progress label="Nothing yet" value={0} max={1} /></div>
        </Part>
        <Part title="Charts"><LineChart label="Body weight" unit="kg" points={weights.map((value, i) => ({ value, label: `${20 + i} Dec` }))} /><div className="mt-8"><BarChart label="Practice" unit="min" goal={30} points={[25, 40, 0, 35, 20, 60, 35].map((value, i) => ({ value, label: WEEK[i]! }))} /></div><div className="mt-6 flex items-center gap-4"><Sparkline label="Weight, falling" values={weights} /><BigNumber value="72.4" unit="kg" /></div></Part>
        <Part title="A day as a line">
          <LineKey entries={[{ look: 'busy', label: 'Busy' }, { look: 'free', label: 'Free' }, { look: 'past', label: 'Past' }, { look: 'now', label: 'Now' }, { look: 'more', label: 'Several short ones' }, { look: 'task', label: 'Music', colour: 'var(--area-orange)' }, { look: 'task', label: 'Languages', colour: 'var(--area-red)' }]} />
          <div className="mt-6"><DayHours scale={DAY} now={hour(13) + 40} className="mb-1.5" /><DayLine label="A day" height={36} scale={DAY} blocks={MADE_UP} now={hour(13) + 40} time="13:40" onPick={setPeek} /></div>
          <Note>Every colour is an area, hatched is taken, empty is free, faded is over. Names stand where they fit. Tap a block, however thin it is.</Note>
          {peek && <Peek at={peek.at} label="In this place" onClose={() => setPeek(null)}>{peek.ids.map(id => { const b = MADE_UP.find(x => x.id === id)!; return <PeekItem key={id} title={b.title} sub={`${hourText(b.start)} to ${hourText(b.end)}`} colour={b.colour} busy={!!b.busy} />; })}</Peek>}
          <DayHours scale={DAY} every={1} className="mb-1.5" /><DayLine label="The same day with all its names" names every={1} scale={DAY} blocks={MADE_UP} now={hour(13) + 40} />
          <Note>Opened: every name, and as many rows as that takes.</Note>
          <DayHours scale={DAY} every={1} className="mb-2" /><DayLine label="The same day above its list" words={false} gathered={false} every={1} height={44} scale={DAY} blocks={MADE_UP} now={hour(13) + 40} onPick={setPeek} />
          <LineKey className="mt-4" entries={[...([['orange', 'Music'], ['red', 'Languages'], ['teal', 'Sport'], ['violet', 'Reading'], ['blue', 'Cooking'], ['pink', 'Friends'], ['yellow', 'Home']] as const).map(([c, label]) => ({ look: 'task' as const, label, colour: `var(--area-${c})` })), { look: 'busy', label: 'Busy' }, { look: 'free', label: 'Free' }, { look: 'past', label: 'Past' }]} />
          <Note>Above a list that has the names: only colours, and a key with nothing but what is on this line.</Note>
          <div className="grid gap-4"><DayLine label="Another day" scale={DAY} blocks={[block('a', 9, 12, 'yellow', 'Reading'), block('g', 17, 18, 'blue', 'Here', { lit: true })]} /><DayLine label="Yesterday" scale={DAY} blocks={[block('a', 9, 12, 'red', 'Drawing'), block('b', 19, 21, 'violet', 'Cooking')]} past /></div>
          <Note>Below each other on one scale, the hours are columns. The ring is the one that is being spoken of.</Note>
          <DayHours scale={LATE} now={60} className="mt-6 mb-1.5" /><DayLine label="Up until two" scale={LATE} blocks={[block('a', 0.5, 1.5, 'pink', 'Film'), block('b', 20, 22, 'blue', 'Out with friends')]} now={60} time="01:00" />
          <Note>Up until two: the night in between is folded.</Note>
        </Part>
        <Part title="Feedback">
          <div className="grid gap-3"><Banner icon="clock" title="Overdue from yesterday" action={<Button size="m">Look</Button>}>2 tasks</Banner><Banner tone="warning" icon="alert" title="No backup yet">Export one now and then.</Banner><Banner tone="danger" icon="alert" title="Couldn’t save">The storage is full.</Banner></div>
          <Note>For a warning at the top of a page: small, with a way to put it away.</Note>
          <div className="grid gap-3"><StorageBanner state="almost-full" onBackUp={noop} onClose={noop} /><StorageBanner state="not-protected" onBackUp={noop} onClose={noop} /></div>
          <EmptyState icon="target" title="No goals yet" action={<Button variant="primary" icon="plus">New goal</Button>}>A goal can need steps from several skills.</EmptyState>
        </Part>
        <Part title="Life areas">
          <Note>The same eight in every app, each with a switch.</Note>
          <LifeAreaList on={new Set(['body', 'mind', 'creative'])} onToggle={noop} uses={() => '12 tasks, 2 goals'} />
          <Note>Turned off or deleted while something uses it.</Note>
          <MoveTo name="Body" uses="12 tasks, 2 goals" areas={[{ id: 'm', name: 'Mind', life: 'mind' }, { id: 'g', name: 'Gym', colour: 'var(--area-teal)' }]} onPick={noop} onCancel={noop} />
          <Note>An area of my own goes into a life area: one question each, then what will move.</Note>
          <MatchAreas own={[{ id: '1', name: 'Guitar', colour: 'var(--area-orange)', count: 12, uses: '12 tasks' }, { id: '2', name: 'Body', colour: 'var(--area-teal)', count: 30, uses: '30 tasks' }]} onMatch={noop} onClose={noop} />
        </Part>
        <Part title="More"><Note>The rest of a form. It stays as I left it.</Note><More id="specimen" hint="Cues, warm-ups, notes"><TextField label="Cues" /></More></Part>
        <Part title="When a screen breaks"><CrashScreen detail="No such thing" onReload={noop} onBackUp={() => Promise.resolve(['photos'])} /></Part>
        <Part title="Backup">
          <Note>The reminder: one line at the very end of the first page, and only when a backup is due.</Note>
          <div className="-mx-4">
            <BackupLine last={ago(9)} changed every={7} hidden={null} count={23} words={['new entry', 'new entries']} onBackUp={noop} onHide={noop} />
            <BackupLine last={null} changed every={7} hidden={null} words={['new entry', 'new entries']} onBackUp={noop} onHide={noop} />
            <div className="w-80"><BackupLine last={ago(123)} changed every={7} hidden={null} count={1234} words={['finished step', 'finished steps']} onBackUp={noop} onHide={noop} /></div>
          </div>
          <Note>On a narrow phone it breaks in two and stays as tall.</Note>
          <div className="-mx-4"><BackupSettings backUp={[{ run: noop }]} onRestore={noop} last={ago(9)} every={every} onEvery={setEvery} /></div>
        </Part>
        <Part title="Layers"><div className="grid grid-cols-2 gap-3"><Button onClick={() => setSheet('medium')}>Medium sheet</Button><Button onClick={() => setSheet('large')}>Large sheet</Button><Button onClick={() => setSheet('actions')}>Actions</Button><Button onClick={() => setSheet('confirm')}>Confirm</Button><Button onClick={() => toast('Skincare moved to tomorrow', noop)}>Toast with Undo</Button></div>
          <div className="mt-4 grid gap-4"><div className="ui-toast"><span className="flex-1">Skincare moved to tomorrow</span><button type="button">Undo</button></div><div className="ui-toast"><span>A new version is ready.</span><button type="button">Update</button></div>
            <div className="ui-sheet"><div className="ui-sheet-grab"><div className="ui-grabber" /><h2 className="ui-sheet-title">Set 3</h2></div><div className="ui-sheet-body"><Group leading><Row as="button" lead={<Icon name="copy" />} title="Repeat last set" /><Row as="button" lead={<Icon name="trash" />} title="Delete set" /></Group></div></div></div>
        </Part>
        {APPS.map(a => <Part key={a} title={`Navigation: ${a}`}><div data-app={a} className="relative h-64 overflow-hidden rounded-group border border-hairline [transform:translateZ(0)]"><LargeHeader title={a === 'skilltree' ? 'Next up' : 'Today'} eyebrow="Tuesday, 29 December" trail={<><IconButton icon="search" label="Search" /><IconButton icon="gear" label="Settings" /></>} /><div className="px-4"><Button variant="primary" block>Main action</Button></div>{a === 'weekly' ? <Dock label="Week"><IconButton icon="chevronLeft" label="Previous week" /><Segmented label="View" value={seg} onChange={setSeg} options={[{ value: 'day', label: 'Lines' }, { value: 'week', label: 'Titles' }, { value: 'month', label: 'Hours' }]} /><IconButton icon="chevronRight" label="Next week" /></Dock> : <FloatingAction label="Add" />}<TabBar><Tab icon="today" label="Today" active /><Tab icon="plan" label="Plan" /><Tab icon="chart" label="Stats" /></TabBar></div></Part>)}
        <Part title="Wordmark"><Wordmark app="Weekly" /></Part>
      </div>
      <Sheet open={sheet === 'medium' || sheet === 'large'} detent={sheet === 'medium' ? 'medium' : 'large'} onClose={() => setSheet(null)} title="A sheet"><div className="grid gap-4"><TextField label="Name" /><Group>{WEEK.concat(WEEK).map((d, i) => <Row key={i} title={d} value={i} />)}</Group></div></Sheet>
      <ActionSheet open={sheet === 'actions'} onClose={() => setSheet(null)} title="Set 3" actions={[{ label: 'Repeat last set', icon: 'copy', onPress: noop }, { label: 'Delete set', icon: 'trash', destructive: true, onPress: noop }]} />
      <ConfirmDialog open={sheet === 'confirm'} title="Delete everything?" message="This can’t be undone." confirm="Delete" onConfirm={() => setSheet(null)} onCancel={() => setSheet(null)} />
      <ToastHost above="24px" />
    </div>
  );
}
