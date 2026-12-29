# Concepts

Status: **written before building** (phase 2). The pictures, the picks and the build plan follow after the review.

## The idea

The audit's finding: screens are sorted by kind of data, everything weighs the same, and doing has no place of its own. So two changes.

- **Main screens answer one question each**, and there are three ways to ask it. All three apps get the same three ways, so one can be chosen for the whole set, or a different one for each app.
- **Doing happens in a mode**: a full screen that grows out of the thing I tapped, holds only what I need, and shrinks back to where it came from.

| Way | Question | Movement | Leaves out |
|---|---|---|---|
| **1 Flow** | What now, and then? | I scroll down through time | headings and boxes per group |
| **2 Overview** | What does the whole thing look like? | Nothing scrolls. I point at a part and it opens in place | the list |
| **3 One at a time** | What about just this? | I swipe sideways, one full page each | everything but one thing |

They differ in the movement (vertical, none, horizontal), in how much is visible (a part, everything, one) and in what fills the largest area (one task, a picture, one page). None is another one with different styling.

## Weekly: Today

**1 Flow.** On top the *now* hero: the next task in large type, how long it takes, what comes after, Start and Done. Under it the day runs down one line: times on the left, no boxes, no group headings. Free time is a gap with its length written in it ("1 h 10 free"), work is a quiet block, what's done sits folded above. Tasks without a time stand at the end of their part of the day on the same line. The number "5 h free" moves to a line under the title.
*Where things go:* notices (earlier weeks, check-in, backup) one line above the hero · goals at the end of the line · area filter in ⋯ · list/timeline switch not needed any more · other days: swipe sideways or tap the week strip.

**2 Overview: the day as a dial.** The waking day is a ring from 6 to 24. Each task is an arc in its area's colour, as long as it takes; work is grey; a hand marks now. The middle says what's selected and how long there is. Tap an arc, or drag along the ring, and the card under it changes. Tasks without a time wait as dots below; tapping one shows where it would fit. No scrolling at all.
*Where things go:* everything about a task in the card at the bottom, in thumb reach · notices as a badge that opens a sheet · goals as a small row under the dial.

**3 One at a time.** The day is a row of pages, one task each. The page is nearly empty: area, title, steps, notes, one big Done. Neighbours peek in from the sides. A thin line at the top has one piece per task and fills up. After Done the next one slides in. Pull up the handle for the whole day as a list.
*Where things go:* notices are pages too, before the first task · "This week, any day" are the last pages · goals on the closing page, with Close the day.

**For reference: today's screen** (run 1, direction B) is in the gallery too, marked as the current one.

## skilltree: Next up

There is no clock here, so "time" is the path: this step, then what it opens.

**1 Flow.** The *now* hero is the step I was last at (pinned, then in progress, then the first open one), with its counter and Practise. Under it the path runs on along a tree line: what this step opens, what comes after, the boss at the end of the phase. Further down the other skills, each as one line with its next step; tapping one makes it the hero. Level and XP become one line at the top.
*Where things go:* boss ready becomes the hero · maintenance is a folded line at the end · park and pin in the long-press menu and ⋯.

**2 Overview: my tree.** One tree for everything: the trunk is my level, each branch a skill in its area's colour, each bud an open step, the crown at the tip the next boss. Open buds glow. Tap one and its card rises with Practise and count. The whole of what I'm learning in one picture, no scrolling.
*Where things go:* XP and level in the root · parked and maintenance as dim buds · tapping a branch's name opens the skill.

**3 One at a time: a page per skill.** I swipe between skills. Each page belongs to one skill: its phase as a light path from done to boss fills the upper half, its next step stands large at the bottom with Practise. The area's colour is the only colour on the page.
*Where things go:* a first page "All" isn't needed, the dots show how many skills there are · level in the header · maintenance is the last page.

## Ledger: Today

**Rule for all three:** food comes before the workout. A running workout or timer goes to the very top. Ledger doesn't plan, so nothing here is a to-do.

