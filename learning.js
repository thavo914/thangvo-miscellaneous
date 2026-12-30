import { validateLesson } from './transcript-lesson.js';

const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
const invalid = () => json({ error: 'Dữ liệu học không hợp lệ.' }, 400);
const positive = n => Number.isInteger(n) && n > 0 && n <= 10000;

function validProgress({ key, value } = {}) {
  if (typeof key !== 'string' || key.length > 700 || !key.includes(':')) return false;
  const name = key.slice(key.indexOf(':') + 1);
  switch (key.split(':', 1)[0]) {
    case 'doc': return /^(english|running)\/.+\.md$/.test(name) && (value === true || value === null);
    case 'flow': return /^\d{4}-\d\d-\d\d:[0-4]$/.test(name) && (value === true || value === null);
    case 'speak': return /^\d+:[0-6]$/.test(name) && (value === true || value === null);
    case 'dict': return name.trim() && (value === null || (typeof value === 'string' && value.length <= 600));
    case 'block': return /^\d+:english\/.+\.md$/.test(name) && (value === true || value === null);
    case 'notes': return /^english\/.+\.md$/.test(name) && (value === null || (typeof value === 'string' && value.length <= 32000));
    case 'upgrades': return /^english\/.+\.md$/.test(name) && !name.includes('..') && (value === null || (typeof value === 'string' && value.length <= 32000));
    case 'draft': return /^(?:output-\d+|reflex-\d+|external-chat):english\/.+\.md$/.test(name) &&
      (value === null || (typeof value === 'string' && value.length <= 16000));
    case 'slow': return /^\d+:english\/.+\.md$/.test(name) &&
      (value === null || (typeof value === 'string' && value.length <= 4000));
    case 'title': return /^[a-f0-9]{64}$/.test(name) && (value === null || (typeof value === 'string' && value.length <= 160));
    case 'has_audio': return /^[a-f0-9]{64}$/.test(name) && (value === true || value === null);
    case 'playlist': return name === 'transcript' && (value === null || (
      value && ['review', 'custom'].includes(value.mode) && Array.isArray(value.ids) && value.ids.length <= 500 &&
      value.ids.every(id => typeof id === 'string' && /^[a-f0-9]{64}$/.test(id)) && new Set(value.ids).size === value.ids.length
    ));
    case 'tstep': return /^[a-f0-9]{64}:[0-3]$/.test(name) && (value === true || value === null);
    case 'tmeta': return /^[a-f0-9]{64}$/.test(name) && (value === null || (
      value && (value.cat === 'toeic' || value.cat === 'other') &&
      (value.lesson == null || (typeof value.lesson === 'string' && value.lesson.length <= 60))
    ));
    case 'toeic': return name === 'schedule' && (value === null || (
      value && Number.isInteger(value.nextIdx) && value.nextIdx >= 0 && value.nextIdx <= 1000 &&
      value.checked && typeof value.checked === 'object' &&
      Object.entries(value.checked).every(([k, v]) => /^\d+$/.test(k) && v === true)
    ));
    case 'day': return /^english\/.+\.md$/.test(name) && positive(value?.total) && value.total <= 30 &&
      Number.isInteger(value.index) && value.index >= 0 && value.index < value.total &&
      (value.until == null || Number.isSafeInteger(value.until)) &&
      Object.entries(value.remaining || {}).every(([k, n]) => /^\d+$/.test(k) && Number.isFinite(n) && n >= 0);
    default: return false;
  }
}

