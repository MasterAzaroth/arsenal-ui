# Plan for 0.9: one version for all three apps

One release that Weekly, Ledger and skilltree all use, and the few things that are the same job everywhere become one part here. No redesign, no new features, no change to any app's data.

1. **Before pictures** of every tab and mode of each app, with made-up data, on the build that is live now: dark and light at 393 × 852 with the safe areas of an installed app, plus a small phone and the old kind of icon.
2. **arsenal-ui 0.9.0:** the rule and the words of the backup reminder (`backup.ts`), its quiet line, the Backup section for Settings, the storage warning, the update prompt, one sentence about timers. Tests, specimen, docs, tag.
3. **Weekly 0.5.5, skilltree 0.5.3, Ledger 0.6.3**, one after the other: the new version, the shared parts in place of the app's own, the fixed update check (the same file in all three). Each is merged when all of its tests are green.
4. **After pictures**, compared with the ones from before pixel by pixel. Where an app looks different, the newer look stays and goes into that app's report. Where it is worse, it gets fixed here or in the app, not by going back.

**Where things go.** The update prompt: above the tab bar and whatever lies on it, under sheets and modes. The reminder: at the very end of the first page. Real risks (storage): at the top, as before.

**What each app keeps to itself.** How a backup is made, stored and restored, and where its settings live. This package only gets dates and numbers.
