import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { study } from '../study.js';

const { mergeStudyCards } = vm.runInNewContext(readFileSync(
  new URL('../english/vocabulary/review-app/study-ui.js', import.meta.url), 'utf8') + ';({mergeStudyCards});');
const card = {
  id: 'note:source-one', type: 'vocab', term: 'take place', sentence: 'The meeting will take place on Friday.',
  meaning: 'diễn ra', source: 'english/week-29/notes/example.md', level: 'B1', kind: 'Cụm động từ',
  plain: 'Happen at a planned time.', example: 'The meeting will / take place / on Friday.'
};
const alias = { ...card, id: 'user:source-two' };

function setup(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(readFileSync(new URL('../migrations/0002_study.sql', import.meta.url), 'utf8'));
  return (action, body = {}, owner = 'me') =>
    study((sql, ...args) => db.prepare(sql).all(...args), owner, action, body);
}

test('exact aliases are grouped without merging different meanings or source contexts', () => {
  const otherSense = { ...card, id: 'user:other-meaning', meaning: 'có chỗ đứng' };
  const otherContext = { ...card, id: 'user:other-context', sentence: 'The event will take place tomorrow.' };
  const merged = mergeStudyCards([card, alias, otherSense, otherContext], [], { [card.id]: { reps: 2 } });
  assert.equal(merged.deck.length, 3);
  assert.equal(merged.aliases.get(card.id).length, 2);
  assert.ok(merged.deck.some(c => c.id === card.id));
  assert.ok(merged.deck.some(c => c.id === otherSense.id));
  assert.ok(merged.deck.some(c => c.id === otherContext.id));
});

test('archiving all exact copies cannot resurrect a build-time seed', async t => {
  const call = setup(t);
  await call('save', { cards: [alias] });
  await call('rate', { id: alias.id, rep: 0, rating: 3 });
  const before = (await (await call('list')).json()).states[alias.id];
  assert.equal((await call('archive', { cards: [card, alias] })).status, 200);
  const list = await (await call('list')).json();
  assert.equal(list.cards.filter(c => c.archived).length, 2);
  assert.equal(mergeStudyCards([card, alias], list.cards, list.states).deck.length, 0);
  assert.equal(mergeStudyCards([{ ...card, plain: 'An updated note.' }, alias], list.cards, list.states).deck.length, 0);
  assert.deepEqual(list.states[alias.id], before);
  assert.equal((await call('rate', { id: card.id, rep: 0, rating: 3 })).status, 409);
  assert.equal((await call('save', { cards: [alias] })).status, 200);
  const restored = await (await call('list')).json();
  assert.equal(mergeStudyCards([card, alias], restored.cards, restored.states).deck.length, 1);
  assert.deepEqual(restored.states[alias.id], before);
});

test('archive retains server-side edits and isolates other owners', async t => {
  const call = setup(t);
  const edited = { ...alias, meaning: 'latest personal definition' };
  await call('save', { cards: [edited] });
  await call('save', { cards: [alias] }, 'other');
  await call('archive', { id: alias.id, card: alias });
  assert.equal((await (await call('list')).json()).cards[0].meaning, edited.meaning);
  assert.equal((await (await call('list', {}, 'other')).json()).cards[0].archived, false);
});

test('invalid bulk delete is rejected atomically and never silently exceeds its limit', async t => {
  const call = setup(t);
  for (const cards of [[], [card, { ...alias, id: 'invalid' }], [card, card],
    Array.from({ length: 101 }, (_, i) => ({ ...card, id: `user:${i}` }))]) {
    assert.equal((await call('archive', { cards })).status, 400);
  }
  assert.deepEqual((await (await call('list')).json()).cards, []);
});
