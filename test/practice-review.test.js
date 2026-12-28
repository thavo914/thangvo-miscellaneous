import test from 'node:test';
import assert from 'node:assert/strict';
import { reviewPractice } from '../practice-review.js';
import worker from '../worker.js';

const body = {
  title: 'Day 1', path: 'english/week-30/practice/day1-ai-practice.md',
  lesson: 'Write a new sentence with plan on + V-ing. Example: I plan on going home.',
  answers: [
    { id: 'answer-1', task: '1A', context: 'Write a new sentence', answer: 'I plan go tomorrow.' },
    { id: 'answer-2', task: '1B', context: 'Why is it late?', answer: '' }
  ], model: 'gemini-3.8-flash'
};
const review = {
  summary: 'Ý rõ; cần sửa verb pattern.', score: 8,
  feedback: [{ id: 'answer-1', comment: 'Dùng plan on + V-ing.',
    correction: 'I plan on going tomorrow.', plain: 'I plan on / going tomorrow.' }],
  errors: [{ answerId: 'answer-1', original: 'I plan go', correction: 'I plan on going', group: 'E1', chunk: 'plan on + V-ing', severity: '🆕 Mới' }],
  nextStep: 'Đặt hai câu mới với plan on + V-ing.'
};
const gemini = value => Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(value) }] } }] });
const groq = value => Response.json({ choices: [{ message: { content: JSON.stringify(value) }, finish_reason: 'stop' }] });
function setup(responses, env = { GEMINI_FREE_API_KEY: 'free-key', GROQ_API_KEY: 'groq-key' }) {
  // Any access to the paid setting is a test failure, even before making an HTTP call.
  Object.defineProperty(env, 'GEMINI_API_KEY', { get() { assert.fail('Grading must never read the paid key'); } });
  const calls = [];
  const options = { logger: () => {}, sleep: async () => {}, fetcher: async (url, init) => {
    calls.push({ url, ...init, json: JSON.parse(init.body) });
    assert.ok(responses.length, 'Unexpected retry');
    return responses.shift();
  } };
  return { call: data => reviewPractice(env, data, options), calls, env };
}

test('grading exclusively uses the Free key and chosen allowlisted model, with no paid-key access', async () => {
  const { call, calls } = setup([gemini(review)]);
  const response = await call({ ...body, GEMINI_API_KEY: 'injected-paid-key', provider: 'paid' });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.credential, 'free');
  assert.equal(result.provider, 'gemini');
  assert.equal(calls[0].headers['x-goog-api-key'], 'free-key');
  assert.match(calls[0].url, /gemini-3.8-flash/);
  assert.equal(calls[0].json.generationConfig.maxOutputTokens, 2048);
  assert.deepEqual(result.skipped, ['answer-2']);
  assert.deepEqual(result.review, review);
  assert.ok(!JSON.stringify(calls).includes('injected-paid-key'));
});

test('Free quota/account failure falls back only to Groq, never to a paid credential', async () => {
  for (const first of [
    Response.json({ error: { status: 'FAILED_PRECONDITION' } }, { status: 400 }),
    Response.json({}, { status: 429, headers: { 'Retry-After': '60' } })
  ]) {
    const { call, calls } = setup([first, groq(review)]);
    const result = await (await call(body)).json();
    assert.equal(result.provider, 'groq');
    assert.equal(result.fallback, true);
    assert.equal(calls.length, 2);
    assert.equal(calls[1].headers.Authorization, 'Bearer groq-key');
    assert.equal(calls[1].json.max_completion_tokens, 2048);
  }
});

test('a paid key alone cannot enable grading, while a Groq-only setup can', async () => {
  const none = setup([], {});
  const unavailable = await none.call(body);
  assert.equal(unavailable.status, 503);
  assert.match((await unavailable.json()).error, /Không dùng khóa Gemini Pay/);
  assert.equal(none.calls.length, 0);
  const onlyGroq = setup([groq(review)], { GROQ_API_KEY: 'groq-key' });
  assert.equal((await (await onlyGroq.call(body)).json()).provider, 'groq');
});

test('empty, malformed, duplicate-ID and oversized work do not consume any grading quota', async () => {
  const { call, calls } = setup([]);
  for (const invalid of [
    { ...body, answers: body.answers.map(answer => ({ ...answer, answer: '' })) },
    { ...body, answers: [body.answers[0], body.answers[0]] },
    { ...body, path: '../../private.env' },
    { ...body, answers: [{ ...body.answers[0], answer: 'x'.repeat(16001) }] }
  ]) assert.equal((await call(invalid)).status, 400);
  const tooLong = { ...body, lesson: 'x'.repeat(24000), notes: 'x'.repeat(10000) };
  assert.equal((await call(tooLong)).status, 413);
  assert.equal(calls.length, 0);
});

test('invented error quotes, bad scores and missing feedback are rejected, not saved', async () => {
  for (const bad of [
    { ...review, errors: [{ ...review.errors[0], original: 'an invented learner answer' }] },
    { ...review, score: 11 }, { ...review, feedback: [] },
    { ...review, feedback: [{ ...review.feedback[0], id: 'answer-2' }] },
    { ...review, errors: [{ ...review.errors[0], answerId: 'answer-2' }] }
  ]) {
    const { call } = setup([gemini(bad)]);
    assert.equal((await call(body)).status, 502);
  }
});

test('truncated provider output cannot become a partial grading result', async () => {
  const { call } = setup([Response.json({
    candidates: [{ content: { parts: [{ text: '{"summary":"partial' }] }, finishReason: 'MAX_TOKENS' }]
  })]);
  const response = await call(body);
  assert.equal(response.status, 503);
  assert.equal((await response.json()).diagnostics[0].code, 'OUTPUT_TRUNCATED');
});

test('both sources unavailable expose safe diagnostics but no raw provider messages', async () => {
  const { call, calls } = setup([
    Response.json({ error: { status: 'FAILED_PRECONDITION', message: 'private-project-details' } }, { status: 400 }),
    Response.json({ error: { message: 'private-key-details' } }, { status: 401 })
  ]);
  const response = await call(body);
  const result = await response.json();
  assert.equal(response.status, 503);
  assert.equal(calls.length, 2);
  assert.match(result.error, /Gemini Free: HTTP 400/);
  assert.match(result.error, /Groq: HTTP 401/);
  assert.ok(!JSON.stringify(result).includes('private-'));
});

test('Worker grading route does not access D1 or the paid key', async t => {
  t.mock.method(globalThis, 'fetch', async () => gemini(review));
  const env = { GEMINI_FREE_API_KEY: 'free-key' };
  Object.defineProperties(env, {
    GEMINI_API_KEY: { get() { assert.fail('Paid key must not be accessed'); } },
    EDITS: { get() { assert.fail('Grading must not write D1 or reset FSRS'); } }
  });
  const data = JSON.stringify(body);
  const response = await worker.fetch(new Request('https://local/api/practice/review', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': String(data.length) }, body: data
  }), env, {});
  assert.equal(response.status, 200);
  assert.equal((await response.json()).credential, 'free');
});
