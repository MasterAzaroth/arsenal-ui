# Arsenal design system

The look shared by Weekly, skilltree and Ledger. Values live in `src/tokens.ts`; everything else is generated from there or refers to it.

## Principles

1. **One thing leads.** Every screen has one number or one item you see first. If two things compete, one of them gets smaller, not louder.
2. **The accent answers two questions: where am I, and what do I tap.** The active tab and the main action. Never decoration, never data.
3. **Data is white.** Rings, bars and big numbers use the text colour. Colour in data means an area or a series, never "nice".
4. **Lines before boxes.** Rows share one surface and are divided by hairlines. One box per group, nothing boxed inside a box.
5. **One left edge.** Title, numbers, section labels and groups start 16 px from the side. Row text starts at one shared edge inside the group.
6. **Black is the space.** Depth comes from three greys and hairlines. No shadows, glass or gradients in dark mode.
7. **Numbers are set, not typed.** Digits of equal width, right-aligned in columns, with the unit smaller and in the second grey.
8. **Movement explains.** It shows what was pressed, where a sheet came from and where an item went. Only skilltree's tree may celebrate.
9. **It must work with one tired thumb.** 44 px at least, the main action at the bottom right, nothing covering content.

## Colour

All values are OKLCH. The greys carry a hint of violet (hue 290), so black, lilac and the accents belong together.

### Greys

| Token | Dark | Light | For |
|---|---|---|---|
| `bg` | `#000` | `0.97 0.003 290` | the page |
| `surface-1` (`bg-surface`) | `0.17 0.006 290` | `#fff` | groups, rows |
| `surface-2` | `0.21 0.007 290` | `#fff` | sheets, dialogs |
| `surface-3` | `0.25 0.008 290` | `0.94 0.004 290` | pressed and selected rows, inputs, quiet buttons |
| `hairline` / `-strong` | white 8 % / 14 % | black 8 % / 14 % | dividers, outlines |
| `text-primary` | `0.96 0.004 290` | `0.18 0.01 290` | text, data |
| `text-secondary` | `0.76 0.01 290` | `0.43 0.01 290` | explanations, units, section labels |
| `text-tertiary` | `0.64 0.01 290` | `0.52 0.01 290` | inactive tabs, placeholders, axes |

### Accents

| | Hue | On dark | On light |
|---|---|---|---|
| Arsenal lilac | 300 | `0.80 0.10` | |
| Weekly periwinkle | 265 | `0.80 0.10` | |
| skilltree orchid | 340 | `0.80 0.10` | |
| Ledger mint | 165 | `0.80 0.10` | |

Each has five roles: **fill** (pastel in both themes, for the main button), **on** (`0.20 0.03`, text on the fill), **ink** (text and icons; `0.49 0.14` on light), **mark** (lines and dots without text; `0.60 0.14` on light) and **tint** (14 % on dark, 12 % on light). In the apps the right one is picked by the class: `bg-accent` is the fill, `text-accent` the ink, `border-accent` and `stroke-accent` the mark.

Lilac is only for the set itself: focus rings, the dot in the icons, the wordmark.

### Changes from the starting values, and why

| Starting value | Now | Reason |
|---|---|---|
| dark `text-tertiary` L 0.55 | 0.64 | 3.3 to 4.3 contrast failed AA on every grey. 0.64 gives 4.75 on the worst one. |
| dark `text-secondary` L 0.72 | 0.76 | Keeps a visible step to the brighter third grey. |
| light `text-tertiary` L 0.60 | 0.52 | 3.3 to 4.0 failed AA. Now 4.6. |
| light `text-secondary` L 0.45 | 0.43 | Same reason: keeps the step. |
| orchid hue 330 | 340 | Next to lilac the two read almost the same (ΔE 10, and 4 to 6 for colour-blind eyes). At 340 it is 13, and 7 to 10. Further would run into the pink area colour. |
| accent ink L 0.50 | 0.49 | Mint missed AA on tinted backgrounds (4.4). |
| new role `mark` | | On white, a pastel ring has a contrast below 2 and disappears; the ink is so dark that it stops looking like the accent. The mark sits between, above 3. |
| area colours, all L 0.78, C 0.09 | lightness varies from 0.70 to 0.88, C 0.10 | Eight equally light hues collapse for red-green colour blindness: orange and yellow differ by ΔE 0.2. Varying the lightness brings the closest pair to 6. Light has its own set, each with its own strength: the closest of all 28 pairs is 6.4 for red-green colour blindness and 15 for everyone else, and orange reads as orange instead of brown. An area is never shown by colour alone, its name is always there. |

