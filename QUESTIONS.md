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
