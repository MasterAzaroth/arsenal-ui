import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { draftDay, draftStore, Guide, GuideNotice, pastedLines, RowList, SetUpCard, TextField, useGuide, useSetUpCard, type GuideCheck, type GuidePlace, type RowItem } from '../src/index.ts';

interface Plan { name: string; stops: RowItem[] }
const empty = (): Plan => ({ name: '', stops: [] });
/** What an app does: keep what fits, drop the rest. */
const clean = (x: unknown): Plan | null => {
  const p = x as Partial<Plan>;
  return { name: typeof p.name === 'string' ? p.name : '', stops: Array.isArray(p.stops) ? p.stops.filter(s => typeof s?.text === 'string' && typeof s.id === 'string') : [] };
};
const store = draftStore<Plan>({ key: 'test-guide', clean });
const stored = () => JSON.parse(localStorage.getItem('test-guide') ?? 'null') as Record<string, unknown> | null;
const check = (text: string): GuideCheck<Plan> => {
  const errors: GuideCheck<Plan>['errors'] = [], stops: RowItem[] = [];
  let name = '';
  pastedLines(text).forEach((l, i) => { if (l.startsWith('Trip:')) name = l.slice(5).trim(); else if (l.startsWith('- ')) stops.push({ id: `s${i}`, text: l.slice(2) }); else if (l) errors.push({ line: i + 1, text: `“${l}” can't be read.` }); });
  return { fields: name || stops.length ? { name, stops } : null, errors };
};

const saved = vi.fn<(p: Plan) => Promise<boolean>>(), closed = vi.fn(), editor = vi.fn<(p: Plan) => void>();
beforeEach(() => { localStorage.clear(); saved.mockReset().mockResolvedValue(true); closed.mockReset(); editor.mockReset(); });
afterEach(() => vi.useRealTimers());

function Flow({ first, blocked = null }: { first?: GuidePlace; blocked?: string | null }) {
  const guide = useGuide({ store, start: empty, first }), { fields, set } = guide;
  return (
    <Guide guide={guide} title="New trip" intro="A name and stops." onClose={closed} onSave={() => saved(fields)} onEditor={() => editor(fields)} about={d => d.fields.name || 'No name'}
      starters={[{ id: 'a', name: 'By the sea', onPick: () => guide.put({ place: 'steps', at: 'name', fields: { name: 'Sea', stops: [{ id: '1', text: 'Harbour' }] } }) }]}
      paste={{ label: 'Trip as text', placeholder: '', prompt: `Plan ${fields.name || 'a trip'}`, check, preview: <p>Preview of {fields.name}</p>, missing: blocked }}
      steps={[
        { key: 'name', name: 'Name', title: 'What is it called?', missing: fields.name ? null : 'Give it a name first.', body: <TextField label="Name" value={fields.name} onChange={e => set({ name: e.target.value })} /> },
        { key: 'stops', name: 'Stops', title: 'Where to?', body: <RowList name="Stop" rows={fields.stops} onChange={stops => set({ stops })} create={(text, id) => ({ id, text })} placeholder={i => `Stop ${i + 1}`} /> },
        { key: 'review', name: 'Review', title: 'Your trip', body: <p>{fields.stops.map(s => s.text).join(', ')}</p> },
      ]} />
  );
}
const tap = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));

