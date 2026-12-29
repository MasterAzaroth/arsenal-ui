# Review of the concepts (run 2)

Nine main screens and four modes, looked at in Safari's engine on an iPhone 15 Pro (393 × 852) and an iPhone SE (375 × 667), dark and light, with made-up data. Movements were filmed in slow motion, 5 to 6 frames each. Scores: 0, 1 or 2 for the 15 checks of run 1 and the 10 new ones.

Pictures: [`run2/`](run2), movements: [`run2/films/`](run2/films).

## Final scores

| | Weekly 1 Flow | 2 Dial | 3 Cards | skilltree 1 Flow | 2 Tree | 3 Pages | Ledger 1 Flow | 2 Panel | 3 Pages |
|---|---|---|---|---|---|---|---|---|---|
| 1 Hierarchy | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 2 One primary action | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 3 Alignment | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 4 Spacing | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 5 Typography | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 6 Colour discipline | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 7 Contrast | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 8 Touch | 2 | 2 | 2 | 2 | **1** | 2 | 2 | 2 | 2 |
| 9 Numbers | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 10 No AI look | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 11 Set consistency | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 12 Edge cases | 2 | **1** | 2 | 2 | **1** | 2 | 2 | 2 | 2 |
| 13 Light theme | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 14 Motion | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 15 Gut check (look) | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 16 "Now" clarity | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 17 Composition | 2 | 2 | 2 | **1** | 2 | 2 | 2 | 2 | 2 |
| 19 Flow economy | 2 | 2 | **1** | 2 | 2 | 2 | 2 | 2 | 2 |
| 20 Spatial continuity | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 21 Thumb reach | 2 | 2 | 2 | **1** | 2 | 2 | 2 | 2 | 2 |
| 23 Gesture consistency | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 24 Set coherence | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 25 Gut check | 2 | 2 | **1** | **1** | 2 | 2 | 2 | 2 | **1** |

| | Practice | Workout | Plan my week | Timer |
|---|---|---|---|---|
| 1 to 17 (without 8) | 2 | 2 | 2 | 2 |
| 8 Touch | 2 | 2 | 2 | 2 |
| 18 Immersion | 2 | 2 | 2 | 2 |
| 19 Flow economy | 2 | 2 | 2 | 2 |
| 20 Spatial continuity | 2 | 2 | 2 | 2 |
| 21 Thumb reach | 2 | 2 | 2 | 2 |
| 22 Resume | **1** | **1** | **1** | **1** |
| 23 to 25 | 2 | 2 | 2 | 2 |

18 and 22 are about modes, so the main screens have no score there.

## Why something is a 1

- **22 Resume, all modes.** Leaving a mode and coming back restores everything: step, set, exercise, count, note, running clock, pause. That was tested by driving it. Closing the app forgets it, because the brief wants the demo data in memory only. In the real apps Weekly's timer and planning step and Ledger's workout and timers are already in the database. skilltree needs a small addition.
- **Tree, 8.** On the small phone two buds can be closer than 44 px. The nearest one gets the tap, and the card shows which it was before anything happens.
- **Tree, 12.** The three branches are drawn by hand. skilltree allows up to 10 active skills. The real screen needs a layout that works them out, tried with 1 to 10 skills.
- **Dial, 12.** With more than about ten tasks the arcs touch, and two at the same time cover each other.
- **Cards, 19.** Ticking off the third task of the day means two swipes first, where the list takes one tap.
- **skilltree Flow, 17 and 25.** It is clear, but it's the one most like a list again: a card and two groups of rows. The shape of a tree is what the app has and this screen doesn't use.
- **skilltree Flow, 21.** The hero sits at the top, so its buttons end a third of the way down and need a stretch with one hand. In Weekly and Ledger they are around the middle.
- **Cards, 25.** Pleasant for an evening of small things. After a few days I'd miss seeing the day.
- **Ledger Pages, 25.** Each page is good. Together they feel like four small apps, and Today no longer says how the day is going.

**What pictures can't prove:** the feel of the movements under a real finger, SF Pro (Inter stands in for it here), the status bar on a real phone, and whether the screen really stays on during a workout.

## Rounds

### Round 1

