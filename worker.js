import { GoogleGenAI } from '@google/genai/web';
import { analyzeDoc, renderMarkdown } from './markdown.js';
import { chat, connectVoice, geminiStatus, transcriptLesson } from './gemini.js';
import { study } from './study.js';

const fail = (status, error) => Response.json({ success: false, error }, { status });
const AUDIO_RETENTION_DAYS = 30;
const AUDIO_RETENTION_MS = AUDIO_RETENTION_DAYS * 24 * 60 * 60 * 1000;
const AUDIO_MAX_BYTES = 15 * 1024 * 1024;
const AUDIO_CONTENT_TYPE = /^audio\/(mpeg|mp3|mp4|x-m4a|m4a|wav|webm|ogg)$/i;

function validAudioId(id) {
  return typeof id === 'string' && /^[0-9a-f]{64}$/.test(id);
}

function audioKey(user, id) {
  return `audio/${encodeURIComponent(user)}/${id}`;
}

async function pruneExpiredAudio(bucket) {
  if (!bucket) return;
  const cutoff = Date.now() - AUDIO_RETENTION_MS;
  let cursor;
  do {
    const page = await bucket.list({ prefix: 'audio/', cursor, limit: 200 });
    const expired = page.objects
      .filter(obj => obj.uploaded && obj.uploaded.getTime() < cutoff)
      .map(obj => obj.key);
    if (expired.length) await bucket.delete(expired);
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
}

async function handleAudio(request, env, ctx, user, id) {
  if (!env.AUDIO) return fail(503, 'Audio storage (R2) is not configured.');
  if (!validAudioId(id)) return fail(400, 'Invalid audio ID.');
  const key = audioKey(user, id);

  if (request.method === 'GET') {
    const rangeHeader = request.headers.get('Range');
    const object = await env.AUDIO.get(key, rangeHeader ? { range: request.headers } : undefined);
    if (!object) return fail(404, 'Audio not found.');
    if (object.uploaded && Date.now() - object.uploaded.getTime() > AUDIO_RETENTION_MS) {
      ctx.waitUntil(env.AUDIO.delete(key));
      return fail(404, 'Audio expired.');
    }
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    if (!headers.get('Content-Type')) headers.set('Content-Type', 'audio/mpeg');
    headers.set('Accept-Ranges', 'bytes');
    headers.set('Cache-Control', 'private, max-age=3600');
    if (object.range && rangeHeader) {
      const { offset = 0, length = object.size - offset } = object.range;
      headers.set('Content-Range', `bytes ${offset}-${offset + length - 1}/${object.size}`);
      headers.set('Content-Length', String(length));
      return new Response(object.body, { status: 206, headers });
    }
    headers.set('Content-Length', String(object.size));
    return new Response(object.body, { status: 200, headers });
  }

  if (request.method === 'PUT') {
    const contentType = (request.headers.get('Content-Type') || '').split(';')[0].trim();
    if (!AUDIO_CONTENT_TYPE.test(contentType)) {
      return fail(415, 'Chỉ hỗ trợ file âm thanh (MP3, M4A, WAV, OGG, WEBM).');
    }
    const length = Number(request.headers.get('Content-Length'));
    if (!length || length > AUDIO_MAX_BYTES) {
      return fail(413, 'File âm thanh tối đa 15 MB.');
    }
    await env.AUDIO.put(key, request.body, {
      httpMetadata: { contentType },
      customMetadata: { uploadedAt: String(Date.now()), user }
    });
    ctx.waitUntil(pruneExpiredAudio(env.AUDIO));
    return Response.json({ success: true, size: length, retentionDays: AUDIO_RETENTION_DAYS });
  }

  if (request.method === 'DELETE') {
    await env.AUDIO.delete(key);
    return Response.json({ success: true });
  }

  return fail(405, 'Method not allowed.');
}

async function handleIntervalsSync(env, url) {
  const apiKey = (env.INTERVALS_API_KEY || '').trim();
  if (!apiKey) {
    return Response.json({
      success: false,
      unconfigured: true,
      error: 'Chưa cấu hình INTERVALS_API_KEY trong Cloudflare Worker Secrets.'
    }, { status: 503 });
  }
  const athleteId = (env.INTERVALS_ATHLETE_ID || '0').trim() || '0';
  const days = Math.min(60, Math.max(7, Number(url.searchParams.get('days')) || 28));
  const now = new Date();
  const fmt = d => d.toISOString().slice(0, 10);
  const newest = fmt(now);
  const oldest = fmt(new Date(now.getTime() - days * 86400000));
  const auth = `Basic ${btoa(`API_KEY:${apiKey}`)}`;
  const headers = { Authorization: auth, Accept: 'application/json' };
  const base = `https://intervals.icu/api/v1/athlete/${encodeURIComponent(athleteId)}`;

  const [actRes, wellRes] = await Promise.all([
    fetch(`${base}/activities?oldest=${oldest}&newest=${newest}`, { headers }),
    fetch(`${base}/wellness?oldest=${oldest}&newest=${newest}`, { headers })
  ]);

  if (!actRes.ok) {
    const detail = await actRes.text().catch(() => '');
    return fail(actRes.status === 401 ? 401 : 502, `Intervals.icu API lỗi (${actRes.status}): ${detail.slice(0, 160)}`);
  }

  const rawActivities = await actRes.json().catch(() => []);
  const rawWellness = wellRes.ok ? await wellRes.json().catch(() => []) : [];

  const activities = (Array.isArray(rawActivities) ? rawActivities : [])
    .filter(a => a && a.start_date_local)
    .map(a => {
      const type = String(a.type || '');
      const isRun = /run/i.test(type);
      const distanceM = Number(a.distance) || 0;
      const movingSec = Number(a.moving_time) || Number(a.elapsed_time) || 0;
      const distanceKm = Number((distanceM / 1000).toFixed(2));
      const paceSecPerKm = isRun && distanceKm > 0.2 && movingSec > 0 ? Math.round(movingSec / distanceKm) : null;
      let cadence = a.average_cadence != null ? Math.round(Number(a.average_cadence)) : null;
      if (isRun && cadence && cadence < 120) cadence *= 2;
      return {
        id: String(a.id || ''),
        date: String(a.start_date_local).slice(0, 10),
        name: String(a.name || type || 'Activity'),
        type,
        isRun,
        distanceKm,
        movingSec,
        paceSecPerKm,
        avgHr: a.average_heartrate != null ? Math.round(Number(a.average_heartrate)) : null,
        maxHr: a.max_heartrate != null ? Math.round(Number(a.max_heartrate)) : null,
        cadence,
        elevationGain: a.total_elevation_gain != null ? Math.round(Number(a.total_elevation_gain)) : null,
        load: a.icu_training_load != null ? Math.round(Number(a.icu_training_load)) : null
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const wellness = (Array.isArray(rawWellness) ? rawWellness : [])
    .filter(w => w && w.id)
    .map(w => ({
      date: String(w.id).slice(0, 10),
      hrv: w.hrv != null ? Math.round(Number(w.hrv)) : null,
      restingHr: w.restingHR != null ? Math.round(Number(w.restingHR)) : null,
      sleepSec: w.sleepSecs != null ? Number(w.sleepSecs) : null,
      weight: w.weight != null ? Number(Number(w.weight).toFixed(1)) : null
    }))
    .sort((a, b) => b.date.localeCompare(a.date));

  // Current Monday -> Sunday week in UTC+7 (Vietnam)
  const vnNow = new Date(Date.now() + 7 * 3600000);
  const dow = vnNow.getUTCDay() || 7; // Mon=1..Sun=7
  const mon = new Date(Date.UTC(vnNow.getUTCFullYear(), vnNow.getUTCMonth(), vnNow.getUTCDate() - (dow - 1)));
  const weekStart = mon.toISOString().slice(0, 10);
  const last7Start = new Date(vnNow.getTime() - 6 * 86400000).toISOString().slice(0, 10);

  const runs = activities.filter(a => a.isRun);
  const weekKm = Number(runs.filter(r => r.date >= weekStart).reduce((s, r) => s + r.distanceKm, 0).toFixed(1));
  const last7Km = Number(runs.filter(r => r.date >= last7Start).reduce((s, r) => s + r.distanceKm, 0).toFixed(1));
  const mafRuns = runs.filter(r => r.avgHr && r.avgHr <= 149 && r.paceSecPerKm && r.distanceKm >= 3).slice(0, 6);
  const mafAvgPaceSec = mafRuns.length
    ? Math.round(mafRuns.reduce((s, r) => s + r.paceSecPerKm, 0) / mafRuns.length)
    : null;

  const hrvEntries = wellness.filter(w => w.hrv != null);
  const latestHrv = hrvEntries[0]?.hrv ?? null;
  const hrv7 = hrvEntries.slice(0, 7);
  const avgHrv7 = hrv7.length ? Math.round(hrv7.reduce((s, w) => s + w.hrv, 0) / hrv7.length) : null;
  const latestRhr = wellness.find(w => w.restingHr != null)?.restingHr ?? null;
  const latestWeight = wellness.find(w => w.weight != null)?.weight ?? null;
  const latestSleepSec = wellness.find(w => w.sleepSec != null)?.sleepSec ?? null;

  return Response.json({
    success: true,
    syncedAt: new Date().toISOString(),
    weekStart,
    summary: { weekKm, last7Km, mafAvgPaceSec, latestHrv, avgHrv7, latestRhr, latestWeight, latestSleepSec },
    activities: activities.slice(0, 15),
    wellness: wellness.slice(0, 14)
  }, { headers: { 'Cache-Control': 'no-store' } });
}

function validPath(file) {
  return typeof file === 'string' && file.length <= 512 &&
    /^(english|running)\/.+\.md$/.test(file) && !/[\\?#%\x00-\x1f]/.test(file) &&
    file.split('/').every(part => part && !part.startsWith('.') && part !== 'AGENTS.md');
}

function libraryAsset(env, url, file) {
  const path = file.split('/').map(encodeURIComponent).join('/');
  return env.ASSETS.fetch(new URL(`/_library/${path}.json`, url).href);
}

async function listDocuments(env, url) {
  const [base, edits] = await Promise.all([
    libraryAsset(env, url, 'index'),
    env.EDITS.prepare('SELECT metadata FROM edits').all()
  ]);
  if (!base.ok) throw new Error('Missing document index');
  const byPath = new Map((await base.json()).map(doc => [doc.path, doc]));
  for (const { metadata } of edits.results) {
    const doc = JSON.parse(metadata);
    byPath.set(doc.path, doc);
  }
  const documents = [...byPath.values()];
  if (url.pathname === '/api/stats') {
    const categories = Object.create(null);
    for (const { category } of documents) categories[category] = (categories[category] || 0) + 1;
    return Response.json({ success: true, totalDocuments: documents.length, categories, hasQuartoReport: false });
  }
  documents.sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));
  return Response.json({ success: true, count: documents.length, documents });
}

async function readDocument(env, url, file, raw = false) {
  if (!validPath(file)) return fail(400, 'Invalid Markdown path.');
  const edit = await env.EDITS.prepare('SELECT content FROM edits WHERE path = ?').bind(file).first();
  if (edit && !raw) return Response.json(await renderMarkdown(edit.content, file));
  const base = edit ? null : await libraryAsset(env, url, file);
  if (base && !base.ok) return fail(404, 'Document not found.');
  if (raw) {
    const content = edit ? edit.content : (await base.json()).rawMarkdown;
    return new Response(content, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
  return new Response(base.body, { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}

async function writeDocument(env, url, { path, content }, create) {
  if (create && typeof path === 'string' && !path.endsWith('.md')) path += '.md';
  if (!validPath(path)) return fail(400, 'Use a Markdown path under english/ or running/.');
  const conflict = () => fail(409, 'A file with this name already exists.');
  if (create) {
    const existing = await libraryAsset(env, url, path);
    if (existing.ok) return conflict();
    if (existing.status !== 404) return fail(502, 'Cannot check existing documents.');
    if (!content?.trim()) content = `# ${path.split('/').pop().slice(0, -3).replace(/[-_]/g, ' ')}\n`;
  }
  if (typeof content !== 'string') return fail(400, 'Content must be a string.');
  const doc = await renderMarkdown(content, path);
  const onConflict = create ? 'DO NOTHING' :
    'DO UPDATE SET content = excluded.content, metadata = excluded.metadata, updated_at = CURRENT_TIMESTAMP';
  const result = await env.EDITS.prepare(`
    INSERT INTO edits (path, content, metadata) VALUES (?, ?, ?)
    ON CONFLICT(path) ${onConflict}
  `).bind(path, content, JSON.stringify(analyzeDoc(path, content))).run();
  if (!result.meta.changes) return conflict();
  return Response.json({ ...doc, message: create ? 'File created successfully' : 'File saved successfully' });
}

async function route(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname;
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) return fail(403, 'Invalid origin.');
  const user = request.headers.get('Cf-Access-Authenticated-User-Email') || 'personal';
  if (path.startsWith('/api/transcript/audio/')) {
    return handleAudio(request, env, ctx, user, path.slice('/api/transcript/audio/'.length));
  }
  const studyRequest = (action, body = {}) => study(
    async (sql, ...args) => (await env.EDITS.prepare(sql).bind(...args).all()).results,
    user, action, body,
    action === 'analyze' && env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: env.GEMINI_API_KEY }) : null
  );
  if (request.method === 'GET') {
    if (path === '/api/study/deck') return libraryAsset(env, url, 'deck');
    if (path === '/api/study') return studyRequest('list');
    if (path === '/health' || path === '/api/health') {
      return Response.json({ status: 'ok', timestamp: new Date().toISOString() });
    }
    if (path === '/api/documents' || path === '/api/stats') return listDocuments(env, url);
    if (path === '/api/document') return readDocument(env, url, url.searchParams.get('path'));
    if (path === '/api/running/intervals') return handleIntervalsSync(env, url);
    if (path === '/api/gemini/status') return Response.json(geminiStatus(env.GEMINI_API_KEY));
    if (path === '/api/live' || path === '/live') {
      if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return fail(426, 'WebSocket required.');
      if (!env.GEMINI_API_KEY) return fail(503, 'Gemini is not configured.');
      const [client, server] = Object.values(new WebSocketPair());
      server.accept();
      ctx.waitUntil(connectVoice(new GoogleGenAI({ apiKey: env.GEMINI_API_KEY }), server, url));
      return new Response(null, { status: 101, webSocket: client });
    }
    if (/^\/(english|running)\/.+\.md$/.test(path)) {
      return readDocument(env, url, decodeURIComponent(path.slice(1)), true);
    }
    if (path === '/english/vocabulary/review-app/' || path === '/english/vocabulary/review-app/index.html') {
      return Response.redirect(new URL('/', url), 302);
    }
  }
  if (request.method === 'POST' && path.startsWith('/api/')) {
    if (!request.headers.get('Content-Type')?.startsWith('application/json')) return fail(415, 'JSON required.');
    const length = Number(request.headers.get('Content-Length'));
    if (!length || length > 1024 * 1024) return fail(413, 'Expected a JSON body of up to 1 MiB.');
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') return fail(400, 'Invalid JSON.');
    if (path.startsWith('/api/study/')) return studyRequest(path.slice('/api/study/'.length), body);
    if (path === '/api/document/preview') {
      if (typeof body.markdown !== 'string') return fail(400, 'Markdown is required.');
      return Response.json(await renderMarkdown(body.markdown));
    }
    if (path === '/api/document/create' || path === '/api/document/save') {
      return writeDocument(env, url, body, path.endsWith('/create'));
    }
    if (path === '/api/chat' || path === '/api/chat/stream' || path === '/api/transcript') {
      if (!env.GEMINI_API_KEY) return fail(503, 'Gemini is not configured.');
      const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
      return path === '/api/transcript' ? transcriptLesson(ai, body) : chat(ai, body, path.endsWith('/stream'));
    }
  }
  return fail(404, 'Not found.');
}

export default {
  async fetch(request, env, ctx) {
    try {
      return await route(request, env, ctx);
    } catch (error) {
      console.error('Miscellaneous request failed', new URL(request.url).pathname, error.name);
      return fail(500, 'Could not complete the request.');
    }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(pruneExpiredAudio(env.AUDIO));
  }
};
