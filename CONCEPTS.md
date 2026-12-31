# Concepts: what to choose

Run 1 gave the three apps a look. This run rethinks how the screens are built: three different compositions for each main screen, four full-screen modes, one interaction language. Everything can be tapped on the phone. The real screens, your data and `main` are unchanged.

![Weekly, skilltree and Ledger, concept 1](review/run2/set-concept-1-dark.png)

[The same in light](review/run2/set-concept-1-light.png)

**The idea.** The audit found that screens are sorted by kind of data, that everything weighs the same, and that doing something has no place of its own. So:

- **A main screen answers one question.** *Flow*: what now, and then? *Overview*: what does the whole look like? *One at a time*: what about just this?
- **Doing happens in a mode.** It grows out of the thing you tapped, shows only what this moment needs, and shrinks back to where it came from.

## Try it on your iPhone

1. Open [vercel.com](https://vercel.com) in Safari, pick the project, then **Deployments**, and the newest one for the branch **`design/arsenal-2`** → **Visit**.
2. In the app: **Settings → Design concepts**. (Weekly shows its welcome first, because the preview is empty.)
3. The list has the three compositions and the modes. The small **Concepts** button in every screen leads back.

The preview has its own address, so it starts empty and can't see your real data. The concepts don't use a database at all: they run on made-up data in memory, and "Start the demo again" resets them. For the real feel, full screen, add the preview to the home screen. You can delete that icon again; your real apps have their own.

**Worth trying with your thumb**
- Start something, then pull the mode down slowly, halfway, and let go. Then all the way. Then open it again.
- Ledger: start a workout, log a set, swipe to the next exercise, leave. Then look at all three Today screens: it's on top.
- skilltree: finish "Particles wa, ga, wo, ni" and watch what opens. Try the boss with both answers.
- Weekly: move a finger around the dial. Plan the week in the quick version.
- Hold the **+**, and hold a row.

## The main screens

### Weekly: Today

![Flow, dial, one at a time, and run 1 to compare](review/run2/weekly-today-dark.png)

[Light](review/run2/weekly-today-light.png) · Films: [Done brings the next task](review/run2/films/weekly-flow-done.png), [pointing at the dial](review/run2/films/weekly-dial-point.png), [cards](review/run2/films/weekly-cards-done.png)

| | Good at | Weak at |
|---|---|---|
| **1 Flow** | The next task leads, the day follows on one line with the free time in it. Swipe to other days | Scrolls (1.7 screens) |
| **2 The day as a dial** | The whole day at a glance, no scrolling. Shows how full it is like nothing else | More than about ten tasks get tight. Tasks without a time stand outside the picture |
| **3 One at a time** | Calm. One task, its steps, one button | Hides the day. The third task is two swipes away |

**My pick: 1 Flow.** It answers "what now?" in the first second and still shows the day. It also works for a day with two tasks and for one with fifteen. The dial is the most special of the three, but it needs a well-behaved day.

### skilltree: Next up

![Flow, my tree, one skill at a time, and Flow after a step is done](review/run2/skilltree-next-up-dark.png)

[Light](review/run2/skilltree-next-up-light.png)

| | Good at | Weak at |
|---|---|---|
| **1 Flow** | Clear and simple. Shows what a step opens, down to the boss | Closest to a list again |
| **2 My tree** | Everything you're learning in one picture. Glowing buds can be done now, the card below has the step. No scrolling | Drawn for three active skills, which is the normal limit. Up to 10 can be set, and that needs a layout first. Buds get close on a small phone |
| **3 One skill at a time** | The phase as a path of light, every step readable | You have to swipe to compare skills |

**My pick: 2 My tree.** The app is about a tree, and this is the first screen that shows it as yours, across all skills. If the layout doesn't hold up with many skills, 3 is the fallback: it has the same card, and its path is easy to draw for any number of steps.

### Ledger: Today

![Flow, panel, one area at a time](review/run2/ledger-today-dark.png)

**With a workout or a timer running**, it's always on top:

![The same with something running](review/run2/ledger-today-running.png)

[Light](review/run2/ledger-today-light.png) · [All four pages of 3](review/run2/ledger-pages.png) · Film: [the running workout takes the top](review/run2/films/ledger-panel-grows.png)

| | Good at | Weak at |
|---|---|---|
| **1 Flow** | The next meal leads with four one-tap repeats. The day runs backwards below, like an account book | Weighing in is below the fold |
| **2 Panel** | Everything you log, on one screen. Tap does it, hold or ⋯ shows more. What runs moves up and grows | The day's entries are one tap away |
| **3 One area at a time** | Each area gets a whole screen for its way of logging | Feels like four small apps |

**My pick: 2 Panel.** Ledger is opened for ten seconds, many times a day. Here nothing scrolls, everything has a fixed place, and the thumb learns it.

### All the same, or each its own?

My picks give each app its own shape: a line for the day, a tree for learning, a panel for logging. They stay one family through the same card, buttons, tab bar, modes and gestures. **If you'd rather have them built alike, choose 1 everywhere.** It costs nothing in the modes and is the safest to build.

## The four modes

### Practice session (skilltree)

![A step, a counter, done, and a boss](review/run2/mode-practice.png)

Films: [the card grows](review/run2/films/skilltree-practice-open.png) · [the reward](review/run2/films/skilltree-reward.png) · [a boss is passed](review/run2/films/skilltree-boss.png)

The step's own light waits in the middle. When you're done it lights up, runs along the lines to what it opens, and the XP count up. The new steps are listed right there. A boss asks one question per screen. **There is no clock.** Size, rank, pin and journal are behind ⋯.

### Workout (Ledger)

![A set, rest, the whole workout, finishing, the summary](review/run2/mode-workout.png)

Films: [it grows out of the row](review/run2/films/ledger-workout-open.png) · [a set is logged](review/run2/films/ledger-log-set.png)

Reading is above, tapping is below. One exercise per page, swipe for the next. The rest time is as wide as the screen and drains. The list button at the bottom left opens the whole workout. The screen stays on (iOS 18.4 and later). 20 controls instead of 63.

### Plan my week (Weekly)

![Last week, goals, the week, ready](review/run2/mode-plan.png)

Film: [from step to step](review/run2/films/weekly-plan-next.png)

Four steps instead of eight, with goals asked once. The third step is the week itself: tap what needs a day, tap the day, or let it suggest days. The **quick version** has two steps: what's left over, then the week. You can switch at any time, and tap any step in the line at the top.

### Timer (Weekly and Ledger)

![Counting down, counting up, finishing](review/run2/mode-timer.png)

Films: [it opens](review/run2/films/weekly-focus-open.png) · [pulled down, back into the card](review/run2/films/weekly-focus-back.png)

One shared screen. The background rises with the time, so it can be read from across the room. After six seconds the buttons fade, any touch brings them back. It says plainly that there's no sound while the phone is locked.

## One interaction language

| Movement | Always means | Visible twin |
|---|---|---|
| A card grows to the full screen | I start doing this | the button that opened it |
| Pull down | back to where I was, nothing lost | ⌄ top left |
| Swipe a page sideways | the neighbour: day, exercise, skill, area | dots or a strip |
| Swipe a row sideways | what can be done with it. Never on a page that turns | hold, or ⋯ |
| Hold | everything that can be done with it | ⋯ |
| A sheet from below | a short question or choice | – |

The details, times and reasons are in [INTERACTION.md](INTERACTION.md).

## Structure

The tab bar in the concepts works and shows an outline of each new tab.

![Plan, Me, Train, and the list of concepts](review/run2/structure.png)

### Weekly

Now:
```mermaid
flowchart LR
  T[Today] --> F([Focus timer]) & D([Close the day]) & S1[[Task sheet]]
  P[Plan] --> R([Weekly ritual, 8 screens]) & G[Goals] & B[Busy times] & TP[[Templates]] & DV[One day]
  L[Library] --> LB[Backlog] & LT[Tasks] & LR[Routines] & LC[Recurring]
  ST[Stats]
  H{{Header icons on every tab}} --> SE[Search] & SG[Settings]
```
Proposed:
```mermaid
flowchart LR
  T[Today] ---|swipe| D[Other days]
  T --> F([Focus]) & C([Close the day])
  P[Plan] --> W([Plan my week]) & G[Goals] & B[Busy times, templates]
  PL((+)) -->|tap| N[[New task]]
  PL -->|hold| M[[From the library, start a timer, busy time]]
  L[Library + search] --> LL[Backlog, Routines, Recurring, All tasks]
  S[Stats] --> LW[Weeks and reflections]
  T -.-> SG[Settings]
```
Search moves into the Library, where things are looked for. Settings stays on Today only. Goals become a visible part of Plan instead of an entry in ⋯. The switch between list and timeline goes, because the Flow is both.

### skilltree

Now:
```mermaid
flowchart LR
  N[Next up] --> NS[[Step sheet: Progress, Edit]]
  S[Skills] --> SK[One skill: Tree, List, Info] --> NS
  S --> I[Import]
  G[Goals]
  ST[Status: level, achievements, chronicle]
  NS --> BA[[Boss attempt]]
  H{{Gear on every tab}} --> SG[Settings]
```
Proposed:
```mermaid
flowchart LR
  N[Next up] --> P([Practice]) --> U[What just opened]
  S[Skills] --> K[One skill: Tree, List, Info] --> P
  S --> I[Import]
  Y[Me] --> G[Goals] & A[Level, achievements, chronicle]
  N -.-> SG[Settings]
```
Goals and Status both answer "how far am I?" and are visited rarely, so they become one tab, **Me**. Settings has the same place in all three apps: the gear on the first tab. **No + in the middle:** adding a skill is rare, and practising always belongs to a step.

### Ledger

Now:
```mermaid
flowchart LR
  T[Today] --> LS[[Log sheet]] & W([Workout])
  WO[Workouts: routines, history] --> W
  WO --> EX[Exercises]
  P[Practice] --> PS[[Practice sheet with clock]]
  F[Food] --> FS[[Food sheet, barcode]]
  M[More] --> BO[Body] & IN[Insights] & SG[Settings]
```
Proposed:
```mermaid
flowchart LR
  T[Today] --> W([Workout mode]) & Q([Practice timer])
  R[Train] --> RO[Routines, exercises] & AC[Activities] & H[History]
  RO --> W
  AC --> Q
  PL((+)) -->|tap| LO[[Log: food, workout, practice, body]]
  PL -->|hold| X[[Same as last time]]
  F[Food] --> FF[Meals, foods, targets]
  O[Progress] --> BO[Body and photos] & IN[Insights, records]
  T -.-> SG[Settings]
```
Workouts and Practice become **Train**: both are sessions with a start, an end and a history. "More" goes: Body and Insights become **Progress**.

Nothing is removed. Every feature keeps a place.

## Status bar in light

![Nothing done, run 1, now](review/run2/status-bar.png)

**What's fixed.** The apps are installed with `black-translucent`. iOS reads that once, when the icon is added; a later change in the page reaches only new installs. With it the clock is always white, in light too. Removing the icon and adding it again also deletes the app's data on the phone.
**What's new.** Since iOS 26.1, developers report that iOS puts its own dark veil over that strip and the page can't remove it. That isn't in Apple's documentation, and I couldn't check it on a phone.

| Option | Looks like | Price |
|---|---|---|
| **A. Make the dark strip deliberate** | The page is a light sheet with round top corners that lies on a dark strip | nothing, works in installed apps, fits the new veil |
| B. `default` style | The bar takes the page's colour with a dark clock | remove and add each icon again: export, delete, install, restore. The colour is reported by developers, not documented |
| C. Leave it | A hard dark bar over a light page | – |

**A, built on the concept branches.** It's CSS only and falls away by itself where there's no strip. B can follow later at any time, because A disappears on its own there too.

**Since 0.8.1 both are built.** The "veil" turned out to be a blur that also covers the first 43 px of the page. Icons that are already on a phone keep A, with the header 34 px lower. Icons added from now on get B. Details: "Status bar" in `INTERACTION.md`.

Sources: [WebKit 260508](https://bugs.webkit.org/show_bug.cgi?id=260508), [WebKit 313800](https://bugs.webkit.org/show_bug.cgi?id=313800), [Apple: web app settings](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html), developer reports [1](https://github.com/RaclosDev/ascension-tracker/pull/167) [2](https://github.com/petterfranzen/flight-tracker/pull/209), [caniuse: View Transitions](https://caniuse.com/view-transitions), [caniuse: Wake Lock](https://caniuse.com/wake-lock) (works in installed apps since iOS 18.4).

## Decisions I need from you

1. **Weekly's Today: 1, 2 or 3?** I recommend 1 Flow.
2. **skilltree's Next up?** I recommend 2 My tree, with 3 as the fallback.
3. **Ledger's Today?** I recommend 2 Panel.
4. **Or 1 for all three?** Only if you want them built alike.
5. **The new tabs?** I recommend all three changes. They can be built separately from the screens.
6. **The + in the middle for Weekly and Ledger, none in skilltree?** I recommend it. Tap adds the usual, hold offers more.
7. **Planning in four steps?** I recommend it. Two things are new: the quick version, and "Suggest days", which spreads what's open over the days with the most room.
8. **Status bar in light: keep A?** Please look at it on your phone first. If iOS puts its own veil there, A still fits. B looks better but means adding each icon again.
9. **Weekly's branch `fix/quick-add-and-bugs`** should go into `main` before Weekly is built, as in run 1. It touches the same files.

## Build plan

One run per app. Each run starts from `design/arsenal-2`, removes `src/concepts/` at the end, and finishes with all tests, new tests for the changed flows, and a preview to check. Rough sizes come from how long the first two runs took me.

**Order: Ledger, skilltree, Weekly.** Ledger gains the most and its data is ready. Weekly is the largest and waits for its open branch.

### Ledger · M, about 2 to 3 hours

| | What | Uses |
|---|---|---|
| 1 | Workout mode, instead of `/workout` | `Mode`, `Pager`, `Stepper size="l"`, `useWakeLock` |
| 2 | Practice timer mode, instead of the clock in the sheet | `TimerScreen` |
| 3 | Today | `NowHero` or the panel |
| 4 | Tabs: Train, Food, Progress, + in the middle | `TabBar centre` |
| 5 | The other screens in the new look: food, foods and meals, scanner, workout detail, exercises, routine editor, body, photos, insights, records, settings, lock | – |

**Risks**
- *Data:* no migration needed. The running workout, its sets and the timers are already stored. The page I'm on follows from the first open set.
- *More than weight and reps:* time, distance, per side, warm-up sets and rounds need their own layout in the workout mode. The concept only shows weight and reps.
- *Live use:* a workout may be running while the update arrives. It has to open in the new mode. A test for that comes first.
- *Two things got longer* and should be fixed in the build: finishing with open sets (4 taps instead of 2), and practice "as last time" (goes into each activity's menu).

### skilltree · M, about 2 to 3 hours

| | What | Uses |
|---|---|---|
| 1 | Practice mode with boss and reward | `Mode`, the light from `game.css` |
| 2 | Next up. For the tree: a layout for 1 to 10 skills first, tried with made-up plans | – |
| 3 | Tabs: Next up, Skills, Me | `TabBar` |
| 4 | The other screens in the new look: step and phase sheets, list, info, import, goals, status, settings | – |

**Risks**
- *Data:* small addition. "Practised last", "just opened" and a boss note in progress aren't stored today. They fit into the settings row without a new table, but backups have to accept and carry them.
- *The rewards today play in the tree.* They must not play twice when the practice mode already showed them.
- *The tree layout* is the only real unknown of the three runs. If it takes more than an hour, I'd stop and show you 3 instead.

### Weekly · L, about 3 to 5 hours

| | What | Uses |
|---|---|---|
| 1 | `fix/quick-add-and-bugs` into `main`, then into the branch | – |
| 2 | Today with week strip and day pages | `NowHero`, `Timeline`, `Pager` |
| 3 | Focus timer mode, instead of `/focus` | `TimerScreen` |
| 4 | Planning in four steps, and quick | `StepProgress`, `Pager` |
| 5 | Tabs: Plan with goals, Library with search, + in the middle | `TabBar centre` |
| 6 | The other screens in the new look: task sheet, quick add, week board, busy times, routines, closing the day, stats, areas, settings, lock, welcome | – |

**Risks**
- *Data:* the planning step is stored as two numbers that stand for today's eight screens. A plan left in the middle must land on the right one of four steps. That needs a small rule, tested, but no new table.
- *Nothing may get lost in the shorter planning:* fixed times and repeating tasks move behind one button on the week screen.
- *Dragging* between days and times stays in Plan. Today's pages turn sideways, so rows there lose their swipe and use hold and ⋯ instead. That changes a habit.
- *Live use:* you plan on this every week. I'd ship it between two planning days.

## What didn't reach a 2

- **Resume in all four modes: 1.** Leaving and coming back works exactly. Closing the app forgets it, because the demo data lives in memory only.
- **My tree: 1 for touch and edge cases.** Buds get close on a small phone, and the layout is drawn for three skills.
- **Dial: 1 for edge cases.** Crowded days overlap.
- **Cards: 1 for steps and gut feeling.** It hides the day.
- **skilltree Flow: 1 for composition, reach and gut feeling.** Closest to a list, with its buttons high up.
- **Ledger's pages: 1 for gut feeling.** Four small apps.

All scores, the rounds and the counts are in [review/REVIEW-2.md](review/REVIEW-2.md). What pictures can't show: the feel under a finger, SF Pro, the real status bar, and whether the screen stays on.

## Where everything goes

Every feature of today's screens has a place in each concept. Rare ones are only planned here, not built, such as Weekly's area filter. The parts that aren't obvious:

| | 1 Flow | 2 Overview | 3 One at a time |
|---|---|---|---|
| **Weekly** | Notices: one line above the hero. Goals: under the day. Area filter: ⋯. Other days: swipe or week strip | Notices: the inbox icon. No time: a row under the dial. Goals: at the bottom | Notices and "any day": pages. Whole day: pull up. Goals: last page |
| **skilltree** | A ready boss becomes the hero. Keep it fresh: folded at the end. Park and pin: ⋯ or hold | Level: the root. Park and pin: ⋯. A skill: ⋯ on its step | Keep it fresh: the last page. Level: the top line |
| **Ledger** | Other workouts: ⋯. Entries: tap to change. Afterwards: + → Practice | Everything else: hold or ⋯ on each field. Entries: the line at the bottom | Other workouts: above Start. Photo: on the weight page |

## More to read

- [UX-AUDIT.md](UX-AUDIT.md): the jobs, the counted steps, why the screens read as lists
- [INTERACTION.md](INTERACTION.md): gestures, movement, coming back
- [QUESTIONS.md](QUESTIONS.md): every choice I made without asking
