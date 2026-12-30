/** Every token and every component in every state. `?theme=light`, `?app=ledger`. */
import { useState, type ReactNode } from 'react';
import {
  ACCENT_HUES, ActionSheet, Amount, APPS, AREA_COLOURS, Banner, BarChart, BigNumber, Button, Check, Chip, ChipRow, ConfirmDialog, DayHours, DayLine, dayScale, Dock, Dot, EmptyState, Group, Icon, ICON_NAMES, IconButton, LargeHeader, LineChart,
  FloatingAction, NumberField, Progress, Ring, Row, SearchField, Section, Segmented, Sheet, Sparkline, Stat, Stepper, SwipeRow, Tab, TabBar, TextField, toast, ToastHost, Toggle, type, Wordmark, radius, space,
} from '../../src/index.ts';

const Part = ({ title, children, wide = false }: { title: string; children: ReactNode; wide?: boolean }) => (
  <section className={`break-inside-avoid pb-12 ${wide ? '' : ''}`}><h2 className="mb-4 text-title3">{title}</h2>{children}</section>
);
const Note = ({ children }: { children: ReactNode }) => <p className="mt-3 mb-2 text-footnote text-secondary">{children}</p>;
const Swatch = ({ name, colour, ring = true }: { name: string; colour: string; ring?: boolean }) => (
  <div><div className={`h-12 rounded-control ${ring ? 'border border-hairline' : ''}`} style={{ background: colour }} /><p className="mt-1 text-caption2 text-secondary">{name}</p></div>
);
const noop = () => undefined;
const long = 'Write down everything I still remember from last week’s grammar chapter about conditional forms and compare it with the book';
const hour = (h: number) => h * 60, DAY = dayScale([{ start: hour(7), end: hour(23) }]), LATE = dayScale([{ start: 0, end: hour(2) }, { start: hour(10), end: hour(24) }]);
const block = (id: string, from: number, to: number, colour: string, more = {}) => ({ id, start: hour(from), end: hour(to), colour: `var(--area-${colour})`, ...more });
const MADE_UP = [block('a', 7.5, 8, 'teal', { look: 'done' }), block('b', 8.5, 10, 'violet', { look: 'missed' }), { id: 'c', start: hour(10), end: hour(15), look: 'busy' as const }, block('d', 15.5, 16.5, 'orange', { lit: true }), block('e', 18, 19.5, 'blue', { lane: 0, lanes: 2 }), block('f', 18, 19, 'pink', { lane: 1, lanes: 2 })];
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function Specimen() {
  const [on, setOn] = useState(true), [seg, setSeg] = useState('week'), [chip, setChip] = useState('All'), [kg, setKg] = useState(82.5), [reps, setReps] = useState(0), [done, setDone] = useState(true);
  const [weight, setWeight] = useState<number | null>(72.4), [search, setSearch] = useState('oat'), [sheet, setSheet] = useState<'medium' | 'large' | 'actions' | 'confirm' | null>(null);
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
          <DayLine label="A day" size="l" scale={DAY} cuts={[hour(12), hour(17)]} blocks={MADE_UP} now={hour(13) + 40} /><DayHours scale={DAY} hours={[7, 12, 17, 23].map(hour)} />
          <Note>Done, missed, busy, the next one, two at the same time. The needle is now, and what lies before it steps back.</Note>
          <DayLine label="Too much" className="[--reserve:16px]" scale={DAY} cuts={[hour(12), hour(17)]} blocks={[block('a', 7, 14, 'green'), block('b', 14, 19, 'blue'), block('c', 19, 23, 'orange')]} over={90} />
          <Note>Too much runs over the end. Below: where something would go, and a day that is over.</Note>
          <DayLine label="Another day" scale={DAY} cuts={[hour(12), hour(17)]} blocks={[block('a', 9, 10, 'yellow'), { id: 'g', start: hour(17), end: hour(18), look: 'ghost' }]} />
          <DayLine label="Yesterday" className="mt-3" scale={DAY} blocks={[block('a', 9, 12, 'red', { look: 'done' }), block('b', 19, 21, 'violet', { look: 'missed' })]} past />
          <DayLine label="Up until two" className="mt-3" size="s" scale={LATE} blocks={[block('a', 0.5, 1.5, 'pink'), block('b', 20, 22, 'blue')]} now={hour(1)} /><DayHours scale={LATE} hours={[0, 10, 17, 24].map(hour)} />
          <Note>Up until two: the night in between is folded.</Note>
        </Part>
        <Part title="Feedback">
          <div className="grid gap-3"><Banner icon="clock" title="Overdue from yesterday" action={<Button size="m">Look</Button>}>2 tasks</Banner><Banner tone="warning" icon="alert" title="No backup yet">Export one now and then.</Banner><Banner tone="danger" icon="alert" title="Couldn’t save">The storage is full.</Banner></div>
          <EmptyState icon="target" title="No goals yet" action={<Button variant="primary" icon="plus">New goal</Button>}>A goal can need steps from several skills.</EmptyState>
        </Part>
        <Part title="Layers"><div className="grid grid-cols-2 gap-3"><Button onClick={() => setSheet('medium')}>Medium sheet</Button><Button onClick={() => setSheet('large')}>Large sheet</Button><Button onClick={() => setSheet('actions')}>Actions</Button><Button onClick={() => setSheet('confirm')}>Confirm</Button><Button onClick={() => toast('Skincare moved to tomorrow', noop)}>Toast with Undo</Button></div>
          <div className="mt-4 grid gap-4"><div className="ui-toast"><span className="flex-1">Skincare moved to tomorrow</span><button type="button">Undo</button></div>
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
