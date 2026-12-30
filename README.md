# arsenal-ui

The design system shared by three personal apps: Weekly, skilltree and Ledger. Colours, type, spacing, icons and React components. It contains no app code and no data.

- `DESIGN.md`: principles, values and why they are what they are
- `INTERACTION.md`: gestures, movement, modes, leaving and coming back
- `CONCEPTS.md`: the design concepts to choose from (run 2)
- `npm run dev`: every token and component in every state, on http://localhost:5198 (`?theme=light`, `?app=ledger`)
- `npm run check`: types, lint, tests and the contrast of every colour pair

## Use it

```sh
npm i github:MasterAzaroth/arsenal-ui#v0.6.0
```

```css
@import "tailwindcss";
@import "arsenal-ui/theme.css";
```

```html
<html data-app="ledger">
```

`data-app` picks the accent. The theme follows the system, or `data-theme="dark"` / `"light"`. The theme switches Tailwind's own colours, text sizes, radii and shadows off, so only the names of the system exist: `bg-surface`, `text-secondary`, `text-footnote`, `rounded-group`.

React 19 and Motion come from the app.

## Release

`npm run check && npm run build`, commit `dist/`, raise the version, tag it `vX.Y.Z`, push, and change the tag in the apps. `dist/` is in the repository on purpose: the apps download it as it is, without building anything.
