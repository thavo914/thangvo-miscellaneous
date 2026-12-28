import fs from 'node:fs';
import path from 'node:path';
import { renderMarkdown } from './markdown.js';
import { buildStudyDeck } from './study-deck.js';

// Keep the repository, .env and the vocabulary database outside the asset tree.
export async function buildAssets() {
  const output = '.cloudflare/miscellaneous-public';
  fs.rmSync(output, { recursive: true, force: true });
  fs.mkdirSync(output, { recursive: true });
  fs.copyFileSync('card-validation.js', `${output}/card-validation.js`);
  for (const name of ['index.html', 'style.css', 'script.js', 'reader.js', 'running-ui.js', 'practice.js', 'pomodoro.js', 'dictation.js', 'transcript.js', 'speaking.js', 'sync.js', 'study-ui.js', 'ai-status.js', 'ai-handoff.js', 'favicon.svg', 'trail.svg', 'vocab_data.js']) {
    fs.copyFileSync(`english/vocabulary/review-app/${name}`, `${output}/${name}`);
  }

  const documents = [];
  for (const root of ['english', 'running']) {
    for (const entry of fs.readdirSync(root, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || entry.name === 'AGENTS.md') continue;
      const file = path.join(entry.parentPath, entry.name).split(path.sep).join('/');
      if (file.split('/').some(part => part.startsWith('.') || part === 'node_modules')) continue;
      if (/^running\/cross-training\/[^/]+\.gif$/i.test(file) ||
          /^english\/vocabulary\/reviews\/(?:classification-proposals|duplicate-proposals)\.json$/.test(file) ||
          file === 'english/b2-roadmap/workplace-speaking.json') {
        fs.mkdirSync(path.dirname(`${output}/${file}`), { recursive: true });
        fs.copyFileSync(file, `${output}/${file}`);
      } else if (file.endsWith('.md')) {
        // Pre-render once, so even the longest lessons fit the Worker CPU budget.
        const doc = await renderMarkdown(fs.readFileSync(file, 'utf8'), file);
        const { success, html, headings, rawMarkdown, frontMatter, frontMatterRaw, frontMatterHtml, ...metadata } = doc;
        documents.push(metadata);
        const target = `${output}/_library/${file}.json`;
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, JSON.stringify(doc));
      }
    }
  }
  fs.writeFileSync(`${output}/_library/index.json`, JSON.stringify(documents));
  fs.writeFileSync(`${output}/_library/deck.json`, JSON.stringify(buildStudyDeck()));
  console.log(`Miscellaneous: ${documents.length} documents`);
  return output;
}
