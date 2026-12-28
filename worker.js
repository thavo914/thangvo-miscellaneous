import { GoogleGenAI } from '@google/genai/web';
import { analyzeDoc, renderMarkdown } from './markdown.js';
import { chat, connectVoice, geminiStatus, transcribeAudio, transcriptLesson } from './gemini.js';
import { study } from './study.js';
import { createTextAI } from './ai-provider.js';
import { reviewPractice } from './practice-review.js';

const fail = (status, error) => Response.json({ success: false, error }, { status });
const AUDIO_RETENTION_DAYS = 90;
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

let runningTablesReady = false;
async function ensureRunningTables(db) {
  if (runningTablesReady || !db) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS running_activities (
      user TEXT NOT NULL,
      id TEXT NOT NULL,
      date TEXT NOT NULL,
      start_time TEXT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      is_run INTEGER NOT NULL DEFAULT 0,
      distance_km REAL NOT NULL DEFAULT 0,
      moving_sec INTEGER NOT NULL DEFAULT 0,
      pace_sec_per_km INTEGER,
      avg_hr INTEGER,
      max_hr INTEGER,
      cadence INTEGER,
      elevation_gain INTEGER,
      load INTEGER,
      weather_temp_c REAL,
      weather_feels_c REAL,
      weather_humidity INTEGER,
      weather_wind_kmh REAL,
      weather_code INTEGER,
      updated_at INTEGER NOT NULL,
      PRIMARY KEY (user, id)
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS running_wellness (
      user TEXT NOT NULL,
      date TEXT NOT NULL,
      hrv INTEGER,
      resting_hr INTEGER,
      sleep_sec INTEGER,
      weight REAL,
      updated_at INTEGER NOT NULL,
      PRIMARY KEY (user, date)
    )`)
  ]);
  // Idempotent migration for existing production D1 tables
  const extraCols = [
    'start_time TEXT',
    'weather_temp_c REAL',
    'weather_feels_c REAL',
    'weather_humidity INTEGER',
    'weather_wind_kmh REAL',
    'weather_code INTEGER'
  ];
  for (const col of extraCols) {
    try { await db.prepare(`ALTER TABLE running_activities ADD COLUMN ${col}`).run(); } catch { /* column already exists */ }
  }
  runningTablesReady = true;
}

async function fetchActivityWeather(activityId, startLocal, authHeaders) {
  try {
    const mapRes = await fetch(`https://intervals.icu/api/v1/activity/${encodeURIComponent(activityId)}/map`, { headers: authHeaders });
    if (!mapRes.ok) return null;
    const mapData = await mapRes.json().catch(() => null);
    const pt = mapData?.latlngs?.[0] || mapData?.bounds?.[0];
    if (!Array.isArray(pt) || pt.length < 2 || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) return null;

    const lat = Number(pt[0]).toFixed(4);
    const lng = Number(pt[1]).toFixed(4);
    const dateStr = String(startLocal || '').slice(0, 10);
    const hour = Math.min(23, Math.max(0, Number(String(startLocal || '').slice(11, 13)) || 6));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;

    const ageDays = (Date.now() - Date.parse(`${dateStr}T00:00:00Z`)) / 86400000;
    const host = ageDays > 60 ? 'https://archive-api.open-meteo.com/v1/archive' : 'https://api.open-meteo.com/v1/forecast';
    const wUrl = `${host}?latitude=${lat}&longitude=${lng}&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&start_date=${dateStr}&end_date=${dateStr}&timezone=Asia%2FHo_Chi_Minh`;
    const wRes = await fetch(wUrl);
    if (!wRes.ok) return null;
    const wJson = await wRes.json().catch(() => null);
    const h = wJson?.hourly;
    if (!h || !Array.isArray(h.temperature_2m) || h.temperature_2m[hour] == null) return null;

    return {
      tempC: Number(Number(h.temperature_2m[hour]).toFixed(1)),
      feelsC: h.apparent_temperature?.[hour] != null ? Number(Number(h.apparent_temperature[hour]).toFixed(1)) : null,
      humidity: h.relative_humidity_2m?.[hour] != null ? Math.round(Number(h.relative_humidity_2m[hour])) : null,
      windKmh: h.wind_speed_10m?.[hour] != null ? Math.round(Number(h.wind_speed_10m[hour])) : null,
      code: h.weather_code?.[hour] != null ? Number(h.weather_code[hour]) : null
    };
  } catch {
    return null;
  }
}

