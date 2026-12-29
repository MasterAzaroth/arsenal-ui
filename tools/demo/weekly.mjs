/**
 * Demo data for Weekly: its own sample week, then a realistic afternoon with some things ticked off.
 * Runs only in the screenshot browser. `variant`: full, empty (nothing planned today) or edge (long names, crowded day).
 */
export async function seedWeekly(page, base, variant) {
  await page.addInitScript(() => {
    localStorage.setItem('weekly-onboarded', '1');
    localStorage.setItem('weekly-last-backup', JSON.stringify('2026-12-27T18:00:00.000Z'));
  });
  await page.goto(base);
  await page.getByRole('button', { name: 'Load sample data' }).click();
  await page.getByRole('button', { name: 'Add task' }).waitFor();
  // The sample week is written in several steps; the template items come last.
  await page.evaluate(async () => {
    const wait = r => new Promise((ok, fail) => { r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error); });
    for (let i = 0; i < 100; i++) {
      const db = await wait(indexedDB.open('weekly'));
      const count = await wait(db.transaction('templateItems').objectStore('templateItems').count());
      db.close();
      if (count) return;
      await new Promise(ok => setTimeout(ok, 200));
    }
    throw new Error('The sample week never finished');
  });
  await page.waitForTimeout(500);
  await page.evaluate(async variant => {
    const wait = r => new Promise((ok, fail) => { r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error); });
    const db = await wait(indexedDB.open('weekly'));
    const tx = db.transaction(['tasks', 'areas'], 'readwrite');
    const store = tx.objectStore('tasks');
    const tasks = await wait(store.getAll()), areas = await wait(tx.objectStore('areas').getAll());
    const today = '2026-12-29', monday = '2026-12-28';
    const area = name => areas.find(a => a.name === name)?.id ?? null;
    const template = tasks.find(t => t.date === today && !t.ruleId) ?? tasks.find(t => t.date === today);
    const add = (title, areaName, fields) => store.put({ ...template, id: crypto.randomUUID(), title, areaId: area(areaName), routineId: null, ruleId: null, occDate: null, time: null, status: 'open', completedAt: null, date: today, week: monday, notes: '', links: [], position: 50, ...fields });
    const done = t => store.put({ ...t, status: 'done', completedAt: `${t.date}T09:10:00.000Z` });
    for (const t of tasks) {
      if (t.date === monday && t.status === 'open') { if (t.title === 'Meal prep for 3 days') continue; done(t); }
      if (t.date === today && /Anki|Vocal/.test(t.title)) done(t);
      if (variant === 'empty' && (t.date === today || t.date === monday || (t.date === null && t.week === monday))) store.delete(t.id);
    }
    if (variant === 'full') {
      add('Reply to the vocal coach', 'Singing', { timeOfDay: 'afternoon', duration: 15, position: 60 });
      add('Pick up new guitar strings', 'Guitar', { timeOfDay: 'afternoon', time: '16:30', duration: 30, position: 61, notes: 'Light gauge' });
    }
    if (variant === 'edge') {
      add('Write down everything I still remember from last week’s grammar chapter about conditional forms and compare it with the book', 'Japanese', { timeOfDay: 'afternoon', time: '16:00', duration: 95, notes: 'x' });
      add('Donaudampfschifffahrtsgesellschaftskapitänsmütze anprobieren', 'Organizing', { timeOfDay: 'afternoon', duration: 480 });
      for (let i = 1; i <= 9; i++) add(`Sketch study ${i}: hands from reference`, 'Drawing', { timeOfDay: i % 2 ? 'afternoon' : 'evening', duration: 20 + i * 5, position: 70 + i });
    }
    await new Promise(ok => { tx.oncomplete = ok; });
    db.close();
  }, variant);
}
export const weeklyScreens = [
  ['today', '/'], ['plan', '/plan'], ['library', '/library?tab=backlog'], ['routines', '/library?tab=routines'], ['stats', '/stats'], ['goals', '/goals'],
  ['search', '/search'], ['settings', '/settings'],
  ['task-sheet', '/', async page => { await page.getByRole('button', { name: 'Add task' }).click(); }],
  ['timeline', '/', async page => { await page.getByRole('button', { name: 'Timeline' }).click(); }],
  ['shutdown', '/shutdown'], ['ritual', '/ritual'], // last: opening the ritual changes what Today offers
];
