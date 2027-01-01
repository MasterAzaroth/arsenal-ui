# Interaction

How things move and what a finger does, the same in Weekly, skilltree and Ledger. The look is in `DESIGN.md`.

## Where things are

| Layer | Moves | For |
|---|---|---|
| **Page** | tabs switch at once, no slide: they are places, not neighbours | the main screens |
| **Mode** | grows out of what I tapped, shrinks back into it | doing one thing for minutes |
| **Sheet** | rises from the bottom, over a page or a mode | a question, a choice, a short form |
| **Message** | one line, with Undo. It stands above every bar at the bottom, so no button is ever under it, and a tap puts it away | what just happened |
| **Peek** | beside what was tapped, for a moment. Gone with a tap elsewhere, a scroll or Escape, and that tap does nothing else | what is this? |
| **Map** | moves under the finger, and flies to where something is | a whole that is larger than the screen |
| **Panel** | always there, pulled up over the page it belongs to. The page stays in reach behind it | a list next to a map |

A mode never opens on a mode, a sheet never on a sheet.

## Gestures

| Finger | Means | Visible twin | Part |
|---|---|---|---|
| Tap a card | open it, start doing it | – | `NowHero`, `Mode` |
| **Tap a block** on a line | what is that? A peek right beside it, or the task in the list below | the row or list with the same tasks | `DayLine`, `Peek` |
| **Down** in a mode or sheet | back to where I was. Nothing is lost, nothing is asked | ⌄ top left, Cancel | `Mode`, `Sheet` |
| **Sideways on a page** | the neighbour | dots, strip, arrows ← →, or a list | `Pager` |
| **Sideways on a row** | actions for this row | ⋯ or hold | `SwipeRow` |
| **Hold** | everything I can do with this | ⋯ | `HoldMenu` |
| **Two fingers** on a map | closer, further away. What is between the fingers stays there | − and + on the map | `useCamera` |
| **Up** on a panel | more of it: closed, half, whole. It stands on the tab bar, or on the `Dock` of the page | tap its handle | `PullUp` |

- **A page that turns sideways has no rows that swipe.** One direction, one meaning.
- **Only a finger, the wheel, a key or a tap on the dots turns a page.** A browser also scrolls by itself, to show what has the focus. That goes back to where it was, so a mode never remembers a place I didn’t go to.
- **A tap on something that moves stops it, a tap on something that has arrived counts.** A map that flies by itself lands softly: once what lies under the finger has less than 12 px to go, it is there.
- **Every gesture has a twin that can be seen and tapped.** Gestures are shortcuts, never the only way.
- Down counts when it is clearly down (more than 1.2 times the sideways part, after 8 px). It closes after 22 % of the height or a flick of 600 px/s; otherwise the mode slides back.
- Inside a part that scrolls, down scrolls. The bar and everything that doesn't scroll still close.
- A hold takes 450 ms and gives up as soon as the finger moves 8 px.

## Movement

| What | How | Time |
|---|---|---|
| Card to mode and back | a window opens from the card's edges; the card's words fade out in the first half while the mode's content fades in | spring 420 / 42, about 0.4 s |
| Following a finger | 1:1, then the same spring | – |
| Sheet | from below | 320 ms in, 200 ms out |
| Page to page | the phone's own scrolling with snap points | the phone's |
| Marks, bars, rings | fade or fill | 120 to 200 ms |
| Timer background | rises with the time | constant |
| Flight on a map | first a little out, then in, so I see where it goes. A finger stops it | 0.3 to 0.9 s, by distance |
| Map let go | rolls on and comes to rest, springs back from its edges | up to 1 s |

**Words never cross.** When one text replaces another, the old one leaves in 100 ms, then the new one comes (80 ms later, 200 ms long).

**The page behind a growing mode stands still.** If starting something also changes that page, it changes once it's covered (500 ms), so the mode grows out of what was tapped.

Nothing bounces. Only skilltree's reward may go further: light, a line that draws itself, numbers that count.

**Reduce Motion:** modes and sheets cross-fade in 120 ms, pages jump, the timer background stands still between seconds, skilltree's light is simply on.

## Reach

- The main action of a mode lies in the lower half, at least 48 px tall, 64 px where it's tapped in a hurry (workout).
- The upper half is for reading. What's up there and can be tapped (close, ⋯) also has a gesture or is needed rarely.
- Never two primary buttons.
- **What changes a page sits in its `Dock`**, a bar of 52 px on top of the tab bar: which view, which day or week, how long a time. The same place in every app, and never a way to another page. A page with a dock has no floating +.

## Leaving and coming back

- Leaving a mode never asks and never ends anything. Ending has its own button.
- `useResume(key, start)` keeps a mode's state (page, step, numbers, running clock) when it closes. `useKept(key)` tells the main screen to say **Continue** instead of Start. `forget(key)` ends the session.
- In the concepts this lives in memory. In the real apps it belongs in the database that already holds timers, workouts and the planning step.
- Clocks are timestamps (`Clock`), so a locked phone, another app or a reload loses no second.

## Motion, not View Transitions

Both work in Safari today (View Transitions since iOS 18). Motion was chosen because

1. **A finger has to steer it.** A View Transition plays a film between two photographs of the page. It can't be dragged, and it can't turn around halfway.
2. **The page stays alive.** During a View Transition nothing can be tapped. With a mode that opens and closes many times a day that's felt.
3. **It's already there.** All three apps use Motion.

And why the mode doesn't use Motion's `layoutId`: that scales the card, so text and corners are stretched on the way, and both ends must live in the same tree, while modes live in a layer above everything. `Mode` measures the card (`data-mode-source`) when opening **and again when closing**, and moves a `clip-path` between the two. If the card moves meanwhile, because what just ended changes the page behind, the window glides after it. If the card is gone by then, because the step is done, the mode sinks to the bottom edge. Use `layoutId` for small marks within one screen, such as a selection that slides.

