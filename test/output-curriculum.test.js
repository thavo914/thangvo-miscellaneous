import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { marked } from 'marked';
import { curriculumFiles } from '../scripts/generate-output-curriculum.mjs';
import { phrases, weeks } from '../scripts/output-curriculum-data.mjs';

function calendar(now, selected) {
  const code = readFileSync(new URL('../english/vocabulary/review-app/practice.js', import.meta.url), 'utf8');
  const context = vm.createContext({ Intl, Date, window: {} });
  vm.runInContext(code, context);
  const docs = [29, 30, 31, 32, 33].flatMap(week => [
    ...[1, 2, 3, 4, 5, 6].map(day => ({ path: `english/week-${week}/practice/day${day}-ai-${day === 6 ? 'wrapup' : 'practice'}.md` })),
    { path: `english/week-${week}/practice/practice-overview.md` }
  ]);
  return context.practiceCalendar(docs, selected, now ? { startWeek: 30, startDate: '2026-12-28', now } : undefined);
}

test('Vietnam teaching calendar opens Week 30 on Monday and advances across the year without selecting future folders', () => {
  const monday = calendar('2026-12-27T17:00:00Z');
  assert.equal(monday.week, 30);
  assert.match(monday.today, /week-30\/practice\/day1-/);
  assert.match(calendar('2027-01-01T06:00:00Z').today, /day5-/);
  assert.match(calendar('2027-01-03T06:00:00Z').today, /practice-overview/);
  assert.equal(calendar('2027-01-03T17:00:00Z').week, 31);
  assert.equal(calendar('2027-01-10T17:00:00Z').week, 32);
  assert.equal(calendar('2027-01-17T17:00:00Z').week, 33);
  assert.equal(calendar('2027-02-15T06:00:00Z').week, 33);
  assert.equal(calendar(null, 29).week, 29);
});

