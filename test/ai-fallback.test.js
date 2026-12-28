import test from 'node:test';
import assert from 'node:assert/strict';
import { createTextAI, textProviderStatus } from '../ai-provider.js';
import { chat, geminiStatus, transcriptLesson } from '../gemini.js';
import { study } from '../study.js';
import worker from '../worker.js';

const keys = { GEMINI_FREE_API_KEY: 'free-secret', GROQ_API_KEY: 'groq-secret' };
const allKeys = { ...keys, GEMINI_API_KEY: 'paid-secret' };
const options = { model: 'gemini-3.8-flash', contents: 'Explain this sentence.' };
const gemini = text => Response.json({ candidates: [{ content: { parts: [{ text }] }, finishReason: 'STOP' }] });
const groq = text => Response.json({ choices: [{ message: { content: text }, finish_reason: 'stop' }] });
const limit = (headers = {}, details = []) =>
  Response.json({ error: { message: 'Quota exceeded', details } }, { status: 429, headers });
function client(responses, env = keys) {
  let time = 0;
  const calls = [], waits = [];
  const ai = createTextAI(env, {
    now: () => time, random: () => 0,
    logger: () => {},
    sleep: async ms => { waits.push(ms); time += ms; },
    fetcher: async (url, init) => {
      calls.push({ url, ...init, json: JSON.parse(init.body) });
      assert.ok(responses.length, 'Unexpected extra provider call');
      const next = responses.shift();
      if (next instanceof Error) throw next;
      return next;
    }
  });
  return { ai, calls, waits };
}
const run = ai => ai.models.generateContent(options);

test('paid project takes precedence; status never exposes keys or claims verified billing', async () => {
  const { ai, calls } = client([gemini('OK')], allKeys);
  const result = await run(ai);
  assert.equal(result.provider, 'gemini');
  assert.equal(result.attempts, 1);
  assert.equal(result.fallback, false);
  assert.equal(calls[0].headers['x-goog-api-key'], allKeys.GEMINI_API_KEY);
  assert.equal(result.credential, 'paid');
  assert.ok(!calls[0].url.includes('secret'));
  const status = geminiStatus(allKeys);
  assert.equal(status.available, true);
  assert.equal(status.providers.length, 3);
  assert.deepEqual(status.providers.map(p => p.id), ['gemini-paid', 'gemini-free', 'groq']);
  assert.ok(!JSON.stringify(status).includes('secret'));
  assert.match(status.notice, /không bảo đảm miễn phí/);
  assert.equal(createTextAI({}), null);
  assert.equal(textProviderStatus({}).available, false);
  assert.equal(geminiStatus('old-key').available, true);
});

test('paid credit exhaustion uses Free with the same chosen model, never Groq first', async () => {
  const { ai, calls, waits } = client([Response.json({}, { status: 402 }), gemini('Free answer')], allKeys);
  const result = await run(ai);
  assert.equal(result.provider, 'gemini');
  assert.equal(result.credential, 'free');
  assert.equal(result.fallback, true);
  assert.equal(result.model, options.model);
  assert.deepEqual(calls.map(c => c.headers['x-goog-api-key']), ['paid-secret', 'free-secret']);
  assert.ok(calls.every(c => c.url.includes(encodeURIComponent(options.model))));
  assert.deepEqual(waits, []);
});

test('paid then Free then invalid Groq returns all three credential-specific diagnostics once', async () => {
  const { ai, calls, waits } = client([
    Response.json({}, { status: 402 }),
    Response.json({ error: { status: 'FAILED_PRECONDITION' } }, { status: 400 }),
    Response.json({}, { status: 401 })
  ], allKeys);
  const response = await chat(ai, { messages: [{ role: 'user', content: 'Hello' }] }, false);
  const result = await response.json();
  assert.equal(response.status, 503);
  assert.deepEqual(calls.map(c => c.headers['x-goog-api-key'] || c.headers.Authorization),
    ['paid-secret', 'free-secret', 'Bearer groq-secret']);
  assert.deepEqual(result.diagnostics.map(d => `${d.provider}:${d.credential || ''}:${d.status}`),
    ['gemini:paid:402', 'gemini:free:400', 'groq::401']);
  assert.deepEqual(waits, []);
});

test('the same key in Pay and Free settings is not tried twice', async () => {
  const { ai, calls } = client([Response.json({}, { status: 402 }), groq('Backup')],
    { ...allKeys, GEMINI_FREE_API_KEY: allKeys.GEMINI_API_KEY });
  assert.equal((await run(ai)).provider, 'groq');
  assert.equal(calls.length, 2);
});