function summarizeRunningData(activities, wellness, fallbackWeight = null) {
  const vnNow = new Date(Date.now() + 7 * 3600000);
  const dow = vnNow.getUTCDay() || 7;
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

  // Last 6 Monday-Sunday weeks for bar chart
  const weeklyTotals = [];
  for (let w = 5; w >= 0; w--) {
    const startD = new Date(mon.getTime() - w * 7 * 86400000);
    const endD = new Date(startD.getTime() + 6 * 86400000);
    const startStr = startD.toISOString().slice(0, 10);
    const endStr = endD.toISOString().slice(0, 10);
    const km = Number(runs.filter(r => r.date >= startStr && r.date <= endStr).reduce((s, r) => s + r.distanceKm, 0).toFixed(1));
    weeklyTotals.push({ start: startStr, label: `${startStr.slice(8, 10)}/${startStr.slice(5, 7)}`, km });
  }

  const hrvEntries = wellness.filter(w => w.hrv != null);
  const latestHrv = hrvEntries[0]?.hrv ?? null;
  const hrv7 = hrvEntries.slice(0, 7);
  const avgHrv7 = hrv7.length ? Math.round(hrv7.reduce((s, w) => s + w.hrv, 0) / hrv7.length) : null;
  const latestRhr = wellness.find(w => w.restingHr != null)?.restingHr ?? null;
  const latestWeight = wellness.find(w => w.weight != null)?.weight ?? fallbackWeight;
  const latestSleepSec = wellness.find(w => w.sleepSec != null)?.sleepSec ?? null;

  return {
    weekStart,
    weeklyTotals,
    summary: { weekKm, last7Km, mafAvgPaceSec, latestHrv, avgHrv7, latestRhr, latestWeight, latestSleepSec }
  };
}

async function readRunningFromDb(db, user, fallbackWeight = null) {
  await ensureRunningTables(db);
  const [actRows, wellRows] = await Promise.all([
    db.prepare(`SELECT id, date, start_time, name, type, is_run, distance_km, moving_sec, pace_sec_per_km, avg_hr, max_hr, cadence, elevation_gain, load, weather_temp_c, weather_feels_c, weather_humidity, weather_wind_kmh, weather_code, updated_at
      FROM running_activities WHERE user = ? ORDER BY date DESC, id DESC LIMIT 60`).bind(user).all(),
    db.prepare(`SELECT date, hrv, resting_hr, sleep_sec, weight, updated_at
      FROM running_wellness WHERE user = ? ORDER BY date DESC LIMIT 30`).bind(user).all()
  ]);

  const activities = (actRows.results || []).map(r => ({
    id: r.id,
    date: r.date,
    startTime: r.start_time || null,
    name: r.name,
    type: r.type,
    isRun: Boolean(r.is_run),
    distanceKm: Number(r.distance_km) || 0,
    movingSec: Number(r.moving_sec) || 0,
    paceSecPerKm: r.pace_sec_per_km ?? null,
    avgHr: r.avg_hr ?? null,
    maxHr: r.max_hr ?? null,
    cadence: r.cadence ?? null,
    elevationGain: r.elevation_gain ?? null,
    load: r.load ?? null,
    weather: r.weather_temp_c != null ? {
      tempC: Number(r.weather_temp_c),
      feelsC: r.weather_feels_c != null ? Number(r.weather_feels_c) : null,
      humidity: r.weather_humidity ?? null,
      windKmh: r.weather_wind_kmh != null ? Number(r.weather_wind_kmh) : null,
      code: r.weather_code ?? null
    } : null
  }));
  const wellness = (wellRows.results || []).map(r => ({
    date: r.date,
    hrv: r.hrv ?? null,
    restingHr: r.resting_hr ?? null,
    sleepSec: r.sleep_sec ?? null,
    weight: r.weight != null ? Number(r.weight) : null
  }));
  const latestUpdated = Math.max(
    0,
    ...(actRows.results || []).map(r => Number(r.updated_at) || 0),
    ...(wellRows.results || []).map(r => Number(r.updated_at) || 0)
  );
  const { weekStart, weeklyTotals, summary } = summarizeRunningData(activities, wellness, fallbackWeight);
  return {
    syncedAt: latestUpdated ? new Date(latestUpdated).toISOString() : null,
    weekStart,
    weeklyTotals,
    summary,
    activities: activities.slice(0, 15),
    wellness: wellness.slice(0, 14)
  };
}

