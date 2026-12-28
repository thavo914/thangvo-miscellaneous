import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { GoogleGenAI } from '@google/genai';
import { buildStudyDeck, fingerprint } from '../study-deck.js';
import {
  missingFields, metadataPatch, enrichmentInstructions, enrichmentSchema, validEnrichment, cleanTerm
} from '../study-format.js';

const flags = process.argv.slice(3);
const option = name => flags.includes(name) ? flags[flags.indexOf(name) + 1] : undefined;
const command = process.argv[2] || 'audit';
const directory = option('--directory') || '.study-maintenance';
const db = flags.includes('--database') ? option('--database') : null;
fs.mkdirSync(directory, { recursive: true });
const read = (name, fallback) => {
  const file = path.join(directory, name);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : fallback;
};
function write(file, data) {
  const temporary = file + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify(data, null, 2) + '\n');
  fs.renameSync(temporary, file);
}
function sql(sql, params = []) {
  if (!db) throw Error('Supply --database <D1 UUID>. This command never discovers an owner from browser input.');
  const child = spawnSync(process.execPath, [
    'node_modules/cf/bin/cf', 'd1', 'raw', db, '--body', JSON.stringify({ sql, params })
  ], { encoding: 'utf8', timeout: 60000, maxBuffer: 16 * 1024 * 1024, windowsHide: true });
  if (child.status !== 0) throw Error('D1 command failed: ' + child.stderr.slice(0, 400));
  const result = JSON.parse(child.stdout);
  if (result.some(r => !r.success)) throw Error('D1 query failed.');
  return result;
}
function rows(result) {
  return result.flatMap(r => r.results.rows.map(row =>
    Object.fromEntries(r.results.columns.map((key, i) => [key, row[i]]))));
}
const publicCards = () => buildStudyDeck('.', { raw: true });
function inventory() {
  const backups = read('cloud-before.json', { rows: [] });
  const publicDeck = publicCards();
  const jobs = publicDeck.map(card => ({ key: 'public:' + card.id, card }));
  backups.rows.filter(r => !r.archived).forEach((row, i) => {
    // The owner is stored only in the private snapshot, never sent to Gemini.
    jobs.push({ key: `cloud:${i}:${row.id}`, card: JSON.parse(row.content), row });
  });
  return jobs;
}
function report(jobs, results) {
  const unresolved = [];
  const counts = { public: 0, cloud: 0, completed: 0, uncertain: 0, missing: {} };
  for (const job of jobs) {
    counts[job.row ? 'cloud' : 'public']++;
    const result = results[job.key];
    const usable = result?.fingerprint === fingerprint(job.card) && validEnrichment(result.value, job.card);
    const card = usable ? { ...job.card, ...metadataPatch(job.card, result.value), ...result.overrides } : job.card;
    if (usable) counts.completed++;
    if (usable && result.value.issue) counts.uncertain++;
    const missing = missingFields(card);
    for (const key of missing) counts.missing[key] = (counts.missing[key] || 0) + 1;
    if (!usable || missing.length || result.value.issue) {
      unresolved.push({ key: job.key, term: job.card.term, missing, issue: result?.value?.issue || '' });
    }
  }
  write(path.join(directory, 'report.json'), { counts, unresolved });
  console.log(JSON.stringify(counts));
}