Weekly periwinkle and lilac stay close for colour-blind eyes (ΔE 2). That is fine, because lilac never carries meaning: it marks the focus ring and the icon's dot.

### Contrast

Checked by `npm run contrast` for every pair that can meet, against the worst surface. Text needs 4.5, marks without text 3.

<!-- contrast:start -->

| Theme | Pair | Needs | Worst case | |
|---|---|---|---|---|
| dark | text-primary | 4.5 | 14.3 on surface-3 | pass |
| dark | text-secondary | 4.5 | 7.5 on surface-3 | pass |
| dark | text-tertiary | 4.5 | 4.8 on surface-3 | pass |
| dark | success | 4.5 | 8.3 on surface-3 | pass |
| dark | warning | 4.5 | 7.9 on surface-3 | pass |
| dark | danger | 4.5 | 7.7 on surface-3 | pass |
| dark | success on its tint | 4.5 | 7.8 on surface-1 | pass |
| dark | warning on its tint | 4.5 | 7.4 on surface-1 | pass |
| dark | danger on its tint | 4.5 | 7.2 on surface-1 | pass |
| dark | lilac ink | 4.5 | 8.3 on surface-3 | pass |
| dark | lilac ink on its tint | 4.5 | 7.7 on surface-1 | pass |
| dark | text on lilac fill | 4.5 | 9.4 on fill | pass |
| dark | lilac mark | 3 | 8.3 on surface-3 | pass |
| dark | weekly ink | 4.5 | 8.5 on surface-3 | pass |
| dark | weekly ink on its tint | 4.5 | 7.9 on surface-1 | pass |
| dark | text on weekly fill | 4.5 | 9.6 on fill | pass |
| dark | weekly mark | 3 | 8.5 on surface-3 | pass |
| dark | skilltree ink | 4.5 | 8.2 on surface-3 | pass |
| dark | skilltree ink on its tint | 4.5 | 7.6 on surface-1 | pass |
| dark | text on skilltree fill | 4.5 | 9.3 on fill | pass |
| dark | skilltree mark | 3 | 8.2 on surface-3 | pass |
| dark | ledger ink | 4.5 | 8.9 on surface-3 | pass |
| dark | ledger ink on its tint | 4.5 | 8.2 on surface-1 | pass |
| dark | text on ledger fill | 4.5 | 10.0 on fill | pass |
| dark | ledger mark | 3 | 8.9 on surface-3 | pass |
| dark | black title in a block | 4.5 | 6.2 on colour 9 | pass |
| dark | title in a block that is over | 4.5 | 6.4 on colour 4 | pass |
| dark | name of a busy time | 4.5 | 7.4 on track | pass |
| dark | area red (dots, rings) | 3 | 6.4 on surface-2 | pass |
| dark | area orange (dots, rings) | 3 | 7.8 on surface-2 | pass |
| dark | area yellow (dots, rings) | 3 | 12.2 on surface-2 | pass |
| dark | area green (dots, rings) | 3 | 12.8 on surface-2 | pass |
| dark | area teal (dots, rings) | 3 | 7.0 on surface-2 | pass |
| dark | area blue (dots, rings) | 3 | 12.4 on surface-2 | pass |
| dark | area violet (dots, rings) | 3 | 6.4 on surface-2 | pass |
| dark | area pink (dots, rings) | 3 | 9.4 on surface-2 | pass |
| light | text-primary | 4.5 | 15.8 on surface-3 | pass |
| light | text-secondary | 4.5 | 6.8 on surface-3 | pass |
| light | text-tertiary | 4.5 | 4.6 on surface-3 | pass |
| light | success | 4.5 | 4.7 on surface-3 | pass |
| light | warning | 4.5 | 5.1 on surface-3 | pass |
| light | danger | 4.5 | 5.4 on surface-3 | pass |
| light | success on its tint | 4.5 | 4.5 on bg | pass |
| light | warning on its tint | 4.5 | 4.8 on bg | pass |
| light | danger on its tint | 4.5 | 5.1 on bg | pass |
| light | lilac ink | 4.5 | 5.6 on surface-3 | pass |
| light | lilac ink on its tint | 4.5 | 5.4 on bg | pass |
| light | text on lilac fill | 4.5 | 9.4 on fill | pass |
| light | lilac mark | 3 | 3.5 on surface-3 | pass |
| light | weekly ink | 4.5 | 5.4 on surface-3 | pass |
| light | weekly ink on its tint | 4.5 | 5.1 on bg | pass |
| light | text on weekly fill | 4.5 | 9.6 on fill | pass |
| light | weekly mark | 3 | 3.4 on surface-3 | pass |
| light | skilltree ink | 4.5 | 5.7 on surface-3 | pass |
| light | skilltree ink on its tint | 4.5 | 5.4 on bg | pass |
| light | text on skilltree fill | 4.5 | 9.3 on fill | pass |
| light | skilltree mark | 3 | 3.6 on surface-3 | pass |
| light | ledger ink | 4.5 | 4.8 on surface-3 | pass |
| light | ledger ink on its tint | 4.5 | 4.5 on bg | pass |
| light | text on ledger fill | 4.5 | 10.0 on fill | pass |
| light | ledger mark | 3 | 3.1 on surface-3 | pass |
| light | white title in a block | 4.5 | 5.5 on colour 1 | pass |
| light | black title in a block | 4.5 | 4.6 on colour 5 | pass |
| light | title in a block that is over | 4.5 | 8.6 on colour 8 | pass |
| light | name of a busy time | 4.5 | 6.2 on track | pass |
| light | area red (dots, rings) | 3 | 3.7 on bg | pass |
| light | area orange (dots, rings) | 3 | 5.1 on bg | pass |
| light | area yellow (dots, rings) | 3 | 3.1 on bg | pass |
| light | area green (dots, rings) | 3 | 5.1 on bg | pass |
| light | area teal (dots, rings) | 3 | 3.1 on bg | pass |
| light | area blue (dots, rings) | 3 | 6.3 on bg | pass |
| light | area violet (dots, rings) | 3 | 3.2 on bg | pass |
| light | area pink (dots, rings) | 3 | 7.5 on bg | pass |

