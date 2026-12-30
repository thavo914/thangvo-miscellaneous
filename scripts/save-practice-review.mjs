#!/usr/bin/env node
/**
 * Save verified Daily Output errors (notes:<path>) and natural B2 upgrades (upgrades:<path>)
 * into Cloudflare D1 (`learning_progress`) or local SQLite (`study.sqlite`).
 *
 * Usage:
 *   node scripts/save-practice-review.mjs --input review-payload.json [--dry-run] [--replace] [--local]
 *
 * JSON payload shape:
 * {
 *   "path": "english/week-30/practice/day3-ai-practice.md",
 *   "owner": "thangvo0914@gmail.com",
 *   "errors": [
 *     { "original": "...", "correction": "...", "group": "E1", "chunk": "...", "severity": "🆕 Mới" }
 *   ],
 *   "upgrades": [
 *     { "task": "3A", "original": "...", "b2": "...", "chunks": ["stick to the facts"], "note": "..." }
 *   ]
 * }
 */

import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const CF_BIN = fileURLToPath(new URL('../node_modules/cf/bin/cf', import.meta.url));

const DEFAULT_DB_ID = 'a555be9c-3db9-4d65-8378-cf13017db3c4';
const DEFAULT_OWNER = 'thangvo0914@gmail.com';
const PATH_RE = /^english\/week-\d+\/practice\/day[1-7]-ai-(practice|wrapup)\.md$/;
const GROUPS = new Set(['E1', 'E2', 'E3', 'E4', 'that', 'Vietlish']);
const SEVERITIES = new Set(['🆕 Mới', '🔁 Lặp']);
const MAX_LEN = 32000;

const cell = value => String(value ?? '').trim().replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');

export function formatErrorRow(err) {
  if (!err || typeof err !== 'object') throw Error('Mỗi lỗi phải là một object.');
  const original = cell(err.original);
  const correction = cell(err.correction);
  const group = String(err.group || '').trim();
  const chunk = cell(err.chunk);
  const severity = String(err.severity || '🆕 Mới').trim();
  if (!original || !correction || !chunk) throw Error('Lỗi thiếu original, correction hoặc chunk.');
  if (!GROUPS.has(group)) throw Error(`Nhóm lỗi không hợp lệ: ${group}`);
  if (!SEVERITIES.has(severity)) throw Error(`Mức độ không hợp lệ: ${severity}`);
  return `| ${original} | ${correction} | ${group} | ${chunk} | ${severity} |`;
}

