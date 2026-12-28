import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { study } from '../study.js';
import { cardErrors, requiredCardFields } from '../card-validation.js';
import { analyzeTranscript } from '../transcript-lesson.js';

const card = {
  id: 'user:analysis', type: 'vocab', term: 'take place', meaning: 'diễn ra',
  plain: 'Happen at a planned time.', level: 'B1', kind: 'Cụm động từ',
  example: 'The meeting will / take place / on Friday.',
  sentence: 'The meeting will take place on Friday.', source: 'Transcript'
};
function setup(t, ai) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  for (const name of ['0002_study', '0003_learning']) db.exec(readFileSync(new URL(`../migrations/${name}.sql`, import.meta.url), 'utf8'));
  return (action, body = {}, owner = 'one') => study((sql, ...args) => db.prepare(sql).all(...args), owner, action, body, ai);
}
const term = { quote: 'take place', kind: 'B2', meaning: 'diễn ra', replacement: 'happen at a planned time',
  example: card.example, type: 'vocab', level: 'B1', wordKind: 'Cụm động từ', pattern: 'an event + takes place' };
const lesson = {
  passages: [{ id: 1, simple: 'The meeting is on Friday.', chunked: card.example, terms: [term] }],
  phrases: ['Thời gian: on Friday'], question: 'When will the meeting happen?'
};

test('all required fields are enforced atomically by the API, not only by the form', async t => {
  const call = setup(t);
  for (const field of requiredCardFields) {
    const incomplete = { ...card };
    delete incomplete[field];
    const response = await call('save', { cards: [card, { ...incomplete, id: 'user:other' }] });
    assert.equal(response.status, 400, field);
    assert.ok((await response.json()).errors.some(c => c.fields[field]));
    assert.equal((await (await call('list')).json()).cards.length, 0);
  }
  assert.equal((await call('save', { cards: [{ ...card, level: 'B1-B2' }] })).status, 400);
  assert.ok(cardErrors({ ...card, type: 'structure', pattern: 1 }).pattern);
  assert.equal((await call('save', { cards: [card] })).status, 200);
  await call('rate', { id: card.id, rep: 0, rating: 3 });
  const state = (await (await call('list')).json()).states[card.id];
  await call('save', { cards: [{ ...card, meaning: 'xảy ra / diễn ra' }] });
  assert.deepEqual((await (await call('list')).json()).states[card.id], state);
});

test('legacy incomplete cards remain readable, archivable and restorable but cannot be resaved incomplete', async t => {
  const call = setup(t);
  const legacy = { id: 'old:legacy', term: 'take place', type: 'vocab', sentence: card.sentence, meaning: 'diễn ra' };
  assert.equal((await call('archive', { id: legacy.id, card: legacy })).status, 200);
  assert.equal((await call('restore', { id: legacy.id }, 'other')).status, 404);
  assert.equal((await call('restore', { id: legacy.id })).status, 200);
  assert.equal((await (await call('list')).json()).cards[0].archived, false);
  assert.equal((await call('save', { cards: [legacy] })).status, 400);
});

test('new Gemini transcript results must contain complete metadata; old saved lessons still read', async () => {
  let calls = 0;
  const ai = value => ({ models: { generateContent: async () => { calls++; return { text: JSON.stringify(value) }; } } });
  const body = { passages: [card.sentence] }, models = [{ id: 'test-model' }];
  const response = await analyzeTranscript(ai(lesson), body, models);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).passages[0].terms[0].wordKind, 'Cụm động từ');
  const incomplete = structuredClone(lesson);
  delete incomplete.passages[0].terms[0].level;
  assert.equal((await analyzeTranscript(ai(incomplete), body, models)).status, 502);
  const absent = structuredClone(lesson);
  absent.passages[0].terms[0].quote = 'an invented phrase';
  assert.equal((await analyzeTranscript(ai(absent), body, models)).status, 502);
  assert.equal(calls, 3);
});

test('reanalysis replaces only a successful version, is retry-safe, owner-scoped and never resurrects deletions', async t => {
  const call = setup(t);
  const source = card.sentence;
  const id = createHash('sha256').update(source).digest('hex');
  const original = { ...lesson, question: 'Old question?' };
  const base = { id, part: 1, total: 1, source, passages: [source], lesson: original };
  assert.equal((await call('transcript-save', base)).status, 200);
  const read = async () => (await (await call('transcript-read', { id })).json()).parts[0];
  const before = await read();
  assert.match(before.revision, /^[a-f0-9]{64}$/);
  const replacement = { ...base, lesson, expected: before.revision };
  assert.equal((await call('transcript-replace', { ...replacement, lesson: {} })).status, 400);
  assert.equal((await read()).lesson.question, 'Old question?');
  assert.equal((await call('transcript-replace', replacement, 'other')).status, 409);
  assert.equal((await call('transcript-replace', replacement)).status, 200);
  assert.equal((await call('transcript-replace', replacement)).status, 200); // Lost-response retry.
  assert.equal((await call('transcript-replace', { ...replacement, lesson: { ...lesson, question: 'Stale overwrite?' } })).status, 409);
  assert.equal((await read()).lesson.question, lesson.question);
  await call('transcript-delete', { id });
  assert.equal((await call('transcript-replace', replacement)).status, 409);
  assert.deepEqual((await (await call('transcript-read', { id })).json()).parts, []);
});
