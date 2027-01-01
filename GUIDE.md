# Guided flows

One way to add something bigger, the same in every app: full screen, one question or one list per screen. This file is the plan
it was built from and the manual for using it. The parts are in `src/components/Guide.tsx`, `src/components/RowList.tsx` and
`src/drafts.ts`.

## The screens

A flow is the inside of a `Mode`, so it grows out of the button that opened it and is left by swiping down or with the arrow.

1. **Start.** The name of the flow, a line on what it asks, and up to three doors in this order: **Step by step** (the main
   one), **Start from a template** (only if there are any), **Paste from Claude**. With a draft there is **Continue** instead,
   with what's in it and when it was changed, and **Start over**.
2. **Templates.** "Starters" come with the app, "My templates" are saved ones. Picking one fills the steps, nothing is saved yet.
   An app where "template" already means something else names the door itself (`templatesTitle`, `templatesSub`).
3. **Paste.** "Copy prompt for Claude", a big field, **Check**.
4. **Check.** What can't be read, line by line, each with its reason; a tap goes to that line. Below it the preview. Without
   errors **Save**, always **Continue step by step** with everything that could be read.
5. **Steps.** A thin bar with one piece per step, the name of this step and of the next one. **Back** and **Next** at the bottom,
   above the keyboard. Next never looks dead: tapped too early it says what is missing.
6. **Review.** The last step shows the result the way it will look in the app. **Save**.

"Open editor" in the top corner leads to the app's own editor with everything that is filled in so far.

## Drafts

`draftStore({ key, clean })` keeps one draft per kind of flow in the phone's storage: outside the app's data, not in backups,
never counted. It is written with every change. `clean` gets whatever was stored, perhaps by an older version, and returns what
still fits. If that fails there is no draft; a flow never fails to open because of one.

## Using it

```tsx
const store = draftStore<Fields>({ key: 'myapp-guide-skill', clean: cleanFields });

function Flow({ onClose }: { onClose: () => void }) {
  const guide = useGuide({ store, start: emptyFields });
  const { fields, set } = guide;
  return (
    <Guide guide={guide} title="New skill" intro="Area, name, phases and steps." onClose={onClose}
      about={`${fields.name}, 3 phases`}
      steps={[
        { key: 'name', name: 'Name', title: 'What do you want to learn?', missing: fields.name ? null : 'Give it a name first.', body: <TextField … onChange={e => set({ name: e.target.value })} /> },
        { key: 'review', name: 'Review', title: 'This is your skill', body: <Preview … /> },
      ]}
      starters={[…]} mine={[…]}
      paste={{ label: 'Plan as text', prompt, placeholder, check: text => …, questions: <NameNotice … />, preview: <Preview … /> }}
      onEditor={() => …} onSave={async () => true} />
  );
}
```

- Steps that follow each other with the same `name` share one piece of the bar: one screen per phase, one piece "Steps".
- `check` returns `{ fields, errors, notes }`. `fields` is what could be read, or null for nothing.
- `questions` are `GuideNotice`s, ready-made for the two that always come up: `NameNotice` and `AreaNotice`. As long as one is open,
  `missing` says so and nothing is saved.
- `skip` keeps a step in the bar but passes over it, so the bar doesn't change its length on the way.
- `AreaTiles` is the step "which area", `RowList` a list to type: one thing per row, drag to order, rows can hang under others.
- `onSave` returns whether it worked. Then the draft goes and the flow closes; where to is up to the app.
- `first: 'steps'` skips the start screen, for short flows with one or two steps.
- `SetUpCard` and `useSetUpCard` are the card on an empty app. Dismissed, it stays away until the app was filled and is empty again.

## Words

The same everywhere: Step by step · Start from a template · Paste from Claude · Copy prompt for Claude · Check · Continue ·
Start over · Open editor · Save · Starters · My templates · Add another.