async function handleIntervalsSync(env, url, user) {
  const shouldSync = url.searchParams.get('sync') === '1';

  // Default GET: read persisted history directly from D1 (fast, cross-device, resilient)
  if (!shouldSync && env.EDITS) {
    const stored = await readRunningFromDb(env.EDITS, user);
    return Response.json({ success: true, fromDb: true, ...stored }, { headers: { 'Cache-Control': 'no-store' } });
  }

  const apiKey = (env.INTERVALS_API_KEY || '').trim();
  if (!apiKey) {
    return Response.json({
      success: false,
      unconfigured: true,
      error: 'Chưa cấu hình INTERVALS_API_KEY trong Cloudflare Worker Secrets.'
    }, { status: 503 });
  }
  const athleteId = (env.INTERVALS_ATHLETE_ID || '0').trim() || '0';
  const days = Math.min(90, Math.max(7, Number(url.searchParams.get('days')) || 42));
  const now = new Date();
  const fmt = d => d.toISOString().slice(0, 10);
  const newest = fmt(now);
  const oldest = fmt(new Date(now.getTime() - days * 86400000));
  const auth = `Basic ${btoa(`API_KEY:${apiKey}`)}`;
  const headers = { Authorization: auth, Accept: 'application/json' };
  const base = `https://intervals.icu/api/v1/athlete/${encodeURIComponent(athleteId)}`;

  const [actRes, wellRes, athRes] = await Promise.all([
    fetch(`${base}/activities?oldest=${oldest}&newest=${newest}`, { headers }),
    fetch(`${base}/wellness?oldest=${oldest}&newest=${newest}`, { headers }),
    fetch(base, { headers }).catch(() => null)
  ]);

  if (!actRes.ok) {
    const detail = await actRes.text().catch(() => '');
    return fail(actRes.status === 401 ? 401 : 502, `Intervals.icu API lỗi (${actRes.status}): ${detail.slice(0, 160)}`);
  }

  const rawActivities = await actRes.json().catch(() => []);
  const rawWellness = wellRes.ok ? await wellRes.json().catch(() => []) : [];
  const rawAthlete = athRes && athRes.ok ? await athRes.json().catch(() => null) : null;
  const profileWeight = rawAthlete?.icu_weight != null ? Number(Number(rawAthlete.icu_weight).toFixed(1)) : null;

  const parsedActivities = (Array.isArray(rawActivities) ? rawActivities : [])
    .filter(a => a && a.id && a.start_date_local)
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
        id: String(a.id),
        date: String(a.start_date_local).slice(0, 10),
        startTime: String(a.start_date_local).slice(0, 19),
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
        load: a.icu_training_load != null ? Math.round(Number(a.icu_training_load)) : null,
        weather: a.average_weather_temp != null ? {
          tempC: Number(Number(a.average_weather_temp).toFixed(1)),
          feelsC: a.average_feels_like != null ? Number(Number(a.average_feels_like).toFixed(1)) : null,
          humidity: a.average_humidity != null ? Math.round(Number(a.average_humidity)) : null,
          windKmh: a.average_wind_speed != null ? Math.round(Number(a.average_wind_speed) * 3.6) : null,
          code: null
        } : null
      };
    });

  const parsedWellness = (Array.isArray(rawWellness) ? rawWellness : [])
    .filter(w => w && w.id && (w.hrv != null || w.restingHR != null || w.sleepSecs != null || w.weight != null))
    .map(w => ({
      date: String(w.id).slice(0, 10),
      hrv: w.hrv != null ? Math.round(Number(w.hrv)) : null,
      restingHr: w.restingHR != null ? Math.round(Number(w.restingHR)) : null,
      sleepSec: w.sleepSecs != null ? Math.round(Number(w.sleepSecs)) : null,
      weight: w.weight != null ? Number(Number(w.weight).toFixed(1)) : null
    }));

  // Upsert synced activities and wellness rows into Cloudflare D1
  if (env.EDITS) {
    await ensureRunningTables(env.EDITS);

    // Enrich missing weather via GPS coordinates + Open-Meteo (skip already-cached rows, cap 12/sync)
    const existingW = await env.EDITS.prepare(
      'SELECT id FROM running_activities WHERE user = ? AND weather_temp_c IS NOT NULL'
    ).bind(user).all();
    const hasWeatherIds = new Set((existingW.results || []).map(r => r.id));
    const needWeather = parsedActivities
      .filter(a => !a.weather && !hasWeatherIds.has(a.id))
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 12);
    if (needWeather.length) {
      await Promise.all(needWeather.map(async a => {
        const w = await fetchActivityWeather(a.id, a.startTime, headers);
        if (w) a.weather = w;
      }));
    }

    const ts = Date.now();
    const stmts = [];
    for (const a of parsedActivities) {
      stmts.push(env.EDITS.prepare(`
        INSERT INTO running_activities
          (user, id, date, start_time, name, type, is_run, distance_km, moving_sec, pace_sec_per_km, avg_hr, max_hr, cadence, elevation_gain, load, weather_temp_c, weather_feels_c, weather_humidity, weather_wind_kmh, weather_code, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user, id) DO UPDATE SET
          date = excluded.date,
          start_time = COALESCE(excluded.start_time, running_activities.start_time),
          name = excluded.name,
          type = excluded.type,
          is_run = excluded.is_run,
          distance_km = excluded.distance_km,
          moving_sec = excluded.moving_sec,
          pace_sec_per_km = excluded.pace_sec_per_km,
          avg_hr = excluded.avg_hr,
          max_hr = excluded.max_hr,
          cadence = excluded.cadence,
          elevation_gain = excluded.elevation_gain,
          load = excluded.load,
          weather_temp_c = COALESCE(excluded.weather_temp_c, running_activities.weather_temp_c),
          weather_feels_c = COALESCE(excluded.weather_feels_c, running_activities.weather_feels_c),
          weather_humidity = COALESCE(excluded.weather_humidity, running_activities.weather_humidity),
          weather_wind_kmh = COALESCE(excluded.weather_wind_kmh, running_activities.weather_wind_kmh),
          weather_code = COALESCE(excluded.weather_code, running_activities.weather_code),
          updated_at = excluded.updated_at
      `).bind(
        user, a.id, a.date, a.startTime, a.name, a.type, a.isRun ? 1 : 0,
        a.distanceKm, a.movingSec, a.paceSecPerKm, a.avgHr, a.maxHr, a.cadence, a.elevationGain, a.load,
        a.weather?.tempC ?? null, a.weather?.feelsC ?? null, a.weather?.humidity ?? null, a.weather?.windKmh ?? null, a.weather?.code ?? null,
        ts
      ));
    }
    for (const w of parsedWellness) {
      stmts.push(env.EDITS.prepare(`
        INSERT INTO running_wellness (user, date, hrv, resting_hr, sleep_sec, weight, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user, date) DO UPDATE SET
          hrv = COALESCE(excluded.hrv, running_wellness.hrv),
          resting_hr = COALESCE(excluded.resting_hr, running_wellness.resting_hr),
          sleep_sec = COALESCE(excluded.sleep_sec, running_wellness.sleep_sec),
          weight = COALESCE(excluded.weight, running_wellness.weight),
          updated_at = excluded.updated_at
      `).bind(user, w.date, w.hrv, w.restingHr, w.sleepSec, w.weight, ts));
    }
    for (let i = 0; i < stmts.length; i += 50) {
      await env.EDITS.batch(stmts.slice(i, i + 50));
    }

    const stored = await readRunningFromDb(env.EDITS, user, profileWeight);
    return Response.json({
      success: true,
      fromDb: false,
      upserted: { activities: parsedActivities.length, wellness: parsedWellness.length },
      ...stored
    }, { headers: { 'Cache-Control': 'no-store' } });
  }

  parsedActivities.sort((a, b) => b.date.localeCompare(a.date));
  parsedWellness.sort((a, b) => b.date.localeCompare(a.date));
  const { weekStart, weeklyTotals, summary } = summarizeRunningData(parsedActivities, parsedWellness, profileWeight);
  return Response.json({
    success: true,
    fromDb: false,
    syncedAt: new Date().toISOString(),
    weekStart,
    weeklyTotals,
    summary,
    activities: parsedActivities.slice(0, 15),
    wellness: parsedWellness.slice(0, 14)
  }, { headers: { 'Cache-Control': 'no-store' } });
}

