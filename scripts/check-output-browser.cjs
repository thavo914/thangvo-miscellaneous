// Run against a local Vite preview. No live Gemini calls or production writes.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const assert = require('node:assert/strict');
const root = process.env.OUTPUT_TEST_URL || 'http://127.0.0.1:8788';
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(root)) throw Error('Local preview URL required');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    extraHTTPHeaders: { 'Cf-Access-Authenticated-User-Email': `output-${Date.now()}@example.com` }
  });
  const p = await context.newPage();
  p.setDefaultTimeout(12000);
  await p.clock.setFixedTime(new Date('2026-12-28T03:00:00Z'));
  const errors = [], aiCalls = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.route('**/api/gemini/**', r => {
    if (!r.request().url().endsWith('/status')) aiCalls.push(r.request().url());
    return r.fulfill({ json: { available: false, supportedModels: [], defaultModel: '' } });
  });
  const chooseStep = i => p.locator('.session-steps button').nth(i).click();
  const doc = path => p.evaluate(path => { location.hash = 'doc=' + encodeURIComponent(path); }, path);
  const path = 'english/week-30/practice/day1-ai-practice.md';
  try {
    await p.goto(root + '/#practice', { waitUntil: 'networkidle' });
    await p.waitForSelector('.daily-session');
    assert.match(await p.textContent('#doc-main-title'), /Báo tiến độ/);
    assert.equal(await p.locator('.session-steps button').count(), 4);
    assert.match(await p.textContent('.badge-time'), /50/);
    assert.equal(await p.locator('.output-writing').count(), 3);
    assert.equal(await p.locator('.chat-reply-input').count(), 3);
    assert.match(await p.textContent('.session-controls'), /10:00/);
    await p.evaluate(path => {
      learningStore.set(`day:${path}`, { index: 4, total: 5, remaining: {}, until: null });
      for (let i = 0; i < 5; i++) learningStore.set(`block:${i}:${path}`, true);
    }, path);
    await p.reload({ waitUntil: 'networkidle' });
    await p.waitForSelector('.daily-session');
    assert.equal(await p.locator('.session-steps button.finished').count(), 0);
    assert.equal(await p.evaluate(path => learningStore.get(`day:${path}`)?.total, path), 5);
    await p.locator('.output-writing').nth(0).fill('I plan on checking the logs after lunch.');

    await p.getByRole('button', { name: '⚡ Trả lời 1 câu', exact: true }).click();
    await p.locator('.flash-answer-input').fill('I plan on visiting my parents after the run.');
    await p.locator('.flash-reveal-btn').click();
    await p.locator('.flash-rate-btn.slow').click();
    await p.locator('.flash-prev').click();
    assert.equal(await p.locator('.flash-answer-input').inputValue(), 'I plan on visiting my parents after the run.');
    await chooseStep(1);
    assert.match(await p.textContent('.session-controls'), /15:00/);
    await p.locator('.output-writing').nth(1).fill("I'd move dinner rather than cancel it. I still want to see my friend.");
    await p.getByRole('button', { name: '💬 Hội thoại', exact: true }).click();
    await p.locator('.chat-reply-input').first().fill('Could we meet at seven instead? I need to finish a report.');
    await chooseStep(2);
    assert.match(await p.textContent('.session-controls'), /20:00/);
    const answer = "I wouldn't promise a fixed time. We need the final file. We have yesterday's snapshot on hand. I'll check again in thirty minutes.";
    await p.locator('.output-writing').nth(2).fill(answer);
    await p.locator('.output-writing').nth(2).locator('..').getByRole('button', { name: 'Chấm bài với Gemini', exact: true }).click();
    await p.waitForSelector('#view-chat.active');
    // Resolve by DOM if the chat form uses a different id in this app version.
    const prompt = await p.evaluate(() => [...document.querySelectorAll('#view-chat textarea')].map(el => el.value).join('\n'));
    assert.ok(prompt.includes(answer));
    assert.ok(prompt.includes('Should you promise'));
    await p.evaluate(() => { for (const el of document.querySelectorAll('#view-chat textarea')) el.value = ''; });
    await p.evaluate(() => { location.hash = 'practice'; });
    await p.waitForSelector('.daily-session');
    await chooseStep(3);
    assert.match(await p.textContent('.session-controls'), /05:00/);
    assert.match(await p.textContent('.output-slow-recall'), /planning for the weekend/);
    await p.fill('.eq-wrong', 'I plan go.');
    await p.fill('.eq-fix', 'I plan on going.');
    await p.fill('.eq-phrase', 'plan on');
    await p.selectOption('.eq-tag', 'E1');
    await p.selectOption('.eq-severity', '🔁 Lặp');
    await p.click('.eq-add');
    assert.match(await p.locator('.session-log textarea').last().inputValue(), /\| E1 \| plan on \| 🔁 Lặp \|/);
    await p.waitForFunction(async () => {
      const data = await studyRequest('progress', {});
      return data.rows.some(row => row.key.startsWith('notes:english/week-30/') && row.value.includes('🔁 Lặp'));
    });
    await p.reload({ waitUntil: 'networkidle' });
    await p.waitForSelector('.daily-session');
    await chooseStep(0);
    assert.equal(await p.locator('.output-writing').nth(0).inputValue(), 'I plan on checking the logs after lunch.');
    await chooseStep(2);
    assert.equal(await p.locator('.output-writing').nth(2).inputValue(), answer);
    const summary = await p.evaluate(() => outputWeekFeedback(30).join('\n'));
    assert.match(summary, /E1\*\*: 1/);
    assert.match(summary, /planning for the weekend/);
    assert.ok(!summary.includes('week-31'));
    await doc('english/week-30/practice/day6-ai-wrapup.md');
    await p.waitForFunction(() => document.querySelectorAll('.session-steps button').length === 3);
    assert.match(await p.textContent('.badge-time'), /30/);
    await chooseStep(1);
    assert.ok(await p.locator('.output-writing').isVisible());
    await chooseStep(2);
    assert.match(await p.textContent('.output-slow-recall'), /planning for the weekend/);

    // Explicit future week navigation must not be redirected to the active week.
    await p.locator('[aria-label="Chọn tuần luyện tập"]').selectOption('33');
    await p.waitForFunction(() => document.querySelector('.session-week strong')?.textContent.includes('33'));
    await p.locator('.session-days a').first().click();
    await p.waitForSelector('.daily-session');
    assert.match(await p.textContent('#doc-main-title'), /Đồng tình/);
    assert.equal(await p.locator('.session-steps button').count(), 4);
    await p.setViewportSize({ width: 375, height: 820 });
    await chooseStep(2);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.ok(await p.locator('.output-writing').nth(2).isVisible());
    await p.setViewportSize({ width: 320, height: 820 });
    await chooseStep(3);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.ok(await p.locator('.eq-phrase').isVisible());

    // Legacy five-block lesson remains interactive; no completed state leaks into new lessons.
    await doc('english/week-29/practice/day1-ai-practice.md');
    await p.waitForFunction(() => document.querySelectorAll('.session-steps button').length === 5);
    await doc(path);
    await p.waitForFunction(() => document.querySelectorAll('.session-steps button').length === 4);
    assert.equal(aiCalls.length, 0);
    assert.deepEqual(errors, []);
    console.log('Passed: Week 30 Monday, 10/15/20/5 layout, writing/chat drafts sync, slow cards, five-field errors, real-answer grading handoff, Week 33 navigation, legacy layout, mobile 375/320px; zero live Gemini.');
  } finally {
    await context.close();
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
