import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { copyText, draftDay, type Draft, type DraftStore, type GuidePlace } from '../drafts.ts';
import { useKeyboardArea } from '../keyboard.ts';
import { Button, IconButton, InlineError } from './Controls.tsx';
import { Icon, type IconName } from './Icon.tsx';
import { Group, Row, Section } from './List.tsx';
import { ConfirmDialog } from './Overlays.tsx';

/* ---- where I am in a flow, and what is filled in ---- */

interface GuideNow<T> { place: GuidePlace; at: string | null; fields: T; text: string }
export interface GuideState<T> extends GuideNow<T> {
  set: (next: Partial<T> | ((now: T) => T)) => void;
  setText: (text: string) => void;
  go: (place: GuidePlace, at?: string | null) => void;
  /** Several things at once. */
  put: (next: Partial<GuideNow<T>>) => void;
  /** A draft from before that is waiting for "Continue" or "Start over". */
  waiting: Draft<T> | null;
  resume: () => void;
  startOver: () => void;
  /** Saved: the draft goes. */
  finish: () => void;
  /** Is anything filled in? */
  touched: boolean;
  /** Short flows begin with their first step. */
  first: GuidePlace;
}

/**
 * The state of one guided flow. Every change goes into the draft, so leaving loses nothing. `start` gives the fields of a new one.
 * `first`: where it opens without a draft; `steps` for short flows.
 */
export function useGuide<T extends object>({ store, start, first = 'start' }: { store: DraftStore<T>; start: () => T; first?: GuidePlace }): GuideState<T> {
  const [fresh] = useState(start), [waiting, setWaiting] = useState(() => store.read());
  const [now, setNow] = useState<GuideNow<T>>({ place: waiting ? 'start' : first, at: null, fields: fresh, text: '' });
  const touched = now.text.trim() !== '' || JSON.stringify(now.fields) !== JSON.stringify(fresh);
  const done = useRef(false);
  useEffect(() => {
    if (waiting || done.current) return;
    if (touched) store.write(now);
    else if (store.read()) store.clear();
  }, [now, touched, waiting, store]);
  return {
    ...now, waiting, touched, first,
    set: next => setNow(n => ({ ...n, fields: typeof next === 'function' ? next(n.fields) : { ...n.fields, ...next } })),
    setText: text => setNow(n => ({ ...n, text })),
    go: (place, at) => setNow(n => ({ ...n, place, at: at === undefined ? n.at : at })),
    put: next => setNow(n => ({ ...n, ...next })),
    resume: () => { if (waiting) { const { place, at, fields, text } = waiting; setNow({ place: place === 'start' || place === 'templates' ? 'steps' : place, at, fields, text }); setWaiting(null); } },
    startOver: () => { store.clear(); setWaiting(null); setNow({ place: first, at: null, fields: fresh, text: '' }); },
    finish: () => { done.current = true; store.clear(); },
  };
}

/* ---- what an app fills in ---- */

export interface GuideStep {
  /** Unique in this flow. The draft remembers it. */
  key: string;
  /** The piece of the bar it belongs to. Steps in a row with the same name share one. */
  name: string;
  /** What it asks, in large letters. */
  title: string;
  hint?: ReactNode;
  /** "Day 1 of 3". */
  eyebrow?: ReactNode;
  body: ReactNode;
  /** What is missing before it goes on, said when Next is tapped. Empty or null: nothing. */
  missing?: string | null;
  /** Instead of "Next", for example "Skip". */
  next?: string;
  /** In the bar, but passed over: there is nothing to ask yet. So the bar doesn't change its length on the way. */
  skip?: boolean;
}
export interface GuideTemplate { id: string; name: string; sub?: ReactNode; onPick: () => void; onDelete?: () => void }
export interface GuideMessage { /** From 1. */ line: number; text: string }
export interface GuideCheck<T> { /** What could be read, null for nothing. */ fields: T | null; errors: GuideMessage[]; notes?: GuideMessage[] }
export interface GuidePaste<T> {
  /** What the field is called: "Plan as text". */
  label: string;
  placeholder: string;
  /** The whole text for Claude, with what is filled in already. */
  prompt: string;
  /** Has to be quick, also with a huge text. */
  check: (text: string, now: T) => GuideCheck<T>;
  /** What has to be decided first, as `GuideNotice`s. They come before everything that is only good to know. */
  questions?: ReactNode;
  /** What would be saved. Shown as soon as something could be read. */
  preview: ReactNode;
  /** Why it can't be saved yet although there are no errors. */
  missing?: string | null;
}

