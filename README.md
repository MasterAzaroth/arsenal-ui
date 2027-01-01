# arsenal-ui

The design system shared by three personal apps: Weekly, skilltree and Ledger. Colours, type, spacing, icons and React components. It contains no app code and no data.

- `DESIGN.md`: principles, values and why they are what they are
- `INTERACTION.md`: gestures, movement, modes, leaving and coming back, a new version, backups, timers, the status bar
- `CONCEPTS.md`: the design concepts to choose from (run 2)
- `GUIDE.md`: guided flows for adding something step by step, from a template or from a text (`?view=flow` in the specimen)
- `npm run dev`: every token and component in every state, on http://localhost:5198 (`?theme=light`, `?app=ledger`)
- `npm run check`: types, lint, tests and the contrast of every colour pair

## Use it

```sh
npm i github:MasterAzaroth/arsenal-ui#v0.12.0
```

```css
@import "tailwindcss";
@import "arsenal-ui/theme.css";
```

```html
<html data-app="ledger">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
</head>
<body>
  <div class="ui-edge" aria-hidden="true"></div> <!-- first in the body: it tells iOS the colour of its status bar -->
```

`data-app` picks the accent. The theme follows the system, or `data-theme="dark"` / `"light"`. The theme switches Tailwind's own colours, text sizes, radii and shadows off, so only the names of the system exist: `bg-surface`, `text-secondary`, `text-footnote`, `rounded-group`.

On the iPhone Home Screen, use `--safe-t` and `--safe-b` for the room at the top and the bottom, and nothing else. Why: "Status bar" in `INTERACTION.md`. If an app sets a height on `html` or `body`, leave `min-height` alone: it is what docks the tab bar.

React 19 and Motion come from the app.

## Versions in use

All three apps are on 0.12.0, and stay on one version from now on: a change that one of them needs is released here and goes into all three, with pictures from before and after. The older tags stay, but nothing uses them any more.

What all three do the same way lives here too, as long as it needs no data: the life areas with their switches and the steps to match one's own areas to them (`areas.ts`), the screen for when something breaks, when a backup is due and what the reminder says (`backup.ts`), its line, the Backup section in Settings, the storage warning, the update prompt and the sentence about timers (only Ledger has any). The apps hand in dates and numbers and keep how a backup is made, stored and restored to themselves.

## Release

`npm run check && npm run build`, commit `dist/`, raise the version, tag it `vX.Y.Z`, push, and put the new tag into the apps with `npm i github:MasterAzaroth/arsenal-ui#vX.Y.Z`. Changing the tag in `package.json` by hand is not enough: the lock file keeps the old commit, and the app goes on with the old version. `dist/` is in the repository on purpose: the apps download it as it is, without building anything.
