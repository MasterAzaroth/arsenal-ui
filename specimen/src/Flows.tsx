/** A guided flow with every kind of screen. `?view=flow` opens it, `&place=paste` and so on one of its screens. */
import { useState } from 'react';
import { draftStore, Group, Guide, GuideNotice, Mode, RowList, Row, SetUpCard, TextField, toast, useGuide, type GuideCheck, type GuidePlace, type RowItem } from '../../src/index.ts';

interface Trip { name: string; stops: RowItem[] }
const store = draftStore<Trip>({ key: 'specimen-guide', clean: x => x as Trip });
const read = (text: string): GuideCheck<Trip> => {
  const errors: GuideCheck<Trip>['errors'] = [], stops: RowItem[] = [];
  let name = '';
  text.split('\n').forEach((l, i) => {
    if (!l.trim()) return;
    if (l.startsWith('Trip:')) name = l.slice(5).trim();
    else if (l.startsWith('- ')) stops.push({ id: `s${i}`, text: l.slice(2) });
    else errors.push({ line: i + 1, text: 'This line starts with neither "Trip:" nor "- ".' });
  });
  return { fields: name || stops.length ? { name, stops } : null, errors };
};

export function Flow({ place }: { place: GuidePlace | null }) {
  const [open, setOpen] = useState(place !== null);
  return (
    <div className="mx-auto max-w-[393px] p-4">
      <SetUpCard title="Set up your first trip" action="Plan a trip" source="trip" onPress={() => setOpen(true)} onDismiss={() => toast('Gone')}>A name and a few stops. You can change everything later.</SetUpCard>
      <Mode open={open} onClose={() => setOpen(false)} source="trip" label="New trip"><Steps place={place} onClose={() => setOpen(false)} /></Mode>
    </div>
  );
}
function Steps({ place, onClose }: { place: GuidePlace | null; onClose: () => void }) {
  const guide = useGuide({ store, start: (): Trip => ({ name: '', stops: [] }), first: place ?? 'start' }), { fields, set } = guide;
  const stops = <Group>{fields.stops.map(s => <Row key={s.id} title={s.text} />)}</Group>;
  return (
    <Guide guide={guide} title="New trip" intro="A name, the stops in order, and a look at the whole." onClose={onClose} onEditor={() => toast('The editor')} about={d => `${d.fields.name || 'No name yet'}, ${d.fields.stops.length} stops`}
      onSave={() => { toast('Saved'); onClose(); return Promise.resolve(true); }}
      starters={[{ id: 'a', name: 'A weekend by the sea', sub: '3 stops', onPick: () => guide.put({ place: 'steps', at: 'name', fields: { name: 'By the sea', stops: ['Harbour', 'Lighthouse', 'Beach'].map((text, i) => ({ id: `t${i}`, text })) } }) }]}
      mine={[{ id: 'b', name: 'Mountains', sub: 'Saved 3 December', onPick: () => guide.go('steps', 'name'), onDelete: () => toast('Deleted') }]}
      paste={{ label: 'Trip as text', placeholder: 'Trip: Mountains\n- Valley\n- Hut', prompt: 'Plan a trip.', check: read, preview: <>{fields.name === 'Mountains' && <GuideNotice title="There is a trip called “Mountains” already" choices={[{ label: 'Save as a new one', selected: false, onPress: () => undefined }, { label: 'Change the name', selected: false, onPress: () => undefined }]} />}{stops}</> }}
      steps={[
        { key: 'name', name: 'Name', title: 'Where do you want to go?', hint: 'A name you recognise later.', missing: fields.name.trim() ? null : 'Give it a name first.', body: <TextField label="Name" value={fields.name} onChange={e => set({ name: e.target.value })} placeholder="For example Mountains" /> },
        { key: 'stops', name: 'Stops', title: 'Which stops, in which order?', hint: 'One per row. Drag them into order.', body: <RowList name="Stop" rows={fields.stops} onChange={s => set({ stops: s })} create={(text, id) => ({ id, text })} placeholder={i => `Stop ${i + 1}`} /> },
        { key: 'review', name: 'Review', title: fields.name || 'Your trip', hint: `${fields.stops.length} stops`, body: stops },
      ]} />
  );
}
