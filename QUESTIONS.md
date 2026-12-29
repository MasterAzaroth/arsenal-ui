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
