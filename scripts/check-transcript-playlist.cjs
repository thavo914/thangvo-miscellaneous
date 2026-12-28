// Local-only browser regression. The audio is silent PCM, not music.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const assert = require('node:assert/strict');
const root = process.env.TRANSCRIPT_TEST_URL || 'http://127.0.0.1:8788';
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(root)) throw Error('Use an isolated local preview');
const id = n => n.toString(16).padStart(64, '0');
const rows = [
  [1, 'Conversation 66', 50], [2, 'Conversation 67', 20],
  [3, 'Conversation 68', 30], [4, 'Conversation 69', 40],
  [5, 'Podcast · Weekend plans', 100], [6, 'Short Talk 63', 10],
  [7, 'Conversation 66 · Latest copy', 60], [8, 'Podcast · No audio', 70],
  [9, 'Conversation 71', 90]
].map(([n, title, rank]) => ({ id: id(n), title, updated: 1798430000000 + rank * 1000, saved: 1, total: 1 }));
const wav = Buffer.alloc(44 + 16000 * 2 * 120);
wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVE', 8);
wav.write('fmt ', 12); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(16000, 24); wav.writeUInt32LE(32000, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
wav.write('data', 36); wav.writeUInt32LE(wav.length - 44, 40);

(async () => {
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true });
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 },
    extraHTTPHeaders: { 'Cf-Access-Authenticated-User-Email': `playlist-${Date.now()}@example.com` } });
  p.setDefaultTimeout(12000);
  const errors = [], expired = new Set();
  let delayedProbe, modelCalls = 0;
  p.on('pageerror', e => errors.push(e.message));
  await p.route('https://dailydictation.com/**', r => r.fulfill({ contentType: 'text/html', body: '<p>Local listening fixture</p>' }));
  for (const endpoint of ['**/api/transcript', '**/api/study/analyze']) {
    await p.route(endpoint, r => { modelCalls++; return r.fulfill({ status: 503, json: { error: 'Models disabled in this test' } }); });
  }
  await p.route('**/api/study/transcripts', r => r.fulfill({ json: { items: rows } }));
  await p.route('**/api/transcript/audio/**', async r => {
    const key = new URL(r.request().url()).pathname.split('/').at(-1);
    if (delayedProbe && r.request().headers().range === 'bytes=0-0') {
      const wait = delayedProbe; delayedProbe = null; await wait;
    }
    return expired.has(key) ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ contentType: 'audio/wav', body: wav });
  });
  const row = n => p.locator(`[data-transcript-id="${id(n)}"]`);
  const playing = n => p.waitForFunction(key => {
    const a = document.querySelector('#lesson-audio-player');
    return a.src.includes(key) && !a.paused && a.readyState >= 1;
  }, id(n));
  const ended = () => p.evaluate(() => {
    const a = document.querySelector('#lesson-audio-player'); a.pause(); a.dispatchEvent(new Event('ended'));
  });
  try {
    await p.goto(root + '/#dictation', { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => Boolean(document.querySelector('#toeic-sched-jump')?.onchange));
    await p.selectOption('#toeic-sched-jump', '119');
    await p.evaluate(ids => { for (const key of ids) learningStore.set(`has_audio:${key}`, true); }, rows.filter(r => r.id !== id(8)).map(r => r.id));
    await p.click('#tab-btn-transcript');
    await p.waitForSelector('[data-transcript-id]');
    assert.deepEqual(await p.locator('.lesson-history-row').evaluateAll(els => els.map(e => e.dataset.transcriptId)),
      [9, 7, 1, 4, 3, 2, 6].map(id));
    await p.selectOption('#lesson-sort', 'oldest');
    assert.equal(await p.locator('.lesson-history-row').first().getAttribute('data-transcript-id'), id(6));
    await p.selectOption('#lesson-sort', 'newest');
    assert.match(await p.textContent('#lesson-playlist-info'), /4\/4/);
    assert.equal(await p.locator('.lesson-row-select input:checked').count(), 4);
    await p.click('#lesson-playlist-btn'); await playing(7);
    for (const n of [2, 3, 4]) { await ended(); await playing(n); }
    await ended();
    assert.equal(await p.getAttribute('#lesson-playlist-btn', 'aria-pressed'), 'false');

    // Missing one scheduled audio is reported, never replaced by the new dictation lesson.
    await p.evaluate(key => learningStore.set(`has_audio:${key}`, null), id(3));
    await p.click('[data-cat="all"]');
    assert.equal(await p.locator('.lesson-history-row').first().getAttribute('data-transcript-id'), id(5));
    assert.match(await p.textContent('#lesson-playlist-info'), /3\/4.*Conversation 68/);
    assert.equal(await row(8).locator('input').isDisabled(), true);
    await p.selectOption('#lesson-playlist-mode', 'custom');
    await p.fill('#lesson-filter', 'Podcast');
    await row(5).locator('input').check();
    await p.fill('#lesson-filter', '');
    await p.click('[data-cat="toeic"]');
    await row(6).locator('input').check();
    assert.match(await p.textContent('#lesson-playlist-info'), /Đã chọn 2 bài/);
    await p.waitForFunction(async () => {
      const data = await studyRequest('progress', {});
      return data.rows.some(r => r.key === 'playlist:transcript' && r.value?.ids.length === 2);
    });
    await p.reload({ waitUntil: 'networkidle' });
    await p.click('[data-cat="all"]');
    assert.equal(await p.inputValue('#lesson-playlist-mode'), 'custom');
    assert.equal(await row(5).locator('input').isChecked(), true);
    assert.equal(await row(6).locator('input').isChecked(), true);
    await p.fill('#lesson-filter', 'Short Talk');
    await p.click('#lesson-playlist-btn'); await playing(5); // selected podcast survives filter
    await ended(); await playing(6);
    await ended();
    await p.fill('#lesson-filter', '');

    // Starting a one-item playlist on an already playing track restarts, not toggles pause.
    await p.click('#lesson-playlist-clear');
    await row(5).locator('input').check();
    await row(5).locator('.lesson-row-play').click(); await playing(5);
    await p.click('#lesson-playlist-btn'); await playing(5);
    assert.match(await p.textContent('#lesson-audio-now'), /1\/1/);
    await p.click('#lesson-playlist-btn');

    // Expired audio is skipped. Repeated tracks respect the per-track repeat count.
    await p.evaluate(key => learningStore.set(`has_audio:${key}`, true), id(3));
    await p.selectOption('#lesson-playlist-mode', 'review');
    expired.add(id(7));
    await p.selectOption('#lesson-audio-repeat', '2');
    await p.click('#lesson-playlist-btn'); await playing(2);
    await ended(); await playing(2);
    assert.match(await p.textContent('#lesson-audio-playcount'), /2\/2/);
    await ended(); await playing(3);
    await p.click('#lesson-playlist-btn');
    await p.selectOption('#lesson-audio-repeat', '1');

    // Stop during a pending availability probe must never start playback afterwards.
    let release;
    delayedProbe = new Promise(resolve => { release = resolve; });
    await p.click('#lesson-playlist-btn');
    await p.click('#lesson-playlist-btn');
    const pendingResponse = p.waitForResponse(r => r.url().includes('/api/transcript/audio/') &&
      r.request().headers().range === 'bytes=0-0');
    release();
    await pendingResponse;
    await p.waitForFunction(() => document.querySelector('#lesson-playlist-btn').getAttribute('aria-pressed') === 'false');
    assert.equal(await p.locator('#lesson-audio-player').evaluate(a => a.paused), true);
    for (const width of [375, 320]) {
      await p.setViewportSize({ width, height: 820 });
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow ${width}`);
      assert.ok(await p.locator('#lesson-playlist-mode').isVisible());
    }
    assert.equal(await p.locator('#lesson-audio-player').evaluate(a => a.paused), true);
    assert.equal(modelCalls, 0);
    assert.deepEqual(errors, []);
    console.log('Passed: newest/oldest history without pinning, four scheduled reviews, missing/expired audio, multi-select across filters/reload, ordered playback and repeats, restart same track, cancellation, mobile 375/320px. No model or external audio calls.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
