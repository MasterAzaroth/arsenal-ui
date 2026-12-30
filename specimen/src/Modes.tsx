/** The parts for modes and for main screens that lead with one thing. */
import { useState } from 'react';
import {
  Button, Check, Dot, elapsed, HoldMenu, IconButton, Mode, NowHero, Pager, PagerDots, pauseClock, resumeClock, StepProgress, Stepper, Tab, TabBar, Timeline, TimelineGap, TimelineItem, TimelineNow, TimerScreen, toast, useResume, type Clock,
} from '../../src/index.ts';

const MIN = 60_000, STEPS = ['Last week', 'Goals', 'The week', 'Ready'], DAYS = ['Monday', 'Tuesday', 'Wednesday'];
const Head = ({ children }: { children: string }) => <h2 className="mx-4 mb-4 text-title3">{children}</h2>;

export function ModeParts() {
  const [step, setStep] = useState(1), [day, setDay] = useState(1), [kg, setKg] = useState(82.5), [reps, setReps] = useState(8), [done, setDone] = useState(false);
  const [open, setOpen] = useState(false), [clock, setClock] = useResume<Clock>('specimen', () => ({ since: null, before: 13 * MIN }));
  const start = () => { setClock(c => resumeClock(c, Date.now())); setOpen(true); };
  return (
    <div className="mx-auto max-w-[393px] space-y-12 py-12">
      <section><Head>Now hero and mode</Head>
        <NowHero source="focus" colour="var(--area-red)" eyebrow={<><Dot colour="var(--area-red)" />Japanese · 25 min</>} title="Grammar chapter 12" meta="Then Gym at 18:30" onPress={start} pressLabel="Focus on Grammar chapter 12"
          trail={<IconButton icon="more" label="More" onClick={() => toast('The same menu as holding a row')} />}
          actions={<><Button variant="primary" icon="play" onClick={start}>{elapsed(clock, 0) ? 'Continue' : 'Start'}</Button><Button icon="check">Done</Button></>} />
      </section>
      <section><Head>Timeline</Head>
        <Timeline label="Tuesday">
          <TimelineItem time="08:00" state="past" title="Anki reviews" sub={<><Dot colour="var(--area-red)" />Japanese · 20 min</>} mark={<Check checked onChange={() => undefined} label="Anki reviews" colour="var(--area-red)" />} />
          <TimelineNow time="15:20" />
          <TimelineGap size={2}>1 h 10 free</TimelineGap>
          <TimelineItem time="16:30" state="next" title="Pick up new guitar strings" sub={<><Dot colour="var(--area-orange)" />Guitar · 30 min</>} mark={<Check checked={done} onChange={() => setDone(!done)} label="Pick up new guitar strings" colour="var(--area-orange)" />} />
          <TimelineItem time="18:30" title="Hold me for more" sub="A menu from below" mark={undefined} />
          <TimelineItem title="Dinner" state="open" sub="Not logged yet" last />
        </Timeline>
      </section>
      <section><Head>Steps of a guided flow</Head><StepProgress steps={STEPS} current={step} onStep={setStep} /></section>
      <section><Head>Pager</Head>
        <div className="h-32"><Pager index={day} onIndex={setDay} label="Days" peek={24} gap={8}>{DAYS.map(d => <div key={d} className="grid h-full place-items-center rounded-sheet bg-surface text-title2">{d}</div>)}</Pager></div>
        <PagerDots index={day} onIndex={setDay} names={DAYS} />
        <PagerDots index={day} onIndex={setDay} names={DAYS} states={DAYS.map((_, i) => (i === 0 ? 'done' : i === 1 ? 'skipped' : 'open'))} />
      </section>
      <section><Head>Big steppers</Head><div className="grid grid-cols-2 gap-6 px-4"><Stepper size="l" label="Weight" unit="kg" step={2.5} value={kg} onChange={setKg} /><Stepper size="l" label="Reps" unit="reps" value={reps} onChange={setReps} /></div></section>
      <section className="px-4"><h2 className="mb-4 text-title3">Hold menu</h2>
        <HoldMenu title="Kana sheets" actions={[{ label: 'Pin to the top', icon: 'pin', onPress: () => toast('Pinned') }, { label: 'Park it', icon: 'archive', onPress: () => toast('Parked') }]}><div className="rounded-group bg-surface p-4">Hold me, or right-click</div></HoldMenu>
      </section>
      <section><Head>Tab bar with the action in the middle</Head>
        <div className="relative h-[52px] [&_.ui-tabs]:absolute"><TabBar centre label="Example" action={<IconButton icon="plus" label="Add" variant="filled" />}><Tab icon="today" label="Today" active /><Tab icon="plan" label="Plan" /><Tab icon="book" label="Library" /><Tab icon="chart" label="Stats" /></TabBar></div>
      </section>
      <Mode open={open} onClose={() => setOpen(false)} source="focus" label="Focus" colour="var(--area-red)">
        <TimerScreen title="Grammar chapter 12" context={<><Dot colour="var(--area-red)" />Japanese</>} clock={clock} total={25 * MIN} onClose={() => setOpen(false)} onDone={() => setOpen(false)} doneLabel="Done" onAdd={() => toast('5 minutes more')}
          onToggle={() => setClock(c => (c.since === null ? resumeClock(c, Date.now()) : pauseClock(c, Date.now())))} />
      </Mode>
    </div>
  );
}