**1 Flow.** The *now* hero is the next meal: "Dinner", what's left (1,232 kcal), what usually goes in as one-tap repeats. Then one line with Start Push day and one with Practise. Below them the day runs *backwards* down a line, like an account book: Leg day 11:00, lunch, guitar 9:00, porridge, weight 72.6. Each entry can be tapped and changed. When a workout runs, it is the hero and food moves down.

**2 Overview: the panel.** One screen, no scrolling, four fields of different size: food takes the top half with its ring and macros; workout, practice and body share the lower half. A field shows one number and does one thing when tapped: start, play, weigh in. Hold it for the rest. When something runs, its field moves to the top and grows.

**3 One at a time: a page per area.** Food, Workout, Practice, Body as pages to swipe through. The strip on top is both the tabs and the summary: 1,168 kcal · Leg day · 35 min · 72.6 kg. Each page has the whole screen for its own way of logging: food its meals, workout the next routine with last time's numbers, practice big play buttons, body the scale. When something runs, its page comes first and opens by itself.

## Check: three different structures?

| | Flow | Overview | One at a time |
|---|---|---|---|
| Weekly | list along a time line | dial, selection opens below | cards, one task |
| skilltree | list along a path | drawing of a tree, selection opens below | pages, one skill |
| Ledger | hero and a journal running backwards | four fields | pages, one area |

One idea was replaced while checking: skilltree's third way was first "one card per open step". That was the flow's hero without the rest, so it became a page per skill with the phase as a picture. A dial for Ledger was dropped too: Ledger knows no lengths in advance, so the ring would have been decoration.

## The four modes

### Practice session (skilltree)
Opens from a Next up item or a tree node; the card grows. *On the screen:* skill and phase (quiet), the title, the notes, the links, and in the lower half the count with − and + as wide as the thumb needs, then Done. *Not on the screen:* size, rank, pin, park, journal, time. **There is no timer.** A boss shows its test as the title and "I tried it", then Passed or Not yet, a rank, a note.
*The end:* the step's light goes on, runs along the line to what it opens, XP counts up. Then "This is open now" with the new steps, and Back.
*Leaving:* swipe down or the button. The count stays, the hero on Next up says "Continue".

### Workout mode (Ledger)
One exercise per page. *Upper half:* name, last time, the sets as a row of marks. *Lower half:* weight and reps in big digits with steppers, then one button as wide as the screen: Log set 3. After logging, the rest time takes the whole width over the button and drains; −15, +15 and Skip are in it. Sideways to the next exercise. "2 of 4" opens the overview as a sheet: all exercises, all sets, jump, add, swap, notes, finish. Finishing asks about unticked sets only when there are any. The screen stays on.
*Controls at once:* under 15 instead of 63.

### Plan my week (Weekly)
Eight screens become **four, or two in the quick version**.

| | Screen | Takes in | Replaces |
|---|---|---|---|
| 1 | Last week | result in one line, leftovers with Bring along or Let go, one sentence to remember (the other two questions fold out) | Look back, Reflect |
| 2 | Goals | the only place for goals, last week's result next to each | Goals, and the goals part of Look back |
| 3 | The week | seven days as columns, filled as they are; fixed times and repeating tasks are already in. A tray holds what still needs a day: leftovers, goal sessions, backlog. Tap one, tap a day | Fixed time, Recurring, Reach your goals, Fill your days |
| 4 | Ready | how full each day is, what each goal gets, anything too much. Start the week | Balance |

**Quick:** 1 what's left over ("Bring all" in one tap), then 3 the week with goals taken from last week. Both versions start on the same first screen and can be switched at any point. The step line at the top can be tapped, forward too. Everything is optional, so every step can be left empty.

