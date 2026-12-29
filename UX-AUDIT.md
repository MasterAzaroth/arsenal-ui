# UX audit

What people do in Weekly, skilltree and Ledger, how many steps it takes today, and why the screens read as lists. State: the `design/arsenal-1` branches.

**How it was counted.** Flows marked ● were clicked through in the real builds with demo data (iPhone 15 Pro size, 393 × 852). The others were counted from the code, and Ledger's also from its own `docs/TAPS.md`. A tap is one touch; typing is written as "+ typing". Scrolling isn't counted. How *often* a job happens is an assumption from what each app is for, because no usage data is collected.

## The short version

1. **Screens are sorted by kind of data, not by moment.** Today in Ledger is Food, Workout, Practice, Body. Today in Weekly is Up next, Afternoon, Evening, Any time, Any day. Each kind gets a heading and a box, so the screen is as long as the number of kinds.
2. **Everything weighs the same.** The thing to do now, something for tonight and something for "sometime this week" use the same row, the same height and the same circle.
3. **Doing has no place of its own.** Practising a step happens in a sheet with two tabs, a rank picker and a journal. A workout is 2.3 screens of scrolling with 63 controls. Only Weekly's timer has a screen to itself.
4. **The planning flow asks about goals three times** and has no short version.

| Screen | Height | Headings | Things to tap | What leads |
|---|---|---|---|---|
| Weekly Today ● | 1.8 screens | 7 | 59 | "5 h free", which isn't something you can act on |
| skilltree Next up ● | 1.0 (2 skills) | 3 | 23 | "350 XP to level 5" |
| Ledger Today ● | 1.3 | 5 | 24 | "1,168 kcal" |
| Ledger workout ● | 2.3 | 5 | 63 | Nothing. All 4 exercises and 13 sets are open at once |
| Weekly planning ● | 8 screens, up to 1.6 tall | – | up to 47 on one screen | The step's name |

## Weekly

**Purpose:** lay out my week, then tick it off.

### Jobs

| # | Job | How often | Where | Steps today |
|---|---|---|---|---|
| 1 | See what to do now | many times a day | Today | 0 taps, but you read past the free time, the goals, a notice and the area chips first |
| 2 | Tick something off | many times a day | Today, Plan | 1 tap or 1 swipe |
| 3 | Work on one task with a timer | daily | Today → `/focus` | 1 tap on Up next, 2 for any other task (open it, Start) |
| 4 | Add a task | daily | + | 2 taps + typing (+, type, Add) |
| 5 | Move something to another day | daily | Today, Plan | swipe left and 1 tap, or drag in Plan |
| 6 | Close the day | daily | `/shutdown` | 3 screens, 1 tap to start and 3 to go through ● |
| 7 | Plan the week | weekly | `/ritual` | **8 screens, 8 taps on Next**, without changing anything ● |
| 8 | See how it's going | weekly | Stats, Goals | 1 tap for Stats, 3 for Goals (Plan, ⋯, Goals) |

### The planning flow, screen by screen ●

| | Screen | Height | Controls | Remark |
|---|---|---|---|---|
| 1 | Look back | 1.3 | 10 | Also shows last week's goals |
| 2 | Reflect | 1.0 | 6 | Three questions |
| 3 | Goals | 1.0 | 7 | **Goals, first time** |
| 4 | Shape 1: Fixed time | 1.0 | 16 | Rarely changes from week to week |
| 5 | Shape 2: Recurring | 1.6 | 47 | Rarely changes from week to week |
| 6 | Shape 3: Reach your goals | 1.0 | 3 | **Goals, second time** |
| 7 | Shape 4: Fill your days | 1.5 | 19 | The actual planning |
| 8 | Shape 5: Balance | 1.3 | 10 | **Goals, third time** |

The one screen that answers "what do I do on which day?" is number 7 of 8. Progress is saved, so leaving is safe, but you can only go one step forward or back.

### What Today says in the first second

"I have five free hours." Then a warning about earlier weeks. The first task comes at 60 % of the first screen. **Why it reads as a list:** seven groups of the same row, each with its own heading. The day's shape (work until 16:30, gym at 18:30, two free hours between) is there only in the timeline, and that hides behind a switch.

### Structure today

```mermaid
flowchart LR
  T[Today] --> F([Focus timer]) & D([Close the day]) & S1[[Task sheet]]
  P[Plan] --> R([Weekly ritual, 8 screens]) & G[Goals] & B[Busy times] & TP[[Templates]] & DV[One day]
  L[Library] --> LB[Backlog] & LT[Tasks] & LR[Routines] & LC[Recurring]
  ST[Stats]
  H{{Header icons on every tab}} --> SE[Search] & SG[Settings]
```

