import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { study } from '../study.js';
import { noteCards } from '../study-notes.js';

function store(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(readFileSync(new URL('../migrations/0002_study.sql', import.meta.url), 'utf8'));
  return (action, body = {}, time = '2026-12-23T16:30Z', user = 'one') =>
    study((sql, ...args) => db.prepare(sql).all(...args), user, action, body, null, new Date(time));
}

test('the new-card cap is shared across devices, not across users, and rolls over at midnight in Vietnam', async t => {
  const call = store(t);
  const grade = { id: 'user:first', rating: 3, rep: 0 };
  const concurrent = await Promise.all([call('rate', grade), call('rate', grade)]);
  assert.deepEqual(concurrent.map(r => r.status).sort(), [200, 409]);
  const next = await (await concurrent.find(r => r.ok).json()).state;
  for (let i = 1; i < 10; i++) assert.equal((await call('rate', { ...grade, id: `old:${i}` })).status, 200);
  const extra = { ...grade, id: 'user:extra' };
  assert.equal((await call('rate', extra)).status, 409);
  assert.equal((await call('rate', { ...grade, rep: 1 })).status, 409);
  assert.equal((await call('rate', { ...grade, rep: 1 }, next.due)).status, 200);
  assert.equal((await call('rate', extra, undefined, 'two')).status, 200);
  assert.equal((await call('rate', extra, '2026-12-23T17:00Z')).status, 200);
  const list = await (await call('list')).json();
  assert.deepEqual(list.history.map(d => [d.day, d.fresh, d.tested]), [['2026-12-24', 1, 0], ['2026-12-23', 10, 1]]);
});

test('smart review advances on recall, holds on Hard and restarts on Again across sessions', async t => {
  const call = store(t);
  const id = 'user:recall';
  let state;
  for (const [rating, stage] of [[3, 1], [2, 1], [4, 2], [3, 3], [3, 4], [4, 4], [1, 0]]) {
    const body = { id, rep: state?.reps ?? 0 };
    const time = state?.due ?? '2026-12-23T10:00Z';
    const { intervals } = await (await call('preview', body, time)).json();
    assert.deepEqual((await (await call('list')).json()).states[id], state);
    const rated = await (await call('rate', { ...body, rating }, time)).json();
    state = (await (await call('list')).json()).states[id];
    assert.equal(state.stage, stage);
    assert.deepEqual(rated.state, state);
    assert.equal(Date.parse(state.due) - Date.parse(time), intervals[rating - 1]);
  }
});

test('multiple spans are saved atomically, with independent schedules that survive edits', async t => {
  const call = store(t);
  const cards = ['most of', 'still looking for'].map((term, i) => ({
    term, type: 'vocab', id: `user:${i}`, sentence: "We've hired most of the team, but we're still looking for a manager.", meaning: 'test',
    plain: 'A short explanation.', kind: 'Cụm từ', level: 'B1', example: 'We are / still looking for / a manager.', source: 'Cá nhân'
  }));
  assert.equal((await call('save', { cards })).status, 200);
  const duplicates = [{ ...cards[0], id: 'user:3', term: 'team' }, { ...cards[1], id: 'user:4' }];
  assert.equal((await call('save', { cards: duplicates })).status, 409);
  await call('rate', { id: cards[1].id, rep: 0, rating: 4 });
  await call('save', { cards: [{ ...cards[1], meaning: 'vẫn đang tìm' }] });
  const list = await (await call('list')).json();
  assert.equal(list.cards.length, 2);
  assert.equal(list.states[cards[0].id], undefined);
  assert.equal(list.states[cards[1].id].reps, 1);
  assert.equal(list.cards.find(c => c.id === cards[1].id).meaning, 'vẫn đang tìm');
});

test('IDE metadata takes precedence over headings and rejects an absent phrase', () => {
  const file = 'english/week-30/notes/workplace-meeting-opener-grand-opening-hiring.md';
  const text = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  const cards = noteCards(text, file);
  assert.deepEqual(cards.slice(0, 2).map(c => c.term), ['most of', 'are still looking for']);
  assert.equal(cards[0].sentence, cards[1].sentence);
  assert.throws(() => noteCards(text.replace('term: "most of"', 'term: "something missing"'), file));
});
