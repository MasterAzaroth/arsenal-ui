# Audit before the redesign

What the three apps looked like on 29 December 2026, before anything changed. Weekly at `main` (5b48d72), skilltree at `main` (79c13d4), Ledger at `main` (60b5171).

132 pictures are in `review/before/<app>/`, named `<screen>-<device>-<theme>.png`. `pro` is the iPhone 15 Pro (393×852 at 3×), `se` the iPhone SE (375×667 at 2×). They were taken in WebKit with made-up data by `tools/shoot.mjs`. SF Pro only exists on Apple devices, so Inter stands in for it in every picture, before and after.

## In one paragraph

Weekly and Ledger are the same app in two costumes: identical greys, identical violet, identical cards. skilltree is a different product: bluer black, no accent at all, other radii, other margins, other icons. Within each app the main weakness is the same: **everything sits in a bordered rounded box, often inside another one**, so nothing leads. The violet marks six or seven kinds of things per screen, so it no longer means anything. The numbers, which are what these apps are for, are set in the same 14 px semibold as the labels around them.

## Drift map

Counted from the source with a script (class names in TSX, without tests).

### Colour

| Role | Weekly | Ledger | skilltree |
|---|---|---|---|
| Background, dark | `#111116` | `#111116` | `#0a0b0f` |
| Surface, dark | `#1a1a21` | `#1a1a21` | `#13151c` |
| Second surface, dark | `#23232c` | `#23232c` | `#1d2029` |
| Line, dark | `#2d2d38` solid | `#2d2d38` solid | 9 % white |
| Text, second, third, dark | `#f2f2f7` `#9a9aab` `#5f5f70` | same | `#f1f2f6` `#a7acbb` `#8389a0` |
| Background, light | `#f6f6f9` | `#f6f6f9` | `#f4f5f8` |
| Accent | `#7c6cff` / `#6656f0` | same | none: near-white, or near-black in light |
| Good | `#56cca0` | `#56cca0` | none, uses the area colour |
| Warn, danger, dark | `#ef8a5a` `#ef5a5a` | same | `#fbbf24` `#ff7b7b` |
| Area colours | 10 sample hex values, free choice | 8 tokens | 8 tokens, same as Ledger |
| Colours only one app has | | protein, carbs, fat | gold, glow strength |

`white` is written directly in 42 places in Weekly and 14 in Ledger, almost always as text on the accent.

### Type

| | Weekly | Ledger | skilltree |
|---|---|---|---|
| Different font sizes | 19 | 11 | 15 |
| Most used | 14 px ×192, 12 px ×116, 11 px ×26, 10 px ×14 | 14 px ×79, 12 px ×45 | 14 px ×53, 15 px ×31, 17 px ×12 |
| Smallest | 9 px | 11 px | 11 px |
| Screen title | 30 px bold | 30 px bold | 28 px bold |
| Section label | 12 px capitals, spaced | 12 px capitals, spaced | 15 px sentence case |
| Weights | 4 (semibold ×172) | 3 (semibold ×56) | 4 (semibold ×54) |

### Spacing and shape

| | Weekly | Ledger | skilltree |
|---|---|---|---|
| Side margin | 20 | 20 | 16 |
| Spacing steps in use | 18 | 16 | 15 |
| Off the new scale (2, 6, 10, 14 px…) | 138 uses | 16 uses | 47 uses |
| Card radius | 16 and 24 | 16 and 24 | 20 |
| Control radius | 12 and 16 | 16 | 12 |
| Sheet radius | 24 | 24 | 26 |
| Radii in use | 15 | 5 | 7 |
| Shadows | 3 kinds, plus a violet glow under the + button | same | 2 kinds, plus glow |
| Gap between cards | 8 | 8 | 8, or joined with lines in the list |

### Icons, motion, controls

| | Weekly | Ledger | skilltree |
|---|---|---|---|
| Icon set | hand-drawn, stroke 2 | hand-drawn, stroke 2 | hand-drawn, stroke 1.8 |
| Tab bar | own paths, 11 px, see-through blur | shared set, 11 px, see-through blur | shared set, 11 px, solid, 50 px high |
| Settings icon | gear | gear | sliders |
| Emoji as interface marks | 🎉 👋 😵 | 🍽️ 🍱 | none |
| Pressed state | surface change in 8 places, nothing elsewhere | 60 % opacity in 9 places | 60 or 70 % opacity in 18 places |
| Durations | 8 different | 6 different | 9 different |
| Springs | 4 different | 4 different | 4 different |
| Segmented control, selected | violet fill | violet fill | darker fill |
| Sheet | Motion, drag to close | Motion, drag to close | `<dialog>`, close button |