<!-- contrast:end -->

## Type

The system font, so SF Pro on iPhone. No web fonts.

| Style | Size / line | Weight | For |
|---|---|---|---|
| `large-title` | 34 / 41 | 700 | screen titles |
| `title1` | 28 / 34 | 700 | rare: step titles in flows |
| `title2` | 22 / 28 | 600 | numbers in a row of stats |
| `title3` | 20 / 25 | 600 | sheet titles, stepper values |
| `headline` | 17 / 22 | 600 | the one strong row, buttons |
| `body` | 17 / 22 | 400 | rows |
| `callout` | 16 / 21 | 400 | long text |
| `subhead` | 15 / 20 | 400 | chips, segments, small buttons |
| `footnote` | 13 / 18 | 400, labels 600 | second lines, section labels |
| `caption1` | 12 / 16 | 400 | dense tables |
| `caption2` | 11 / 13 | 400 | tab labels, chart axes |
| `display-l`, `display-m` | 64 / 68, 48 / 52 | 600 | the number that leads |

At most four of these per screen, plus one display number. The typical screen uses 34, 17, 13 and 11.

## Space, shape, motion

- **Distances:** 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Side margin 16, 32 between sections, 8 from a label to its group.
- **Rows:** 52 with one line, 64 with two. Divider lines start at the text, not at the edge.
- **Radii:** 8 chip, 12 button and input, 14 group, 22 sheet, round for small marks.
- **Hairlines:** 0.5 px on sharp screens, 1 px elsewhere.
- **Motion:** 120 ms for pressing and switching, 200 ms for changes, 320 ms for sheets. Quick start and soft end when something enters, the reverse when it leaves. Things that follow the finger settle with one spring that never overshoots. With "Reduce Motion" nothing moves; only short fades remain.
- **Pressed:** buttons and chips dim to 70 % and shrink to 98 %. Rows only take the third surface: a full-width row that shrinks would tear the group apart.

## Icons

Lucide, stroke 1.75 at 24 px, in 16, 20 and 24. At 16 px the stroke is 2 so it doesn't get thin. Names describe the meaning (`add`, `timeline`), not the picture. Emoji are content: people may choose one for an area, the interface never uses one.

## App icons

`app-icons/<app>/`, drawn by `npm run icons`. True black, one glyph in the app's pastel, built on the same three-by-three grid. **The top right corner always belongs to the lilac dot**, and it means something in each: in Weekly it is today, in skilltree the node just unlocked, in Ledger the record. That dot is the only thing the icons share with the wordmark ("Weekly · part of Arsenal"), which appears in Settings and nowhere else.

## Components

Every state is on the specimen page (`npm run dev`); the map and the panel that is pulled up over it have their own, `?view=map`.

