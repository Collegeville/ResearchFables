'use strict';
// ResearchFables checks: the content reader, the content rules, the two banks, and the published
// site (reviewed questions only).
const test = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, mkdirSync, writeFileSync, readFileSync, cpSync, existsSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const Fables = require('../fables-core/fables.js');
const { parseYaml } = require('../tools/yaml.js');
const { loadContent, checkArithmetic } = require('../tools/content.js');
const { build, buildBank, intoDays, loadBank, FILES } = require('../tools/build-bank.js');

const ROOT = join(__dirname, '..');

test('the content reader handles what the content files use, and names the line of a mistake', () => {
  const text = [
    '# a comment',
    '- id: q-1',
    '  tags: [a, "b, c"]',
    '  prompt: "Say \\"hi\\"" # trailing comment',
    "  other: 'it''s'",
    '  flag: true',
    '  long: >',
    '    one line',
    '    and the next',
    '  choices:',
    '    - text: first',
    '      best: true',
    '    - text: "second # not a comment"',
    '- id: q-2',
    '  empty: ""',
  ].join('\n');
  assert.deepEqual(parseYaml(text), [
    { id: 'q-1', tags: ['a', 'b, c'], prompt: 'Say "hi"', other: "it's", flag: true, long: 'one line and the next', choices: [{ text: 'first', best: true }, { text: 'second # not a comment' }] },
    { id: 'q-2', empty: '' },
  ]);
  assert.deepEqual(parseYaml('[]'), []);
  assert.throws(() => parseYaml('- id: a\n  prompt: "unclosed', 'x.yml'), /x\.yml:2:/);
  assert.throws(() => parseYaml('- id: a\n  id: b', 'x.yml'), /x\.yml:2: "id" appears twice/);
});

test('the committed content passes every check', () => {
  assert.deepEqual(loadContent().errors, []);
});

// A copy of the content with one question changed, to check that each rule catches its problem.
function withQuestion(change, { unverify } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'researchfables-'));
  cpSync(join(ROOT, 'content'), join(root, 'content'), { recursive: true });
  if (unverify) {
    // Mark one source unverified in the copy, as a new source would be before it is checked.
    const sources = join(root, 'content', 'sources.yml');
    const text = readFileSync(sources, 'utf8');
    const at = text.indexOf(`- id: ${unverify}`);
    writeFileSync(sources, text.slice(0, at) + text.slice(at).replace('verified: yes', 'verified: no'));
  }
  const file = join(root, 'content', 'questions', 'extra.yml');
  const q = {
    id: 'extra-1', type: 'ai-in-research', style: 'scene', prompt: 'A situation.',
    choices: [{ text: 'Right', best: true }, { text: 'Wrong' }], research_shows: 'Why.', sources: ['icmje-ai'], review: 'draft', reviewed_by: '',
  };
  const lines = (obj) => Object.entries(obj).flatMap(([k, v]) => (k === 'choices'
    ? ['  choices:', ...v.flatMap((c) => [`    - text: ${JSON.stringify(c.text)}`, ...(c.best ? ['      best: true'] : [])])]
    : [`  ${k}: ${Array.isArray(v) ? `[${v.join(', ')}]` : JSON.stringify(v)}`]));
  const changed = change({ ...q });
  writeFileSync(file, `- ${lines(changed).join('\n').trimStart()}\n`);
  try { return loadContent(root).errors; } finally { rmSync(root, { recursive: true }); }
}

test('a question with no source, an unknown source, or no review field stops the build', () => {
  assert.deepEqual(withQuestion((q) => q), []);
  assert.ok(withQuestion((q) => ({ ...q, sources: [] })).some((e) => /no source/.test(e)));
  assert.ok(withQuestion((q) => ({ ...q, sources: ['nowhere-2020'] })).some((e) => /unknown source "nowhere-2020"/.test(e)));
  assert.ok(withQuestion(({ review, ...q }) => q).some((e) => /no review field/.test(e)));
  assert.ok(withQuestion((q) => ({ ...q, review: 'maybe' })).some((e) => /review must be draft or reviewed/.test(e)));
});

test('other content rules: one best answer, known type, reviewer named, sources verified, no rates or tool names in AI questions', () => {
  assert.ok(withQuestion((q) => ({ ...q, choices: [{ text: 'A', best: true }, { text: 'B', best: true }] })).some((e) => /exactly one choice/.test(e)));
  assert.ok(withQuestion((q) => ({ ...q, type: 'astrology' })).some((e) => /unknown type/.test(e)));
  assert.ok(withQuestion((q) => ({ ...q, review: 'reviewed' })).some((e) => /needs reviewed_by/.test(e)));
  assert.ok(withQuestion((q) => ({ ...q, review: 'reviewed', reviewed_by: 'MAH', sources: ['cope-ai-2023'] }), { unverify: 'cope-ai-2023' }).some((e) => /not verified yet/.test(e)));
  assert.ok(withQuestion((q) => ({ ...q, prompt: 'It fabricates 40% of citations.' })).some((e) => /no percentages/.test(e)));
  assert.ok(withQuestion((q) => ({ ...q, prompt: 'A student asks ChatGPT for sources.' })).some((e) => /no AI tool names/.test(e)));
});

