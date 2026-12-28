// Local-only grading UI regression. Provider responses are fixtures, never real requests.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const assert = require('node:assert/strict');
const root = process.env.OUTPUT_TEST_URL || 'http://127.0.0.1:8788';
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(root)) throw Error('Local preview URL required');
(async () => {
    const browser = await chromium.launch({ channel: 'chrome', headless: true });
    const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [], calls = [];
    let mode = 'success', release;
    p.on('pageerror', error => errors.push(error.message));
    await p.clock.setFixedTime(new Date('2026-12-28T03:00:00Z'));
    await p.route('https://dailydictation.com/**', route => route.fulfill({ contentType: 'text/html', body: 'Local fixture' }));
    await p.route('**/api/gemini/status', route => route.fulfill({ json: {
        available: true, supportedModels: [{ id: 'gemini-3.1-flash-lite', name: 'Flash-Lite' }, { id: 'gemini-3.8-flash', name: 'Flash' }],
        providers: [{ name: 'Gemini Pay' }, { name: 'Gemini Free' }]
    } }));
    await p.route('**/api/practice/review', async route => {
        const body = route.request().postDataJSON();
        calls.push(body);
        if (mode === 'pending') { await new Promise(resolve => { release = resolve; }); return route.abort().catch(() => {}); }
        if (mode === 'failure') return route.fulfill({ status: 503, json: { error: 'Gemini Free: FAILED_PRECONDITION | Groq: AUTHENTICATION' } });
        const submitted = body.answers.filter(answer => answer.answer.trim());
        return route.fulfill({ json: {
            success: true, provider: 'gemini', credential: 'free', model: body.model, attempts: 1, skipped: [],
            review: { summary: 'Kiểm tra verb pattern.', score: 8,
                feedback: submitted.map(answer => ({ id: answer.id, comment: 'Use plan on + V-ing.',
                    correction: 'I plan on going tomorrow.', plain: 'I plan on / going tomorrow.' })),
                errors: [{ original: 'I plan go', correction: 'I plan on going', group: 'E1', chunk: 'plan on', severity: '🆕 Mới' }],
                nextStep: 'Try two new sentences.' }
        } });
    });
    try {
        await p.goto(root + '/#practice', { waitUntil: 'networkidle' });
        await p.waitForSelector('.daily-session');
        assert.equal(calls.length, 0);
        await p.locator('.output-writing').first().fill('I plan go tomorrow.');
        await p.selectOption('[aria-label="Model Gemini Free để chấm bài"]', 'gemini-3.8-flash');
        await p.click('.output-grade-free');
        await p.waitForSelector('.output-grade-result[open]');
        const result = await p.inputValue('.output-grade-result textarea');
        assert.match(result, /Gemini Free/);
        assert.match(result, /8\/10/);
        assert.equal(calls[0].model, 'gemini-3.8-flash');
        assert.equal(await p.inputValue('.output-error-notes'), '');
        mode = 'failure';
        await p.click('.output-grade-free');
        await p.waitForFunction(() => document.querySelector('.output-grade-status').textContent.includes('FAILED_PRECONDITION'));
        assert.equal(await p.inputValue('.output-grade-result textarea'), result);
        assert.equal(await p.locator('.output-writing').first().inputValue(), 'I plan go tomorrow.');
        mode = 'pending';
        await p.click('.output-grade-free');
        await p.waitForFunction(() => !document.querySelector('.output-grade-stop').hidden);
        await p.click('.output-grade-stop');
        await p.waitForFunction(() => document.querySelector('.output-grade-status').textContent.includes('Đã dừng'));
        release?.();
        assert.equal(await p.inputValue('.output-grade-result textarea'), result);
        assert.equal(await p.isDisabled('.output-grade-free'), false);
        await p.setViewportSize({ width: 320, height: 844 });
        assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        assert.deepEqual(errors, []);
        console.log('PASS: explicit Free-only grading, model choice, preserved draft/feedback on failure and cancel, no automatic error saving, mobile.');
    } finally { release?.(); await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
