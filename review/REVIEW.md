# Review

Five sample screens, looked at on an iPhone 15 Pro (393 × 852) and an iPhone SE (375 × 667), dark and light, in Safari's engine and with made-up data. Scores: 0, 1 or 2 for each of the 15 checks in the brief.

Pictures: `after/<app>/` (final), `after/pair-*.png` (before and after), `after/edge/` (long names, crowded, extreme numbers), `after/empty/`, `motion/` (frames), `set-side-by-side.png` and `-light.png`.

## Final scores

| | Weekly Today | Ledger Today | Ledger workout | skilltree Next up | skilltree tree |
|---|---|---|---|---|---|
| 1 Hierarchy | 2 | 2 | 2 | 2 | 2 |
| 2 One primary action | 2 | 2 | 2 | 2 | 2 |
| 3 Alignment | 2 | 2 | 2 | 2 | 2 |
| 4 Spacing | 2 | 2 | 2 | 2 | 2 |
| 5 Typography | 2 | 2 | 2 | 2 | 2 |
| 6 Colour discipline | 2 | 2 | 2 | 2 | 2 |
| 7 Contrast | 2 | 2 | 2 | 2 | 2 |
| 8 Touch | 2 | 2 | 2 | 2 | 2 |
| 9 Numbers | 2 | 2 | 2 | 2 | 2 |
| 10 No AI look | 2 | 2 | 2 | 2 | 2 |
| 11 Set consistency | 2 | 2 | 2 | 2 | 2 |
| 12 Edge cases | 2 | **1** | 2 | 2 | 2 |
| 13 Light theme | 2 | 2 | 2 | 2 | 2 |
| 14 Motion | 2 | 2 | 2 | 2 | 2 |
| 15 Gut check | 2 | 2 | 2 | 2 | 2 |

The scores hold for both sizes and both themes. Where a size or theme is weaker, it is listed below.

**The one 1: the floating + on Ledger's Today.** With a long practice name it covers part of a chip ("25 min · 1,234 pages"), and during a workout it sits right above the "Resume workout" strip. Scrolling frees the chip. The clean answer is a + docked in the tab bar, but that changes navigation, which this run doesn't do. It is a decision in `CHECKPOINT.md`.

**What pictures can't prove.** They come from Windows, with Inter in place of SF Pro. The real font, the glass effect, the feel of the motion and the clock in the light theme's status bar need a look on an iPhone.

## Rounds

The problems were noted while looking. The scores for rounds 1 and 2 were filled in from those notes afterwards; only the items below 2 are listed.

### Round 1

| Screen | Below 2 | Problem | Fix |
|---|---|---|---|
| Weekly Today | 1, 2: 1 | The "unfinished" card was louder than the first task and looked like the main action | Quiet card, small button, title in the size of a row |
| Ledger Today | 4: 1 | The comma of 1,168 touched the line below | 4 px of air under every big number |
| Ledger workout | 8: 1 | The number fields were 44 pt outside but less inside | Fields 48 high |
| All | 8: 1 | Neighbours covered the edges of touch areas (chips, section buttons) | Groups no longer overlap what is next to them |
| All, light | 13: 1 | Orange looked brown | New light area colours, found by search and checked for colour blindness |
| Tree | 13: 1 | Labels had a visible halo in light | Softer halo in the colour of the page |
| Tree | 12: 1 | Counters from 10,000 showed "…"; lines ran through labels; the zoom buttons covered steps | "11.9k"; lines end under a label; a better opening position |
| Tree | 1: 1 | Open steps looked like dull buttons | Dark wells with a lit rim |

The light area colours, measured as the distance between the two closest of all 28 pairs: 5.6 before and 6.4 now for red-green colour blindness, 13.7 before and 15.0 now for normal vision. An area's name is always written next to its colour as well.

### Round 2

| Screen | Below 2 | Problem | Fix |
|---|---|---|---|
| Weekly Today | 8: 1 | The close button of the card lost 8 pt to the button below it | Both have their full 44 pt |
| Tree | 12: 1 | In a tall tree the zoom buttons still covered a label | The opening position is chosen among the reachable ones, and open steps always stay in view |
| Ledger Today, Next up | 5: 1 | A fifth text size each (icons at 20 px, "Level" at 11 px) | Moved to sizes already on the screen |
| All | 14: 1 | Sheets took 512 ms to settle; the design says 320 | Same curve and time in all three apps, 333 to 341 ms measured |

### Round 3

New pictures of everything the fixes touched. Nothing further found, apart from the + described above.

## Measured

`tools/audit.mjs` on all five screens, both sizes, both themes:

- **Text sizes:** at most four from the scale plus one big number. The tab bar's 11 px labels are not counted.
- **Contrast:** no text below AA. The lowest mark is a "✓" in the light tree at 3.1:1; marks need 3:1.
- **Accent:** the active tab, plus one kind of control per screen (the +, the ticks, or "jump to where I am"). Next up only uses it for the tab.
- **Touch areas:** 44 pt or more. The exceptions are elements partly under a floating bar or the edge of the drawing at that moment: two sets under the rest timer, one options button on the SE, a phase and a boss at the edge of the tree on the SE.

## Edge cases

| Case | Seen in | Result |
|---|---|---|
| Very long names | all five | Two lines, then "…". Headers cut to one line. "Donaudampfschifffahrtsgesellschaft" breaks inside the word |
| Empty day | Weekly, Ledger, skilltree | A short explanation and the next step |
| Crowded day, 17 tasks | Weekly | "10 h 30 too much" in the warning colour |
| Phase with many steps | tree | Four in a row, labels stay apart |
| Workout with 8 exercises | workout | Scrolls under the timer; the header stays |
| 1,234.5 kg, 11,999 of 12,000 and 0 | workout, Next up, tree, Ledger | Aligned, nothing cut off |
| Boss ready on the SE | tree | The boss and the open step are in view; the buttons cover part of a finished step |

## Motion

| Moment | What happens | Measured |
|---|---|---|
| Ticking a task (Weekly) | The task leaves, the ring and the count follow, "Done · Undo" fades in | row 25 ms, toast about 200 ms |
| Ticking a set (Ledger) | The next set opens, the rest timer rises | 174 ms |
| Opening a sheet | Comes up quickly and ends softly, the page dims | 333 to 341 ms |
| Finishing a step (tree) | Sparks, light travels to the next step, it lights up | 1.3 s |
| Clearing a boss | The crown draws itself, the text follows, one burst | under 1 s |
| New level | A small banner at the top | |

With "Reduce Motion", nothing moves: ticks and sheets are in place in the first frames, and only short fades remain. The tree shows the result without light, ring or sparks (`motion/unlock-reduced.png`).

Weekly's and Ledger's times were measured in Chromium. In WebKit on Windows the database answers a tap after 20 to 1,170 ms; the old versions do exactly the same there, so it isn't the design.

## Tests

| | Types, lint, build | Unit | Browser |
|---|---|---|---|
| Weekly | clean | 294 of 294 | none in the project |
| Ledger | clean | 182 of 182 | 19 of 19 |
| skilltree | clean | 311 of 311 | 23 of 23 |

Data and domain folders are unchanged in all three apps. One test was changed: skilltree's theme test compared the old background colours.

**One failure I couldn't explain.** skilltree's unit test "reworks a phase: finished steps are locked, finishing logs it once" failed once, while browser tests and screenshots ran at the same time. I hadn't kept its message. It passed in all nine full runs since, two of them under the same load, and in three runs on `main`. It is probably a timeout, but that isn't proven.