describe('Guide', () => {
  it('goes step by step, says what is missing, and saves at the end', async () => {
    render(<Flow />);
    expect(screen.getAllByRole('button').map(b => b.textContent)).toEqual(['', 'Open editor', 'Step by stepOne question at a time', 'Start from a templateA plan to change as you like', 'Paste from ClaudePlan it in a chat, paste the answer']);
    await tap(/^Step by step/);
    expect(screen.getByRole('heading', { name: 'What is it called?' })).toHaveFocus();
    await tap('Next');
    expect(screen.getByRole('alert')).toHaveTextContent('Give it a name first.');
    await userEvent.type(screen.getByLabelText('Name'), 'Alps');
    expect(screen.queryByRole('alert')).toBeNull();
    await tap('Next');
    await userEvent.type(screen.getByLabelText('Add: Stop'), 'Valley{Enter}Hut{Enter}Top');
    await tap('Next');
    expect(screen.getByText('Valley, Hut, Top')).toBeVisible();
    await tap('Back'); // everything is still there
    expect(screen.getByLabelText('Stop 2')).toHaveValue('Hut');
    await tap('Next'); await tap('Save');
    expect(saved.mock.calls[0]![0]).toMatchObject({ name: 'Alps', stops: [{ text: 'Valley' }, { text: 'Hut' }, { text: 'Top' }] });
    expect(stored()).toBeNull();
  });
  it('the bar leads back, and forward only as far as everything is there', async () => {
    render(<Flow />);
    await tap(/^Step by step/); await tap('Step 3 of 3: Review');
    expect(screen.getByRole('alert')).toHaveTextContent('Give it a name first.');
    await userEvent.type(screen.getByLabelText('Name'), 'Alps'); await tap('Step 3 of 3: Review');
    expect(screen.getByRole('heading', { name: 'Your trip' })).toBeVisible();
    await tap('Step 1 of 3: Name');
    expect(screen.getByLabelText('Name')).toHaveValue('Alps');
  });
  it('keeps the draft when saving fails', async () => {
    saved.mockResolvedValue(false);
    store.write({ place: 'steps', at: 'review', fields: { name: 'Alps', stops: [] }, text: '' });
    render(<Flow />);
    await tap('Continue'); await tap('Save');
    expect(saved).toHaveBeenCalled(); expect(stored()).toMatchObject({ fields: { name: 'Alps' } });
  });
  it('fills the steps from a template', async () => {
    render(<Flow />);
    await tap(/^Start from a template/);
    expect(screen.getByRole('heading', { name: 'Starters' })).toBeVisible(); expect(screen.queryByText('My templates')).toBeNull();
    await tap('By the sea');
    expect(screen.getByLabelText('Name')).toHaveValue('Sea');
  });
  it('hands over to the editor what is filled in', async () => {
    render(<Flow />);
    await tap(/^Step by step/); await userEvent.type(screen.getByLabelText('Name'), 'Alps'); await tap('Open editor');
    expect(editor.mock.calls[0]![0].name).toBe('Alps'); expect(stored()).not.toBeNull();
  });
  it('short flows begin with their first step', () => { render(<Flow first="steps" />); expect(screen.getByLabelText('Name')).toBeVisible(); });
});

describe('Paste from Claude', () => {
  const paste = async (text: string) => { render(<Flow />); await tap(/^Paste from Claude/); if (text) fireEvent.change(screen.getByLabelText('Trip as text'), { target: { value: text } }); await tap('Check'); };
  it('shows the preview and saves', async () => {
    await paste('```\nTrip: Alps\n- Valley\n```');
    expect(screen.getByText('Preview of Alps')).toBeVisible();
    await tap('Save');
    expect(saved.mock.calls[0]![0]).toMatchObject({ name: 'Alps', stops: [{ text: 'Valley' }] });
  });
  it('an empty field says so', async () => { await paste(''); expect(screen.getByRole('alert')).toHaveTextContent('Paste the text first.'); });
  it('leads from an error to its line, and goes on with the rest', async () => {
    await paste('Trip: Alps\nnonsense\n- Hut');
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull();
    await tap(/^Line 2/);
    const field = screen.getByLabelText<HTMLTextAreaElement>('Trip as text');
    expect(field.value.slice(field.selectionStart, field.selectionEnd)).toBe('nonsense');
    await tap('Check'); await tap('Continue step by step');
    expect(screen.getByLabelText('Name')).toHaveValue('Alps');
    await tap('Next'); expect(screen.getByLabelText('Stop 1')).toHaveValue('Hut');
  });
  it('says what is still open before it saves', async () => {
    render(<Flow blocked="Choose what to do with the name." />);
    await tap(/^Paste from Claude/); fireEvent.change(screen.getByLabelText('Trip as text'), { target: { value: 'Trip: Alps' } }); await tap('Check'); await tap('Save');
    expect(screen.getByRole('alert')).toHaveTextContent('Choose what to do with the name.'); expect(saved).not.toHaveBeenCalled();
  });
  it('copies the prompt with what is filled in, or shows it if copying is not allowed', async () => {
    const user = userEvent.setup(), write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValueOnce().mockRejectedValueOnce(new Error('no'));
    render(<Flow />);
    await user.click(screen.getByRole('button', { name: /^Step by step/ })); await user.type(screen.getByLabelText('Name'), 'Alps'); await user.click(screen.getByRole('button', { name: 'Back' }));
    await user.click(screen.getByRole('button', { name: /^Paste from Claude/ })); await user.click(screen.getByRole('button', { name: 'Copy prompt for Claude' }));
    expect(write).toHaveBeenCalledWith('Plan Alps');
    await user.click(await screen.findByRole('button', { name: 'Prompt copied' }));
    expect(await screen.findByLabelText('Prompt for Claude')).toHaveValue('Plan Alps');
  });
  it('a text that says nothing leaves the steps alone', async () => {
    render(<Flow />);
    await tap(/^Step by step/); await userEvent.type(screen.getByLabelText('Name'), 'Alps'); await tap('Back'); await tap(/^Paste from Claude/);
    fireEvent.change(screen.getByLabelText('Trip as text'), { target: { value: 'hello' } }); await tap('Check');
    expect(screen.queryByRole('button', { name: 'Continue step by step' })).toBeNull();
    await tap('Back'); await tap('Back'); await tap(/^Step by step/);
    expect(screen.getByLabelText('Name')).toHaveValue('Alps');
  });
});