function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

async function handlePronunciation(request, env) {
  const apiKey = (env.AZURE_SPEECH_KEY || '').trim();
  if (!apiKey) {
    return Response.json({
      success: false,
      unconfigured: true,
      error: 'Chưa cấu hình AZURE_SPEECH_KEY và AZURE_SPEECH_REGION trong Cloudflare Secrets.'
    }, { status: 503 });
  }
  const region = (env.AZURE_SPEECH_REGION || 'southeastasia').trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(region)) return fail(500, 'AZURE_SPEECH_REGION không hợp lệ.');

  let referenceText = '';
  try {
    referenceText = decodeURIComponent(request.headers.get('X-Reference-Text') || '').trim();
  } catch {
    return fail(400, 'Đoạn văn mẫu không hợp lệ.');
  }
  if (!referenceText || referenceText.length > 1500) {
    return fail(400, 'Hãy nhập đoạn văn tiếng Anh từ 1 đến 1500 ký tự.');
  }

  const len = Number(request.headers.get('Content-Length') || 0);
  if (len > 4 * 1024 * 1024) return fail(413, 'File ghi âm tối đa 4 MB (~45 giây).');
  const wavBuffer = await request.arrayBuffer();
  if (!wavBuffer.byteLength || wavBuffer.byteLength > 4 * 1024 * 1024) {
    return fail(400, 'Đoạn ghi âm trống hoặc quá dài.');
  }

  const paHeader = toBase64Utf8(JSON.stringify({
    ReferenceText: referenceText,
    GradingSystem: 'HundredMark',
    Granularity: 'Phoneme',
    Dimension: 'Comprehensive',
    PhonemeAlphabet: 'IPA',
    EnableMiscue: true,
    EnableProsodyAssessment: true
  }));

  const endpoint = `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US&format=detailed`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': apiKey,
      'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000',
      Accept: 'application/json',
      'Pronunciation-Assessment': paHeader
    },
    body: wavBuffer
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    const msg = res.status === 401 || res.status === 403
      ? 'Azure Speech Key hoặc Region không đúng. Hãy kiểm tra lại AZURE_SPEECH_KEY / AZURE_SPEECH_REGION.'
      : `Azure Speech lỗi (${res.status}): ${detail.slice(0, 160)}`;
    return fail(res.status === 401 || res.status === 403 ? 401 : 502, msg);
  }

  const data = await res.json().catch(() => null);
  const best = data?.NBest?.[0];
  if (!best) {
    return Response.json({
      success: false,
      error: data?.RecognitionStatus === 'NoMatch' || data?.RecognitionStatus === 'InitialSilenceTimeout'
        ? 'Không nghe rõ giọng nói tiếng Anh trong đoạn ghi âm. Hãy thử nói rõ và gần micro hơn.'
        : `Azure không nhận diện được đoạn nói (${data?.RecognitionStatus || 'Unknown'}).`
    }, { status: 422 });
  }

  const pa = best.PronunciationAssessment || best;
  const round = v => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : null);
  const words = (Array.isArray(best.Words) ? best.Words : []).map(w => {
    const wpa = w.PronunciationAssessment || w;
    const phonemes = (Array.isArray(w.Phonemes) ? w.Phonemes : []).map(p => {
      const ppa = p.PronunciationAssessment || p;
      return {
        phoneme: String(p.Phoneme || ''),
        score: round(ppa.AccuracyScore)
      };
    });
    return {
      word: String(w.Word || ''),
      score: round(wpa.AccuracyScore),
      errorType: String(wpa.ErrorType || 'None'),
      phonemes
    };
  });

  return Response.json({
    success: true,
    overall: round(pa.PronScore ?? pa.AccuracyScore),
    accuracy: round(pa.AccuracyScore),
    fluency: round(pa.FluencyScore),
    completeness: round(pa.CompletenessScore),
    prosody: round(pa.ProsodyScore),
    recognized: String(best.Display || best.Lexical || ''),
    words
  }, { headers: { 'Cache-Control': 'no-store' } });
}