## skilltree

**Purpose:** learn big things in small steps, with a game that makes progress visible.

### Jobs

| # | Job | How often | Where | Steps today |
|---|---|---|---|---|
| 1 | Decide what to practise | daily | Next up | 0 taps, up to N steps per skill |
| 2 | Practise a step with its notes and links | daily | sheet over Next up or the tree | 1 tap. **Then you practise in a settings sheet**: size, XP, rank picker, pin, park, journal |
| 3 | Count up (words, sketches) | daily | row or sheet | 1 tap per unit, on a 44 px button |
| 4 | Finish a step | several times a week | row or sheet | 1 tap. The unlock shows only in the tree, 3 taps away (Skills, skill, Tree) |
| 5 | Try a boss | every few weeks | sheet | 5 taps: open, Record an attempt, Passed or Not yet, rank, Save |
| 6 | See where I stand | weekly | Status, tree | 1 tap for Status, 2 for a tree |
| 7 | Import or rework a plan | rarely | Skills, Settings | 3 or more |

### What Next up says in the first second

"350 XP to level 5." The number leads, but what I'll do is a 17 px row below it. **Why it reads as a list:** a heading per skill, a box per skill, equal rows. Nothing shows that finishing one step opens another, and that's the idea of the whole app.

### Structure today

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

## Ledger

**Purpose:** how much, and how well, over time? It records, it never plans.

### Jobs

| # | Job | How often | Where | Steps today |
|---|---|---|---|---|
| 1 | Log food | 3 to 5 times a day | Today, Food, + | 1 tap for a recent food or meal, 2 for a known barcode |
| 2 | See what's left to eat | 3 to 5 times a day | Today | 0 taps |
| 3 | Do a workout | 3 to 4 times a week | `/workout` | start 1, each unchanged set 1, changed weight 2, finish 1 (2 with open sets) |
| 4 | Practise with a timer | daily | sheet and strip | 4 taps (Practice, play, Finish, Save) |
| 5 | Log practice afterwards | daily | Today | 1 tap for "same as last time" |
| 6 | Weigh in | daily or weekly | Today | 2 taps + typing |
| 7 | Measure, take a progress photo | every few weeks | Today | 3 taps (+ typing) |
| 8 | See progress | weekly | More → Body, Insights | 2 taps |

### What Today says in the first second

"1,168 kcal of 2,400." That's a good answer to job 2. **Why it reads as a list:** the four kinds of entry are stacked in a fixed order, also when one of them is happening right now. During a workout, Today still opens on food and the workout is a strip above the tab bar.

### The workout screen

One scroll with every exercise, every set, every stepper, notes, swap, remove and reorder. Between sets you need two things (the numbers of the next set, and the rest time) and you find them among 63 controls, some of them in the upper half of the screen.

### Structure today

```mermaid
flowchart LR
  T[Today] --> LS[[Log sheet]] & W([Workout])
  WO[Workouts: routines, history] --> W
  WO --> EX[Exercises]
  P[Practice] --> PS[[Practice sheet with clock]]
  F[Food] --> FS[[Food sheet, barcode]]
  M[More] --> BO[Body] & IN[Insights] & SG[Settings]
```

## Moments that deserve a mode

A mode is worth it when I stay for minutes, do one thing, and most of the screen isn't needed.

| Moment | Stays for | Needed on screen | Today |
|---|---|---|---|
| **Practice session** (skilltree) | 10 to 60 min | title, notes, links, counter, done | a sheet with everything about the step |
| **Workout** (Ledger) | 45 to 75 min, used one-handed between sets | this set, the last time, the rest time | 2.3 screens, 63 controls |
| **Plan my week** (Weekly) | 5 to 15 min | the week, what's open, how full each day is | 8 screens in a fixed order |
| **Timer** (Weekly focus, Ledger practice) | 10 to 90 min | what, how long, pause, stop | a screen in Weekly, a sheet and a strip in Ledger |

Considered and left out: closing the day (three short screens, already a flow of its own; it can use the same step progress), logging food (seconds, a sheet is right), a boss attempt (part of the practice session).

## What the concepts have to fix

- One thing leads on each main screen, and it's the thing I can act on.
- The day's shape is visible without a switch.
- Doing gets its own place, and coming back lands exactly where I left.
- Planning: fewer screens than 8, goals once, a short version.
- Workout: fewer than 63 controls at once, the main action in the lower half.