| Group | Component | States |
|---|---|---|
| Navigation | `LargeHeader` | large, collapsed, with back, inline, long title |
| | `TabBar`, `Tab` | active, inactive, pressed, with a docked action |
| | `FloatingAction` | pressed, focus |
| | `Toolbar` | |
| | `Dock` | with a segmented control, arrows, words |
| Lists | `Section`, `Group` | with label, action and footer |
| | `Row` | one or two lines, value, chevron, icon, dot, check, strong, pressed, selected, disabled, long text |
| | `SwipeRow` | closed, open, danger, accent |
| Controls | `Button` | primary, secondary, plain, quiet, destructive; M and L; pressed, focus, disabled, loading |
| | `IconButton` | plain, soft, filled; pressed, focus, disabled |
| | `Segmented`, `Chip`, `ChipRow` | selected, pressed, focus, disabled |
| | `Toggle`, `Check` | on, off, pressed, focus, disabled, area colour |
| | `Stepper` | with unit, at its limit, typing, holding |
| | `TextField`, `NumberField`, `SearchField` | empty, filled, focus, error, disabled, with unit |
| Layers | `Sheet` | medium, large, dragged |
| | `ActionSheet`, `ConfirmDialog`, `ToastHost` | with destructive action, with Undo |
| | `PullUp` | closed, half, whole, dragged |
| Map | `useCamera` | dragged, pinched, rolling, flying, at its edge |
| Data | `BigNumber`, `Stat` | three sizes, with unit and detail |
| | `Ring`, `Progress` | empty, part, full, over the goal, several rings |
| | `Sparkline`, `LineChart`, `BarChart` | latest value labelled, value under the finger, goal line |
| Time | `DayLine`, `DayHours` | planned, past, busy, several short ones, side by side, tapped; slim, tall, with every name |
| | `NowMark` | across and down, with its time |
| | `LineKey` | every code of a line and its area colours |
| | `Peek`, `PeekItem` | one, several, more than fit, above and below, dragged out of |
| Areas | `LifeAreaList` | on, off, with what uses it |
| | `MatchAreas` | a question, the same name suggested, chosen, what will move, nothing to do |
| | `MoveTo` | with areas, with none left |
| | `AreaMark` | a life area, one of my own |
| Forms | `More` | closed with a hint, open |
| Feedback | `EmptyState`, `InlineError`, `Banner` | neutral, warning, danger |
| | `CrashScreen`, `CrashBoundary` | saving, saved, saved without a part, failed |
| Brand | `Wordmark` | |

**The + floats, and only on Today.** It is 56 px, in the accent, 16 px from the right edge and above the tab bar. A 4 px ring in the page colour cuts it out of the rows behind it, so it needs no shadow in the dark. Lists end far enough down that the last row can always be scrolled clear of it. `TabBar` can also dock an action at its right end. That is the better place once every tab has a +, because today the tabs would jump sideways when Today opens.

## Life areas

One list for all three apps (`LIFE_AREAS`). The key is stored and never changes. The name, the colour and the icon come from here.

| Key | Name | Colour |
|---|---|---|
| `body` | Body | orange |
| `mind` | Mind | violet |
| `creative` | Creative | pink |
| `people` | People | teal |
| `home` | Home | blue |
| `craft` | Craft | red |
| `money` | Money | yellow |
| `nature` | Nature | green |

Eight areas, eight colours, so two life areas never look alike. All 28 pairs were measured when the colours were made (see the table above). An area of one's own can take any of the eight, so it may share one. That is why its name always stands beside it.

## Time as shapes

`DayLine` draws a day from getting up to going to bed. A block is as wide as the task is long, so what stays empty is the free time, and it's the same free time the numbers say. Several days on one `dayScale` can be read against each other, because every hour stands at the same place. Someone who is up until two has the end of one night and the day on the same line, with the hours asleep folded.

**Four codes, and no more.** Each has one meaning, and `LineKey` shows all of them the way they are drawn.

| What you see | What it means |
|---|---|
| a colour | a task of that area |
| nothing | free time |
| a quiet hatch, with its name | a busy time |
| faded | over |

Now is a needle, not a code: a dot, a 2 px line in the app's accent and the time beside it. `NowMark` goes through whatever shows time, across or down. It means nothing else, and nothing else looks like it. A ring stands around a block only while it was just tapped, or while something carried would land there. Too much is said in words, never drawn.

