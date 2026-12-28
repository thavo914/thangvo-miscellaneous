import fs from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';

const tidy = s => s.replace(/\[([^\]]+)\]\(file:[^)]+\)/g, '$1').replace(/[*`]/g, '').replace(/<br\s*\/?>/gi, ' ').replace(/\s+/g, ' ').trim();
const plain = s => tidy(s).replace(/\s+\/\s+/g, ' ').replace(/^["“]|["”]$/g, '');
const codes = s => [...s.matchAll(/`([^`\n]+)`/g)].map(m => m[1].trim());
const normalize = s => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[.!?…]+$/, '').trim();
const isTarget = s => /[a-z]{2}/i.test(s) && s.length <= 180 &&
  !/^(noun|verb|adj|adv|v-ing|object|subject|etc\.?|e[1-4]|s\s*\+|o \+ adj)$/i.test(s);

// Require a complete pair, in a table explicitly labelled wrong → correct.
// Keep the wrong example out of the pool of model sentences.
function corrections(text) {
  const pairs = [];
  let inTable = false;
  for (const line of text.split('\n')) {
    if (!line.startsWith('|')) { inTable = false; continue; }
    if (/^\|\s*❌[^|]+\|\s*✅/.test(line)) { inTable = true; continue; }
    if (!inTable) continue;
    const [, wrong, right, reason] = line.split('|');
    const quoted = cell => cell?.match(/["“]([^"”]{8,175}[.!?])["”]/)?.[1];
    const before = quoted(wrong), after = quoted(right);
    if (!before || !after || !reason || /\.\.\.|\[|__|…/.test(before + after)) continue;
    const sentence = plain(after), mistake = plain(before);
    if (normalize(sentence) === normalize(mistake)) continue;
    const focus = after.match(/\*\*([^*]+)\*\*/)?.[1];
    pairs.push({ term: sentence, sentence, mistake, meaning: tidy(reason),
      pattern: focus ? plain(focus) : '', type: 'grammar' });
  }
  return pairs;
}

// Older notes predate the review field. Read named targets and vocabulary tables,
// not every inline code span (which would include deliberate grammar mistakes).
function legacyCards(text, file) {
  const title = (text.match(/# [^\n]*?(?:Curriculum Note|Note):\s*([^\n]+)/)?.[1] || text.split('\n')[0]);
  const grammar = /\/(?:target-)?grammar-/.test(file);
  const type = grammar ? 'grammar' : 'vocab';
  const concept = text.match(/Core Concept\**:\s*(.*)/i)?.[1] || '';
  const gloss = concept.match(/Vietnamese:\s*(.*)\)/i)?.[1] ||
    text.match(/\*\*(?:Meaning|Nghĩa(?: thực tế| tiếng Việt)?|Ý nghĩa|Cách dùng)\*\*:\s*(.+)/i)?.[1];
  const examples = text.split(/^## .*?(?:Pitfall|Vietlish|Mistake)|^\|\s*❌[^|\n]+\|\s*✅/im)[0]
    .split('\n').filter(line => !/❌|Incorrect|Awkward|cấm|(?:wrong|error)\b/i.test(line)).join('\n');
  const vietnamese = s => /[à-ỹ]/u.test(s.replace(/[^\p{L}]/gu, ''));
  const hints = examples.split('\n').filter(s => !/^[#|>]|Target Week|Level|Category/.test(s) && vietnamese(s))
    .map(s => tidy(s.replace(/^\s*[-*]\s+/, ''))).filter(s => s.length >= 22 && s.length < 300);
  const sentences = [...examples.matchAll(/["“]([^"”\n]{10,380})["”]|`([^`\n]{12,380}[.!?])`/g)]
    .map(m => plain(m[1] || m[2])).filter(s => /[a-z]+ [a-z]+/i.test(s) && !vietnamese(s) &&
      !/\.\.\.|\[|\+ [A-Z]|[➔→]|__/.test(s));
  const targets = new Map();
  function add(term, extra = {}) {
    term = tidy(term).replace(/^[“"]|[”"]$/g, '');
    const key = normalize(term);
    if (!key || !isTarget(term)) return;
    const needle = key.split(/\.{3}|…|\[| \+ | \(/)[0].trim();
    const sentence = needle && sentences.find(s => ` ${normalize(s)} `.includes(` ${needle} `) ||
      (needle.length > 4 && normalize(s).includes(needle)));
    const hint = hints.find(s => needle.length >= 4 && !s.endsWith(':') && normalize(s).includes(needle));
    const meaning = tidy(gloss || concept || hint || hints[0] || title);
    targets.set(key, { type, term, meaning, sentence: sentence || '', example: sentence ? '' : sentences[0] || '', ...extra });
  }
  for (const term of codes(title)) add(term);
  if (!targets.size && !text.includes('25 Key Chunks')) {
    const typeLine = text.match(/\*\*Type\*\*:(.*)/)?.[1] || '';
    for (const term of codes(typeLine)) if (!term.includes('➔')) add(term);
  }
  let table = '';
  for (const line of examples.split('\n')) {
    const definition = line.match(/^\s*[-*]\s+\*\*`([^`]+)`\*\*:\s+(.+)/);
    if (definition && vietnamese(definition[2]) && !vietnamese(definition[1]) &&
      !/[=➔→]|V\d/.test(definition[1]) && definition[1].length >= 5 && definition[1].length <= 65) {
      add(definition[1], { meaning: tidy(definition[2]) });
    }
    if (!line.startsWith('|')) { table = ''; continue; }
    if (!table) { table = line; continue; }
    const cells = line.split('|').slice(1, -1).map(s => s.trim());
    if (/Sound-Block Chunk.*Nghĩa/i.test(table) && /^\d+$/.test(cells[0])) {
      add(plain(cells[1]).replace(/[[\]]/g, ''), { meaning: tidy(cells[2]), sentence: plain(cells[3]) });
    } else if (/^\| Modal \|/.test(table) && codes(cells[0])[0]) {
      add(codes(cells[0])[0], { meaning: tidy(`${cells[1]} · ${cells[2]}`) });
    } else if (/B2.*(?:Nghĩa|Meaning)|^\| (?:Mẫu câu|Từ \/ Cụm thay thế|Cụm từ|Từ vựng)[^|]*\|[^|]*(?:Nghĩa|Sắc thái)/i.test(table)
        && cells.length >= 3 && vietnamese(cells[1])) {
      const extra = { meaning: tidy(cells[1]) };
      if (/đơn giản hơn/.test(table)) extra.plain = tidy(cells[2]);
      if (/đi kèm/.test(table)) extra.collocations = tidy(cells[2]);
      const example = cells.at(-1).match(/["“]([^"”]{8,380})["”]/)?.[1];
      if (example) extra.example = tidy(example);
      for (const term of codes(cells[0])) add(term, extra);
    }
  }
  if (!targets.size) {
    for (const term of codes(concept)) add(term);
  }
  if (!targets.size) add(tidy(title).split(' — ')[0]);
  // A short title may abbreviate a detailed table entry. Don't make the title
  // itself the answer when the note already has a proper set of definitions.
  if ([...targets.values()].some(c => c.meaning !== tidy(title))) {
    for (const [key, c] of targets) if (c.meaning === tidy(title)) targets.delete(key);
  }
  if (grammar) for (const pair of corrections(text)) targets.set(normalize(pair.term), pair);
  return [...targets.values()];
}

export function noteCards(text, file) {
  const header = text.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  const review = header && load(header[1])?.review;
  if (review != null) {
    if (!Array.isArray(review) || !review.length) throw Error(`Invalid review list: ${file}`);
    const explicit = new Set();
    for (const row of review) {
      if (!row || !['grammar', 'vocab', 'structure'].includes(row.type) ||
          !['term', 'meaning', 'sentence'].every(k => typeof row[k] === 'string' && row[k].trim()) ||
          row.term.length > 180 || row.sentence.length > 2000 || !normalize(row.term) ||
          !normalize(row.sentence).includes(normalize(row.term)) ||
          (row.type === 'grammar' && !row.rewrite) ||
          !Object.values(row).every(v => typeof v === 'string' && v.trim() && v.length <= 3000)) {
        throw Error(`Check review type, term, sentence, meaning and grammar rewrite in ${file}`);
      }
      const key = normalize(row.term);
      if (explicit.has(key)) throw Error(`Duplicate review term in ${file}: ${row.term}`);
      explicit.add(key);
    }
    return review;
  }
  return legacyCards(header ? text.slice(header[0].length) : text, file);
}

export function buildNoteDeck(root = '.') {
  const folder = path.join(root, 'english');
  const files = fs.readdirSync(folder, { recursive: true }).map(name => name.split(path.sep).join('/'))
    .filter(name => /^week-\d+\/notes\/(?!README\.md$|AGENTS\.md$)[^.].*\.md$/i.test(name)).sort();
  const deck = [];
  for (const name of files) {
    const source = `english/${name}`;
    const week = Number(name.match(/week-(\d+)/)[1]);
    const cards = noteCards(fs.readFileSync(path.join(folder, name), 'utf8'), source);
    if (!cards.length) throw Error(`Missing review targets: ${source}`);
    for (const card of cards) {
      deck.push({ ...card, source, week, id: `note:${name}:${normalize(card.term)}` });
    }
  }
  return deck;
}