interface Props<T> {
  guide: GuideState<T>;
  title: string;
  /** One line on the start screen: what it asks. */
  intro: string;
  steps: GuideStep[];
  onClose: () => void;
  /** Resolves to whether it was saved. The flow forgets its draft then; closing it is up to the app. */
  onSave: () => Promise<boolean>;
  /** What is filled in, in a few words, for the draft on the start screen. */
  about?: (draft: Draft<T>) => string;
  /** What the door to them is called, in an app where "template" means something else. */
  templatesTitle?: string;
  templatesSub?: string;
  starters?: GuideTemplate[];
  mine?: GuideTemplate[];
  paste?: GuidePaste<T>;
  onEditor?: () => void;
  saveLabel?: string;
}

const count = (text: string) => text.split('\n').filter(l => l.trim()).length;
/** More than a name and an area: worth a question before it is thrown away. */
const much = <T,>(d: { fields: T; text: string }) => JSON.stringify(d.fields).length > 800 || d.text.length > 300;

/** The inside of a `Mode` for adding something step by step, from a template or from a text. See GUIDE.md. */
export function Guide<T extends object>({ guide, title, intro, steps, onClose, onSave, about, templatesTitle = 'Start from a template', templatesSub = 'A plan to change as you like', starters = [], mine = [], paste, onEditor, saveLabel = 'Save' }: Props<T>) {
  const { place } = guide, [told, setTold] = useState<string | null>(null), [saving, setSaving] = useState(false), [checked, setChecked] = useState<GuideCheck<T> | null>(null), [line, setLine] = useState<number | null>(null);
  const free = useKeyboardArea();
  const index = Math.max(0, steps.findIndex(s => s.key === guide.at)), step = steps[index]!, last = index === steps.length - 1;
  const templates = starters.length + mine.length > 0;
  const result = place === 'check' && paste ? checked ?? { fields: guide.fields, errors: [] } : null;
  const resume = () => {
    const draft = guide.waiting;
    // A draft that was left on the check screen is checked again. Its fields stay: questions may be answered already.
    if (draft?.place === 'check' && paste) setChecked({ ...paste.check(draft.text, draft.fields), fields: draft.fields });
    guide.resume();
  };

  const before = steps.findLastIndex((s, i) => i < index && !s.skip), after = steps.findIndex((s, i) => i > index && !s.skip);
  const toStep = (i: number) => { setTold(null); guide.go('steps', steps[i]!.key); };
  /** Forward up to the first step where something is missing. */
  const jump = (to: number) => {
    const stop = steps.findIndex((s, i) => i >= index && i < to && s.missing && !s.skip);
    if (stop < 0) return toStep(to);
    toStep(stop);
    setTold(steps[stop]!.missing!);
  };
  const back = () => {
    setTold(null);
    if (place === 'check') { setChecked(null); guide.go('paste'); }
    else if (place === 'steps' && before >= 0) toStep(before);
    else guide.go('start');
  };
  const save = async () => {
    const open = place === 'check' ? paste?.missing : steps.find(s => s.missing)?.missing;
    if (open) { if (place === 'steps') jump(steps.length - 1); else setTold(open); return; }
    setSaving(true);
    const ok = await onSave().catch(() => false);
    setSaving(false);
    if (ok) guide.finish();
  };
  const check = () => {
    if (!paste) return;
    if (!guide.text.trim()) { setTold('Paste the text first.'); return; }
    const found = paste.check(guide.text, guide.fields);
    setTold(null); setChecked(found);
    guide.put({ place: 'check', ...(found.fields ? { fields: found.fields } : {}) });
  };
  const stepByStep = () => { const open = steps.findIndex(s => s.missing); setChecked(null); toStep(open < 0 ? 0 : open); };

  const canGoBack = place !== 'start' && !(guide.first === 'steps' && place === 'steps' && index === 0 && !templates && !paste);
  const page = free ? { position: 'absolute', insetInline: 0, top: free.top, height: free.height, paddingBottom: 8 } as CSSProperties : undefined;
  return (
    <div className="ui-mode-page ui-guide" style={page} data-place={place}>
      <header className="ui-guide-bar">
        <IconButton icon="down" label="Close, keep a draft" onClick={onClose} />
        <p className="ui-guide-name">{title}</p>
        {onEditor && <Button variant="plain" size="m" onClick={onEditor}>Open editor</Button>}
      </header>
      {place === 'steps' && steps.length > 1 && <GuideProgress steps={steps} index={index} onStep={jump} />}
      {place === 'start' && <Start {...{ guide, title, intro, about, templates: templates ? { title: templatesTitle, sub: templatesSub } : null, paste }} onSteps={() => toStep(index)} onResume={resume} />}
      {place === 'templates' && <Screen id="templates" title={templatesTitle} hint="It fills in the steps. You can change everything before it is saved."><Templates starters={starters} mine={mine} /></Screen>}
      {place === 'paste' && paste && <Paste guide={guide} paste={paste} line={line} onLine={() => setLine(null)} />}
      {result && paste && (
        <Screen id="check" title={result.errors.length ? 'Some lines can’t be read' : 'Check it before you save'} hint={result.errors.length ? (result.fields ? 'Everything else is below. Fix the lines in the text, or go on step by step.' : 'Fix the lines in the text, then check again.') : 'Nothing is saved yet.'}>
          <Lines title="Fix these first" icon="alert" tone="danger" list={result.errors} onShow={n => { setLine(n); setChecked(null); guide.go('paste'); }} />
          {result.fields && paste.questions}
          <Lines title="Worth a look" icon="info" list={result.notes ?? []} onShow={n => { setLine(n); setChecked(null); guide.go('paste'); }} />
          {result.fields && paste.preview}
        </Screen>
      )}
      {place === 'steps' && <Screen id={step.key} eyebrow={step.eyebrow} title={step.title} hint={step.hint}>{step.body}</Screen>}
      {place !== 'start' && (
        <footer className="ui-guide-foot">
          {told && (place !== 'steps' || step.missing) && <InlineError>{place === 'steps' ? step.missing : told}</InlineError>}
          {result && !result.errors.length && <Button block variant="primary" loading={saving} onClick={() => void save()}>{saveLabel}</Button>}
          <div className="ui-guide-buttons">
            {canGoBack && <Button onClick={back} className="ui-guide-back">Back</Button>}
            {place === 'paste' && <Button variant="primary" onClick={check}>Check</Button>}
            {result?.fields && <Button variant={result.errors.length ? 'primary' : 'secondary'} onClick={stepByStep}>Continue step by step</Button>}
            {place === 'steps' && (last
              ? <Button variant="primary" loading={saving} onClick={() => void save()}>{saveLabel}</Button>
              : <Button variant="primary" onClick={() => jump(after)}>{step.next ?? 'Next'}</Button>)}
          </div>
        </footer>
      )}
    </div>
  );
}

