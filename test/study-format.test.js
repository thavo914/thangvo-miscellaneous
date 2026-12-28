import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { buildStudyDeck, fingerprint } from '../study-deck.js';
import { missingFields, metadataPatch, validEnrichment } from '../study-format.js';
import { study } from '../study.js';

const card = {
  id: 'user:original', term: 'need [something] checked', type: 'vocab',
  sentence: 'I need this report checked.', meaning: 'cần ai kiểm tra giúp', source: 'Transcript'
};
const result = {
  ...card, type: 'structure', kind: 'Cấu trúc câu', level: 'B1',
  meaning: 'cần một việc được kiểm tra', plain: 'Need someone to check something.',
  pattern: 'need + object + past participle',
  example: 'I need / this report checked / before Friday.', issue: ''
};

test('metadata fills actual gaps but preserves valid definitions, IDs and source context', () => {
  assert.ok(validEnrichment(result, card));
  const patch = metadataPatch(card, result);
  assert.equal(patch.meaning, undefined);
  assert.equal(patch.type, 'structure');
  const after = { ...card, ...patch };
  assert.deepEqual(missingFields(after), []);
  for (const key of ['id', 'term', 'sentence', 'meaning', 'source']) assert.equal(after[key], card[key]);
  assert.deepEqual(metadataPatch(after, result), {});
  assert.equal(validEnrichment({ ...result, id: 'user:other' }, card), false);
  assert.equal(validEnrichment({ ...result, term: 'a replacement target' }, card), false);
  assert.equal(validEnrichment({ ...result, level: 'B1-B2' }, card), false);
  assert.equal(validEnrichment({ ...result, example: 'They need [something] checked.' }, card), false);
  assert.equal(validEnrichment({ ...result, example: 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen.' }, card), false);
});

test('vague parser introductions get a contextual definition, not a fabricated placeholder', () => {
  const input = { ...card, meaning: 'Hai cấu trúc này khác nhau như sau:' };
  assert.ok(missingFields(input).includes('meaning'));
  assert.equal(metadataPatch(input, result).meaning, result.meaning);
});

test('catalog is self-contained and never applies metadata to changed context', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'study-format-'));
  t.after(() => fs.rmSync(root, { force: true, recursive: true }));
  const folder = path.join(root, 'english/week-1/notes');
  const vocabulary = path.join(root, 'english/vocabulary/review-app');
  fs.mkdirSync(folder, { recursive: true });
  fs.mkdirSync(vocabulary, { recursive: true });
  fs.writeFileSync(path.join(vocabulary, 'vocab_data.js'), 'const vocabData = [];');
  const file = path.join(folder, 'structure.md');
  fs.writeFileSync(file, '# Note: `need [something] checked`\n**Meaning**: cần kiểm tra\n');
  const [original] = buildStudyDeck(root, { raw: true });
  fs.writeFileSync(path.join(root, 'english/vocabulary/study-metadata.json'), JSON.stringify({
    version: 1, cards: { [original.id]: { fingerprint: fingerprint(original),
      patch: { plain: 'A saved explanation.', level: 'B1', id: 'user:wrong', term: 'replacement' } } }
  }));
  assert.equal(buildStudyDeck(root)[0].plain, 'A saved explanation.');
  assert.equal(buildStudyDeck(root)[0].term, original.term);
  fs.appendFileSync(file, '\n"Please check this report for me."\n');
  assert.equal(buildStudyDeck(root)[0].plain, undefined);
  assert.equal(buildStudyDeck(root)[0].id, original.id);
});

test('the published source catalog covers every original ID without exposing personal cards', () => {
  const raw = buildStudyDeck('.', { raw: true }), deck = buildStudyDeck();
  assert.equal(deck.length, raw.length);
  const original = new Map(raw.map(c => [c.id, c]));
  for (const card of deck) {
    assert.match(card.id, /^(note|old):/);
    assert.deepEqual(missingFields(card), [], card.id);
    for (const key of ['id', 'term', 'sentence', 'source']) assert.equal(card[key], original.get(card.id)[key], key);
    if (/[\[\]…]|\.{3}/.test(card.term)) assert.notEqual(card.type, 'vocab', card.id);
  }
});

test('a lexical noun phrase stays vocabulary even when its source teaches a grammar rule', () => {
  const card = buildStudyDeck().find(c => c.id === 'note:week-29/notes/grammar-duration-two-hours-long-vs-two-hour-class.md:a two-hour class');
  assert.equal(card.type, 'vocab');
  assert.equal(card.kind, 'Cụm danh từ');
  assert.equal(card.meaning, 'Một buổi học kéo dài hai giờ.');
  assert.equal(card.plain, 'A class that lasts for two hours.');
  assert.equal(card.pattern, 'a + number-unit + noun');
});

test('structure cards save and archive under the same ID without resetting FSRS', async t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(fs.readFileSync(new URL('../migrations/0002_study.sql', import.meta.url), 'utf8'));
  const call = (action, body = {}) => study((sql, ...args) => db.prepare(sql).all(...args), 'me', action, body);
  await call('rate', { id: card.id, rep: 0, rating: 3 });
  const before = (await (await call('list')).json()).states[card.id];
  const payload = { ...card, ...metadataPatch(card, result), pattern: result.pattern };
  assert.equal((await call('save', { cards: [payload] })).status, 200);
  const stored = await (await call('list')).json();
  assert.equal(stored.cards[0].type, 'structure');
  assert.equal(stored.cards[0].kind, 'Cấu trúc câu');
  assert.deepEqual(stored.states[card.id], before);
  assert.equal((await call('save', { cards: [{ ...payload, level: 'B1-B2' }] })).status, 400);
  assert.equal((await call('archive', { id: card.id, card: payload })).status, 200);
  assert.equal((await (await call('list')).json()).cards[0].archived, true);
});
