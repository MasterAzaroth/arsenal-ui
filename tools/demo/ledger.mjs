/** Demo data for Ledger: four weeks of workouts, practice, weigh-ins and food. Variant edge: eight exercises, long names, big numbers. */
export async function seedLedger(page, base, variant) {
  await page.goto(base);
  await page.getByRole('heading', { name: 'Today' }).waitFor();
  if (variant === 'empty') return;
  await page.evaluate(async ({ variant, now }) => {
    const wait = r => new Promise((ok, fail) => { r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error); });
    const db = await wait(indexedDB.open('ledger'));
    const all = table => wait(db.transaction(table).objectStore(table).getAll());
    const NOW = new Date(now), edge = variant === 'edge';
    const pad = n => String(n).padStart(2, '0');
    const day = ago => { const d = new Date(NOW); d.setDate(d.getDate() - ago); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
    const at = (ago, h, m = 0) => new Date(`${day(ago)}T${pad(h)}:${pad(m)}:00+01:00`).toISOString();
    const base = when => ({ id: crypto.randomUUID(), createdAt: when, updatedAt: when, deletedAt: null });
    const noise = n => Math.sin(n * 12.9898) * 0.5;
    const exercises = await all('exercises'), metrics = await all('bodyMetrics'), areas = await all('areas'), settings = (await all('settings'))[0];
    const rows = { settings: [{ ...settings, lastExportAt: at(0, 8) }], routines: [], workouts: [], workoutExercises: [], sets: [], activities: [], sessions: [], bodyEntries: [], foods: [], meals: [], foodLogs: [], targets: [], timers: [] };
    const start = at(60, 8);
    rows.targets.push({ ...base(start), kcal: 2400, protein: 150, carbs: 270, fat: 75, validFrom: '2026-01-01' });

    // [exercise, sets, weight, reps, gain per workout]
    const PUSH = [['Bench press', 4, 70, 6, 1.25], ['Overhead press', 3, 42.5, 8, 0.6], ['Dip', 3, 10, 8, 0.5], ['Triceps push-down', 3, 27.5, 12, 0.5]];
    const LEGS = [['Back squat', 4, 90, 5, 1.6], ['Romanian deadlift', 3, 80, 8, 1.25], ['Leg curl', 3, 45, 12, 0.6]];
    const PULL = [['Pull-up', 4, 5, 7, 0.4], ['Barbell row', 3, 62.5, 8, 0.9], ['Face pull', 3, 22.5, 15, 0.3], ['Dumbbell curl', 3, 14, 10, 0.2]];
    const BIG = ['Back squat', 'Bench press', 'Romanian deadlift', 'Leg press', 'Overhead triceps extension', 'Incline dumbbell press', 'Seated cable row', 'Standing calf raise'].map((n, i) => [n, 3 + (i % 3), i === 3 ? 1234.5 : 40 + i * 5, i === 4 ? 0 : 10, 0]);
    const plans = { 'Push day': PUSH, 'Leg day': LEGS, 'Pull day': PULL, ...(edge ? { 'Full body with every single exercise I like': BIG } : {}) };
    const routineId = {};
    Object.entries(plans).forEach(([name, items], order) => {
      const r = { ...base(start), name, areaId: areas[0].id, order, items: items.map(([n, targetSets]) => ({ exerciseId: exercises.find(e => e.name === n).id, targetSets, defaultValues: {}, restSec: null })) };
      rows.routines.push(r); routineId[name] = r.id;
    });
    const NONE = { weightKg: null, reps: null, durationSec: null, rangeValue: null, rounds: null, workSec: null, restSec: null };
    const addWorkout = (name, ago, h, n, running) => {
      const from = running ? new Date(NOW - 24 * 60_000).toISOString() : at(ago, h);
      const w = { ...base(from), routineId: routineId[name], routineName: name, date: day(ago), startedAt: from, finishedAt: running ? null : at(ago, h + 1, 4 + (n % 9)), note: '' };
      rows.workouts.push(w);
      let lastSet;
      plans[name].forEach(([exercise, count, kg, reps, gain], order) => {
        const e = exercises.find(x => x.name === exercise);
        const row = { ...base(from), workoutId: w.id, exerciseId: e.id, exerciseNameSnapshot: e.name, kind: e.kind, metrics: e.metrics, perSide: false, rangeUnit: null, restSec: 120, order, note: '' };
        rows.workoutExercises.push(row);
        for (let i = 0; i < count; i++) {
          const done = !running || (order === 0 && i < 2);
          const s = { ...base(from), ...NONE, weightKg: Math.round((kg + gain * n) / 2.5) * 2.5 || kg, reps: Math.max(0, reps - (i > 1 && !running ? 1 : 0)), workoutExerciseId: row.id, order: i, side: null, isWarmup: false, done, doneAt: done ? (running ? new Date(NOW - (3 - i) * 60_000 * 2).toISOString() : w.finishedAt) : null };
          if (edge && exercise === 'Leg press') s.weightKg = 1234.5;
          rows.sets.push(s);
          if (running && done) lastSet = s;
        }
      });
      if (running) rows.timers.push({ ...base(from), kind: 'rest', firstStartedAt: new Date(NOW - 38_000).toISOString(), startedAt: new Date(NOW - 38_000).toISOString(), pausedAt: null, accumulatedMs: 0, totalSec: 120, rounds: null, workSec: null, restSec: null, refId: lastSet.id });
    };
    const names = ['Push day', 'Leg day', 'Pull day'];
    let n = 0;
    for (let ago = 27; ago > 0; ago--) if (ago % 7 !== 2 && ago % 2 === 1) { addWorkout(names[n % 3], ago, 17, Math.floor(n / 3), false); n++; }
    if (variant === 'workout' || edge) addWorkout(edge ? 'Full body with every single exercise I like' : 'Push day', 0, 15, 7, true);
    else addWorkout('Leg day', 0, 11, 7, false);

    const activity = (name, icon, areaIndex, amountUnit, order) => { const a = { ...base(start), name, areaId: areas[areaIndex].id, amountUnit, defaultDurationMin: 30, icon, order, archived: false, externalRef: null }; rows.activities.push(a); return a; };
    const guitar = activity('Guitar', '🎸', 2, null, 0), reading = activity(edge ? 'Reading Japanese novels with a dictionary next to me' : 'Reading', '📖', 1, 'pages', 1), japanese = activity('Japanese', '🇯🇵', 1, 'cards', 2);
    const session = (a, ago, h, min, amount, rating) => rows.sessions.push({ ...base(at(ago, h)), activityId: a.id, activityName: a.name, unit: a.amountUnit, date: day(ago), startedAt: at(ago, h), durationSec: min * 60, amount, rating, note: '', photoId: null });
    for (let ago = 27; ago >= 0; ago--) {
      if (ago % 2 === 0) session(guitar, ago, 9, 25 + Math.round(noise(ago) * 20 + 10), null, 3 + (ago % 3));
      if (ago % 3 !== 0) session(reading, ago, 21, 20 + (ago % 4) * 5, edge ? 1234 : 12 + (ago % 9), null);
      if (ago % 2 === 1) session(japanese, ago, 8, 20, 60 + (ago % 5) * 10, null);
    }
    const metric = key => metrics.find(m => m.key === key);
    const entry = (key, ago, value) => rows.bodyEntries.push({ ...base(at(ago, 7)), metricId: metric(key).id, date: day(ago), value });
    for (let ago = 27; ago > 0; ago--) if (ago % 7 !== 3) entry('weight', ago, Math.round((74.2 - (27 - ago) * 0.06 + noise(ago) * 0.8) * 10) / 10);
    for (const ago of [24, 15, 6]) { entry('waist', ago, 82 - (24 - ago) * 0.05); entry('chest', ago, 98 + (24 - ago) * 0.03); }

    const food = (name, kcal, protein, carbs, fat) => { const f = { ...base(start), name, brand: '', barcode: null, per100: { kcal, protein, carbs, fat }, unitBase: 'g', servings: [], source: 'own', offCode: null, incomplete: false, favourite: false }; rows.foods.push(f); return f; };
    const oats = food('Oats', 370, 13, 59, 7), skyr = food('Skyr', 63, 11, 4, 0.2), berries = food('Blueberries', 57, 0.7, 12, 0.3), rice = food('Basmati rice', 130, 2.7, 28, 0.3), chicken = food('Chicken breast', 165, 31, 0, 3.6), oil = food('Olive oil', 884, 0, 0, 100), bread = food(edge ? 'Wholegrain sourdough bread with sunflower and pumpkin seeds' : 'Rye bread', 210, 6, 40, 1.5), salmon = food('Salmon', 208, 20, 0, 13);
    const porridge = { ...base(start), name: 'Porridge', items: [{ foodId: oats.id, grams: 80 }, { foodId: skyr.id, grams: 200 }, { foodId: berries.id, grams: 100 }] };
    rows.meals.push(porridge);
    let tick = 0;
    const log = (f, grams, ago, slot, h, savedMealId = null) => { const part = k => Math.round(f.per100[k] * grams) / 100; rows.foodLogs.push({ ...base(at(ago, h, tick++ % 60)), date: day(ago), slot, foodId: f.id, savedMealId, nameSnapshot: f.name, unitBase: 'g', grams, nutrientSnapshot: { kcal: part('kcal'), protein: part('protein'), carbs: part('carbs'), fat: part('fat') }, per100Snapshot: f.per100 }); };
    for (let ago = 13; ago >= 0; ago--) {
      for (const i of porridge.items) log(rows.foods.find(f => f.id === i.foodId), i.grams, ago, 'breakfast', 7, porridge.id);
      log(rice, 220 + (ago % 4) * 20, ago, 'lunch', 12); log(chicken, 180, ago, 'lunch', 12); log(oil, 12, ago, 'lunch', 12);
      if (ago === 0) continue;
      log(bread, 110, ago, 'dinner', 19); log(salmon, 150 + (ago % 3) * 20, ago, 'dinner', 19); log(skyr, 250, ago, 'snacks', 16);
      if (ago % 2) log(berries, 125, ago, 'snacks', 16);
    }
    const tx = db.transaction(Object.keys(rows), 'readwrite');
    for (const [table, list] of Object.entries(rows)) for (const row of list) tx.objectStore(table).put(row);
    await new Promise((ok, fail) => { tx.oncomplete = ok; tx.onerror = () => fail(tx.error); });
    db.close();
  }, { variant, now: '2026-12-29T15:20:00+01:00' });
}
export const ledgerScreens = [
  ['today', '/'], ['workout', '/workout', null, 'workout'], ['workouts', '/workouts'], ['workout-detail', '/workouts', async p => { await p.locator('a[href^="/workouts/"]').first().click(); }],
  ['exercise', '/exercises', async p => { await p.getByText('Bench press', { exact: true }).first().click(); }],
  ['practice', '/practice'], ['food', '/food'], ['more', '/more'], ['body', '/body'], ['insights', '/insights'], ['settings', '/settings'],
  ['food-sheet', '/food', async p => { await p.getByRole('button', { name: /^Add to / }).first().click(); }],
];
