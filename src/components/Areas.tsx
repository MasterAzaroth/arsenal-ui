import { useState, type ReactNode } from 'react';
import { areaVar, LIFE_AREAS, lifeArea, lifeAreaNamed, type AreaMatch, type LifeAreaKey } from '../areas.ts';
import { Button, Toggle } from './Controls.tsx';
import { Icon } from './Icon.tsx';
import { Dot, Group, Row } from './List.tsx';

/** What stands in front of an area: the icon of a life area, or a dot for one of my own. */
export const AreaMark = ({ life, colour }: { life?: string | null | undefined; colour?: string }) => {
  const shared = lifeArea(life);
  return shared ? <span className="ui-area-mark" style={{ color: areaVar(shared.colour) }}><Icon name={shared.key} size={24} /></span> : <Dot {...(colour ? { colour } : {})} />;
};

/** The eight life areas, each with its switch. On means it exists in this app. `uses`: what uses it, in words. */
export function LifeAreaList({ on, onToggle, uses }: { on: ReadonlySet<string>; onToggle: (key: LifeAreaKey, on: boolean) => void; uses?: (key: LifeAreaKey) => string }) {
  return (
    <Group as="ul" leading>
      {LIFE_AREAS.map(a => {
        const used = on.has(a.key) ? uses?.(a.key) : '';
        return <li key={a.key}><Row lead={<AreaMark life={a.key} />} title={a.name} {...(used ? { subtitle: used } : {})} trail={<Toggle label={a.name} checked={on.has(a.key)} onChange={to => onToggle(a.key, to)} />} /></li>;
      })}
    </Group>
  );
}

export interface AreaChoice { id: string; name: string; life?: string | null | undefined; colour?: string }
/** Where everything goes when an area is turned off or deleted. For inside a sheet. `none`: it may also go nowhere. */
export function MoveTo({ name, uses, areas, onPick, onCancel, none }: { name: string; /** "12 tasks, 2 goals" */ uses: string; areas: AreaChoice[]; onPick: (id: string | null) => void | Promise<void>; onCancel: () => void; none?: string }) {
  const [busy, setBusy] = useState(false);
  const pick = async (id: string | null) => { setBusy(true); try { await onPick(id); } finally { setBusy(false); } };
  return (
    <div className="ui-areas" inert={busy} aria-busy={busy || undefined}>
      <p className="text-secondary">{uses} in {name}. {areas.length || none ? 'Where should that go?' : 'There is no other area for that yet. Turn one on first.'}</p>
      {(areas.length > 0 || none) && (
        <Group leading>
          {areas.map(a => <Row key={a.id} as="button" lead={<AreaMark life={a.life} {...(a.colour ? { colour: a.colour } : {})} />} title={a.name} onClick={() => void pick(a.id)} />)}
          {none && <Row as="button" lead={<Icon name="minus" />} title={none} onClick={() => void pick(null)} />}
        </Group>
      )}
      <Button block loading={busy} onClick={onCancel}>{busy ? 'Moving' : 'Cancel'}</Button>
    </div>
  );
}

export interface OwnArea { id: string; name: string; colour?: string; /** An app may have its own mark for it. */ mark?: ReactNode; /** How many things would move. */ count: number; /** The same in words: "12 tasks, 2 goals". */ uses: string }
const things = (n: number) => (n === 1 ? '1 thing moves' : `${n.toLocaleString('en-US')} things move`);

/**
 * One question per area of my own: which life area does it belong to? Then one page that says what will move. Nothing changes before
 * its button. For inside a sheet, and only when there is something to match.
 */
export function MatchAreas({ own, onMatch, onClose }: { own: readonly OwnArea[]; onMatch: (matches: AreaMatch[]) => void | Promise<void>; onClose: () => void }) {
  // As it was when I came: what a merge does to the list must not turn the page.
  const [areas] = useState(own), [at, setAt] = useState(0);
  const [picks, setPicks] = useState<Record<string, LifeAreaKey | null>>({}), [busy, setBusy] = useState(false);
  const area = areas[at];
  if (area) {
    const same = lifeAreaNamed(area.name)?.key, chosen = area.id in picks ? picks[area.id] : undefined;
    const pick = (key: LifeAreaKey | null) => { setPicks(p => ({ ...p, [area.id]: key })); setAt(at + 1); };
    return (
      <div className="ui-areas">
        <div className="ui-areas-head">
          <p className="text-footnote text-secondary">{at + 1} of {areas.length}</p>
          <h3 className="ui-areas-name">{area.mark ?? <AreaMark {...(area.colour ? { colour: area.colour } : {})} />}{area.name}</h3>
          <p className="text-secondary">{area.uses || 'Nothing uses it'}. Which life area does it belong to?</p>
        </div>
        <div role="group" aria-label={`Life area for ${area.name}`} className="ui-areas-grid">
          {LIFE_AREAS.map(l => <button key={l.key} type="button" className="ui-area-tile" aria-pressed={chosen === l.key} data-same={(chosen === undefined && same === l.key) || undefined} onClick={() => pick(l.key)}><AreaMark life={l.key} />{l.name}</button>)}
        </div>
        <Button block {...(chosen === null ? { 'aria-pressed': true } : {})} onClick={() => pick(null)}>Keep as my own</Button>
        {at > 0 ? <Button block variant="plain" onClick={() => setAt(at - 1)}>Back</Button> : <Button block variant="plain" onClick={onClose}>Not now</Button>}
      </div>
    );
  }
  // Years of use can be a thousand things, and that takes a moment.
  const merge = async (matches: AreaMatch[]) => { setBusy(true); try { await onMatch(matches); } finally { setBusy(false); } };
  const moves = areas.flatMap(a => { const key = picks[a.id]; return key ? [{ area: a, life: lifeArea(key)! }] : []; }), kept = areas.filter(a => !picks[a.id]), total = moves.reduce((n, m) => n + m.area.count, 0);
  return (
    <div className="ui-areas">
      {moves.length ? (
        <>
          <p className="text-secondary">{things(total)}. {moves.length === 1 ? 'The old area goes' : `The ${moves.length} old areas go`} to the archive. Nothing is deleted.</p>
          <Group as="ul" leading>
            {moves.map(({ area: a, life }) => <li key={a.id}><Row lead={<AreaMark life={life.key} />} title={<>{a.name} <span className="text-secondary">to</span> {life.name}</>} subtitle={a.uses || 'Nothing uses it'} /></li>)}
          </Group>
          {kept.length > 0 && <p className="text-footnote text-secondary">Stays your own: {kept.map(a => a.name).join(', ')}.</p>}
          <Button block variant="primary" loading={busy} onClick={() => void merge(moves.map(m => ({ id: m.area.id, key: m.life.key })))}>{moves.length === 1 ? `Merge ${moves[0]!.area.name}` : `Merge ${moves.length} areas`}</Button>
        </>
      ) : <><p className="text-secondary">Everything stays your own. You can come back to this any time.</p><Button block variant="primary" onClick={onClose}>Done</Button></>}
      <Button block variant="plain" disabled={busy} onClick={() => setAt(areas.length - 1)}>Back</Button>
    </div>
  );
}