if (command === 'snapshot') {
  const file = path.join(directory, 'cloud-before.json');
  if (fs.existsSync(file)) throw Error('Snapshot already exists; choose a new directory. Never overwrite a backup.');
  const cards = rows(sql('SELECT owner,id,content,signature,archived,updated FROM study_cards ORDER BY owner,id'));
  if (new Set(cards.map(c => c.owner)).size > 1) throw Error('Multiple owners found. Stop and scope the export to the authorized owner before proceeding.');
  const reviews = rows(sql('SELECT * FROM study_reviews ORDER BY owner,id,rep'));
  write(file, { exportedAt: new Date().toISOString(), rows: cards, reviews });
  console.log(`Saved private snapshot: ${cards.length} cards, ${reviews.length} reviews. No changes to D1.`);
} else if (command === 'audit') {
  report(inventory(), read('results.json', {}));
} else if (command === 'enrich') {
  const jobs = inventory(), results = read('results.json', {});
  const pending = jobs.filter(j => {
    const saved = results[j.key];
    return saved?.fingerprint !== fingerprint(j.card) || !validEnrichment(saved.value, j.card);
  });
  const limit = flags.includes('--limit') ? Number(option('--limit')) : 20;
  if (!Number.isInteger(limit) || limit < 1 || limit > 3000) throw Error('--limit must be between 1 and 3000.');
  const queue = pending.slice(0, limit);
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  let index = 0, saved = 0;
  async function worker() {
    while (index < queue.length) {
      const batch = queue.slice(index, index += 10);
      const input = batch.map(j => {
        const card = j.card;
        const context = card.source?.startsWith('english/') && fs.existsSync(card.source)
          ? fs.readFileSync(card.source, 'utf8').slice(0, 6000) : '';
        return { ...Object.fromEntries(['term', 'sentence', 'meaning', 'plain', 'example', 'type', 'level', 'kind']
          .filter(k => typeof card[k] === 'string').map(k => [k, card[k]])), id: j.key, context };
      });
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite', contents: JSON.stringify(input),
          config: { systemInstruction: enrichmentInstructions, responseMimeType: 'application/json',
            responseJsonSchema: enrichmentSchema, httpOptions: { timeout: 90000 } }
        });
        const output = JSON.parse(response.text);
        if (!Array.isArray(output)) throw Error('Invalid output');
        for (const job of batch) {
          const value = output.find(v => v.id === job.key);
          if (value) {
            value.id = job.card.id;
            // Case/apostrophe normalization is not a change of target or card ID.
            if (cleanTerm(value.term || '') === cleanTerm(job.card.term)) value.term = job.card.term;
          }
          if (!validEnrichment(value, job.card)) {
            const rejected = read('rejected.json', {});
            rejected[job.key] = value || null;
            write(path.join(directory, 'rejected.json'), rejected);
            continue;
          }
          results[job.key] = { fingerprint: fingerprint(job.card), value };
          saved++;
        }
        write(path.join(directory, 'results.json'), results);
        console.log(`Validated ${saved}/${queue.length}; remaining unprocessed ${pending.length - saved}.`);
      } catch (e) {
        // No automatic model/provider substitution and no unbounded retries.
        console.error(`Batch not saved (${batch.length} cards): ${e.status || e.name}. Rerun to resume.`);
      }
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  report(jobs, results);
} else if (command === 'review') {
  const results = read('results.json', {});
  const decisions = JSON.parse(fs.readFileSync('scripts/study-review.json', 'utf8'));
  for (const job of inventory()) {
    const decision = decisions[job.key];
    if (!decision) continue;
    const value = { ...job.card, ...results[job.key]?.value, ...decision, id: job.card.id, term: job.card.term, issue: '' };
    if (!validEnrichment(value, job.card)) throw Error(`Invalid reviewed metadata: ${job.key}`);
    results[job.key] = {
      fingerprint: fingerprint(job.card), value,
      overrides: decision, reviewNote: 'Checked against source; long frames use a shorter core example. Original term and ID preserved.'
    };
  }
  write(path.join(directory, 'results.json'), results);
  report(inventory(), results);
} else if (command === 'publish') {
  const jobs = inventory(), results = read('results.json', {});
  const cards = {};
  for (const job of jobs.filter(j => !j.row)) {
    const saved = results[job.key];
    if (saved?.fingerprint !== fingerprint(job.card) || !validEnrichment(saved.value, job.card)) {
      throw Error('Incomplete catalog. Run enrich again before publishing.');
    }
    if (saved.value.issue) throw Error(`Review flagged record before publishing: ${job.key}`);
    const patch = { ...metadataPatch(job.card, saved.value), ...saved.overrides };
    if (missingFields({ ...job.card, ...patch }).length) throw Error(`Incomplete published record: ${job.key}`);
    cards[job.card.id] = { fingerprint: saved.fingerprint, patch, ...(saved.reviewNote && { reviewNote: saved.reviewNote }) };
  }
  write('english/vocabulary/study-metadata.json', {
    version: 1, generatedAt: new Date().toISOString(), levelNote: 'CEFR estimates, not certified ratings.', cards
  });
  write(path.join(directory, 'public-catalog.json'), buildStudyDeck());
  report(jobs, results);
  console.log(`Published ${Object.keys(cards).length} public metadata records; no private cards in Git.`);
} else if (command === 'verify-cloud') {
  const before = read('cloud-before.json', null);
  if (!before) throw Error('No snapshot to verify.');
  const cards = rows(sql('SELECT owner,id,content,signature,archived,updated FROM study_cards ORDER BY owner,id'));
  const reviews = rows(sql('SELECT * FROM study_reviews ORDER BY owner,id,rep'));
  write(path.join(directory, 'cloud-after.json'), { exportedAt: new Date().toISOString(), rows: cards, reviews });
  const key = row => `${row.owner}:${row.id}`;
  const byId = new Map(cards.map(row => [key(row), row]));
  for (const row of before.rows) {
    const next = byId.get(key(row));
    if (!next || next.archived !== row.archived) throw Error('A card was removed or archived; inspect concurrent edits.');
    const original = JSON.parse(row.content), card = JSON.parse(next.content);
    for (const k of ['id', 'term', 'sentence', 'source']) {
      if (card[k] !== original[k]) throw Error(`Original ${k} changed; inspect the snapshot.`);
    }
    if (missingFields(card).length) throw Error('A card still needs metadata; review conflicts before retrying.');
  }
  const history = new Map(reviews.map(r => [`${key(r)}:${r.rep}`, JSON.stringify(r)]));
  if (before.reviews.some(r => history.get(`${key(r)}:${r.rep}`) !== JSON.stringify(r))) {
    throw Error('An existing review changed. Inspect the snapshots.');
  }
  console.log(`Verified ${before.rows.length} original card IDs and required fields; all ${before.reviews.length} original reviews unchanged.`);
} else if (command === 'apply-cloud') {
  const jobs = inventory(), results = read('results.json', {});
  const plan = [];
  for (const job of jobs.filter(j => j.row)) {
    const saved = results[job.key];
    if (saved?.fingerprint !== fingerprint(job.card) || !validEnrichment(saved.value, job.card) || saved.value.issue) {
      throw Error('A private card still needs review; no cloud updates were started.');
    }
    const card = { ...job.card, ...metadataPatch(job.card, saved.value) };
    if (missingFields(card).length) throw Error('Missing required fields.');
    plan.push({ row: job.row, card, signature: JSON.stringify([card.type, card.sentence.toLowerCase()
      .replace(/[’‘]/g, "'").trim().replace(/\s+/g, ' '), card.term.toLowerCase().replace(/[’‘]/g, "'").trim().replace(/\s+/g, ' ')]) });
  }
  write(path.join(directory, 'cloud-plan.json'), plan);
  if (!flags.includes('--apply')) {
    console.log(`Preview only: ${plan.length} updates, no inserts/deletes, no changes to review history.`);
  } else {
    const baseline = rows(sql('SELECT * FROM study_reviews ORDER BY owner,id,rep'));
    let changed = 0, conflicts = 0;
    for (const { row, card, signature } of plan) {
      // Optimistic guard: never overwrite a card edited/archived since the snapshot.
      const result = sql(`UPDATE study_cards SET content=?,signature=?
        WHERE owner=? AND id=? AND content=? AND archived=? AND updated=?`,
        [JSON.stringify(card), signature, row.owner, row.id, row.content, row.archived, row.updated]);
      if (result[0].meta.changes) changed++; else conflicts++;
    }
    const after = rows(sql('SELECT * FROM study_reviews ORDER BY owner,id,rep'));
    if (JSON.stringify(baseline) !== JSON.stringify(after)) {
      console.warn('Review history changed during maintenance. No review rows were written; verify concurrent study activity.');
    }
    console.log(`Updated ${changed} cards; ${conflicts} stale/already-applied cards left unchanged. Reviews never modified.`);
  }
} else {
  throw Error('Use snapshot, audit, enrich, review, publish, apply-cloud or verify-cloud.');
}