describe('Drafts', () => {
  it('are kept with every change and offered the next time', async () => {
    const first = render(<Flow />);
    await tap(/^Step by step/); await userEvent.type(screen.getByLabelText('Name'), 'Alps'); await tap('Next');
    first.unmount(); render(<Flow />);
    expect(screen.getByText('Alps')).toBeVisible(); expect(screen.getByText('Draft, last changed today')).toBeVisible(); expect(screen.queryByText('Step by step')).toBeNull();
    await tap('Continue');
    expect(screen.getByRole('heading', { name: 'Where to?' })).toBeVisible();
  });
  it('keep the pasted text too, and check it again', async () => {
    const first = render(<Flow />);
    await tap(/^Paste from Claude/); fireEvent.change(screen.getByLabelText('Trip as text'), { target: { value: 'Trip: Alps\nnonsense' } });
    first.unmount();
    const second = render(<Flow />);
    expect(screen.getByText('No name · 2 lines of pasted text')).toBeVisible();
    await tap('Continue'); expect(screen.getByLabelText('Trip as text')).toHaveValue('Trip: Alps\nnonsense');
    await tap('Check'); second.unmount(); render(<Flow />); await tap('Continue');
    expect(screen.getByRole('button', { name: /^Line 2/ })).toBeVisible();
  });
  it('a small one is thrown away at once, a large one asks', async () => {
    store.write({ place: 'steps', at: 'name', fields: { name: 'Alps', stops: [] }, text: '' });
    const first = render(<Flow />);
    await tap('Start over'); expect(stored()).toBeNull(); expect(screen.getByText('Step by step')).toBeVisible();
    first.unmount();
    store.write({ place: 'steps', at: 'stops', fields: { name: 'Alps', stops: Array.from({ length: 20 }, (_, i) => ({ id: `${i}`, text: `A stop with a name ${i}` })) }, text: '' });
    render(<Flow />);
    await tap('Start over'); expect(stored()).not.toBeNull();
    await userEvent.click(within(screen.getByRole('alertdialog', { hidden: true })).getByText('Start over', { selector: 'button' })); expect(stored()).toBeNull();
  });
  it('nothing filled in leaves no draft', async () => { render(<Flow />); await tap(/^Step by step/); expect(stored()).toBeNull(); });
  it('from an older version keep what fits, and broken ones are ignored', () => {
    localStorage.setItem('test-guide', JSON.stringify({ at: 'gone', fields: { name: 'Alps', colour: 3, stops: [{ id: '1', text: 'Hut' }, 7] } }));
    expect(store.read()).toMatchObject({ place: 'steps', at: 'gone', text: '', fields: { name: 'Alps', stops: [{ id: '1', text: 'Hut' }] } });
    const shown = render(<Flow />);
    fireEvent.click(screen.getByText('Continue')); expect(screen.getByLabelText('Name')).toHaveValue('Alps'); // that step is gone: the first one
    shown.unmount();
    for (const bad of ['{', '7', 'null', '[]', '{"fields":null}']) { localStorage.setItem('test-guide', bad); expect(() => store.read()).not.toThrow(); expect(store.read()).toBeNull(); }
  });
  it('say when they were changed', () => {
    const now = new Date(2027, 0, 5, 12);
    expect([new Date(2027, 0, 5, 1), new Date(2027, 0, 4, 23), new Date(2027, 0, 2), new Date(2026, 10, 30)].map(d => draftDay(d.toISOString(), now))).toEqual(['today', 'yesterday', 'on 2 January', 'on 30 November 2026']);
  });
});