test('all 32 generated documents match authored sources; twenty complete 50m lessons and four optional 30m reviews', () => {
  const files = curriculumFiles();
  assert.equal(files.size, 32);
  for (const [path, content] of files) {
    assert.equal(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n'), content, path);
    for (const [, target] of content.matchAll(/\]\(([^)]+\.md)\)/g)) {
      const absolute = resolve(dirname(fileURLToPath(new URL(`../${path}`, import.meta.url))), target);
      assert.ok(readFileSync(absolute, 'utf8').length > 0, `${path} -> ${target}`);
    }
    if (!/\/day\d/.test(path)) continue;
    const headings = [...content.matchAll(/^## Block (\d): .*?\((\d+) mins\)/gm)];
    const isDual = /week-31\//.test(path) && !/day6-/.test(path);
    const expected = /day6-/.test(path) ? [10, 15, 5] : isDual ? [3, 20, 22, 5] : [10, 15, 20, 5];
    assert.deepEqual(headings.map(h => Number(h[2])), expected, path);
    assert.deepEqual(headings.map(h => Number(h[1])), expected.map((_, i) => i + 1));
    assert.ok(marked.parse(content).includes('<h2>Block 1:'), path);
    if (/day6-/.test(path)) continue;
    if (isDual) {
      assert.ok(content.includes('### Plain Collocations thông dụng'), `${path}: missing Plain Collocations`);
      assert.ok(content.includes('### Khung câu thực dụng & Điểm ngữ pháp'), `${path}: missing Grammar & Structures`);
      assert.equal((content.match(/^#### 🔀 Nhánh [A-C]:/gm) || []).length, 6, `${path}: expected 6 branches (3 everyday + 3 workplace)`);
      assert.equal((content.match(/^- \*\*Opening \(/gm) || []).length, 2, `${path}: expected 2 branching scenarios`);
      continue;
    }
    for (const section of ['1A.', '1B.', '2A.', '2B.', '3A.', '3B.']) assert.ok(content.includes(`### ${section}`), `${path} ${section}`);
    const isV2 = /week-30\/practice\/day5-|week-3[1-3]\//.test(path);
    if (isV2) {
      assert.ok(content.includes('Sentence Builder'), `${path} missing 2A Sentence Builder`);
      assert.ok(content.includes('Bóc xương → Dựng lại'), `${path} missing 2B Linearthinking Rebuild`);
      assert.ok(content.includes('🧭 Idea Map'), `${path} missing 3B Idea Map coaching prompt`);
      assert.ok(!content.includes('### 2C.'), `${path} should not keep redundant 2C branching widget`);
    } else {
      assert.equal((content.match(/^- \*\*YOU:\*\*/gm) || []).length, 3, path);
    }
    assert.equal((content.match(/\*\*Đời thường:\*\*/g) || []).length, 9, path); // three prompts + six model items
    const mustUse = content.match(/> \*\*Must-Use:\*\* (.+)/)?.[1] || '';
    assert.ok((mustUse.match(/`[^`]+`/g) || []).length >= 2, `${path}: needs at least two Must-Use chunks: ${mustUse}`);
  }
});

test('weekly error summary ranks only actual rows in the selected week and keeps slow-card provenance', () => {
  const code = readFileSync(new URL('../english/vocabulary/review-app/practice.js', import.meta.url), 'utf8');
  const paths = {
    notes: [
      ['english/week-30/practice/day1-ai-practice.md', '| I plan go | I plan on going | E1 | plan on | 🆕 Mới |\n| a \\| b | a or b | E4 | or | 🆕 Mới |'],
      ['english/week-30/practice/day2-ai-practice.md', '| tell him wait | tell him to wait | E1 | tell him to | 🔁 Lặp |'],
      ['english/week-31/practice/day1-ai-practice.md', '| wrong | fix | E2 | a file | 🆕 Mới |']
    ],
    slow: [
      ['0:english/week-30/practice/day1-ai-practice.md', 'Use plan on'],
      ['1:english/week-31/practice/day1-ai-practice.md', 'Wrong week']
    ]
  };
  const context = vm.createContext({ window: {}, learningStore: {
    entries: prefix => paths[prefix.replace(':', '')] || []
  } });
  vm.runInContext(code, context);
  const text = context.outputWeekFeedback(30).join('\n');
  assert.match(text, /E1\*\*: 2/);
  assert.match(text, /E4\*\*: 1/);
  assert.match(text, /Use plan on/);
  assert.ok(!text.includes('week-31'));
  assert.ok(!text.includes('E2**:'));
});

test('source answer pairs stay within 10–18 words, use chunks, and future weeks disclose missing data', () => {
  for (const [key, p] of Object.entries(phrases)) {
    for (const field of ['daily', 'tech']) {
      const count = p[field].replaceAll('/', '').trim().split(/\s+/).length;
      assert.ok(count >= 10 && count <= 18, `${key}/${field}: ${count} words`);
      assert.ok(p[field].includes('/'));
    }
    assert.ok(p.source);
  }
  const titles = new Set(), questions = new Set();
  for (const week of weeks) {
    assert.equal(week.days.length, 5);
    for (const lesson of week.days) {
      assert.ok(!titles.has(lesson.title)); titles.add(lesson.title);
      assert.equal(lesson.targets.length, 6);
      assert.equal(new Set(lesson.targets).size, 6);
      if (week.format === 'dual-branching') {
        assert.ok(lesson.collocations.length >= 4, `${lesson.title}: need plain collocations`);
        assert.ok(lesson.structures.length >= 2, `${lesson.title}: need sentence structures`);
        assert.ok(lesson.grammar.length >= 2, `${lesson.title}: need grammar points`);
        for (const side of ['everyday', 'workplace']) {
          assert.ok(lesson[side], `${lesson.title}: missing ${side} branching`);
          assert.equal(lesson[side].branches.length, 3, `${lesson.title}/${side}: expected 3 branches`);
          for (const b of lesson[side].branches) {
            assert.ok(b.id && b.label && b.intent1 && b.model1 && b.followup && b.intent2 && b.model2 && b.twist,
              `${lesson.title}/${side} branch ${b.id}: incomplete fields`);
          }
        }
        continue;
      }
      assert.ok(!questions.has(lesson.hard)); questions.add(lesson.hard);
      assert.equal(lesson.medium.length, 3);
      assert.ok(lesson.model.length >= 4 && lesson.model.length <= 6);
      for (const [, cue] of lesson.dialogue) {
        assert.ok(cue.split('/').length >= 3 && cue.split('/').length <= 5);
        assert.match(cue, /^[\x00-\x7F]+$/);
      }
      if (week.week === 30) {
        assert.ok(lesson.branching, `${lesson.title}: missing branching scenario`);
        assert.equal(lesson.branching.branches.length, 3, `${lesson.title}: expected 3 branches`);
        for (const b of lesson.branching.branches) {
          assert.ok(b.id && b.label && b.cues1 && b.model1 && b.followup && b.cues2 && b.model2 && b.twist,
            `${lesson.title} branch ${b.id}: incomplete fields`);
        }
      }
    }
  }
});