export function formatUpgradeBlock(upgrades) {
  if (typeof upgrades === 'string') return upgrades.trim();
  if (!Array.isArray(upgrades) || !upgrades.length) return '';
  return upgrades.map(item => {
    if (typeof item === 'string') return item.trim();
    const task = String(item.task || 'Upgrade').trim();
    const b2 = String(item.b2 || '').trim();
    if (!b2) throw Error(`Bản nâng cấp (${task}) thiếu trường b2.`);
    const parts = [`- **${task}:** ${b2}`];
    if (item.original) parts.push(`  - *Câu gốc:* ${String(item.original).trim()}`);
    if (Array.isArray(item.chunks) && item.chunks.length) {
      parts.push(`  - *Cụm tái dùng:* ${item.chunks.map(c => `\`${String(c).trim()}\``).join(' · ')}`);
    }
    if (item.note) parts.push(`  - *Vì sao nghe B2 hơn:* ${String(item.note).trim()}`);
    return parts.join('\n');
  }).filter(Boolean).join('\n');
}

export function mergeLines(existing, incoming, replace = false) {
  const next = String(incoming || '').trim();
  if (!next) return String(existing || '').trim();
  if (replace || !existing || !String(existing).trim()) return next;
  const seen = new Set(String(existing).split('\n').map(l => l.trim()).filter(Boolean));
  const added = next.split('\n').filter(l => !seen.has(l.trim()));
  if (!added.length) return String(existing).trim();
  return `${String(existing).trim()}\n${added.join('\n')}`;
}

export function validatePayload(payload) {
  if (!payload || typeof payload !== 'object') throw Error('Payload JSON không hợp lệ.');
  const path = String(payload.path || '').trim();
  if (!PATH_RE.test(path) || path.includes('..')) throw Error(`Đường dẫn bài học không hợp lệ: ${path}`);
  const owner = String(payload.owner || DEFAULT_OWNER).trim();
  if (!owner || owner.length > 200) throw Error('Owner không hợp lệ.');
  const errors = Array.isArray(payload.errors) ? payload.errors : [];
  if (errors.length > 3) throw Error('Tối đa 3 lỗi ưu tiên mỗi buổi học.');
  const errorText = errors.map(formatErrorRow).join('\n');
  const upgradeText = formatUpgradeBlock(payload.upgrades);
  if (!errorText && !upgradeText) throw Error('Không có lỗi hoặc bản nâng cấp B2 nào để lưu.');
  if (errorText.length > MAX_LEN || upgradeText.length > MAX_LEN) throw Error('Nội dung vượt giới hạn 32.000 ký tự.');
  return { path, owner, errorText, upgradeText };
}

function runCfD1(dbId, bodyObj) {
  const res = spawnSync(process.execPath, [CF_BIN, 'd1', 'query', dbId, '--body', JSON.stringify(bodyObj)], {
    encoding: 'utf8', maxBuffer: 5 * 1024 * 1024
  });
  if (res.status !== 0) {
    throw Error(`cf d1 query thất bại (${res.status}): ${(res.stderr || res.stdout || '').trim()}`);
  }
  return JSON.parse(res.stdout);
}

export function saveReviewLocal(db, payload, { replace = false, now = Date.now() } = {}) {
  const { path, owner, errorText, upgradeText } = validatePayload(payload);
  const items = [];
  if (errorText) items.push({ key: `notes:${path}`, text: errorText });
  if (upgradeText) items.push({ key: `upgrades:${path}`, text: upgradeText });
  const saved = [];
  for (const { key, text } of items) {
    const row = db.prepare('SELECT content FROM learning_progress WHERE owner = ? AND item = ?').get(owner, key);
    const existing = row ? JSON.parse(row.content) : '';
    const merged = mergeLines(existing, text, replace);
    if (merged.length > MAX_LEN) throw Error(`${key} vượt quá 32.000 ký tự sau khi gộp.`);
    db.prepare(`INSERT INTO learning_progress(owner, item, content, updated) VALUES (?, ?, ?, ?)
      ON CONFLICT(owner, item) DO UPDATE SET content = excluded.content, updated = excluded.updated`)
      .run(owner, key, JSON.stringify(merged), now);
    saved.push({ key, previous: existing || null, value: merged });
  }
  return saved;
}

function parseArgs(argv) {
  const opts = { input: '', dbId: DEFAULT_DB_ID, dryRun: false, replace: false, local: false, sqlite: 'study.sqlite' };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--input' || arg === '-i') opts.input = argv[++i] || '';
    else if (arg === '--db') opts.dbId = argv[++i] || DEFAULT_DB_ID;
    else if (arg === '--sqlite') opts.sqlite = argv[++i] || 'study.sqlite';
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--replace') opts.replace = true;
    else if (arg === '--local') opts.local = true;
  }
  return opts;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` ||
    process.argv[1]?.endsWith('save-practice-review.mjs')) {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.input) {
    console.error('Usage: node scripts/save-practice-review.mjs --input <payload.json> [--dry-run] [--replace] [--local]');
    process.exit(1);
  }
  const raw = JSON.parse(readFileSync(opts.input, 'utf8'));
  const validated = validatePayload(raw);
  const { path, owner, errorText, upgradeText } = validated;
  const targets = [];
  if (errorText) targets.push({ key: `notes:${path}`, text: errorText });
  if (upgradeText) targets.push({ key: `upgrades:${path}`, text: upgradeText });
  const now = Date.now();

  if (opts.local) {
    const db = new DatabaseSync(opts.sqlite);
    try {
      if (opts.dryRun) {
        const preview = targets.map(({ key, text }) => {
          const row = db.prepare('SELECT content FROM learning_progress WHERE owner = ? AND item = ?').get(owner, key);
          const existing = row ? JSON.parse(row.content) : '';
          return { key, previous: existing || null, next: mergeLines(existing, text, opts.replace) };
        });
        console.log(JSON.stringify({ mode: 'local-dry-run', owner, preview }, null, 2));
      } else {
        const saved = saveReviewLocal(db, raw, { replace: opts.replace, now });
        console.log(JSON.stringify({ mode: 'local', owner, saved }, null, 2));
      }
    } finally {
      db.close();
    }
  } else {
    const keys = targets.map(t => t.key);
    const placeholders = keys.map(() => '?').join(', ');
    const currentRes = runCfD1(opts.dbId, {
      sql: `SELECT item, content, updated FROM learning_progress WHERE owner = ? AND item IN (${placeholders})`,
      params: [owner, ...keys]
    });
    const currentMap = new Map(
      (currentRes?.[0]?.results || []).map(r => [r.item, JSON.parse(r.content)])
    );
    const plan = targets.map(({ key, text }) => {
      const existing = currentMap.get(key) || '';
      const merged = mergeLines(existing, text, opts.replace);
      if (merged.length > MAX_LEN) throw Error(`${key} vượt quá 32.000 ký tự sau khi gộp.`);
      return { key, previous: existing || null, next: merged };
    });

    if (opts.dryRun) {
      console.log(JSON.stringify({ mode: 'remote-d1-dry-run', dbId: opts.dbId, owner, plan }, null, 2));
    } else {
      const batch = plan.map(p => ({
        sql: `INSERT INTO learning_progress(owner, item, content, updated) VALUES (?, ?, ?, CAST(? AS INTEGER))
              ON CONFLICT(owner, item) DO UPDATE SET content = excluded.content, updated = excluded.updated`,
        params: [owner, p.key, JSON.stringify(p.next), String(now)]
      }));
      const writeRes = runCfD1(opts.dbId, { batch });
      const verifyRes = runCfD1(opts.dbId, {
        sql: `SELECT item, length(content) AS bytes, updated FROM learning_progress WHERE owner = ? AND item IN (${placeholders})`,
        params: [owner, ...keys]
      });
      console.log(JSON.stringify({
        mode: 'remote-d1',
        dbId: opts.dbId,
        owner,
        writes: writeRes.map(r => ({ success: r.success, changes: r.meta?.changes })),
        verified: verifyRes?.[0]?.results || []
      }, null, 2));
    }
  }
}
