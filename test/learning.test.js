import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { study } from '../study.js';
import { saveReviewLocal, validatePayload } from '../scripts/save-practice-review.mjs';

function setup(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  for (const file of ['0002_study', '0003_learning']) {
    db.exec(readFileSync(new URL(`../migrations/${file}.sql`, import.meta.url), 'utf8'));
  }
  return (action, body = {}, user = 'first') =>
    study((sql, ...args) => db.prepare(sql).all(...args), user, action, body);
}

test('a second browser merges independent checks and cannot re-import an old deletion', async t => {
  const call = setup(t);
  const { scope } = await (await call('progress')).json();
  const check = { key: 'speak:29:1', value: true };
  const entry = { key: 'dict:What did he say?', value: 'What he say?' };
  const sync = (changes, importOnly) => call('sync', { scope, changes, importOnly });
  assert.ok((await sync([check, entry], true)).ok);
  assert.ok((await sync([{ ...entry, value: null }])).ok);
  assert.ok((await sync([entry, { key: 'flow:2026-12-23:1', value: true }], true)).ok);
  const { rows } = await (await call('progress')).json();
  assert.equal(rows.length, 3);
  assert.equal(rows.find(r => r.key === entry.key).value, null);
  assert.equal((await call('sync', { scope, changes: [check] }, 'other')).status, 409);
  assert.deepEqual((await (await call('progress', {}, 'other')).json()).rows, []);
  assert.equal((await sync([{ key: 'unknown', value: 'bad' }])).status, 400);
});

test('paid transcript parts are resumable, idempotent, private and deletable', async t => {
  const call = setup(t);
  const source = 'We are running late. We need ten minutes.';
  const id = createHash('sha256').update(source).digest('hex');
  const lesson = { passages: [{ id: 1, simple: 'We are late.', chunked: 'We are / running late.', terms: [] }],
    phrases: [], question: 'When?' };
  const payload = { id, total: 2, part: 1, source, passages: ['We are running late.'], lesson };
  const save = data => call('transcript-save', data);
  assert.equal((await save({ ...payload, part: 2 })).status, 409);
  assert.equal((await save({ ...payload, source: 'different' })).status, 400);
  assert.ok((await save(payload)).ok);
  assert.ok((await save({ ...payload, lesson: { ...lesson, question: 'Who?' } })).ok);
  assert.equal((await (await call('transcripts')).json()).items[0].saved, 1);
  assert.ok((await save({ ...payload, part: 2, passages: ['We need ten minutes.'] })).ok);
  assert.deepEqual((await (await call('transcript-read', { id }, 'other')).json()).parts, []);
  const record = await (await call('transcript-read', { id })).json();
  assert.equal(record.source, source);
  assert.equal(record.parts.length, 2);
  assert.equal(record.parts[0].lesson.question, 'When?');
  await call('transcript-delete', { id });
  assert.deepEqual((await (await call('transcripts')).json()).items, []);
});

test('backup contains each review, not only the last FSRS state, and isolates owners', async t => {
  const call = setup(t);
  const id = 'user:one';
  await call('rate', { id, rep: 0, rating: 3 });
  await call('rate', { id, rep: 0, rating: 1 }, 'other');
  await call('rate', { id: 'old:12', rep: 0, rating: 4 });
  const { rows } = await (await call('review-log', { after: 0 })).json();
  assert.deepEqual(rows.map(r => r.rating), [3, 4]);
  assert.deepEqual((await (await call('review-log', { after: rows[0].cursor })).json()).rows, rows.slice(1));
});