// Scope the browser's offline queue without putting an email in localStorage.
async function digest(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function learning(query, owner, action, body, now) {
  if (action === 'progress') {
    const [scope, rows] = await Promise.all([digest(owner),
      query('SELECT item, content, updated FROM learning_progress WHERE owner=? ORDER BY updated DESC, rowid DESC', owner)]);
    return json({ scope, rows: rows.map(r => ({ key: r.item, value: JSON.parse(r.content), updated: r.updated })) });
  }
  if (action === 'sync') {
    const { changes, scope } = body;
    if (scope !== await digest(owner)) return json({ error: 'Tài khoản đã thay đổi. Hãy tải lại trang.' }, 409);
    if (!Array.isArray(changes) || !changes.length || changes.length > 200 ||
        !changes.every(c => c && validProgress(c))) return invalid();
    const rows = changes.map(c => ({ key: c.key, content: JSON.stringify(c.value) }));
    await query(`INSERT INTO learning_progress(owner,item,content,updated)
      SELECT ?,value->>'key',value->>'content',? FROM json_each(?) WHERE 1
      ON CONFLICT(owner,item) DO UPDATE SET content=excluded.content, updated=excluded.updated
      WHERE ? = 0 AND content <> excluded.content`, owner, now, JSON.stringify(rows), body.importOnly ? 1 : 0);
    return json({ success: true });
  }
  if (action === 'review-log') {
    if (!Number.isSafeInteger(body.after) || body.after < 0) return invalid();
    const rows = await query(`SELECT rowid AS cursor,id,rep,day,reviewed,rating,state FROM study_reviews
      WHERE owner=? AND rowid>? ORDER BY rowid LIMIT 500`, owner, body.after);
    return json({ rows: rows.map(r => ({ ...r, state: JSON.parse(r.state) })) });
  }
  if (action === 'transcripts') {
    const items = await query(`SELECT id, MAX(substr(source,1,110)) AS title, MAX(updated) AS updated,
      MAX(total) AS total, COUNT(*) AS saved FROM transcript_parts WHERE owner=? GROUP BY id ORDER BY updated DESC`, owner);
    return json({ items });
  }
  const { id, part, total, source, passages, lesson } = body;
  if (typeof id !== 'string' || !/^[a-f0-9]{64}$/.test(id)) return invalid();
  if (action === 'transcript-read') {
    const after = body.after ?? 0;
    if (!Number.isSafeInteger(after) || after < 0) return invalid();
    const rows = await query(`SELECT source,part,total,content FROM transcript_parts
      WHERE owner=? AND id=? AND part>? ORDER BY part LIMIT 10`, owner, id, after);
    return json({ source: rows[0]?.source, total: rows[0]?.total,
      parts: await Promise.all(rows.map(async r => ({ part: r.part, revision: await digest(r.content), ...JSON.parse(r.content) }))) });
  }
  if (action === 'transcript-delete') {
    await query('DELETE FROM transcript_parts WHERE owner=? AND id=?', owner, id);
    return json({ success: true });
  }
  if (action === 'transcript-replace') {
    if (!positive(part) || !positive(total) || part > total || typeof body.expected !== 'string' ||
      !/^[a-f0-9]{64}$/.test(body.expected) || !Array.isArray(passages) || !passages.length ||
      passages.length > 80 || !passages.every(s => typeof s === 'string' && s.trim()) ||
      passages.join('').length > 6000 || !validateLesson(lesson, passages, { complete: true })) return invalid();
    const [current] = await query('SELECT content,total FROM transcript_parts WHERE owner=? AND id=? AND part=?', owner, id, part);
    const content = JSON.stringify({ passages, lesson });
    // The write may have committed even if the response was lost.
    if (current?.total === total && current.content === content) return json({ success: true, revision: await digest(content) });
    if (!current || current.total !== total || await digest(current.content) !== body.expected ||
      JSON.stringify(JSON.parse(current.content).passages) !== JSON.stringify(passages)) {
      return json({ error: 'Transcript đã thay đổi hoặc bị xóa. Hãy mở lại trước khi phân tích lại.' }, 409);
    }
    const changed = await query(`UPDATE transcript_parts SET content=?,updated=?
      WHERE owner=? AND id=? AND part=? AND total=? AND content=? RETURNING part`,
      content, now, owner, id, part, total, current.content);
    if (!changed.length) return json({ error: 'Bản phân tích đã thay đổi trên thiết bị khác. Không ghi đè.' }, 409);
    return json({ success: true, revision: await digest(content) });
  }
  if (action !== 'transcript-save' || !positive(part) || !positive(total) || part > total ||
      !Array.isArray(passages) || !passages.length || passages.length > 80 ||
      !passages.every(s => typeof s === 'string' && s.trim()) || passages.join('').length > 6000 ||
      !validateLesson(lesson, passages) || (part === 1 && (typeof source !== 'string' || !source.trim() ||
      await digest(source) !== id))) return invalid();
  // Never replace a paid result on retry, and do not leave gaps after deletion.
  const saved = await query(`INSERT INTO transcript_parts(owner,id,part,total,source,content,updated)
    SELECT ?,?,?,?,?,?,? WHERE ?=1 OR EXISTS (
      SELECT 1 FROM transcript_parts WHERE owner=? AND id=? AND part=? AND total=?)
    ON CONFLICT(owner,id,part) DO NOTHING RETURNING part`,
    owner, id, part, total, part === 1 ? source : null, JSON.stringify({ passages, lesson }), now,
    part, owner, id, part - 1, total);
  if (!saved.length && !(await query('SELECT 1 FROM transcript_parts WHERE owner=? AND id=? AND part=?', owner, id, part)).length) {
    return json({ error: 'Bản lưu đã thay đổi. Hãy mở lại transcript.' }, 409);
  }
  return json({ success: true });
}
