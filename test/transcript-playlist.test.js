import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function helpers(nextIdx = 119) {
  const store = new Map([['toeic:schedule', { nextIdx }]]);
  const context = vm.createContext({ learningStore: { get: key => store.get(key) } });
  for (const path of ['dictation.js', 'transcript.js']) {
    vm.runInContext(readFileSync(new URL(`../english/vocabulary/review-app/${path}`, import.meta.url), 'utf8'), context);
  }
  return context;
}
const entry = (id, code, updated, hasAudio = true, cat = 'toeic') =>
  ({ item: { id, updated }, title: code, meta: { cat, lesson: code }, hasAudio });

test('transcript history sorts newest first in every category without pinning today, supports oldest and deterministic ties', () => {
  const { sortTranscriptHistory } = helpers();
  const entries = [entry('c', 'Short Talk 63', 1), entry('b', 'Podcast', 3), entry('a', 'Conversation 50', 3)];
  entries[0].todayRole = 'Chép mới';
  assert.deepEqual(Array.from(sortTranscriptHistory(entries), e => e.item.id), ['a', 'b', 'c']);
  assert.deepEqual(Array.from(sortTranscriptHistory(entries, 'oldest'), e => e.item.id), ['c', 'a', 'b']);
  assert.deepEqual(entries.map(e => e.item.id), ['c', 'b', 'a']);
});

test('review playlist derives exactly the four listen-only lessons from the saved TOEIC marker, skipping Pro numbers', () => {
  const { getTodayToeicMap } = helpers();
  const codes = [...getTodayToeicMap().map].filter(([, role]) => role === 'Nghe lại').map(([code]) => code);
  assert.deepEqual(codes, ['Conversation 66', 'Conversation 67', 'Conversation 68', 'Conversation 69']);
  for (const index of [0, 1, 2, 6, 9, 18, 539, -1, 999, 1.5]) {
    const { map } = helpers(index).getTodayToeicMap();
    assert.ok([...map.keys()].every(code => typeof code === 'string' && !/\d0$/.test(code)));
    assert.ok([...map.values()].filter(role => role === 'Nghe lại').length <= 4);
  }
});

test('review selection uses one newest playable transcript per exact lesson and reports missing audio without substitutions', () => {
  const { transcriptReviewPlaylist } = helpers();
  const entries = [
    entry('old', 'Conversation 66', 1), entry('new', 'Conversation 66', 5),
    entry('no-audio', 'Conversation 66', 9, false), entry('67', 'Conversation 67', 4),
    entry('68', 'Conversation 68', 8, false), entry('69', 'Conversation 69', 2),
    entry('other', 'Conversation 68', 10, true, 'other'), entry('wrong', 'Short Talk 63', 100)
  ];
  const result = transcriptReviewPlaylist(entries, ['Conversation 66', 'Conversation 67', 'Conversation 68', 'Conversation 69']);
  assert.deepEqual(Array.from(result.queue, item => item.id), ['new', '67', '69']);
  assert.deepEqual(Array.from(result.missing), ['Conversation 68']);
});