test('the committed banks are what the builder makes', () => {
  const built = JSON.parse(JSON.stringify(build()));
  assert.deepEqual(loadBank(FILES.bank.file, FILES.bank.variable), built.bank);
  assert.deepEqual(loadBank(FILES.preview.file, FILES.preview.variable), built.preview);
});

test('the published bank holds reviewed questions only; the preview holds every question', () => {
  const { content } = build();
  const bank = loadBank(FILES.bank.file, FILES.bank.variable);
  const preview = loadBank(FILES.preview.file, FILES.preview.variable);
  const parts = (b) => [...b.daily.flatMap((d) => d.parts), ...b.unlimited];
  assert.ok(parts(bank).every((p) => p.review === 'reviewed'));
  assert.equal(preview.unlimited.length, content.questions.length);
  for (const d of preview.daily) assert.ok(d.parts.length >= 3 && d.parts.length <= 4, d.id);
  for (const p of parts(preview)) {
    assert.ok(p.researchShows && p.moral && p.sources.length, p.id);
    assert.ok(p.sources.every((s) => s.citation && /^https:\/\//.test(s.url)), p.id);
    assert.ok(Number.isInteger(p.answer) && p.answer < p.choices.length, p.id);
  }
});

test('days take three or four questions; a remainder waits', () => {
  const sizes = (n) => intoDays(Array.from({ length: n }, (_, i) => i)).map((d) => d.length);
  assert.deepEqual(sizes(7), [4, 3]);
  assert.deepEqual(sizes(12), [3, 3, 3, 3]);
  assert.deepEqual(sizes(13), [4, 3, 3, 3]);
  assert.deepEqual(sizes(5), [4]);
  assert.deepEqual(sizes(2), []);
});

test('at launch, reviewed questions make a valid bank, and a day already played never changes', () => {
  const { content } = build();
  const reviewed = content.questions.map((q) => ({ ...q, review: 'reviewed', reviewed_by: 'test' }));
  const first = buildBank(reviewed.slice(0, 6), content, { firstDay: '2027-01-04', today: '2027-01-04', committed: null, name: 'test' });
  assert.deepEqual(Fables.validateBank(first), { ok: true, errors: [] });
  assert.deepEqual(first.daily.map((d) => d.date), ['2027-01-04', '2027-01-05']);
  // A day later, with more questions: Monday is kept exactly; Tuesday has not been played and is laid out again.
  const later = buildBank(reviewed, content, { firstDay: '2027-01-04', today: '2027-01-04', committed: first, name: 'test' });
  assert.deepEqual(later.daily[0], first.daily[0]);
});

test('the bank does not change just because a day passes; removing a question relays from its day on', () => {
  const { content } = build();
  const reviewed = content.questions.map((q) => ({ ...q, review: 'reviewed', reviewed_by: 'test' }));
  const opts = { firstDay: '2027-01-04', committed: null, name: 'test' };
  const first = buildBank(reviewed, content, { ...opts, today: '2027-01-04' });
  const tomorrow = buildBank(reviewed, content, { ...opts, today: '2027-01-05', committed: first });
  assert.deepEqual(tomorrow, first);
  // Drop one question from the fourth day: the first three days stay; the rest are laid out again.
  const gone = first.daily[3].parts[0].qid;
  const fewer = buildBank(reviewed.filter((q) => q.id !== gone), content, { ...opts, today: '2027-01-05', committed: first });
  assert.deepEqual(fewer.daily.slice(0, 3), first.daily.slice(0, 3));
  assert.ok(fewer.daily.every((d) => d.parts.every((p) => p.qid !== gone)));
  assert.deepEqual(Fables.validateBank(fewer), { ok: true, errors: [] });
});

test('the published site holds reviewed puzzles only, never the preview or the content', () => {
  const out = mkdtempSync(join(tmpdir(), 'researchfables-site-'));
  try {
    const { siteBuilder } = require('../fables-core/build-site.js');
    siteBuilder({ root: ROOT, bank: 'RESEARCHFABLES_BANK' }).buildSite('2026-12-01', out);
    assert.ok(existsSync(join(out, 'index.html')));
    for (const f of ['preview.html', join('puzzles', 'preview.js'), 'content']) assert.ok(!existsSync(join(out, f)), f);
    assert.ok(!readFileSync(join(out, 'puzzles', 'bank.js'), 'utf8').includes('"draft"'));
  } finally {
    rmSync(out, { recursive: true });
  }
});

// Reading Papers: a copy of the content with one question's YAML edited as text.
function withReadingPapers(id, edit) {
  const root = mkdtempSync(join(tmpdir(), 'researchfables-'));
  cpSync(join(ROOT, 'content'), join(root, 'content'), { recursive: true });
  const file = join(root, 'content', 'questions', 'reading-papers.yml');
  const text = readFileSync(file, 'utf8');
  const start = text.indexOf(`- id: ${id}\n`);
  const end = text.indexOf('\n- id: ', start + 1);
  const block = text.slice(start, end < 0 ? undefined : end);
  writeFileSync(file, text.replace(block, edit(block)));
  try { return loadContent(root).errors; } finally { rmSync(root, { recursive: true }); }
}

test('Reading Papers: 29 questions, 12 overclaiming, 10 too-smooth, 7 sound (table questions moved to ChartFables)', () => {
  const rp = loadContent().questions.filter((q) => q.type === 'reading-papers');
  const count = (kind) => rp.filter((q) => q.kind === kind).length;
  assert.deepEqual([rp.length, count('overclaiming'), count('table'), count('too-smooth'), count('sound')], [29, 12, 0, 10, 7]);
  for (const q of rp.filter((x) => x.kind === 'table')) assert.ok(q.table.words && q.table.rows.length, q.id);
});

test('Reading Papers rules catch their problems', () => {
  assert.deepEqual(withReadingPapers('read-001', (b) => b), []);
  assert.ok(withReadingPapers('read-001', (b) => b.replace('  kind: overclaiming\n', '')).some((e) => /kind/.test(e)));
  assert.ok(withReadingPapers('read-001', (b) => b.replace('text: "Daily walking prevents hospital stays."', 'text: "Walking prevents hospital stays."')).some((e) => /passage/.test(e)));
  assert.ok(withReadingPapers('read-001', (b) => b.replace('kind: overclaiming', 'kind: sound')).some((e) => /Nothing/.test(e)));
  assert.ok(withReadingPapers('read-026', (b) => b.replace('greater: [18, 12]', 'greater: [12, 18]')).length > 0, 'a claim that computes false');
  assert.ok(withReadingPapers('read-026', (b) => b.replace('greater: [18, 12]', 'greater: [19, 12]')).some((e) => /19/.test(e)), 'a number not in the text');
  assert.ok(withReadingPapers('read-026', (b) => b.replace(/  arithmetic:[\s\S]*?flaw: true\n/, '')).length > 0, 'a too-smooth question with no claim');
  assert.ok(withReadingPapers('read-001', (b) => b.replace('Daily walking prevents hospital stays.', 'Daily walking with ChatGPT prevents hospital stays.')).some((e) => /AI tool/.test(e)));
});

test('the arithmetic checker computes each operation', () => {
  const ok = (c) => checkArithmetic(c).ok === true;
  assert.ok(ok({ sum: [58, 60], equals: 118 }));
  assert.ok(!ok({ sum: [58, 60], equals: 120 }));
  assert.ok(ok({ sum: [58, 60], not: 120 }));
  assert.ok(checkArithmetic({ sum: [58, 60], not: 120 }).shows, "a not: claim shows the flaw");
  assert.ok(checkArithmetic({ sum: [1], mean: [1], equals: 1 }).problem, "one operation only");
  assert.ok(ok({ mean: [2, 4], equals: 3 }));
  assert.ok(ok({ percent: [30, 120], equals: 25 }));
  assert.ok(ok({ percent_change: [80, 100], equals: 25 }));
  assert.ok(ok({ ratio: [3, 1000], scale: 1000, equals: 3 }));
  assert.ok(ok({ greater: [18, 12], is: true }));
  assert.ok(ok({ increasing: [1, 2, 2], is: false }));
  assert.ok(ok({ contains: [8, 20], value: 14, is: true }));
});

test('Reading Papers joins future three-question days, at most one a day, and is in Unlimited', () => {
  const preview = loadBank(FILES.preview.file, FILES.preview.variable);
  const rpDays = preview.daily.filter((d) => d.parts.some((p) => p.type === 'reading-papers'));
  for (const d of preview.daily) assert.ok(d.parts.filter((p) => p.type === 'reading-papers').length <= 1, d.id);
  for (const d of rpDays) {
    assert.ok(d.date > '2026-12-04', d.id);
    assert.equal(d.parts.at(-1).type, 'reading-papers', d.id);
  }
  assert.equal(rpDays.length, 29);
  assert.equal(preview.unlimited.filter((p) => p.type === 'reading-papers').length, 29);
  assert.ok(preview.unlimited.filter((p) => p.table).every((p) => p.table.words && p.table.columns.length));
});
