# arsenal-ui

The design system shared by three personal apps: Weekly, skilltree and Ledger. Colours, type, spacing, icons and React components. It contains no app code and no data.

- `DESIGN.md`: principles, values and why they are what they are
- `INTERACTION.md`: gestures, movement, modes, leaving and coming back
- `CONCEPTS.md`: the design concepts to choose from (run 2)
- `npm run dev`: every token and component in every state, on http://localhost:5198 (`?theme=light`, `?app=ledger`)
- `npm run check`: types, lint, tests and the contrast of every colour pair

## Use it

```sh
npm i github:MasterAzaroth/arsenal-ui#v0.8.1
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

Weekly is on 0.8, skilltree on 0.5, Ledger on 0.4. A fix that all three need comes out as a patch of each line (0.8.1, 0.5.1 and 0.4.1 are the same change), so no app gets a new design along with it. The older two are tags without a branch: `git worktree add ../ui-0.4 v0.4.1` to continue one.

## Release

`npm run check && npm run build`, commit `dist/`, raise the version, tag it `vX.Y.Z`, push, and change the tag in the apps. `dist/` is in the repository on purpose: the apps download it as it is, without building anything.