/** What a screen of a flow looks like: the question, then what there is to fill in. */
function Screen({ id, eyebrow, title, hint, children }: { id: string; eyebrow?: ReactNode; title: string; hint?: ReactNode; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), head = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => { box.current?.scrollTo?.(0, 0); head.current?.focus({ preventScroll: true }); }, [id]);
  // A screen without anything to scroll can be pulled down anywhere to leave.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const look = () => { el.dataset.still = String(el.scrollHeight <= el.clientHeight + 1); };
    const watch = new ResizeObserver(look);
    watch.observe(el);
    for (const child of el.children) watch.observe(child);
    look();
    return () => watch.disconnect();
  }, [id]);
  return (
    <div ref={box} key={id} className="ui-mode-scroll ui-guide-scroll">
      <div className="ui-guide-page">
        <div className="ui-guide-head">{eyebrow && <p className="ui-eyebrow">{eyebrow}</p>}<h1 ref={head} tabIndex={-1} className="ui-guide-title">{title}</h1>{hint && <p className="ui-guide-hint">{hint}</p>}</div>
        {children}
      </div>
    </div>
  );
}

/** One piece per step, and below it where I am and what comes next. */
function GuideProgress({ steps, index, onStep }: { steps: GuideStep[]; index: number; onStep: (to: number) => void }) {
  const parts: { name: string; from: number; to: number; skip: boolean }[] = [];
  steps.forEach((s, i) => { const p = parts.at(-1); if (p && p.name === s.name) p.to = i; else parts.push({ name: s.name, from: i, to: i, skip: s.skip ?? false }); });
  const now = parts.findIndex(p => index <= p.to), next = parts.find((p, i) => i > now && !p.skip);
  return (
    <nav className="ui-guide-progress" aria-label="Steps">
      <ol>
        {parts.map((p, i) => {
          const done = i < now ? 1 : i > now ? 0 : (index - p.from + 1) / (p.to - p.from + 1);
          return <li key={p.from}><button type="button" aria-label={`Step ${i + 1} of ${parts.length}: ${p.name}`} aria-current={i === now ? 'step' : undefined} disabled={p.skip} onClick={() => { if (i !== now) onStep(p.from); }}><i style={{ '--done': done } as CSSProperties} data-state={i < now ? 'past' : i === now ? 'now' : 'ahead'} /></button></li>;
        })}
      </ol>
      <p aria-hidden="true"><strong>{parts[now]!.name}</strong><span>{next ? `Next: ${next.name}` : 'Last step'}</span></p>
    </nav>
  );
}

