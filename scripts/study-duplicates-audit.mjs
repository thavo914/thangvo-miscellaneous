// Deterministic audit only: no model calls, no updates/deletions.
import fs from 'node:fs';
import { buildStudyDeck } from '../study-deck.js';

const normalize = value => String(value || '').normalize('NFC').replace(/[‘’]/g, "'")
  .toLowerCase().replace(/\s+/g, ' ').replace(/[.!?,;:]+$/, '').trim();
const seeds = buildStudyDeck();
const snapshotPath = '.study-maintenance/cloud-after.json';
const snapshot = fs.existsSync(snapshotPath) ? JSON.parse(fs.readFileSync(snapshotPath, 'utf8')) : { rows: [] };
const cards = new Map(seeds.map(card => [card.id, { ...card, private: false }]));
for (const row of snapshot.rows.filter(r => !r.archived)) {
  cards.set(row.id, { ...JSON.parse(row.content), private: true });
}
function groupBy(key) {
  const groups = new Map();
  for (const card of cards.values()) {
    const value = key(card);
    if (!value) continue;
    if (!groups.has(value)) groups.set(value, []);
    groups.get(value).push(card);
  }
  return [...groups.values()].filter(group => group.length > 1);
}
function records(group) {
  return group.map(({ id, term, type, meaning, sentence, source, private: personal }) => ({
    id, term, type, meaning, sentence, source, private: personal
  }));
}
const exact = groupBy(c => JSON.stringify([normalize(c.term), normalize(c.meaning), normalize(c.sentence)]));
const sameTerm = groupBy(c => normalize(c.term));
const sameFrame = groupBy(c => /[[\]]/.test(c.term)
  ? normalize(c.term).replace(/\[[^\]]+\]/g, '[slot]').replace(/\s*\+\s*/g, ' + ') : null);
const broadTargets = [...cards.values()].filter(c => !c.kind?.includes('Lỗi cần sửa') &&
  (/^#|curriculum note|must-practice grammar/i.test(c.term) || c.term.split(/\s+/).length > 25));
const summary = {
  sourceRecords: seeds.length, personalRecords: snapshot.rows.filter(r => !r.archived).length,
  combinedIds: cards.size,
  exactDuplicateGroups: exact.length,
  redundantExactCopies: exact.reduce((n, group) => n + group.length - 1, 0),
  repeatedTermGroups: sameTerm.length,
  similarSlotFrameGroups: sameFrame.length,
  broadOrHeadingTargets: broadTargets.length
};
const report = {
  summary,
  note: 'Only exact term + meaning + source sentence are duplicate candidates. Same word or slot frame is not a deletion instruction.',
  exactDuplicates: exact.map(records), repeatedTerms: sameTerm.map(records),
  similarFrames: sameFrame.map(records), broadTargets: records(broadTargets)
};
fs.mkdirSync('.study-maintenance/classification', { recursive: true });
fs.writeFileSync('.study-maintenance/classification/duplicates.json', JSON.stringify(report, null, 2) + '\n');
const publicReport = {
  note: report.note,
  exactDuplicates: report.exactDuplicates.filter(group => group.every(c => !c.private)),
  repeatedTerms: report.repeatedTerms.filter(group => group.every(c => !c.private)),
  similarFrames: report.similarFrames.filter(group => group.every(c => !c.private)),
  broadTargets: report.broadTargets.filter(c => !c.private)
};
fs.writeFileSync('.study-maintenance/classification/public-duplicates.json', JSON.stringify(publicReport, null, 2) + '\n');
if (process.argv.includes('--export-public')) {
  fs.mkdirSync('english/vocabulary/reviews', { recursive: true });
  fs.writeFileSync('english/vocabulary/reviews/duplicate-proposals.json', JSON.stringify({
    status: 'Read-only candidates, not a deletion list.',
    privateCardsExcluded: true,
    ...publicReport
  }, null, 2) + '\n');
}
console.log(JSON.stringify(summary));
