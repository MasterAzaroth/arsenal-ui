# Decisions made without asking

1. **Weekly starts from `main`, as the brief says.** The folder was on `fix/quick-add-and-bugs`, which has 6 commits `main` doesn't have yet (quick add with area and duration, free time for the running week, dragging to a part of the day). `design/arsenal-1` doesn't include them, and that branch is untouched. Both change Plan and small parts of the tab bar, so merging the fixes first will be easiest.
2. **Commits here use GitHub's no-reply address.** The three apps are private, this repository is public. With the usual settings it would have shown an email address to everyone for the first time.
3. **The review pictures are public too.** They only show made-up data, but they do show what the private apps look like. The brief asks for them in this folder. If that isn't wanted, make the repository private; Vercel then needs access to install it.
4. **SF Pro can't be used on Windows.** Pictures show Inter in its place, and Nunito for the rounded numbers. On the iPhone the real fonts appear. Line breaks can differ by a character or two.
5. **The + floats on Today and isn't docked in the tab bar.** Docked looks calmer, but only Today has a + in Weekly and Ledger. The tabs would jump each time Today opens, or the other tabs would need a + they don't have, which is new behaviour. Suggested for later in `CHECKPOINT.md`.
6. **Area colours are softened when shown, never in the data.** `soften()` keeps the hue the user picked and brings lightness and strength to one level per theme, so ten saturated colours don't fight the accent. The pickers still show the original colours.
7. **Weekly's list/timeline switch moved into Today's header**, where Plan already has it. It does the same thing; the area chips now have the whole width.
8. **Small buttons, chips and switches use 13 px.** With 15 px a normal screen had five text sizes.
9. **A strip covers the iPhone status bar in the light theme.** iOS always draws a white clock over installed web apps with this status bar style. Weekly and Ledger had nothing behind it, so it was white on white. Needs a look on a real phone.
10. **Ledger's Today starts with food.** The three home screens open the same way, a number on the left and a ring on the right, and calories are Ledger's number of the day. Food moved above Workout for that; nothing was removed. The percentage in the ring is computed from the two numbers that were there before.
11. **Buttons inside cards became rows in Ledger.** "Start a workout", "Log practice" and "Weigh in" are now full-width rows with an icon. Same names, same actions, larger targets. The generic food emoji are gone; emoji a person chose stay.
12. **"Finish" and "Skip" are quiet buttons.** The main action during a workout is ticking a set, so only the ticks are mint.
13. **skilltree's level bar became the number and ring of the family.** Same values. "Next up" has no date above it, because the list isn't about a day.
14. **The tree got more room.** Rows are 120 instead of 112 high, the edges have a margin, and lines end under a label instead of running through it. The view opens at the same place, moved by up to 96 px if that keeps the zoom buttons off the steps.
15. **Counters from 10,000 show as 11.9k inside a node.** Before, they showed "…".
16. **One test was changed**, in skilltree: `light, dark and system theme` compared the old background colours and now expects the new ones.
17. **Sheets open in 320 ms and close in 200, in all three apps.** Before, each app had its own spring, which took about half a second to settle. Dragging a sheet is unchanged.

## Run 2

18. **The same three ways for all three apps**: Flow, Overview, One at a time. That makes them easy to compare, and one can be chosen for the whole set. Run 1's direction B is in Weekly's list as "As it is now".
19. **skilltree's third way is a page per skill.** First it was a card per step, but that was the Flow's hero without the rest.
20. **A dial for Ledger was dropped.** Ledger doesn't know lengths in advance, so the ring would only be decoration.
21. **Modes open with a moving window (`clip-path`)**, not with Motion's `layoutId` and not with View Transitions. The reasons are in `INTERACTION.md`.
22. **The clock in the demo stands at Tuesday, 15:20.** Otherwise the screens would look different at night. Running timers tick for real.
23. **"Suggest days" in the planning is new.** It spreads what's open over the days with the most room. It only suggests, and one tap takes it back.
24. **No + in skilltree.** Adding a skill is rare, and practising always belongs to a step.
25. **Status bar: option A is built.** It also shows on the real screens of the concept branches, as the brief allows. The other options are in `CONCEPTS.md`.
26. **In Ledger only one practice timer runs at a time.** Starting a second one opens the first. A workout can run next to it and goes above it.
27. **"Finished" counts as saved in the workout mode.** Closing the summary saves too, so nothing gets lost by swiping it away.
28. **After a step is done, Next up shows what it opened**, before pinned steps. That's the path you're on.
29. **In skilltree's tree the nearest bud gets the tap.** Buds stand closer than a fingertip on a small phone.
30. **Weekly's Cards have Done as the main button, not Start.** Most tasks are ticked off without a timer.
31. **The flaky test in skilltree:** it clicked Finish while a sheet was still closing and a delete still being saved. Under load the message could take longer than the test waits. Tests now run without animations, and this one waits for the delete. Before: 20 of 280 runs failed under heavy load. After: 0 of 280.
32. **Each app has one test in `src/concepts/`.** It checks that the concepts import nothing from the app and don't touch a database or the network. It goes away with the folder.

## The polish run

33. **The colours of the life areas.** Body, Mind, Creative, People and Home keep what they had in skilltree. Three changed places, because a red Nature and a green Money worked against their names: Nature is green, Money yellow, Craft red.
34. **The list of life areas is fixed.** An app can't rename or recolour one, or the same area would look different next door. Whoever wants another name makes an area of their own.
35. **A merged area is archived, not deleted,** and turning a life area off archives it too. Turning it on again brings back the same one.
