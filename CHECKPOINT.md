# Checkpoint: design run 1

The shared design system is built and five sample screens use it: Weekly's Today, Ledger's Today and active workout, skilltree's Next up and tree. Everything waits on branches named `design/arsenal-1`. Nothing is merged, and no app's `main` was touched. Features and data work as before.

## The set

![The three home screens side by side, dark](review/set-side-by-side.png)

[The same in light](review/set-side-by-side-light.png)

The three open the same way: a title, one number, a ring. The accent marks where you are and what to tap; data stays white. Areas keep their own colour.

## Before and after

**Weekly, Today**
![](review/after/pair-weekly-today.png)

**Ledger, Today**
![](review/after/pair-ledger-today.png)

**Ledger, active workout**
![](review/after/pair-ledger-workout.png)

**skilltree, Next up**
![](review/after/pair-skilltree-next-up.png)

**skilltree, tree**
![](review/after/pair-skilltree-tree.png)

skilltree's moments as frames: [a step unlocks](review/motion/unlock.png), [a phase is cleared](review/motion/cleared.png), [a new level](review/motion/level.png).

## Palette

![](review/palette.png)

All 66 colour pairs in use pass AA. The values and the reasons are in [DESIGN.md](DESIGN.md).

## Weekly's Today: three directions

| A: the list | B: one number and the list | C: the day as a line |
|---|---|---|
| ![](review/directions/a-dark.png) | ![](review/directions/b-dark.png) | ![](review/directions/c-dark.png) |

**I picked B.** It says how much room is left today before the list starts, and Ledger and skilltree can open the same way. A looks like any to-do app. C repeats the timeline Weekly already has, and tasks without a time have no place in it. The scores are in [DESIGN.md](DESIGN.md).

## Numbers: default or rounded

![](review/numbers.png)

**I recommend the default**, and it is what the apps use now. The numbers sit right next to text in the same font, and at small sizes the rounded ones look softer than that text. The picture uses similar fonts, because Apple's can't be used on Windows; on the iPhone it will be SF Pro and SF Pro Rounded.

## Icons

![](review/icons/home-screen.png)

[Large](review/icons/large.png). The lilac dot in the top right corner ties them together: today in Weekly, the step just unlocked in skilltree, the record in Ledger.

## Decisions I need from you

1. **Do you approve the look?** If yes, the other screens follow (plan below).
2. **Weekly's Today: B?** I recommend B.
3. **Numbers: default or rounded?** I recommend default.
4. **Should the + move into the tab bar?** Today it floats on Weekly's and Ledger's Today and sometimes covers a row. In the bar it would never cover anything, but it would have to be on every tab, or the tabs would jump. That is a change to navigation, so I didn't build it. I recommend doing it.
5. **Ledger's Today now starts with food**, then workout, practice and body. Before, the workout came first. I recommend keeping it, because all three apps then open with their number of the day.
6. **When should Weekly's branch `fix/quick-add-and-bugs` go in?** It has six commits that `main` doesn't have, so they aren't in this design either. The two branches conflict in two files, `TabBar.tsx` and `TimerHost.tsx`. I recommend merging it into `main` first; I'd then bring it into the design branch.
7. **Can `arsenal-ui` stay public?** The apps install it without a login that way. The pictures show only made-up data, but anyone can see what your private apps look like. I recommend keeping it public. If you'd rather not, make it private; Vercel then needs access to it.

**Please look at one thing on your iPhone:** the light theme. iOS always draws a white clock over installed web apps like these, so there is now a dark strip behind it. I can't check that here.

## What didn't reach a 2

One item: **edge cases on Ledger's Today**, because of the floating + (decision 4). The other 74 scores are a 2. The review is in [review/REVIEW.md](review/REVIEW.md), with its limits: no real iPhone, and one skilltree test that failed once and never again, for a reason I couldn't find.

Smaller things to know:

- In dark, the area colours red and orange are fairly close. The area's name is always next to its colour.
- The other screens already have the new colours, type and icons through the shared parts, but not the new layout. They work, but look half finished in places, such as the black tiles in Ledger's Log sheet.

## Plan for the other screens

**Order:** first the sheets in all three apps, because they open on top of the finished screens. Then skilltree, which is the smallest. Then Ledger. Weekly last: it is the largest, and its open branch should be in by then.

| | Size | Screens, in order |
|---|---|---|
| **skilltree** | S | Step sheet (progress, edit, journal, boss) and phase sheet · Skills · List and Info · Goals · Status · Import · Settings |
| **Ledger** | M | Log, food and practice sheets, scanner · Food, foods and meals · Workouts, workout detail, exercises, routine editor, full-screen timer · Practice and activity · Body, measurements, photos, camera · Insights and records · More, Settings, lock |
| **Weekly** | L | Task sheet, task view, quick add · Plan, week board, busy times · Timeline · Timer and focus · Library and routine editor · Weekly planning and closing the day · Stats · Goals and search · Settings, areas, availability, lock, welcome |

That is about 40 screens and sheets. This run took me about two hours for the system and five screens, much of it looking and fixing. The parts exist now, so I expect the rest to take me three to five hours. Each app would be finished and checked before the next one starts.

## Trying it

Each branch gets a preview from Vercel once it is pushed. The preview has its own address, so it starts empty and can't touch your real data.

- `weekly`, `ledger`, `skilltree`: branch `design/arsenal-1`
- `arsenal-ui`: `main`, version `v0.2.0`
- Every choice I made without asking: [QUESTIONS.md](QUESTIONS.md)