### Timer (Weekly focus and Ledger practice)
One shared screen in `arsenal-ui`. The time in the largest digits, what it's for above, Pause in the thumb's reach, Stop next to it. The background fills slowly from the bottom while time passes: a calm sign that can be read from the other end of the room. After a few seconds the controls fade back; any touch brings them back. Weekly counts down or up, Ledger counts up. One honest line: "No sound while the phone is locked. The time keeps counting." Time comes from timestamps, so leaving, locking and reloading lose nothing.

## Interaction language

Details go to `INTERACTION.md` with the primitives.

| Movement | Always means | Visible alternative |
|---|---|---|
| Card grows to the full screen | I start doing this | the button that opened it |
| Swipe down | back to where I was, nothing lost | ⌄ top left |
| Swipe sideways on a page | the neighbour: next day, exercise, skill, area | dots or strip you can tap |
| Swipe sideways on a row | what can be done with this row | hold, or ⋯ |
| Hold | everything that can be done with it | ⋯ |
| Sheet from below | a short question or a choice | – |

**Motion or View Transitions?** Motion. View Transitions (Safari 18 and later) photograph the page and play a film between two pictures: the page is frozen meanwhile, a finger can't steer it, and turning around halfway isn't possible. Swiping a mode down has to follow the finger and return to its card when let go. Motion is already in all three apps. For the growing card I don't use `layoutId`, though: it scales the card, so text and corners are stretched on the way, and it needs both ends in one tree, but modes live in a layer above the page. Instead the mode measures its source and opens a window (`clip-path`) from there. `layoutId` stays right for small things that move within one screen.

## Structure

### Weekly
Today: Today, Plan, Library, Stats, with four icons in the header.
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
Search moves into the Library, where things are looked for. Settings stays on Today only. The switch between list and timeline goes. Goals become a visible part of Plan instead of an entry in ⋯.

### skilltree
Today: Next up, Skills, Goals, Status, and a gear on each.
```mermaid
flowchart LR
  N[Next up] --> P([Practice]) --> U[What just opened]
  S[Skills] --> K[One skill: Tree, List, Info] --> P
  S --> I[Import]
  Y[Me] --> G[Goals] & A[Level, achievements, chronicle] & SG[Settings]
```
Goals and Status are both "how far am I?", and both are visited rarely: they become one tab, **Me**. **No centre +**: adding a skill is rare, and the main action, practising, always belongs to a step.

### Ledger
Today: Today, Workouts, Practice, Food, More.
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
Workouts and Practice become **Train**: both are sessions with a start, an end and a history. "More" goes: Body and Insights become **Progress**, because looking at progress is the reason to log at all.

## Status bar in light

**What's fixed.** The apps are installed with `black-translucent`. iOS reads that once, when the icon is added; a later change in the page reaches only new installs. With it the clock is always white, in light too. Removing the icon and adding it again also deletes the app's data on the phone.
**What's new.** Since iOS 26.1, developers report that iOS puts its own dark veil over that strip and the page can't remove it. That isn't in Apple's documentation, and I couldn't check it on a phone.

| Option | Looks like | Price |
|---|---|---|
| **A. Make the dark strip deliberate** | The page is a light sheet with round top corners that lies on a dark strip | nothing, works in installed apps, fits the new veil |
| B. `default` style | The bar takes the page's colour with a dark clock | remove and add each icon again: export, delete, install, restore. The colour is reported by developers, not documented |
| C. Leave it | A hard dark bar over a light page | – |

**A, built on the concept branches.** It's CSS only and falls away by itself where there's no strip. B can follow later at any time, because A disappears on its own there too.

Sources: [WebKit 260508](https://bugs.webkit.org/show_bug.cgi?id=260508), [WebKit 313800](https://bugs.webkit.org/show_bug.cgi?id=313800), [Apple: web app settings](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html), developer reports [1](https://github.com/RaclosDev/ascension-tracker/pull/167) [2](https://github.com/petterfranzen/flight-tracker/pull/209), [caniuse: View Transitions](https://caniuse.com/view-transitions), [caniuse: Wake Lock](https://caniuse.com/wake-lock) (works in installed apps since iOS 18.4).