function Door({ icon, title, sub, main = false, onPress }: { icon: IconName; title: string; sub: string; main?: boolean; onPress: () => void }) {
  return <button type="button" className="ui-guide-door" data-main={main || undefined} onClick={onPress}><Icon name={icon} size={24} /><span><strong>{title}</strong><span>{sub}</span></span><Icon name="forward" /></button>;
}

function Start<T extends object>({ guide, title, intro, about, templates, paste, onSteps, onResume }: { guide: GuideState<T>; title: string; intro: string; about?: (draft: Draft<T>) => string; templates: { title: string; sub: string } | null; paste?: GuidePaste<T>; onSteps: () => void; onResume: () => void }) {
  const [asking, setAsking] = useState(false), { waiting } = guide, over = () => { setAsking(false); guide.startOver(); };
  const inside = waiting && [about?.(waiting), waiting.text.trim() && waiting.place === 'paste' ? `${count(waiting.text)} lines of pasted text` : ''].filter(Boolean).join(' · ');
  return (
    <div className="ui-guide-start">
      <div className="ui-guide-head"><h1 className="ui-guide-title">{title}</h1><p className="ui-guide-hint">{intro}</p></div>
      {waiting ? (
        <div className="ui-guide-doors">
          <div className="ui-guide-draft"><strong>{inside || 'Just begun'}</strong><span>Draft, last changed {draftDay(waiting.savedAt)}</span></div>
          <Button block variant="primary" onClick={onResume}>Continue</Button>
          <Button block onClick={() => { if (much(waiting)) setAsking(true); else over(); }}>Start over</Button>
          <ConfirmDialog open={asking} title="Start over?" message="What you filled in so far is thrown away." confirm="Start over" onConfirm={over} onCancel={() => setAsking(false)} />
        </div>
      ) : (
        <div className="ui-guide-doors">
          <Door main icon="list" title="Step by step" sub={guide.touched ? 'Go on where you were' : 'One question at a time'} onPress={onSteps} />
          {templates && <Door icon="template" title={templates.title} sub={templates.sub} onPress={() => guide.go('templates')} />}
          {paste && <Door icon="paste" title="Paste from Claude" sub="Plan it in a chat, paste the answer" onPress={() => guide.go('paste')} />}
        </div>
      )}
    </div>
  );
}

function Templates({ starters, mine }: { starters: GuideTemplate[]; mine: GuideTemplate[] }) {
  const list = (title: string, all: GuideTemplate[], foot?: string) => all.length > 0 && (
    <Section title={title} footer={foot} className="m-0!">
      <Group>
        {all.map(t => (
          <div key={t.id} className="ui-guide-template">
            <Row as="button" title={t.name} subtitle={t.sub} chevron onClick={t.onPick} />
            {t.onDelete && <IconButton icon="trash" label={`Delete the template ${t.name}`} onClick={t.onDelete} />}
          </div>
        ))}
      </Group>
    </Section>
  );
  return <>{list('My templates', mine)}{list('Starters', starters, 'Starters are only a beginning. Change what doesn’t fit you.')}</>;
}

function Lines({ title, icon, tone, list, onShow }: { title: string; icon: IconName; tone?: 'danger'; list: GuideMessage[]; onShow: (line: number) => void }) {
  if (!list.length) return null;
  return (
    <section aria-label={title}>
      <h2 className="ui-guide-lines-title" data-tone={tone}><Icon name={icon} size={16} />{title}</h2>
      <Group>
        {list.slice(0, 50).map((m, i) => <button key={i} type="button" className="ui-row ui-guide-line" onClick={() => onShow(m.line)}><span>Line {m.line}</span><span className="ui-row-text">{m.text}</span></button>)}
      </Group>
      {list.length > 50 && <p className="ui-section-foot">And {list.length - 50} more.</p>}
    </section>
  );
}