test('short quota failures retry within each Gemini credential before the next credential', async () => {
  const { ai, calls, waits } = client([limit(), limit(), limit(), gemini('Free answer')], allKeys);
  assert.equal((await run(ai)).credential, 'free');
  assert.deepEqual(calls.map(c => c.headers['x-goog-api-key']), ['paid-secret', 'paid-secret', 'paid-secret', 'free-secret']);
  assert.deepEqual(waits, [1000, 2000]);
});

test('all three sources exhausted stay within the shared eight-call budget', async () => {
  const { ai, calls, waits } = client(Array.from({ length: 8 }, () => limit()), allKeys);
  const response = await chat(ai, { messages: [{ role: 'user', content: 'Hello' }] }, false);
  assert.equal(response.status, 429);
  assert.equal(calls.length, 8);
  assert.deepEqual(calls.map(c => c.headers['x-goog-api-key'] || c.headers.Authorization),
    ['paid-secret', 'paid-secret', 'paid-secret', 'free-secret', 'free-secret', 'free-secret',
      'Bearer groq-secret', 'Bearer groq-secret']);
  assert.deepEqual(waits, [1000, 2000, 1000, 2000, 1000]);
});

test('Gemini short 429 honors both Retry-After and RetryInfo then recovers without fallback', async () => {
  const { ai, calls, waits } = client([
    limit({ 'Retry-After': '2' }, [{ '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: '3s' }]),
    gemini('Recovered')
  ]);
  const result = await run(ai);
  assert.deepEqual(waits, [3000]);
  assert.equal(calls.length, 2);
  assert.equal(result.provider, 'gemini');
  assert.equal(result.attempts, 2);
});

test('Gemini 429 retries twice then falls back to Groq once, never the paid key', async () => {
  const { ai, calls, waits } = client([limit(), limit(), limit(), groq('Backup')]);
  const result = await run(ai);
  assert.deepEqual(waits, [1000, 2000]);
  assert.equal(calls.length, 4);
  assert.equal(result.model, 'openai/gpt-oss-20b');
  assert.equal(result.provider, 'groq');
  assert.equal(result.fallback, true);
  assert.equal(result.attempts, 4);
  assert.ok(calls.slice(0, 3).every(c => c.headers['x-goog-api-key'] === 'free-secret'));
  assert.equal(calls[3].headers.Authorization, 'Bearer groq-secret');
  assert.ok(!JSON.stringify(calls).includes('paid-secret'));
});

test('daily quota and zero quota skip same-provider retries', async () => {
  for (const violation of [{ quotaId: 'GenerateRequestsPerDayPerProject' }, { quotaId: 'PerMinute', quotaValue: '0' }]) {
    const { ai, calls, waits } = client([limit({}, [{ violations: [violation] }]), groq('Backup')]);
    assert.equal((await run(ai)).provider, 'groq');
    assert.equal(calls.length, 2);
    assert.deepEqual(waits, []);
  }
});

test('long Retry-After skips wait; a blocked provider is not retried by the next model', async () => {
  const { ai, calls, waits } = client([limit({ 'Retry-After': '60' }), groq('First'), groq('Second')]);
  assert.equal((await run(ai)).provider, 'groq');
  assert.equal((await ai.models.generateContent({ ...options, model: 'gemini-3.1-flash-lite' })).provider, 'groq');
  assert.deepEqual(waits, []);
  assert.equal(calls.filter(c => c.url.includes('googleapis')).length, 1);
});

test('Retry-After HTTP dates and fractional RetryInfo are respected', async () => {
  const { ai, waits } = client([limit({ 'Retry-After': new Date(5000).toUTCString() }), gemini('OK')]);
  await run(ai);
  assert.deepEqual(waits, [5000]);
  const second = client([limit({}, [{ retryDelay: '1.5s' }]), gemini('OK')]);
  await run(second.ai);
  assert.deepEqual(second.waits, [1500]);
});

test('both providers exhausted returns bounded 429 with retry hint, not a generic schema error', async () => {
  const { ai, calls, waits } = client([
    limit({ 'Retry-After': '120' }), limit({ 'Retry-After': '60' })
  ]);
  const response = await transcriptLesson(ai, { passages: ['The meeting will take place on Friday.'] });
  assert.equal(response.status, 429);
  assert.equal(response.headers.get('Retry-After'), '60');
  assert.equal((await response.json()).retryAfter, 60);
  assert.equal(calls.length, 2);
  assert.deepEqual(waits, []);
});

test('temporary server errors retry; network/auth/billing failures do not loop', async () => {
  const retry = client([Response.json({}, { status: 503 }), gemini('OK')]);
  assert.equal((await run(retry.ai)).provider, 'gemini');
  assert.deepEqual(retry.waits, [1000]);
  for (const first of [new TypeError('fetch failed'), ...[401, 403, 402].map(status => Response.json({}, { status }))]) {
    const { ai, calls, waits } = client([first, groq('Backup')]);
    assert.equal((await run(ai)).provider, 'groq');
    assert.equal(calls.length, 2);
    assert.deepEqual(waits, []);
  }
});

test('generic bad requests are not treated as quota or retried', async () => {
  for (const status of [400]) {
    const { ai, calls } = client([Response.json({}, { status })]);
    await assert.rejects(run(ai), error => error.status === status);
    assert.equal(calls.length, 1);
  }
});

test('Gemini inactive project, disabled API and invalid key HTTP 400 use Groq without pointless retries', async () => {
  for (const error of [
    { status: 'FAILED_PRECONDITION', message: 'Sensitive project details must not be forwarded' },
    { status: 'INVALID_ARGUMENT', details: [{ reason: 'API_KEY_INVALID' }] },
    { status: 'INVALID_ARGUMENT', details: [{ reason: 'SERVICE_DISABLED' }] }
  ]) {
    const { ai, calls, waits } = client([Response.json({ error }, { status: 400 }), groq('Backup')]);
    assert.equal((await run(ai)).provider, 'groq');
    assert.equal(calls.length, 2);
    assert.deepEqual(waits, []);
    assert.ok(!JSON.stringify(calls).includes('paid-secret'));
  }
});

test('an unavailable Gemini model can use Groq without retrying the nonexistent model', async () => {
  const { ai, calls, waits } = client([Response.json({ error: { status: 'NOT_FOUND' } }, { status: 404 }), groq('Backup')]);
  assert.equal((await run(ai)).provider, 'groq');
  assert.equal(calls.length, 2);
  assert.deepEqual(waits, []);
});

test('combined failures expose safe provider codes but never echo secrets, prompts or unknown upstream strings', async () => {
  const privateText = 'private-key-and-transcript-never-forward';
  const { ai, calls } = client([
    Response.json({ error: { status: 'FAILED_PRECONDITION', message: privateText } }, { status: 400 }),
    Response.json({ error: { code: privateText, message: privateText } }, { status: 401 })
  ]);
  const response = await chat(ai, { messages: [{ role: 'user', content: privateText }] }, false);
  const body = await response.json();
  assert.equal(response.status, 503);
  assert.match(body.error, /Gemini Free: HTTP 400.*FAILED_PRECONDITION/);
  assert.match(body.error, /Groq: HTTP 401.*AUTHENTICATION/);
  assert.deepEqual(body.diagnostics, [
    { provider: 'gemini', credential: 'free', status: 400, code: 'FAILED_PRECONDITION' },
    { provider: 'groq', status: 401, code: 'AUTHENTICATION' }
  ]);
  assert.ok(!JSON.stringify(body).includes(privateText));
  assert.equal(calls.length, 2);
});

test('HTTP content-policy refusals never route around a provider policy', async () => {
  const { ai, calls } = client([Response.json({ error: { code: 'content_policy_violation' } }, { status: 400 })]);
  const response = await chat(ai, { messages: [{ role: 'user', content: 'Test' }] }, false);
  assert.equal(response.status, 422);
  assert.equal((await response.json()).diagnostics[0].code, 'CONTENT_BLOCKED');
  assert.equal(calls.length, 1);
});

test('content refusals do not trigger cross-provider fallback', async () => {
  for (const payload of [
    { promptFeedback: { blockReason: 'SAFETY' } },
    { candidates: [{ finishReason: 'RECITATION' }] }
  ]) {
    const { ai, calls } = client([Response.json(payload)]);
    await assert.rejects(run(ai), error => error.status === 400);
    assert.equal(calls.length, 1);
  }
});

test('cancellation interrupts a retry and never calls Groq', async () => {
  const controller = new AbortController();
  let calls = 0;
  const ai = createTextAI(keys, {
    signal: controller.signal,
    fetcher: async () => { calls++; return limit(); },
    sleep: async () => { controller.abort(); controller.signal.throwIfAborted(); }
  });
  await assert.rejects(run(ai), { name: 'AbortError' });
  assert.equal(calls, 1);
});

test('Groq-only setup works; legacy Gemini key remains backwards compatible when no Free key exists', async () => {
  const only = client([groq('OK')], { GROQ_API_KEY: 'groq-secret' });
  assert.equal((await run(only.ai)).provider, 'groq');
  assert.equal(only.calls.length, 1);
  const old = client([gemini('OK')], { GEMINI_API_KEY: 'legacy-key' });
  await run(old.ai);
  assert.equal(old.calls[0].headers['x-goog-api-key'], 'legacy-key');
  assert.equal(textProviderStatus({ GROQ_API_KEY: 'key' }).liveAvailable, false);
});

test('Gemini REST keeps JSON schema/system prompt and excludes thinking from the result', async () => {
  const { ai, calls } = client([Response.json({
    candidates: [{ content: { parts: [{ thought: true, text: 'Not user output' }, { text: '{"ok":true}' }] } }]
  })]);
  const schema = { type: 'object', properties: { ok: { type: 'boolean' } }, required: ['ok'] };
  const result = await ai.models.generateContent({ ...options, config: {
    systemInstruction: 'Return JSON.', responseMimeType: 'application/json', responseJsonSchema: schema, temperature: 0
  } });
  assert.equal(result.text, '{"ok":true}');
  assert.deepEqual(calls[0].json.systemInstruction, { parts: [{ text: 'Return JSON.' }] });
  assert.deepEqual(calls[0].json.generationConfig.responseJsonSchema, schema);
  assert.equal(calls[0].json.generationConfig.temperature, 0);
});

test('without Groq, exhausted Gemini does not repeat the full retry chain on another model', async () => {
  const { ai, calls } = client([limit(), limit(), limit()], { GEMINI_FREE_API_KEY: 'key' });
  const response = await chat(ai, { messages: [{ role: 'user', content: 'Hello' }] }, false);
  assert.equal(response.status, 429);
  assert.equal(calls.length, 3);
});

test('Groq transport maps roles/system instructions and wraps array schemas without mutating originals', async () => {
  const schema = { type: 'array', items: { type: 'object', properties: { term: { type: 'string' } }, required: ['term'] } };
  const { ai, calls } = client([groq('{"items":[{"term":"take place"}]}')], { GROQ_API_KEY: 'key' });
  const result = await ai.models.generateContent({
    ...options, contents: [{ role: 'model', parts: [{ text: 'Previous answer' }] }],
    config: { systemInstruction: 'Return JSON', responseJsonSchema: schema }
  });
  assert.deepEqual(JSON.parse(result.text), [{ term: 'take place' }]);
  const body = calls[0].json;
  assert.deepEqual(body.messages, [{ role: 'system', content: 'Return JSON' }, { role: 'assistant', content: 'Previous answer' }]);
  assert.equal(body.response_format.json_schema.strict, true);
  assert.equal(body.response_format.json_schema.schema.additionalProperties, false);
  assert.equal(body.response_format.json_schema.schema.properties.items.items.additionalProperties, false);
  assert.equal(schema.items.additionalProperties, undefined);
});

const source = 'The meeting will take place on Friday.';
const term = { quote: 'take place', kind: 'B2', meaning: 'diễn ra', replacement: 'happen at a planned time',
  example: 'The meeting will / take place / on Friday.', type: 'vocab', level: 'B1',
  wordKind: 'Cụm động từ', pattern: 'an event + takes place' };
const lesson = { passages: [{ id: 1, terms: [term], simple: 'The meeting is on Friday.', chunked: term.example }],
  phrases: ['Thời gian: on Friday'], question: 'When is the meeting?' };

test('transcript honors an explicit allowed model and ignores unsupported model names', async () => {
  const selected = client([gemini(JSON.stringify(lesson))], allKeys);
  const result = await transcriptLesson(selected.ai, { passages: [source], model: 'gemini-3.1-flash-lite' });
  assert.equal(result.status, 200);
  assert.match(selected.calls[0].url, /gemini-3.1-flash-lite/);
  assert.equal((await result.json()).credential, 'paid');
  const unknown = client([gemini(JSON.stringify(lesson))], allKeys);
  await transcriptLesson(unknown.ai, { passages: [source], model: 'unsupported-model' });
  assert.match(unknown.calls[0].url, /gemini-3.8-flash/);
});

test('fallback transcript results retain validation, source quotes and actual provider/model', async () => {
  const { ai } = client([limit({ 'Retry-After': '60' }), groq(JSON.stringify(lesson))]);
  const response = await transcriptLesson(ai, { passages: [source] });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.provider, 'groq');
  assert.equal(result.model, 'openai/gpt-oss-20b');
  assert.deepEqual(result.passages, lesson.passages);
  const invalid = structuredClone(lesson);
  invalid.passages[0].terms[0].quote = 'invented phrase';
  const bad = client([groq(JSON.stringify(invalid)), groq(JSON.stringify(invalid))], { GROQ_API_KEY: 'key' });
  assert.equal((await transcriptLesson(bad.ai, { passages: [source] })).status, 502);
});

test('truncated output, empty output and oversized upstream bodies cannot become saved results', async () => {
  for (const response of [
    Response.json({ choices: [{ message: { content: '{"partial":' }, finish_reason: 'length' }] }),
    groq(''),
    new Response('x'.repeat(2 * 1024 * 1024 + 1))
  ]) {
    const { ai } = client([response], { GROQ_API_KEY: 'key' });
    await assert.rejects(run(ai), error => error.aiProviderError);
  }
});

test('chat SSE reports the real fallback model once, with no partial duplicate reply', async () => {
  const { ai, calls } = client([limit({ 'Retry-After': '60' }), groq('A simple answer.')]);
  const response = await chat(ai, { messages: [{ role: 'user', content: 'Explain it.' }] }, true);
  assert.equal(response.headers.get('Content-Type'), 'text/event-stream');
  const events = (await response.text()).trim().split('\n\n').map(line => JSON.parse(line.slice(6)));
  assert.equal(events[0].provider, 'groq');
  assert.equal(events[0].activeModel, 'openai/gpt-oss-20b');
  assert.equal(events.filter(event => event.text).length, 1);
  assert.equal(events.at(-1).done, true);
  assert.equal(calls.length, 2);
});

test('request call/deadline budgets remain bounded across callers trying another model', async () => {
  const eight = client(Array.from({ length: 8 }, () => gemini('OK')));
  for (let i = 0; i < 8; i++) await run(eight.ai);
  await assert.rejects(run(eight.ai), error => error.aiProviderError);
  assert.equal(eight.calls.length, 8);
  let time = 0, calls = 0;
  const ai = createTextAI(keys, {
    now: () => time, random: () => 0, sleep: async ms => { time += ms; },
    fetcher: async () => { calls++; time += 91000; return limit(); }
  });
  await assert.rejects(run(ai), error => error.aiProviderError);
  assert.equal(calls, 1);
});

test('study fallback returns complete cards but never writes cards/reviews on analysis or failure', async () => {
  const details = Object.fromEntries(['term', 'meaning', 'plain', 'kind', 'pattern', 'ipa', 'collocations',
    'alternatives', 'skeleton', 'chunked', 'example', 'rewrite', 'mistake', 'prompt', 'level'].map(k => [k, 'value']));
  Object.assign(details, { term: 'take place', level: 'B1', meaning: 'diễn ra',
    plain: 'Happen at a planned time.', kind: 'Cụm động từ', example: term.example });
  const { ai } = client([limit({ 'Retry-After': '60' }), groq(JSON.stringify({ items: [details] }))]);
  const query = () => { assert.fail('Analysis must not write data or reset FSRS'); };
  const body = { sentence: source, terms: ['take place'], type: 'vocab' };
  const response = await study(query, 'owner', 'analyze', { ...body, model: 'gemini-3.8-flash' }, ai);
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.provider, 'groq');
  assert.equal(result.cards[0].term, 'take place');
  const failed = client([limit({ 'Retry-After': '60' }), limit({ 'Retry-After': '60' })]);
  assert.equal((await study(query, 'owner', 'analyze', body, failed.ai)).status, 429);
});

test('Worker status, transcript and study routes work with only Groq configured', async t => {
  let upstream = lesson;
  t.mock.method(globalThis, 'fetch', async () => groq(JSON.stringify(upstream)));
  const env = { GROQ_API_KEY: 'groq-secret' };
  const status = await (await worker.fetch(new Request('https://local/api/gemini/status'), env, {})).json();
  assert.equal(status.available, true);
  assert.equal(status.providers[0].id, 'groq');
  assert.equal(status.liveAvailable, false);
  const body = JSON.stringify({ passages: [source] });
  const response = await worker.fetch(new Request('https://local/api/transcript', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': String(body.length) }, body
  }), env, {});
  assert.equal(response.status, 200);
  assert.equal((await response.json()).provider, 'groq');
  upstream = { items: [] };
  const analysis = JSON.stringify({ sentence: source, terms: ['take place'], type: 'vocab' });
  const studyResponse = await worker.fetch(new Request('https://local/api/study/analyze', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': String(analysis.length) }, body: analysis
  }), env, {});
  assert.equal(studyResponse.status, 502); // Reaches Groq then rejects incomplete cards, not missing GEMINI_API_KEY.
  assert.match((await studyResponse.json()).error, /đủ trường hợp lệ/);
  const noKeys = await worker.fetch(new Request('https://local/api/chat', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': '2' }, body: '{}'
  }), {}, {});
  assert.equal(noKeys.status, 503);
});