- **Hours.** Marks every three hours on a slim line, every hour on a tall one. The labels are 11 px and tertiary. Both ends are always labelled, unless the time of now stands there. Labels never touch: when it gets tight, every second or third is written.
- **Names.** A title stands in its block when it fits, cut only between two words. If what is left would say nothing ("Try…"), the block stays plain. With `names` every task has its whole name, in its block or beside it, and the line grows as tall as it needs.
- **Next to a list, no words.** Where the same day also stands below its line as a list, the names belong there and nowhere else: `words={false}` leaves only the colours, `gathered={false}` draws every block by itself. A `LineKey` in between says what the colours of this line mean, and nothing it doesn't show. What is tapped in the line lights up in the list, and the other way round.
- **Several lines below each other.** 8 px from the words of a day to its line, at least 20 px to the next day, so it's clear at a glance which words belong to which line. The hours above them have a band of their own with a hairline, 16 px away from any control.
- **Short ones.** Blocks that are too narrow to tell apart become one with a number, "+3", and small strips of their colours below it.
- **Fingers.** Whatever is drawn, the place to tap is at least 44 px. Between two places the nearer block wins. `onPick` says which tasks were meant and where they stand, and `Peek` shows them right there.
- **Words first.** Beside a line stands what it shows, in words: how many, how much time is free, what comes next. The line itself is a picture for screen readers, so the row or button around it says the same.

## Numbers in text

`Amount` takes a sentence like "1 h 30" or "80 kg × 6" and shows the digits in full and everything between them smaller and quieter. Big numbers use `BigNumber`. The line under a size L number keeps 4 px of air, or the comma of 1,168 touches it.

## The game layer (skilltree only)

True black, and light that comes from the steps themselves. It appears in four places and nowhere else: on the tree, when something unlocks, when a boss is cleared, and at a new level.

- **States by light.** Locked: grey, dotted line. Open: a dark well with a lit rim. Done: a lit orb with a glow that grows with its rank. A walked path is a trail of light.
- **Two colours.** The area's colour is the light of the tree. Orchid is the event: the travelling light, the ring, the sparks, the frame of a boss that is ready, the dots around rank S.
- **It ends.** Every effect runs once or a few times and stops, so the phone can rest. One moment: sparks (0.7 s), light along the path (0.9 s), then the next step lights up.
- **It explains.** Light travels from the finished step to the ones it opened. Nothing moves without a reason.
- **Reduced motion** removes trails, rings and sparks. States and results stay.
- **Light theme.** The same shapes with a soft tint instead of a glow, and no stars.

## Checks

`npm run contrast` tests every colour pair. `tools/audit.mjs` measures the real apps: text sizes, contrast, touch areas, left edges, where the accent is used. `tools/motion.mjs` films a tick, a set and a sheet and measures how long they take. `tools/shoot.mjs` and `tools/moments.mjs` take the pictures, in Safari's engine and with made-up data. `review/REVIEW.md` has the scores.

## Never

Tailwind's default colours. A box in a box. Shadows on dark. Gradients, glass and glow outside skilltree's tree. More than four text sizes. Bold as decoration. The accent on more than two kinds of things. Emoji as icons. Mixed icon sets. Centred text in lists and empty states. Off-scale distances and 1 to 3 px offsets. Targets under 44 px. Walls of equal rows. White text on black at full strength. Grey text below AA. Moving things that don't explain anything. Numbers with uneven digits, and units as loud as their values.

## Weekly's Today: three directions

Built with the real components and the same made-up day. Pictures in `review/directions/`.

- **A, the list.** One line of facts, the area filter, then tasks.
- **B, one number and the list.** The free hours lead, the day's ring stands opposite, then "Next" and the rest.
- **C, the day as a line.** Times on the left, no boxes, a line where now is.

| | A | B | C |
|---|---|---|---|
| 1 Hierarchy | 1: the title leads, then nothing | 2 | 1: the now line leads, but the free time is lost |
| 2 One main action | 2 | 2 | 2 |
| 3 Alignment | 2 | 2 | 1: a times column that is empty for half the tasks |
| 4 Spacing | 2 | 2 | 1 |
| 5 Typography | 2 | 2 | 2 |
| 6 Colour | 2 | 2 | 1: the now line is a third use of the accent |
| 9 Numbers | 1: they hide in a sentence | 2 | 2 |
| 10 No template look | 1: any to-do app | 2 | 2 |
| 11 Fits the set | 1 | 2: Ledger and skilltree can open the same way | 0: neither has a timeline |
| 12 Edge cases | 2 | 2 | 1: tasks without a time float |
| 15 Gut | 1 | 2 | 1 |
| **Sum of 22** | **17** | **22** | **14** |

**Picked: B.** It answers the first question of the day, how much room is left, before the list starts. The same opening works for Ledger (energy and training) and skilltree (level), which makes the three feel like one family. C is the more unusual picture, but Weekly already has a timeline view for tasks with times, and C would show it twice. From C it keeps the quiet look of finished tasks.

One variation was tried on B: ring in the accent with a grey +, or ring in white with the + in the accent (`b-accent-ring-dark.png`). The second makes the main action obvious and became principles 2 and 3.