### Contrast that fails WCAG AA (4.5 for text)

| Pair | Ratio |
|---|---|
| Third text on background, light (Weekly, Ledger) | **2.2** |
| Third text on surface, light (Weekly, Ledger) | **2.4** |
| Third text on surface, dark (Weekly, Ledger) | **2.8** |
| White on the accent, dark (every main button) | **3.9** |
| White tick on green, dark | **2.0** (needs 3) |

Third text is what the section labels, set numbers and tab labels use, so this is most of the small text in two apps. skilltree passes everywhere.

## The 15 biggest problems, worst first

1. **Cards in cards.** Ledger Today, Food and the workout put bordered boxes inside bordered boxes, down to three levels (exercise → set → stepper). The box edges are the loudest thing on the screen. `ledger/today-pro-dark`, `ledger/workout-pro-dark`, `ledger/food-pro-dark`
2. **The accent is everywhere.** Weekly Today uses violet for the ring, the view switch, the filter chip, the "Up next" border, the + button and the tab. On the backlog it also marks every row's button. If everything is violet, nothing is. `weekly/today-pro-dark`, `weekly/library-pro-dark`, `weekly/shutdown-pro-dark`
3. **The numbers whisper.** The free hours, tasks left, body weight, rest time and sets are the reason to open these apps, and most are 14 px semibold like the labels next to them. Only skilltree's level and Weekly's stats lead with a number. `weekly/today-pro-dark`, `ledger/today-pro-dark`
4. **Not one family.** Next to each other, skilltree reads as another maker's app: other black, no accent, title almost 20 px higher, other section labels, other tab bar, other switch. Weekly and Ledger can't be told apart at all. `weekly/today`, `skilltree/next-up`, `ledger/today`
5. **Walls of equal rows.** Every task, routine, food and workout is its own floating box with the same size, weight and gap. Nothing says where to look. `weekly/routines-pro-dark`, `ledger/workouts-pro-dark`, `ledger/food-sheet-pro-dark`
6. **The + button covers content.** The floating button sits on "Weigh in" in Ledger and on the last visible task in Weekly, with a violet glow as shadow. `ledger/today-pro-dark`, `ledger/today-se-dark`
7. **Unreadable small text in light mode.** Section labels and set numbers at 2.2 to 2.4 contrast, some at 9 to 11 px. `weekly/today-pro-light`, `ledger/workout-pro-light`
8. **The steppers are too small for a gym.** Inside three nested boxes there are 53 px left for the weight and its unit. On the iPhone SE the unit runs into the number, so "80 kg" is cut to "8C kg". `ledger/workout-se-dark`
9. **Header clutter.** Above Weekly's first task there are a ring, a sentence, three tiny goal counters, a view switch and a row of filters: five things of equal weight in 170 px. Stats stacks two violet segmented controls and a week switcher. `weekly/today-pro-dark`, `weekly/stats-pro-dark`
10. **Emoji as icons.** Areas, activities and foods show emoji in chips, rows and tiles, with other weights and colours than the line icons beside them. Every food gets the same plate. `ledger/today-pro-dark`, `weekly/routines-pro-dark`
11. **Text shows through the tab bar.** The bar is a slightly transparent blur, so half-hidden task titles collide with the tab labels. `weekly/plan-pro-dark`, `ledger/food-pro-dark`, `weekly/settings-pro-light`
12. **Ragged left edges.** Section labels start 4 px right of the cards, card content 14 px further in, set content again elsewhere. On the workout there are six different left edges. `ledger/workout-pro-dark`, `weekly/today-pro-dark`
13. **The tree's glow has one volume.** Finished nodes, bosses and area colours all glow equally, labels overlap the lines, and in light mode the glow turns into a dirty smudge. The game layer should build up to something. `skilltree/tree-pro-dark`, `skilltree/tree-pro-light`
14. **Main actions look alike, or are missing.** Ledger's workouts list has four filled violet buttons at once. Weekly's Today has none except a floating plus. `ledger/workouts-pro-dark`, `weekly/today-pro-dark`
15. **Generic empty states.** A dashed box with centred text in Weekly and Ledger, a centred paragraph in skilltree, and nothing at all on Weekly's search. `ledger/body-pro-dark`, `skilltree/goals-pro-dark`, `weekly/search-pro-dark`

## What already works and stays

- The structure: tab bars, large titles, sheets from below, swipe actions.
- skilltree's coloured nodes on black, the hexagon for bosses, and its readable text greys.
- Weekly's big "57 %" and skilltree's big level: the only screens with a clear lead.
- The words. Labels and empty states are friendly and exact, so the redesign leaves the copy alone.
