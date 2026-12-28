import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { buildNoteDeck } from './study-notes.js';
import { cleanTerm } from './study-format.js';

export function fingerprint(card) {
  return createHash('sha256').update(JSON.stringify(card)).digest('hex');
}

export function legacyDeck(root = '.') {
  const context = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, 'english/vocabulary/review-app/vocab_data.js'), 'utf8') +
    ';this.cards=vocabData;', context, { timeout: 1000 });
  return Array.from(context.cards, v => ({
    id: `old:${v.id}`, term: v.word, type: 'vocab', meaning: v.vietnamese_meaning || v.english_meaning,
    plain: v.english_meaning, sentence: v.sentences?.find(s => cleanTerm(s).includes(cleanTerm(v.word))) || v.sentences?.[0] || '',
    example: v.sentences?.[1], source: v.source
  }));
}

export function buildStudyDeck(root = '.', { raw = false } = {}) {
  const cards = [...buildNoteDeck(root), ...legacyDeck(root)];
  const file = path.join(root, 'english/vocabulary/study-metadata.json');
  if (raw || !fs.existsSync(file)) return cards;
  const metadata = JSON.parse(fs.readFileSync(file, 'utf8'));
  return cards.map(card => {
    const saved = metadata.cards[card.id];
    // A changed note must be rechecked, not annotated using stale context.
    if (saved?.fingerprint !== fingerprint(card)) return card;
    const patch = Object.fromEntries(Object.entries(saved.patch)
      .filter(([key]) => ['meaning', 'plain', 'level', 'kind', 'example', 'type'].includes(key)));
    return { ...card, ...patch };
  });
}
