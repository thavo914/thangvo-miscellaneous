// Local-only UI regression with fake AI responses. Never sends text to a real provider.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const assert = require('node:assert/strict');
const root = process.env.AI_TEST_URL || 'http://127.0.0.1:8788';
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(root)) throw Error('Use an isolated local preview');
const sentence = 'The meeting will take place on Friday.';
const meta = { provider: 'groq', model: 'openai/gpt-oss-20b', attempts: 4, fallback: true };
const card = Object.fromEntries(['term', 'meaning', 'plain', 'kind', 'pattern', 'ipa', 'collocations',
    'alternatives', 'skeleton', 'chunked', 'example', 'rewrite', 'mistake', 'prompt', 'level'].map(k => [k, 'value']));
Object.assign(card, { term: 'take place', level: 'B1', meaning: 'diễn ra', plain: 'Happen at a planned time.',
    kind: 'Cụm động từ', example: 'The meeting will / take place / on Friday.' });
const lesson = { success: true, ...meta, passages: [{ id: 1, terms: [], simple: 'The meeting is on Friday.',
    chunked: card.example }], phrases: ['Thời gian: on Friday'], question: 'When is the meeting?' };
(async () => {
    const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true });
    const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [], saved = [], requests = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route('https://dailydictation.com/**', r => r.fulfill({ contentType: 'text/html', body: '<p>Local fixture</p>' }));
    await p.route('**/api/gemini/status', r => r.fulfill({ json: {
        success: true, available: true, defaultModel: 'gemini-3.1-flash-lite',
        supportedModels: [{ id: 'gemini-3.1-flash-lite', name: 'Gemini Flash-Lite' },
            { id: 'gemini-3.8-flash', name: 'Gemini Flash' }],
        providers: [{ id: 'gemini-paid', name: 'Gemini Pay' }, { id: 'gemini-free', name: 'Gemini Free project' }, { id: 'groq', name: 'Groq' }]
    } }));
    await p.route('**/api/study/transcripts', r => r.fulfill({ json: { items: [] } }));
    await p.route('**/api/transcript', r => {
        requests.push(r.request().postDataJSON());
        return r.fulfill({ json: lesson });
    });
    await p.route('**/api/study/transcript-save', r => {
        saved.push(r.request().postDataJSON());
        return r.fulfill({ json: { success: true } });
    });
    await p.route('**/api/study/analyze', r => {
        requests.push(r.request().postDataJSON());
        return r.fulfill({ json: { cards: [card], ...meta } });
    });
    await p.route('**/api/chat/stream', r => {
        requests.push(r.request().postDataJSON());
        return r.fulfill({ contentType: 'text/event-stream', body: [
        { activeModel: meta.model, ...meta }, { text: 'The meeting happens on Friday.' }, { done: true }
        ].map(event => `data: ${JSON.stringify(event)}\n\n`).join('') });
    });
    try {
        await p.goto(root + '/#transcript');
        await p.waitForFunction(() => Boolean(document.querySelector('#lesson-input')?.oninput));
        await p.waitForFunction(() => document.querySelector('#lesson-model-select').options.length === 3);
        await p.selectOption('#lesson-model-select', 'gemini-3.8-flash');
        await p.fill('#lesson-input', sentence);
        await p.click('#lesson-run');
        await p.waitForFunction(() => document.querySelector('#lesson-status').textContent.includes('Đã phân tích'));
        assert.match(await p.textContent('#lesson-results'), /Groq · openai\/gpt-oss-20b · dự phòng/);
        assert.equal(saved[0].lesson.provider, 'groq');
        await p.click('#tab-btn-vocab');
        await p.click('#study-add');
        await p.fill('#study-sentence', sentence);
        await p.fill('#study-input', 'take place');
        await p.click('#study-analyze');
        await p.waitForFunction(() => document.querySelector('#study-status')?.textContent.includes('Groq'));
        assert.equal(await p.inputValue('#study-fields [data-field="meaning"]'), 'diễn ra');
        await p.click('#study-cancel');
        await p.click('#tab-btn-chat');
        await p.check('#chat-use-api'); // API is deliberately opt-in; prompt-only is the default.
        await p.fill('#chat-input-textarea', 'Explain the sentence.');
        await p.click('#btn-chat-send');
        await p.waitForFunction(() => document.querySelector('#gemini-status').textContent.includes('Groq'));
        assert.match(await p.textContent('#chat-messages-container'), /The meeting happens on Friday/);
        assert.equal(await p.inputValue('#chat-model-select'), 'gemini-3.8-flash');
        assert.ok(requests.every(request => request.model === 'gemini-3.8-flash'));
        await p.reload();
        await p.waitForFunction(() => document.querySelector('#chat-model-select').value === 'gemini-3.8-flash');
        assert.equal(await p.isChecked('#chat-use-api'), false);
        await p.setViewportSize({ width: 390, height: 844 });
        await p.click('#tab-btn-transcript');
        assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        assert.deepEqual(errors, []);
        console.log('PASS: shared model selection in transcript/cards/chat, reload persistence, fallback labels, provenance, mobile layout.');
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