| Where | Below 2 | Problem | Fix |
|---|---|---|---|
| All modes | 14, 20: 1 | A dark gap at 80 to 100 ms while the card grew | The two fades overlap |
| Timer, dark | 1: 1 | The rising background was invisible | A stronger tone, `--wash` |
| Practice | 17, 25: 1 | A title, some text and an empty half page | The step's own light fills the middle. With a counter it's a ring around the number |
| Ledger Panel | 4: 0 | The ring lay on the buttons | The food field takes the height it needs |
| Ledger Panel | 23: 1 | Hold had no visible twin | ⋯ on every field |
| Workout | 21: 1 | "1 of 4" opened the overview from the top right corner | A button at the bottom left, beside the dots |
| Workout | 18: 1 | The question about open sets lay on the overview, a sheet on a sheet | The overview closes first |
| Weekly Dial, Plan | 4: 1 | The pill touched the date, a title was squeezed, the message covered the main button | Moved, given room |

### Round 2

| Where | Below 2 | Problem | Fix |
|---|---|---|---|
| Ledger, start of a workout | 20: 0 | The page behind rearranged at once, so the workout grew out of the wrong place | It rearranges only when it can't be seen any more |
| Weekly Flow, Plan, skilltree | 14: 1 | Old and new words were readable on top of each other for 100 ms | The old ones leave first |
| Ledger Panel, small phone | 4: 0 | Curve on the number, button on the word | On small phones the pictures go first, never words or numbers |
| Ledger body page, small phone | 4: 1 | The photo button was cut off | A lower curve |
| skilltree Pages, small phone | 8: 1 | Rows only 25 to 33 px high | Names alternate sides, so each has twice the height |
| skilltree, after a step | 16, 20: 1 | Next up went back to an older step instead of what had just opened | What opened comes first and says "just opened" |

### Round 3

| Where | Below 2 | Problem | Fix |
|---|---|---|---|
| Workout, very long name | 12: 0 | The steppers were pushed out of the screen | Two lines at most |
| Cards, Tree, Pages, Panel, long names | 12: 1 | Buttons moved down or away | Two or three lines at most, the full name is in the mode |
| Light, all | 4: 1 | The small line above a title touched the round edge | 6 px of air |
| skilltree reward, small phone | 4: 1 | "3 of 7" was cut off | A smaller picture |

## Flow economy, counted

| Job | Audit | Concepts |
|---|---|---|
| Weekly Today: screens tall / headings / things to tap | 1.8 / 7 / 59 | Flow 1.7 / 3 / 33 · Dial 1.0 / 1 / 14 · Cards 1.0 / 1 / 22 |
| skilltree Next up | 1.0 / 3 / 23, two skills | three skills: Flow 1.3 / 3 / 13 · Tree 1.0 / 2 / 24 · Pages 1.0 / 3 / 18 |
| Ledger Today | 1.3 / 5 / 24 | Flow 1.3 / 2 / 21 · Panel 1.0 / 3 / 18 · Pages 1.0 / 1 / 20 |
| Plan the week | 8 screens, 8 taps on Next | 4 screens, 4 taps. Quick version: 2 and 2 |
| Most controls on one planning screen | 47 | 27 |
| See what a finished step opened | 3 taps | 0, it's the end of the practice |
| Try a boss | 5 taps in a sheet | 5 taps, one question per screen |
| Workout screen | 2.3 screens tall, 63 controls | 1 screen, 20 controls |
| Log an unchanged set | 1 tap, on a circle | 1 tap, on a button as wide as the screen |
| Practise with the timer | 4 taps | 3 (activity, Finish, Save) |
| Weigh in | 2 taps and typing | 2 taps, no typing |
| Log a usual food | 1 tap | 1 tap |
| **Finish a workout** | **1 tap, 2 with open sets** | **2 taps, 4 with open sets.** The extra ones are the summary and, with open sets, the overview |
| **Practice as last time** | **1 tap** | **hold + and 1 tap.** To fix in the build: put it in the menu of each activity |

## Measured

- **Contrast:** every visible text on all 51 pictured states, dark and light, against what is really behind it. None below AA. Words inside drawings use the same colours, which `npm run contrast` checks.
- **Touch:** everything reaches 44 × 44, except the dots under pages (20 × 44, swiping does the same), the pieces of the line above Cards (36 × 44) and the buds of the tree on the small phone.
- **Leaving and coming back, gestures:** 14 of 14 driven checks right, also with Reduce Motion.
- **Long names and big numbers:** 82-character names, 12,480 kcal, 142.5 kg, 1:02:45.
