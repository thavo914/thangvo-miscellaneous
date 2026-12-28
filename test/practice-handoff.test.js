import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function helpers() {
  const context = vm.createContext({ window: {}, fetch: () => assert.fail('Handoff must not call an API') });
  for (const file of ['ai-handoff.js', 'practice.js']) {
    vm.runInContext(readFileSync(new URL(`../english/vocabulary/review-app/${file}`, import.meta.url), 'utf8'), context);
  }
  return context;
}

test('daily handoff retains exact lesson, actual drafts, task context, blank answers and external chat separately', () => {
  const { practiceReviewPack } = helpers();
  const lesson = '# Source lesson\n\nModel answer: I plan on / going home.\n```text\nA quoted roleplay prompt\n```';
  const answers = [
    { id: 'answer-1', task: '1B · Câu 1', context: 'What are you planning?', answer: 'I plan go / tomorrow.', reference: 'I plan on going tomorrow.' },
    { id: 'answer-2', task: '1B · Câu 2', context: 'Why is it late?', answer: '' }
  ];
  const notes = '| I plan go | I plan on going | E1 | plan on | 🆕 Mới |';
  const pack = practiceReviewPack({ title: 'Day 1', path: 'english/week-30/practice/day1-ai-practice.md',
    lesson, answers, notes, previousErrors: 'Earlier E1 note', externalChat: 'Learner: I will check.\nAI: Natural!',
    slow: ['What are you planning?'], exportedAt: '2026-12-28T10:00:00Z' });
  assert.ok(pack.includes(lesson));
  const submission = JSON.parse(pack.match(/```json\n([\s\S]*?)\n```/)[1]);
  assert.deepEqual(submission.answers, answers);
  assert.equal(submission.notes, notes);
  assert.equal(submission.externalChat, 'Learner: I will check.\nAI: Natural!');
  assert.equal(submission.previousErrors, 'Earlier E1 note');
  assert.match(pack, /1\/2/);
  assert.match(pack, /Not submitted/);
  assert.match(pack, /at most THREE real/);
  assert.match(pack, /Do not modify files, app records, FSRS schedules or error status/);
});

test('empty work is clearly missing evidence, not a completed or failed lesson', () => {
  const pack = helpers().practiceReviewPack({
    title: 'Empty day', path: 'english/week-30/practice/day1-ai-practice.md', lesson: 'Example, not my answer',
    answers: [{ id: 'answer-1', task: '1A', context: 'Write a sentence', answer: '' }]
  });
  assert.match(pack, /0\/1/);
  assert.match(pack, /chưa cung cấp/);
  assert.match(pack, /say there is nothing to grade/);
  assert.match(pack, /Do not penalize an answer just because it differs/);
});

test('quoted text with code fences or HTML is preserved as data, not executable markup', () => {
  const { handoffFence, buildChatHandoff } = helpers();
  const draft = '```text\n<img src=x onerror=alert(1)>\n```\n`````';
  const quoted = handoffFence(draft, 'text');
  assert.ok(quoted.startsWith('``````text\n'));
  assert.ok(quoted.includes(draft));
  assert.ok(quoted.endsWith('\n``````'));
  const pack = buildChatHandoff({ instruction: 'Plain English only', draft,
    messages: [{ role: 'user', content: 'Earlier answer' }, { role: 'model', content: 'Earlier feedback' }] });
  assert.ok(pack.includes(draft));
  assert.match(pack, /Earlier answer/);
  assert.match(pack, /Earlier feedback/);
  assert.match(pack, /Plain English only/);
});

test('collection includes all flash drafts exposed by its deck, not just the current visible card', () => {
  const { collectPracticeAnswers } = helpers();
  const cached = [
    { task: '1B · Câu 1', context: 'First prompt', answer: 'First saved answer' },
    { task: '1B · Câu 2', context: 'Second prompt', answer: 'Second saved answer' },
    { task: '1B · Câu 3', context: 'Current prompt', answer: '' }
  ];
  const fields = [
    { practiceAnswers: () => cached },
    { matches: () => false, dataset: { practiceTask: '3A', practiceContext: 'Explain the delay' }, value: 'We need the final file.' }
  ];
  const result = collectPracticeAnswers({ querySelectorAll: () => fields });
  assert.equal(result.length, 4);
  assert.equal(result[0].answer, cached[0].answer);
  assert.equal(result[1].answer, cached[1].answer);
  assert.equal(result[2].answer, '');
  assert.equal(result[3].id, 'answer-4');
  assert.equal(result[3].context, 'Explain the delay');
});

test('grading feedback keeps the exact submitted version and task label for manual review', () => {
  const context = helpers();
  context.aiLabel = () => 'Gemini Free';
  const original = 'I plan go tomorrow.\n```not executable```';
  const result = context.practiceReviewMarkdown({
    review: { score: 8, summary: 'Check the verb pattern.',
      feedback: [{ id: 'answer-1', comment: 'Use plan on.', correction: 'I plan on going tomorrow.', plain: 'I plan on / going tomorrow.' }],
      errors: [], nextStep: 'Try again.' }, skipped: ['answer-2']
  }, [{ id: 'answer-1', task: '1A · Verb pattern', answer: original }]);
  assert.ok(result.includes(original));
  assert.match(result, /answer-1 · 1A · Verb pattern/);
  assert.match(result, /Gemini Free/);
  assert.match(result, /answer-2/);
  assert.match(result, /không thay đổi bài làm hoặc lịch FSRS/);
});