test('Output drafts and slow cards sync privately, validate bounds and retain existing notes and review schedules', async t => {
  const call = setup(t);
  const { scope } = await (await call('progress')).json();
  const path = 'english/week-30/practice/day1-ai-practice.md';
  await call('rate', { id: 'user:output', rep: 0, rating: 3 });
  const before = (await (await call('list')).json()).states;
  const changes = [
    { key: `notes:${path}`, value: '| I plan go | I plan on going | E1 | plan on | 🆕 Mới |' },
    { key: `upgrades:${path}`, value: '- **3A:** I\'d stick to / the verified facts / before naming a cause.' },
    { key: `draft:output-0:${path}`, value: 'I plan on checking the logs.' },
    { key: `draft:reflex-2:${path}`, value: 'We have the logs on hand.' },
    { key: `draft:external-chat:${path}`, value: 'Learner: We have the logs on hand.\nAI: Natural!' },
    { key: `slow:2:${path}`, value: 'Can we investigate without more logs?' }
  ];
  assert.equal((await call('sync', { scope, changes })).status, 200);
  assert.equal((await (await call('progress')).json()).rows.length, 6);
  assert.deepEqual((await (await call('progress', {}, 'other')).json()).rows, []);
  for (const change of [
    { key: `draft:output-0:${path}`, value: 'x'.repeat(16001) },
    { key: `draft:external-chat:${path}`, value: 'x'.repeat(16001) },
    { key: `upgrades:${path}`, value: 'x'.repeat(32001) },
    { key: 'upgrades:english/../private.md', value: 'no' },
    { key: 'draft:external-chat:../../private.txt', value: 'no' },
    { key: `slow:2:${path}`, value: {} },
    { key: 'draft:output-0:../../private.txt', value: 'no' }
  ]) assert.equal((await call('sync', { scope, changes: [change] })).status, 400);
  await call('sync', { scope, changes: [{ key: `slow:2:${path}`, value: null }] });
  assert.deepEqual((await (await call('list')).json()).states, before);
});

test('transcript playlist preferences sync by owner, reject malformed or oversized selections, and do not create study completions', async t => {
  const call = setup(t);
  const { scope } = await (await call('progress')).json();
  const value = { mode: 'custom', ids: ['a'.repeat(64), 'b'.repeat(64)] };
  const sync = value => call('sync', { scope, changes: [{ key: 'playlist:transcript', value }] });
  assert.equal((await sync(value)).status, 200);
  const { rows } = await (await call('progress')).json();
  assert.equal(rows.length, 1);
  assert.deepEqual(rows[0].value, value);
  assert.deepEqual((await (await call('progress', {}, 'other')).json()).rows, []);
  for (const bad of [
    { mode: 'custom', ids: ['https://example.com/audio.mp3'] },
    { mode: 'other', ids: [] }, { mode: 'review', ids: ['a'.repeat(64), 'a'.repeat(64)] },
    { mode: 'custom', ids: Array.from({ length: 501 }, (_, i) => i.toString(16).padStart(64, '0')) }
  ]) assert.equal((await sync(bad)).status, 400);
  assert.equal((await sync({ mode: 'review', ids: [] })).status, 200);
  assert.equal((await sync(null)).status, 200);
});

test('IDE review saver validates, merges without duplicates, and stores notes + upgrades in learning_progress', t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(readFileSync(new URL('../migrations/0003_learning.sql', import.meta.url), 'utf8'));
  const path = 'english/week-30/practice/day3-ai-practice.md';
  const payload = {
    path,
    owner: 'thangvo0914@gmail.com',
    errors: [
      { original: 'before coming down', correction: 'before I head down', group: 'Vietlish', chunk: 'before + present simple', severity: '🆕 Mới' }
    ],
    upgrades: [
      { task: '3A', original: 'We check the logs first.', b2: "I'd stick to / the verified facts / while we look into the logs.", chunks: ['stick to the facts', 'look into'], note: 'Dùng cụm collocation tự nhiên thay vì động từ chung.' }
    ]
  };
  const first = saveReviewLocal(db, payload, { now: 1000 });
  assert.equal(first.length, 2);
  // Saving the exact same payload again must not duplicate rows
  const second = saveReviewLocal(db, payload, { now: 2000 });
  assert.equal(second[0].value.split('\n').length, 1);
  assert.match(second[1].value, /stick to the facts/);
  assert.throws(() => validatePayload({ path: 'english/../../evil.md', errors: payload.errors }));
  assert.throws(() => validatePayload({ path, errors: Array(4).fill(payload.errors[0]) }));
});