## A new version

`UpdatePrompt` says "A new version is ready." with one button, "Update". It lies above the tab bar and above whatever an app keeps on that (`--dock`, `--strip-h`, `--above`), and stays until it is tapped or the app is closed. Sheets and modes cover it, and on a page without a tab bar it isn't there, so it never interrupts anything. While it is there `--update` is 56 px, otherwise unset: messages stand above it, and a page adds that much to its room at the end. How an app finds the new version is in its own `updates.ts`, the same file in all three.

## Backups

- **Due** when something changed since the last backup, and that one is at least so many days old or there never was one. 3, 7, 14, 30 days or never; 7 if nobody chose. The rule is `backupDue`, in calendar days. A backup from the future (the clock was changed) counts as made just now.
- **`BackupLine`** is the only reminder: one quiet line at the very end of the first page, nothing on top and nothing that moves. "Not now" puts it away for as many days, or until the next backup.
- **`StorageBanner`** is for a real risk right now, so it stands at the top.
- **`BackupSettings`** has the rows in one order: Back up now, Restore a backup, Last backup, Remind me after.

"Back up" and "Restore a backup" everywhere, not Export and Import. Export is left for other things, like a plan as text.

## Timers

A web app can't ring while it is closed or the phone is locked, but its timers go by the clock and are always right. `TIMER_NOTE` says that in one sentence, small, wherever a timer runs: under the buttons of a `TimerScreen`, or as the `note` of its menu where the page has no room. A timer that comes many times in one sitting (holds) says it the first time only, above the buttons, so they never move; after that it is in the menu. Only Ledger has timers now: since 0.6 Weekly has clocks, which count nothing down.

## Areas

- **Life areas first, each with a switch.** On means it exists in this app. Below them the areas of my own, with a name and a colour of my choice, and below those the way to match them.
- **Off, while something uses it:** the app says what, and asks where that goes (`MoveTo`). Nothing moves without an answer. Off, and nothing uses it: gone at once, with Undo.
- **Matching** (`MatchAreas`) asks one question per area, then says how much will move. Only the last button changes anything, all of it in one step, with Undo. The old area goes to the archive, so nothing is deleted. Without areas of my own the way to it isn't there.
- **The same name:** turning on Body while I have a Body of my own offers to merge them. Two areas with one name never stand side by side.

## When a screen breaks

`CrashBoundary` stands around every app. It says what happened in one sentence and has two buttons: Reload, and Download a backup. The backup takes what can still be read and names what is missing. If a screen's file is gone because the app was updated while open, it reloads by itself, once.

## Long forms

What I change nearly every time comes first. The rest is behind one row, `More`, which stays as I left it and hints at what is filled in there.

## Guided flows

Adding something bigger (a skill, a training program, the basics of a week) is a mode of its own, with one question or one list per screen. The button that says "New …" opens the flow; the app's editor is one tap away in its top corner. It opens from a button, never from a sheet that stays open below it, and never from another mode.

- Leaving keeps a draft, always and without asking. It is offered the next time, with what's in it and when it was changed. It is not data: no list, count or backup knows it.
- Templates are an offer, never a step. "Starters" came with the app, "My templates" are saved ones.
- A text from Claude is checked line by line and shown before anything is saved. What isn't clear is asked there, never decided silently.
- Nothing is stored before "Save". After it, what was made is open, and "Add another" is offered where Undo is.

`GUIDE.md` has the screens and how to build one.

## Dots

`PagerDots` can be tapped when they are the visible twin of swiping. In a mode that has a list of its steps they only show where I am: a dot is smaller than a fingertip, and a miss would turn the page.

## Status bar

iOS decides how the top of an installed app looks when its icon is added, by the `apple-mobile-web-app-status-bar-style` of that day, and never reads it again. So there are two kinds of icons, and the styles serve both by themselves:

| | Added with `black-translucent` (older icons) | Added with `default` (the normal case) |
|---|---|---|
| The page starts | at the top of the screen, under the clock | below the status bar |
| Clock | always white. In light the page is a sheet on a dark strip, with round top corners (14 px) | black or white, on the colour of the page |
| `--strip` | the height of the status bar | 0 |
| What iOS 26 and later blur | up to 43 px below the strip, always | nothing, thanks to `.ui-edge` |
| `--safe-t` | strip + 34 px, so everything at the top is crisp | 12 px |

**Too short at the start.** iOS opens an app of the first kind one status bar too short and gives it the whole screen only when the page is as tall as the screen. Until then the tab bar floats that much too high. `html` and `body` therefore are never lower than the screen. Without a strip 100vh would be too tall, so there it's 100%.

**`.ui-edge`** is a fixed strip in the page's colour that paints nothing. WebKit leaves its blur out if it finds one solid colour at the top edge: something fixed or sticky, over 90% wide, over 10 px tall, no pseudo-element. Without it even new icons get the blur.

**To change an old icon** you have to remove and add it again, which deletes the app's data on that phone: export first, import after.

Sources: WebKit [301108](https://bugs.webkit.org/show_bug.cgi?id=301108) and [301994](https://bugs.webkit.org/show_bug.cgi?id=301994) (too short), [316008](https://bugs.webkit.org/show_bug.cgi?id=316008) (100vh), [317153](https://bugs.webkit.org/show_bug.cgi?id=317153) (Apple advises against `black-translucent`), [ios-pwa-top-blur](https://github.com/rexdotsh/ios-pwa-top-blur) (rules and size of the blur).
