/** The questions every guided flow asks the same way: which area, and what to do with a name that exists already. */
import { useState } from 'react';
import { LIFE_AREAS, lifeArea, lifeAreaNamed } from '../areas.ts';
import { AreaMark, type AreaChoice } from './Areas.tsx';
import { Button, TextField } from './Controls.tsx';
import { GuideNotice } from './Guide.tsx';
import { Icon } from './Icon.tsx';

/** An area that is there, or the name of one to switch on or create when the flow is saved. */
export type AreaPicked = { id: string } | { name: string };
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
/** The area with this name, if it is on. */
export const areaNamed = <T extends { name: string }>(areas: readonly T[], name: string): T | undefined => areas.find(a => same(a.name, name));
/** What is shown for it. */
export const areaPickedName = (areas: readonly AreaChoice[], value: AreaPicked | null): string => (!value ? '' : 'name' in value ? lifeAreaNamed(value.name)?.name ?? value.name : areas.find(a => a.id === value.id)?.name ?? '');

/** Tiles to choose an area from: those that are on, the life areas that are off, and one of my own. Nothing is switched on before the flow is saved. */
export function AreaTiles({ areas, value, onChange, label = 'Area' }: { areas: readonly AreaChoice[]; value: AreaPicked | null; onChange: (value: AreaPicked | null) => void; label?: string }) {
  const typed = value && 'name' in value && !lifeAreaNamed(value.name) ? value.name : null, [typing, setTyping] = useState(typed !== null);
  const off = LIFE_AREAS.filter(l => !areas.some(a => a.life === l.key || (!lifeArea(a.life) && same(a.name, l.name)))), chosen = value && 'name' in value ? lifeAreaNamed(value.name) : undefined;
  const pick = (to: AreaPicked) => { setTyping(false); onChange(to); };
  return (
    <div className="ui-areas">
      {areas.length > 0 && (
        <div role="group" aria-label={label} className="ui-areas-grid">
          {areas.map(a => <button key={a.id} type="button" className="ui-area-tile" aria-pressed={!typing && value !== null && 'id' in value && value.id === a.id} onClick={() => pick({ id: a.id })}><AreaMark life={a.life} {...(a.colour ? { colour: a.colour } : {})} /><span className="ui-area-tile-name">{a.name}</span></button>)}
        </div>
      )}
      <div>
        {off.length > 0 && <p className="ui-label">{areas.length ? 'Not switched on yet' : 'Life areas'}</p>}
        <div role="group" aria-label="Not switched on yet" className="ui-areas-grid">
          {off.map(l => <button key={l.key} type="button" className="ui-area-tile" data-off aria-pressed={!typing && chosen?.key === l.key} onClick={() => pick({ name: l.name })}><AreaMark life={l.key} />{l.name}</button>)}
          <button type="button" className="ui-area-tile" data-off aria-pressed={typing} onClick={() => { setTyping(true); onChange(null); }}><Icon name="plus" size={24} />Your own</button>
        </div>
        {typing && <div className="mt-3"><TextField label="Name of the new area" value={typed ?? ''} onChange={e => onChange(e.target.value.trim() ? { name: e.target.value } : null)} /></div>}
        {value && 'name' in value && value.name.trim() && <p className="ui-section-foot">{chosen ? `${chosen.name} is switched on` : `“${value.name.trim()}” is created`} when you save.</p>}
      </div>
    </div>
  );
}

/**
 * In the preview of a text: an area it names that is off or doesn't exist, or none at all. `ask` is the name from the text, null if
 * it has none. Nothing is switched on or created without the answer.
 */
export function AreaNotice({ ask, areas, value, onChange, what }: { ask: string | null; areas: readonly AreaChoice[]; value: AreaPicked | null; onChange: (value: AreaPicked) => void; /** What needs the area, if it isn't clear: "Stretching". */ what?: string }) {
  const life = ask ? lifeAreaNamed(ask) : undefined, name = life?.name ?? ask;
  return (
    <GuideNotice title={!name ? `Which area does ${what ? `“${what}”` : 'it'} belong to?` : life ? `${name} is switched off` : `There is no area called “${name}”`}
      choices={[
        ...(name ? [{ label: life ? 'Switch it on' : 'Create it', selected: value !== null && 'name' in value, onPress: () => onChange({ name }) }] : []),
        ...areas.map(a => ({ label: name ? `Use ${a.name}` : a.name, selected: value !== null && 'id' in value && value.id === a.id, onPress: () => onChange({ id: a.id }) })),
        ...(!name ? LIFE_AREAS.filter(l => !areas.some(a => a.life === l.key)).map(l => ({ label: `Switch on ${l.name}`, selected: value !== null && 'name' in value && value.name === l.name, onPress: () => onChange({ name: l.name }) })) : []),
      ]} />
  );
}

/** A name that exists already: save a second one, or give it another name right here. Show it while `taken`; it stays while I'm typing. */
export function NameNotice({ what, name, taken, accepted, onAccept, onName }: { /** "skill" */ what: string; name: string; taken: boolean; accepted: boolean; onAccept: () => void; onName: (name: string) => void }) {
  const [renaming, setRenaming] = useState(false);
  if (!taken && !renaming) return null;
  return (
    <GuideNotice open={taken && !accepted} title={taken ? `You already have a ${what} called “${name.trim()}”` : `It will be called “${name.trim()}”`}
      choices={[{ label: 'Save as a new one', selected: taken && accepted, onPress: () => { setRenaming(false); onAccept(); } }, { label: 'Change the name', selected: renaming, onPress: () => setRenaming(true) }]}>
      {renaming && <div className="mt-2 flex items-end gap-2"><div className="min-w-0 flex-1"><TextField label="Name" value={name} onChange={e => onName(e.target.value)} /></div>{!taken && name.trim() && <Button onClick={() => setRenaming(false)}>Done</Button>}</div>}
    </GuideNotice>
  );
}