const AZURE_TTS_VOICES = new Set([
  'en-US-JennyNeural',
  'en-US-GuyNeural',
  'en-US-AriaNeural',
  'en-GB-SoniaNeural',
  'en-GB-RyanNeural',
  'en-AU-NatashaNeural'
]);

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function handleAzureTts(env, body) {
  const apiKey = (env.AZURE_SPEECH_KEY || '').trim();
  if (!apiKey) {
    return Response.json({
      success: false,
      unconfigured: true,
      error: 'Chưa cấu hình AZURE_SPEECH_KEY trong Cloudflare Secrets.'
    }, { status: 503 });
  }
  const region = (env.AZURE_SPEECH_REGION || 'southeastasia').trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(region)) return fail(500, 'AZURE_SPEECH_REGION không hợp lệ.');

  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  if (!text || text.length > 1500) return fail(400, 'Đoạn văn cần đọc phải từ 1 đến 1500 ký tự.');
  const voice = AZURE_TTS_VOICES.has(body?.voice) ? body.voice : 'en-US-JennyNeural';
  const lang = voice.slice(0, 5);
  const rateNum = Number(body?.rate);
  const ratePct = Number.isFinite(rateNum) && rateNum >= 0.7 && rateNum <= 1.3
    ? `${Math.round((rateNum - 1) * 100)}%`
    : '0%';

  const ssml = `<speak version='1.0' xml:lang='${lang}'><voice name='${voice}'><prosody rate='${ratePct}'>${escapeXml(text)}</prosody></voice></speak>`;
  const endpoint = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': apiKey,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'miscellaneous-study-app'
    },
    body: ssml
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    return fail(res.status === 401 || res.status === 403 ? 401 : 502, `Azure TTS lỗi (${res.status}): ${detail.slice(0, 140)}`);
  }
  return new Response(res.body, {
    status: 200,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'private, max-age=3600'
    }
  });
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
  if (request.method === 'POST' && path === '/api/transcribe') {
    if (!env.GEMINI_API_KEY) return fail(503, 'Gemini chưa được cấu hình.');
    const contentType = (request.headers.get('Content-Type') || 'audio/webm').split(';')[0].trim();
    if (!/^audio\/(webm|ogg|mp4|x-m4a|m4a|mpeg|mp3|wav)$/i.test(contentType)) {
      return fail(415, 'Định dạng audio không được hỗ trợ.');
    }
    const len = Number(request.headers.get('Content-Length') || 0);
    if (len > 6 * 1024 * 1024) return fail(413, 'Đoạn ghi âm tối đa 6 MB.');
    const buf = await request.arrayBuffer();
    if (!buf.byteLength || buf.byteLength > 6 * 1024 * 1024) {
      return fail(400, 'Đoạn ghi âm trống hoặc quá dài (tối đa 6 MB).');
    }
    return transcribeAudio(new GoogleGenAI({ apiKey: env.GEMINI_API_KEY }), buf, contentType);
  }
  if (request.method === 'POST' && path === '/api/pronunciation') {
    return handlePronunciation(request, env);
  }
  const studyRequest = (action, body = {}) => study(
    async (sql, ...args) => (await env.EDITS.prepare(sql).bind(...args).all()).results,
    user, action, body,
    action === 'analyze' ? createTextAI(env, { signal: request.signal }) : null
  );
  if (request.method === 'GET') {
    if (path === '/api/study/deck') return libraryAsset(env, url, 'deck');
    if (path === '/api/study') return studyRequest('list');
    if (path === '/health' || path === '/api/health') {
      return Response.json({ status: 'ok', timestamp: new Date().toISOString() });
    }
    if (path === '/api/documents' || path === '/api/stats') return listDocuments(env, url);
    if (path === '/api/document') return readDocument(env, url, url.searchParams.get('path'));
    if (path === '/api/running/intervals') return handleIntervalsSync(env, url, user);
    if (path === '/api/gemini/status') return Response.json(geminiStatus(env), { headers: { 'Cache-Control': 'no-store' } });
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
    if (path === '/api/practice/review') return reviewPractice(env, body, { signal: request.signal });
    if (path === '/api/document/preview') {
      if (typeof body.markdown !== 'string') return fail(400, 'Markdown is required.');
      return Response.json(await renderMarkdown(body.markdown));
    }
    if (path === '/api/document/create' || path === '/api/document/save') {
      return writeDocument(env, url, body, path.endsWith('/create'));
    }
    if (path === '/api/tts') {
      return handleAzureTts(env, body);
    }
    if (path === '/api/chat' || path === '/api/chat/stream' || path === '/api/transcript') {
      const ai = createTextAI(env, { signal: request.signal });
      if (!ai) return fail(503, 'Cấu hình GEMINI_FREE_API_KEY hoặc GROQ_API_KEY để dùng AI.');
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
