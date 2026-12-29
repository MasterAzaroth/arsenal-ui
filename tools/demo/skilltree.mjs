/** Demo data for skilltree: a Japanese skill and a drawing skill, partly done. Variant edge: long names and a phase with many nodes. */
const JAPANESE = `# Japanese
area: Mind
about: Watch easy anime without subtitles

## Phase 1: Kana
- Hiragana [S]
  - Write all hiragana from memory [M]
- Katakana [S]
  - Write all katakana from memory [M]
  ? Kana handwriting sheets [S]
! Boss: Read 3 manga pages in kana, no help
  title: Kana Master

## Phase 2: Core words
- Set up a flashcard deck [S]
  - Learn 500 core words [L] x500
  ? Read the lyrics of 3 songs [M] x3
- Genki chapters 1 to 4 [L]
  - Particles wa, ga, wo, ni [M]
  - Te-form of common verbs [M]
    - Describe my room out loud [S]
! Boss: Hold a 2-minute chat about my day
  title: First Words

## Phase 3: Listening
- Shadow one podcast episode [M]
- Watch a slice-of-life episode twice [M]
  - Write down 20 new words from it [S]
! Boss: Summarise an episode in 5 sentences

## Phase 4: Easy anime
(fog) Whole episodes with Japanese subtitles
`;
const DRAWING = `# Figure drawing
area: Creative
about: Draw people from imagination

## Phase 1: Lines and shapes
- Straight lines and ellipses [S]
  - Boxes in perspective [M]
- Gesture drawing, 30 seconds each [M] x100
! Boss: Fill a page with believable boxes
  title: Steady Hand

## Phase 2: Head and hands
- Loomis head from the front [M]
  - Loomis head, three-quarter view [L]
  - Draw 30 hands from reference [L] x30
  ? Copy one portrait I love [M]
- Measure proportions with a pencil [S]
! Boss: Portrait of a friend they recognise

## Phase 3: Full figures
(fog) Poses, weight and clothing
`;
const EDGE = `# Understanding the entire history of twentieth-century architecture
area: Mind
about: Long names

## Phase 1: Everything I ever wanted to know about concrete, steel and glass
- Donaudampfschifffahrtsgesellschaftskapitän [S]
- Read the complete introduction to modernism and take notes on every chapter [L]
  - Compare it with the critics who wrote ten and twenty years later [M]
  - Learn 1200 names [L] x12000
  - Visit five buildings [M]
  - Sketch each facade [M]
  - Write a summary [S]
${Array.from({ length: 10 }, (_, i) => `- Study building number ${i + 1} [S]`).join('\n')}
? Watch the documentary [M]
! Boss: Explain the difference between three schools to somebody who has never heard of any of them
`;
export async function seedSkilltree(page, base, variant) {
  await page.goto(base);
  if (variant === 'empty') return void await page.waitForTimeout(500);
  for (const plan of variant === 'edge' ? [EDGE, JAPANESE] : [JAPANESE, DRAWING]) {
    await page.goto(`${base}/import`);
    await page.getByLabel('Plan as text').fill(plan);
    await page.getByRole('button', { name: 'Save as new skill' }).click();
    await page.waitForURL(/\/tree$/);
  }
  await page.evaluate(async variant => {
    const wait = r => new Promise((ok, fail) => { r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error); });
    const db = await wait(indexedDB.open('skilltree'));
    const tx = db.transaction(['nodes', 'phases', 'skills', 'areas'], 'readwrite');
    const nodes = await wait(tx.objectStore('nodes').getAll()), phases = await wait(tx.objectStore('phases').getAll());
    const areas = await wait(tx.objectStore('areas').getAll());
    const put = (n, fields) => tx.objectStore('nodes').put({ ...n, ...fields });
    const first = new Set(phases.filter(p => p.order === Math.min(...phases.filter(q => q.skillId === p.skillId).map(q => q.order))).map(p => p.id));
    const ranks = ['B', 'A', 'S', 'C'];
    if (variant !== 'edge') nodes.filter(n => first.has(n.phaseId)).forEach((n, i) => {
      if (n.title === 'Kana handwriting sheets') return;
      const rank = n.kind === 'boss' ? 'A' : ranks[i % 4];
      put(n, { status: 'done', rank, highestRank: rank, counterCurrent: n.counterTarget ?? 0 });
    });
    const set = (title, fields) => { const n = nodes.find(x => x.title === title); if (n) put(n, fields); };
    if (variant !== 'edge') {
      set('Set up a flashcard deck', { status: 'done', rank: 'A', highestRank: 'A' });
      set('Learn 500 core words', { status: 'inProgress', counterCurrent: 212 });
      set('Genki chapters 1 to 4', { status: 'done', rank: 'B', highestRank: 'B' });
      set('Particles wa, ga, wo, ni', { status: 'inProgress', pinned: true });
      set('Loomis head from the front', { status: 'done', rank: 'C', highestRank: 'C' });
      set('Draw 30 hands from reference', { status: 'inProgress', counterCurrent: 11 });
      set('Measure proportions with a pencil', { status: 'done', rank: 'B', highestRank: 'B' });
    }
    // One tap before a cleared phase.
    if (variant === 'boss') { const boss = nodes.find(n => n.title === 'Hold a 2-minute chat about my day'); nodes.filter(n => n.phaseId === boss.phaseId && n.kind === 'step').forEach((n, i) => put(n, { status: 'done', rank: ranks[i % 4], highestRank: ranks[i % 4], counterCurrent: n.counterTarget ?? 0 })); }
    if (variant === 'edge') set('Read the complete introduction to modernism and take notes on every chapter', { status: 'done', rank: 'S', highestRank: 'S' });
    if (variant === 'edge') set('Learn 1200 names', { status: 'inProgress', counterCurrent: 11999 });
    const creative = areas.find(a => a.name === 'Creative'), mind = areas.find(a => a.name === 'Mind');
    if (creative) tx.objectStore('areas').put({ ...creative, colour: 'orange' });
    if (mind) tx.objectStore('areas').put({ ...mind, colour: 'teal' });
    await new Promise(ok => { tx.oncomplete = ok; });
    db.close();
  }, variant);
  await page.waitForTimeout(300);
}
export const openSkill = async (page, view) => {
  await page.locator('a[href^="/skills/"]').first().click();
  await page.waitForURL(/\/tree$/);
  if (view !== 'tree') await page.getByRole('radio', { name: view }).click();
};
/** Passes the boss that is ready, up to the full-screen moment. */
export async function passBoss(page) {
  await page.getByRole('button', { name: /^Boss ready/ }).click();
  await page.getByRole('button', { name: 'Record an attempt' }).click();
  await page.getByRole('radio', { name: 'Passed' }).click();
  await page.getByRole('button', { name: /^Rank A/ }).click();
  await page.getByRole('button', { name: 'Save attempt' }).click();
}

export const skilltreeScreens = [
  ['next-up', '/'], ['skills', '/skills'], ['tree', '/skills', p => openSkill(p, 'tree')], ['list', '/skills', p => openSkill(p, 'List')], ['info', '/skills', p => openSkill(p, 'Info')],
  ['goals', '/goals'], ['status', '/status'], ['settings', '/settings'], ['import', '/import'],
  ['boss-ready', '/', undefined, 'boss'], ['tree-boss', '/skills', p => openSkill(p, 'tree'), 'boss'], ['cleared', '/', passBoss, 'boss'],
  ['node-sheet', '/', async page => { await page.getByRole('button', { name: /^Open / }).first().click(); }],
];