function Paste<T extends object>({ guide, paste, line, onLine }: { guide: GuideState<T>; paste: GuidePaste<T>; line: number | null; onLine: () => void }) {
  const field = useRef<HTMLTextAreaElement>(null), id = useId(), [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no'), [cant, setCant] = useState(false);
  // Coming from an error: that line is selected and in view.
  useEffect(() => {
    const el = field.current;
    if (line === null || !el) return;
    const lines = el.value.split('\n'), from = lines.slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0);
    el.focus({ preventScroll: true });
    el.setSelectionRange(from, from + (lines[line - 1]?.length ?? 0));
    el.scrollTop = Math.max(0, (line - 4) * parseFloat(getComputedStyle(el).lineHeight || '22'));
    onLine();
  }, [line, onLine]);
  useEffect(() => { if (copied !== 'yes') return; const t = setTimeout(() => setCopied('no'), 2500); return () => clearTimeout(t); }, [copied]);
  const fromClipboard = async () => {
    try { const text = await navigator.clipboard.readText(); if (text.trim()) { guide.setText(text); setCant(false); } else setCant(true); } catch { setCant(true); }
  };
  return (
    <Screen id="paste" title="Paste from Claude" hint="Copy the prompt, plan it in a chat with Claude, then paste the answer here.">
      <Button block icon={copied === 'yes' ? 'check' : 'copy'} onClick={() => void copyText(paste.prompt).then(ok => setCopied(ok ? 'yes' : 'failed'))}>{copied === 'yes' ? 'Prompt copied' : 'Copy prompt for Claude'}</Button>
      {copied === 'failed' && <div><p className="ui-guide-hint mb-2!">This phone doesn’t allow copying here. Select the text below and copy it.</p><textarea readOnly className="ui-guide-text" rows={5} aria-label="Prompt for Claude" value={paste.prompt} onFocus={e => e.target.select()} /></div>}
      <div>
        <div className="ui-guide-label"><label className="ui-label" htmlFor={id}>{paste.label}</label>{guide.text ? <Button variant="plain" size="m" onClick={() => guide.setText('')}>Clear</Button> : <Button variant="plain" size="m" icon="paste" onClick={() => void fromClipboard()}>Paste</Button>}</div>
        <textarea ref={field} id={id} className="ui-guide-text" data-big="true" value={guide.text} placeholder={paste.placeholder} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" onChange={e => guide.setText(e.target.value)} />
        {cant && <p className="ui-section-foot">Nothing to paste was found. Hold the field and choose Paste.</p>}
      </div>
    </Screen>
  );
}

/** A question in the preview, with its answers: an exercise that isn't known, a name that exists already, an area that is off. */
export function GuideNotice({ title, children, choices, open: asked }: { /** Still to be answered. Without it: as long as no choice is selected. */ open?: boolean; title: ReactNode; children?: ReactNode; choices?: { label: string; selected?: boolean; onPress: () => void }[] }) {
  const open = asked ?? (choices !== undefined && choices.some(c => c.selected !== undefined) && !choices.some(c => c.selected));
  return (
    <div className="ui-guide-notice" data-open={open || undefined}>
      <p><strong>{title}</strong></p>{children && <div className="ui-guide-hint">{children}</div>}
      {choices && <div className="ui-guide-choices">{choices.map(c => <button key={c.label} type="button" className="ui-chip" aria-pressed={c.selected} onClick={c.onPress}>{c.label}</button>)}</div>}
    </div>
  );
}

/** On the first tab of an empty app: one thing to begin with. `source` makes the flow grow out of its button. See `useSetUpCard`. */
export function SetUpCard({ title, children, action, source, onPress, onDismiss }: { title: string; children: ReactNode; action: string; source?: string; onPress: () => void; onDismiss: () => void }) {
  return (
    <section className="ui-setup" aria-label={title}>
      <div><h2>{title}</h2><IconButton icon="close" size={20} label="Dismiss" onClick={onDismiss} /></div>
      <p>{children}</p>
      <Button variant="primary" block data-mode-source={source} onClick={onPress}>{action}</Button>
    </section>
  );
}