describe('pastedLines', () => {
  it('takes only the code block, and keeps the line numbers', () => {
    expect(pastedLines('Here it is:\n\n```text\nTrip: Alps\n- Hut  \n```\nHave fun')).toEqual(['', '', '', 'Trip: Alps', '- Hut', '', '']);
    expect(pastedLines('```\nTrip: Alps')).toEqual(['', 'Trip: Alps']); expect(pastedLines('Trip: Alps\r\n- Hut\u00a01\u200b\n```')).toEqual(['Trip: Alps', '- Hut 1', '']);
  });
});

describe('RowList', () => {
  function List({ start = [] as string[] }) {
    const [rows, setRows] = useState<RowItem[]>(start.map((text, i) => ({ id: `${i}`, text })));
    return <><RowList name="Phase" rows={rows} onChange={setRows} create={(text, id) => ({ id, text })} placeholder={i => `Phase ${i + 1}`} /><output>{rows.map(r => r.text).join('|')}</output></>;
  }
  const out = () => screen.getByRole('status').textContent;
  it('splits a pasted list into rows', () => {
    render(<List start={['One']} />);
    fireEvent.paste(screen.getByLabelText('Add: Phase'), { clipboardData: { getData: () => '- Two\n2. Three\n\n• Four' } });
    expect(out()).toBe('One|Two|Three|Four');
  });
  it('removes a row with Backspace, when it is left empty, and with its button', async () => {
    render(<List start={['One', 'Two', 'Three', 'Four']} />);
    await userEvent.clear(screen.getByLabelText('Phase 2')); await userEvent.keyboard('{Backspace}'); expect(out()).toBe('One|Three|Four'); expect(screen.getByLabelText('Phase 1')).toHaveFocus();
    await userEvent.clear(screen.getByLabelText('Phase 2')); await userEvent.tab(); act(() => (document.activeElement as HTMLElement).blur()); expect(out()).toBe('One|Four');
    fireEvent.click(screen.getByLabelText('Remove Four')); expect(out()).toBe('One');
  });
  it('moves rows with the arrow keys', async () => {
    render(<List start={['One', 'Two', 'Three']} />);
    screen.getByRole('button', { name: 'Move One' }).focus(); await userEvent.keyboard('{ArrowDown}'); expect(out()).toBe('Two|One|Three');
    screen.getByRole('button', { name: 'Move Two' }).focus(); await userEvent.keyboard('{ArrowUp}'); expect(out()).toBe('Two|One|Three');
  });
});

describe('SetUpCard', () => {
  function Home({ empty }: { empty: boolean | undefined }) { const [shown, dismiss] = useSetUpCard('test', empty); return shown ? <SetUpCard title="Set up" action="Begin" onPress={() => undefined} onDismiss={dismiss}>Text</SetUpCard> : <p>none</p>; }
  it('stays away once dismissed, until the app was filled and is empty again', async () => {
    const home = render(<Home empty={undefined} />); expect(screen.getByText('none')).toBeVisible();
    home.rerender(<Home empty />); await tap('Dismiss'); expect(screen.getByText('none')).toBeVisible();
    home.unmount(); const again = render(<Home empty />); expect(screen.getByText('none')).toBeVisible();
    again.rerender(<Home empty={false} />); expect(screen.getByText('none')).toBeVisible();
    again.rerender(<Home empty />); expect(screen.getByRole('button', { name: 'Begin' })).toBeVisible();
  });
});

it('GuideNotice marks a question as open until an answer is chosen', () => {
  const notice = (selected: boolean) => <GuideNotice title="Lat pulldwn isn't in your library" choices={[{ label: 'Create new', selected, onPress: () => undefined }]} />;
  const { container, rerender } = render(notice(false)); expect(container.firstChild).toHaveAttribute('data-open');
  rerender(notice(true)); expect(container.firstChild).not.toHaveAttribute('data-open');
});
