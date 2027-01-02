import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { phrases, weeks } from './output-curriculum-data.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const date = (start, offset) => new Date(Date.parse(`${start}T00:00:00Z`) + offset * 86400000).toISOString().slice(0, 10);
const codes = items => items.map(s => `\`${s}\``).join(' · ');
const selected = keys => keys.map(key => {
  if (!phrases[key]) throw Error(`Unknown phrase: ${key}`);
  return phrases[key];
});
const details = (label, content) => `<details>\n<summary>${label}</summary>\n\n${content}\n\n</details>`;
const numbered = items => items.map((text, i) => `${i + 1}. ${text}`).join('\n');
const mustUse = lesson => {
  const model = lesson.model.join(' ').replaceAll('/', '').replace(/\s+/g, ' ').toLowerCase();
  const match = {
    plan: 'plan on', meet: 'requirements', recommend: 'recommend', tell: 'tell',
    wait: 'waiting for', duration: 'minutes', before: 'before', even: 'even though',
    clarify: 'clarify', mean: 'do you mean', suggest: 'suggest', agree: 'i agree that',
    check: "let's check", prefer: "i'd prefer", next: 'the next step is'
  };
  const found = lesson.targets.filter(key => model.includes(match[key] || phrases[key].term.toLowerCase()));
  if (found.length < 2) throw Error(`Need two model-supported chunks: ${lesson.title}`);
  return codes(selected(found.slice(0, 3)).map(p => p.term));
};
const traps = {
  E1: ['Verb patterns', [
    ['Tạo một câu đời thường với plan on + V-ing; một câu công việc với tell someone not to + verb.',
      "I plan on / visiting my parents / after work tomorrow.", "I'll tell the team / not to publish / until we finish the checks."],
    ['Tạo một câu đời thường với recommend + [món/đồ vật] (không dùng recommend me); một câu công việc với wait for + noun + to + verb.',
      "Can you recommend / a quiet café / near the station?", "We're waiting for / the supplier to send / the corrected file."],
    ['Tạo một câu đời thường có chủ ngữ it + keeps + V-ing (nhớ -s); một câu công việc với get someone to + verb.',
      "My phone / keeps buzzing / during dinner tonight.", "I'll get Linh / to double-check / the totals before five."],
    ['Tạo một câu đời thường với would you like to + verb; một câu công việc với help someone + verb nguyên mẫu.',
      "Would you like / to grab lunch / after our morning run?", "This script / helps me catch / missing records early."],
    ['Tạo một câu đời thường với worth + V-ing / worth a shot (không dùng worth to); một câu công việc với pass on it (giữ tân ngữ).',
      "Even if it's late, / calling the shop / is worth a shot.", "The extra feature / adds too much risk, / so let's pass on it."]
  ]],
  E2: ['Articles / plurals', [
    ['Tạo một câu đời thường có danh từ đếm được số ít (a/an); một câu công việc có danh từ số nhiều (-s).',
      "I need / a receipt / before I can return these headphones.", "We checked / three files / before we updated the report."],
    ['Tạo một câu đời thường với these/those + danh từ số nhiều; một câu công việc với an + danh từ bắt đầu bằng nguyên âm.',
      "These running shoes / still feel comfortable / on long runs.", "We spotted / an issue / in yesterday's summary table."],
    ['Tạo một câu đời thường với advice hoặc content (không đếm được, không thêm -s); một câu công việc nói về social media (không dùng the).',
      "Thanks for / the useful advice / about my race plan.", "We should check / social media feedback / after the launch."],
    ['Tạo một câu đời thường với a + giá tiền ($ trước số, ví dụ a $150 pair); một câu công việc dùng a delay hoặc a backup plan.',
      "I bought / a $150 pair / of running shoes yesterday.", "We need / a backup plan / in case the upload fails."],
    ['Tạo một câu đời thường với a few + danh từ số nhiều (-s); một câu công việc với the importance of + danh từ.',
      "I rested / for a few days / after the long run.", "People sometimes forget / the importance of / quick data checks."]
  ]],
  E3: ['Finished past time', [
    ['Tạo một câu đời thường và một câu công việc có yesterday hoặc on Monday, dùng quá khứ đơn.',
      "I booked / the train tickets / yesterday evening.", "I submitted / the access request / on Monday."],
    ['Tạo một câu đời thường với must\'ve + V3 (phỏng đoán quá khứ, không dùng must be); một câu công việc dùng quá khứ đơn.',
      "I must've left / my water bottle / at the gym yesterday.", "The batch failed / at 7 AM / before anyone logged in."],
    ['Tạo một câu đời thường với came up (chủ động, không dùng was happened); một câu công việc với just happened.',
      "Something urgent / came up / before dinner tonight.", "The timeout / just happened / during the latest run."],
    ['Tạo một câu đời thường với should\'ve + V3; một câu công việc với quá khứ đơn kể việc đã xong sáng nay.',
      "I should've checked / the weather / before starting my run.", "I compared / both tables / and shared the result this morning."],
    ['Tạo một câu đời thường với once / again ở quá khứ đơn; một câu công việc nói rõ một việc đã xảy ra trước một mốc quá khứ.',
      "He already canceled / the trip once / last month.", "I had already saved / a snapshot / before the job failed."]
  ]],
  E4: ['Prepositions / connectors', [
    ['Tạo một câu với for + khoảng thời gian; một câu với even though, không thêm but.',
      "I waited / for twenty minutes / outside the shop.", "Even though / the test passed, / we still need a review."],
    ['Tạo một câu với According to (không bỏ to); một câu có số tiền viết $ trước số.',
      "According to / the store policy, / you need the receipt.", "The extra storage / only costs / $20 per month."],
    ['Tạo một câu với on our team (dùng on, không in); một câu phân biệt look into (điều tra) với look over (xem lướt).',
      "A new engineer / on our team / joined this week.", "I'll look into / the failed run / after I look over the logs."],
    ['Tạo một câu với waiting for + người/vật; một câu với guilty about + V-ing (không dùng guilty of).',
      "Thanks for / waiting for me / outside the café.", "I felt guilty about / delaying the team's review."],
    ['Tạo một câu dùng cả for + duration và in + ETA; một câu với by + deadline.',
      "The job has run / for thirty minutes / and finishes in ten.", "Please send / the updated numbers / by 5 PM today."]
  ]]
};

const buildSentenceBuilders = (lesson, targets) => {
  if (lesson.builders?.length) return lesson.builders;
  return [0, 1, 2].map(idx => {
    const p = targets[idx * 2] || targets[idx];
    const p2 = targets[idx * 2 + 1];
    const isTech = idx % 2 === 1;
    const sample = isTech ? p.tech : p.daily;
    const core = sample.split('/')[0].trim().replace(/[,;:]$/, '');
    return {
      core: `${core}...`,
      task: `Dùng cấu trúc \`${p.term}\`${p2 ? ` (có thể nối thêm \`${p2.term}\` hoặc \`because / so / before\`)` : ''} để mở rộng thành 1–2 câu rõ nhân–quả cho bối cảnh: *${lesson.medium[idx]}*`,
      model: sample
    };
  });
};

const buildRebuildData = (lesson, mode, targets) => {
  if (lesson.rebuild) return lesson.rebuild;
  const swapMode = mode === 'đời thường' ? 'Kỹ thuật / Công việc' : 'Đời thường';
  const roles = ['Direct / Status', 'Reason / Constraint', 'Check / Condition', 'Action / Next step', 'Follow-up'];
  const sentences = lesson.model.slice(0, 4);
  const skeleton = sentences.map((s, idx) => {
    const clean = s.replaceAll('/', '').replace(/\s+/g, ' ').trim().replace(/[.?!]$/, '');
    const words = clean.split(' ').filter(w => w.length > 2).slice(0, 6).join(' / ');
    return `\`[${roles[idx]}]\` ${words}`;
  });
  const breakdown = sentences.map((s, idx) =>
    `**Câu ${idx + 1} (${roles[idx]}):** \`${s.replaceAll(' / ', ' | ')}\` — khóa lõi \`S–V–O\` ngắn rồi chấm câu rõ nhịp.`
  );
  return {
    context: `${mode === 'đời thường' ? 'Đời thường' : 'Kỹ thuật'} · ${lesson.title}`,
    model: sentences,
    breakdown,
    skeleton,
    swap: `**Đổi sang ${swapMode} (2–3 câu):** Giữ đúng khung nối 4 bước ở trên và dùng ít nhất 2 cụm (\`${targets[0].term}\`, \`${targets[1].term}\`) để nói về một tình huống thật của bạn.`
  };
};

const buildExternalBranchingPrompt = (lesson, week, targets, relay) => {
  const branchLines = lesson.branching?.branches?.length
    ? [
        `Scenario: ${lesson.branching.context}`,
        'Branching directions you can explore based on what I choose (do NOT follow a rigid script—adapt to my real answer):',
        ...lesson.branching.branches.map(b => `- Option ${b.id}: ${b.label} (Possible twist later: ${b.twist})`),
        `Opening line to start Turn 1 as ${lesson.branching.partner}: "${lesson.branching.opening}"`
      ]
    : [
        `Scenario: Act as ${lesson.role}.`,
        'Create 3 realistic branching directions (A / B / C) based on how I respond and adapt dynamically with realistic twists/pushback.'
      ];
  return [
    'Act as BOTH my conversation partner AND my B2 Plain English speaking/writing coach in an interactive branching roleplay.',
    'I am a Vietnamese engineer practicing natural B1–B2 workplace & everyday English via text chat (voice optional).',
    `Weekly topic: ${week.topic}.`,
    ...branchLines,
    `Target chunks to recycle naturally (when they fit): ${targets.map(p => p.term).join('; ')}.`,
    `Previous-session chunks to recycle if relevant: ${relay.join('; ')}.`,
    `Prioritize ${week.focus.join(' and ')} errors only when I actually make them—never invent mistakes.`,
    'Coaching Goals (Sentence Building · Idea Structuring · Grammar Reflexes):',
    '- Style: natural B1–B2 everyday/workplace English. Strictly NO show-off academic words or corporate buzzwords/clichés (e.g., utilize, leverage, synergy, facilitate, bring to the table, circle back).',
    '- Train me to build complete sentences and short paragraphs mentally: core S–V–O first (8–14 words), one clear connector (because / so / before / unless / in case / while), and short separate sentences instead of one long run-on.',
    'Turn-by-Turn Loop (run 6–8 learner turns, ONE short turn at a time):',
    '1. After EACH of my replies, give concise 4-line feedback:',
    '   - Fix: correct at most 2 real grammar/Vietlish issues, or write "Natural!".',
    '   - Sentence & Grammar Tip (VI): 1–2 short lines in Vietnamese explaining the S–V–O structure, connector, or grammar rule.',
    '   - Natural B2 Upgrade: 1 crisp, natural B2 version with / between 2–5 word sound blocks (zero buzzwords).',
    '   - Quick Retry (only if needed): if I had a clear grammar break, have me type 1 quick fixed sentence before continuing.',
    '2. Reply in character (1–3 natural sentences), adapting dynamically to MY actual decision and introducing realistic pushback/twists.',
    '3. Below your in-character reply, add a brief scaffolding hint (WITHOUT spoiling full model answers):',
    '   - 🧭 Idea Map (3 hooks): [Direct status/answer] → [Reason/condition] → [Next step]',
    '   - 🔗 Connector / Grammar cue: suggest 1 connector or structure to try.',
    'End-of-Session Wrap-Up (after 6–8 turns):',
    '- Stop and output: (1) at most 3 real errors in a 5-column Markdown table (`| Câu đã viết (❌) | Cách sửa (✅) | Nhóm lỗi (E1/E2/E3/E4/that/Vietlish) | Cụm cần tái luyện | Mức độ (🆕 Mới/🔁 Lặp) |`); (2) 3–4 best Natural B2 Upgrades with / chunks so I can save them to D1; (3) one 30-second Swap-Context drill.',
    'Start Turn 1 now with your opening line, list 3 short branch intents (A/B/C, no full answers) plus the first 🧭 Idea Map and 🔗 Connector cue, and wait for my reply.'
  ];
};

function renderDualBranchingSection(scenario) {
  return [
    `> **Bối cảnh:** ${scenario.context} · **Toolbox gợi ý:** ${codes(scenario.toolbox)} · **Không có 1 đáp án đúng duy nhất** — chọn nhánh bạn muốn đi, gõ theo ý mình rồi đấu tiếp biến cố với Gemini.`,
    '',
    `- **Opening (${scenario.partner}):** ${scenario.opening}`,
    '',
    ...scenario.branches.flatMap(b => [
      `#### 🔀 Nhánh ${b.id}: ${b.label}`,
      `- **Mục tiêu lượt 1:** ${b.intent1}`,
      `- **Gợi ý 1:** ${b.model1}`,
      `- **Phản hồi (${scenario.partner}):** ${b.followup}`,
      `- **Mục tiêu lượt 2:** ${b.intent2}`,
      `- **Gợi ý 2:** ${b.model2}`,
      `- **Biến cố Tầng 3 (Gemini Twist):** ${b.twist}`,
      ''
    ])
  ];
}

export function curriculumFiles() {
  const files = new Map();
  let previous = ['plan', 'another', 'sense'];
  for (const week of weeks) {
    const folder = `english/week-${week.week}`;
    const isDual = week.format === 'dual-branching';
    const overview = [
      `# Week ${week.week} · ${week.topic}${isDual ? ` + ${week.everydayTopic}` : ''} · Output 50m`,
      '',
      `> **Lịch:** ${week.start} → ${date(week.start, 6)} · T2–T6: 50 phút · T7: tùy chọn 30 phút.`,
      '> **Mặc định:** ⌨️ Gõ/Chat tại công ty. Nói/ghi âm/Live chỉ là tùy chọn ở nơi riêng tư.',
      isDual
        ? `> **Nhịp Dual Branching (v2):** 3 phút Toolbox → 20 phút Đời thường (${week.everydayTopic}) → 22 phút Công việc (${week.topic}) → 5 phút chốt lỗi. Không ép 1 đáp án đúng duy nhất.`
        : '> **Nhịp mới:** 10 phút Dễ → 15 phút Trung bình → 20 phút Khó → 5 phút chốt lỗi.',
      `> **Hai nhóm lỗi ưu tiên:** ${week.focus.join(' + ')} — lựa chọn từ sổ lỗi, không phải bảng xếp hạng lỗi đo được trong tương lai.`,
      '',
      `**Nguồn và giới hạn:** [Hồ sơ nguồn](../curriculum-source.md). ${week.week === 30 ? 'Dùng 24 thẻ trong bản xuất có thật; bản xuất ghi 0 transcript và 0 error notes.' : isDual ? 'Bài soạn theo mô hình Dual Branching + Plain Collocations & Grammar; chưa có transcript/FSRS/lỗi mới nhất của tuần liền trước ở thời điểm soạn.' : 'Bài soạn trước: tái luyện nguồn đã có và bổ sung cụm thực dụng. Chưa có transcript/FSRS/lỗi của tuần trước ở thời điểm soạn.'}`,
      '',
      isDual
        ? '| Ngày | Ngày tháng | Chủ đề ngày | Plain Collocations | Bài |'
        : '| Ngày | Ngày tháng | Chủ đề | Cụm đích · tái sử dụng có chủ đích | Bài |',
      '|---|---|---|---|---|'
    ];
    for (const [i, lesson] of week.days.entries()) {
      const day = i + 1;
      const targets = selected(lesson.targets);
      const relay = selected(previous.slice(0, 3)).map(p => p.term);
      if (isDual) {
        const collocs = lesson.collocations || [];
        const structures = lesson.structures || [];
        const grammar = lesson.grammar || [];
        const lines = [
          `# Week ${week.week} — Day ${day}: ${lesson.title}`,
          '',
          `> **${date(week.start, i)} · Dual Branching** *(Đời thường: ${week.everydayTopic} · Công việc: ${week.topic})* · Output 50m · ⌨️ Gõ/Chat trước, 🎙️ tùy chọn.`,
          `> **Plain Collocations:** ${codes(collocs.map(c => c.phrase))}`,
          `> **Khung câu & Ngữ pháp (${week.focus.join(' + ')}):** ${codes(structures.map(s => s.pattern))} · ${codes(grammar.map(g => `${g.tag}: ${g.title}`))}`,
          `> **Ôn chéo FSRS:** ${codes(relay)} *(tùy chọn, dùng nếu thấy tự nhiên)*`,
          `> **Nguồn:** [hồ sơ tuần](../curriculum-source.md) · [sổ lỗi](../../b2-roadmap/error-log.md).`,
          '',
          '## Block 1: 🧰 Nạp nhanh Toolbox (3 mins)',
          '',
          'Đọc lướt **3 phút** trước khi vào tình huống. Đây là **hộp công cụ tùy chọn** — không học thuộc lòng, không bị ép dùng hết; thấy cụm nào hợp nhánh bạn chọn thì rút ra dùng.',
          '',
          '### Plain Collocations thông dụng (dễ hiểu, không fancy)',
          '',
          numbered(collocs.map(c => `**\`${c.phrase}\`** *(${c.domain === 'everyday' ? 'Đời thường' : 'Công việc'})* — ${c.meaning}. *${c.example}*`)),
          '',
          '### Khung câu thực dụng & Điểm ngữ pháp',
          '',
          ...structures.map(s => `- **\`${s.pattern}\`** — ${s.meaning}. *${s.example}* *(Lưu ý: ${s.watchout})*`),
          ...grammar.map(g => `- **Ngữ pháp ${g.tag} · ${g.title}:** ${g.rule} — ❌ *${g.wrong}* → ✅ *${g.right}*`),
          '',
          `## Block 2: ☕ Chuyện Đời Thường — ${week.everydayTopic} (20 mins)`,
          '',
          ...renderDualBranchingSection(lesson.everyday),
          `## Block 3: 💼 Chuyện Công Việc — ${week.topic} (22 mins)`,
          '',
          ...renderDualBranchingSection(lesson.workplace),
          '## Block 4: 📝 Chốt lỗi & Lưu cụm hay (5 mins)',
          '',
          'Ghi **2–3 lỗi có thật** từ các lượt bạn vừa gõ hoặc từ phản hồi `Fix:` của Gemini. Nếu câu trả lời tự nhiên và không có lỗi nổi bật, đừng tự bịa lỗi. Chọn thêm **1–2 collocation hoặc khung câu** bạn thấy đắc dụng nhất để lưu vào FSRS.',
          '',
          '| Câu đã viết (❌) | Cách sửa (✅) | Nhóm lỗi | Cụm cần tái luyện | Mức độ |',
          '|---|---|---|---|---|',
          '| | | | | |',
          '',
          'Form bên dưới tự lưu theo tài khoản qua D1 khi đồng bộ. Cuối tuần bấm **📦 Xuất dữ liệu tuần** để tổng hợp lỗi lặp và chuẩn bị tuần sau.',
          '',
          '**Ngày bận (~25 phút):** Chọn trọn **1 trong 2 câu chuyện** (hôm nay Đời thường, mai Công việc) + 3 phút ghi lỗi.',
          '**Input riêng:** 4 bài nghe + 4 bài chép chính tả TOEIC, phân tích transcript và FSRS đến hạn; không tính vào 50 phút Output.',
          ''
        ];
        files.set(`${folder}/practice/day${day}-ai-practice.md`, lines.join('\n'));
        overview.push(`| Day ${day} | ${date(week.start, i)} | ${lesson.title} | ${codes(collocs.map(c => c.phrase))} | [Mở bài](day${day}-ai-practice.md) |`);
        previous = lesson.targets;
        continue;
      }
      const mode = day % 2 ? 'đời thường' : 'kỹ thuật';
      const isV2 = (week.week === 30 && day === 5) || week.week >= 31;
      const builders = isV2 ? buildSentenceBuilders(lesson, targets) : null;
      const rebuild = isV2 ? buildRebuildData(lesson, mode, targets) : null;
      const block2Lines = isV2 ? [
        '## Block 2: 🟡 Cấp 2 — Trung bình (15 mins)',
        '',
        '### 2A. Ghép lõi & Ngữ pháp thực chiến — Sentence Builder (6 mins)',
        '',
        'Mục tiêu: luyện phản xạ **lắp câu hoàn chỉnh trong đầu** (`Lõi S–V–O` → `Cầu nối / Ngữ pháp` → `Ý bổ sung`). Với mỗi mục, tự gõ **1–2 câu rõ nhân–quả** (10–18 từ, chia `/`), không dùng buzzword.',
        '',
        numbered(builders.map(b => `**Lõi:** \`${b.core}\` → ${b.task}`)),
        '',
        details('👁 Gợi ý khung câu sau khi tự gõ', numbered(builders.map(b => b.model))),
        '',
        '### 2B. Linearthinking: Bóc xương → Dựng lại đoạn (9 mins)',
        '',
        `> **Chủ đề:** ${rebuild.context} · Đọc mẫu 1 lần rồi **gập lại**, nhìn **4 khung xương** để tự dựng thành 4 câu ngắn (chấm câu để xả RAM), sau đó đổi sang bối cảnh mới.`,
        '',
        details(
          '📖 Bước 1 (2p): Đọc mẫu & Bóc xương S–V–O (đọc xong bấm gập lại để che mẫu)',
          [
            '**Đoạn mẫu B2 tự nhiên (chia nhịp `/`):**',
            rebuild.model.map(s => `> ${s}`).join('\n'),
            '',
            '**Bóc xương ngữ pháp & mạch nối:**',
            ...rebuild.breakdown.map(b => `- ${b}`)
          ].join('\n')
        ),
        '',
        '**Bước 2 (4p) · Dựng lại từ 4 khung xương (che mẫu ở trên):**',
        numbered(rebuild.skeleton),
        '',
        `**Bước 3 (3p) · Đổi bối cảnh (Swap Context):** ${rebuild.swap}`
      ] : [
        '## Block 2: 🟡 Cấp 2 — Trung bình (15 mins)',
        '',
        '### 2A. Mở rộng và đổi sắc thái (6 mins)',
        '',
        'Với mỗi câu hỏi, gõ **2–3 câu**: Trả lời thẳng → lý do/chi tiết. Dùng một cụm đích phù hợp, rồi viết lại câu cuối bằng B1 dễ hiểu. Không ép nhãn B2 nếu cụm chỉ là B1.',
        '',
        numbered(lesson.medium),
        '',
        '### 2B. Hội thoại theo từ khóa (9 mins)',
        '',
        `Hội thoại **${mode}** có 6 lượt tổng cộng (3 lượt của bạn). Mỗi lượt bạn gõ 2–3 câu ngắn từ **3–5 cue tiếng Anh**, không dịch từ một câu tiếng Việt có sẵn. Sau vòng đầu, đổi một chi tiết và làm lại.`,
        '',
        lesson.dialogue.map(([partner, cue]) => `- **Partner:** ${partner}\n- **YOU:** \`[${cue}]\``).join('\n'),
        '',
        details('✅ Gợi ý sau khi tự trả lời', lesson.dialogue.map(([, , answer], n) => `- **YOU (${n + 1}):** ${answer}`).join('\n')),
        ...(lesson.branching ? [
          '',
          '### 2C. Hội thoại rẽ nhánh (Branching Scenario)',
          '',
          `> **Chủ đề:** ${lesson.branching.context} · Chọn 1 trong ${lesson.branching.branches.length} hướng xử lý để bẻ lái cuộc hội thoại, gõ câu trả lời của bạn rồi bàn giao thẳng sang **Gemini Chat** (hoặc copy prompt sang Gemini web miễn phí).`,
          '',
          `- **Opening (${lesson.branching.partner}):** ${lesson.branching.opening}`,
          '',
          ...lesson.branching.branches.flatMap(b => [
            `#### 🔀 Nhánh ${b.id}: ${b.label}`,
            `- **Lượt 1 cues:** \`[${b.cues1}]\``,
            `- **Gợi ý 1:** ${b.model1}`,
            `- **Phản hồi (${lesson.branching.partner}):** ${b.followup}`,
            `- **Lượt 2 cues:** \`[${b.cues2}]\``,
            `- **Gợi ý 2:** ${b.model2}`,
            `- **Biến cố Tầng 3 (Gemini Twist):** ${b.twist}`,
            ''
          ])
        ] : [])
      ];
      const block3BLines = isV2 ? [
        '### 3B. Đấu tập Rẽ nhánh với AI ngoài (12 mins)',
        '',
        `**Bối cảnh ${mode}:** copy prompt bên dưới dán vào **Gemini web / ChatGPT / Claude / IDE** để chạy 6–8 lượt rẽ nhánh sống động (AI tự tạo biến cố theo lựa chọn của bạn, gợi ý \`🧭 Idea Map\` + \`🔗 Connector\`, sửa ngữ pháp và nâng cấp B2 không buzzword).`,
        '',
        '```text',
        ...buildExternalBranchingPrompt(lesson, week, targets, relay),
        '```'
      ] : [
        '### 3B. Đấu tập Gemini Chat (12 mins)',
        '',
        `**Bối cảnh ${mode}:** dùng prompt dưới đây cho 6–8 lượt trả lời của bạn. Ưu tiên 3 cụm ôn chéo ở đầu bài; đối tác hỏi từng câu, không đưa sẵn toàn bộ đáp án. Nếu không dùng Gemini, nhờ bạn học đóng vai và áp dụng cùng câu hỏi.`,
        '',
        '```text',
        `Act as ${lesson.role}.`,
        'Use text chat by default. Voice is optional only if I choose it.',
        `Run seven learner turns in natural B1–B2 English. Recycle these previous-session chunks: ${relay.join('; ')}.`,
        `This week's workplace topic is ${week.topic}. Prioritize ${week.focus.join(' and ')} errors, but do not invent mistakes.`,
        'Ask one short question at a time. Include one “What if...?” challenge and one request to explain a phrase simply.',
        'After each reply, give exactly two short feedback lines:',
        'Fix: correct at most two meaningful errors, or write “Natural!”',
        'Native upgrade: one short natural version with / breath chunks.',
        'Then ask the next question. If there is a clear error, have me retry once before continuing.',
        'Do not force an unsuitable chunk into the conversation. Accept accurate alternatives.',
        'After seven learner turns, stop and identify at most three real recurring errors for my log.',
        'Start with one opening question now.',
        '```'
      ];
      const lines = [
        `# Week ${week.week} — Day ${day}: ${lesson.title}`,
        '',
        `> **${date(week.start, i)} · ${week.topic}** · Output 50m · ⌨️ Gõ/Chat trước, 🎙️ tùy chọn.`,
        `> **Cụm đích:** ${codes(targets.map(p => p.term))}`,
        `> **Ôn chéo buổi trước:** ${codes(relay)}${week.week === 30 && day === 1 ? ' — cầu nối từ nguồn đã có, chưa có bản ghi Day 5 thực tế.' : day === 1 ? ' — nối từ Day 5 tuần trước, không gọi là đúng 24 giờ qua cuối tuần.' : ' — Day D−1 → Day D.'}`,
        `> **Nguồn:** [hồ sơ tuần](../curriculum-source.md) · [sổ lỗi](../../b2-roadmap/error-log.md). Không lấy notes/ tĩnh hoặc giả định transcript chưa được cung cấp.`,
        '',
        '## Block 1: 🟢 Cấp 1 — Dễ (10 mins)',
        '',
        '### Target Bank',
        '',
        'Không dành thêm thời gian học lý thuyết. Chọn cụm để dùng ngay khi tự tạo câu.',
        '',
        numbered(targets.map(p => `**\`${p.term}\`** — ${p.meaning}. *${p.daily}*`)),
        '',
        '### 1A. Sửa lỗi chủ đích (3 mins)',
        '',
        `Ưu tiên lỗi thực tế của buổi trước nếu đã có. Nếu chưa có, dùng hai bẫy ${week.focus.join(' / ')} dưới đây; không coi đây là lỗi bạn vừa mắc.`,
        '',
        numbered(week.focus.map(key => `**${key} · ${traps[key][0]}:** ${traps[key][1][i][0]}`)),
        'Gõ tổng cộng **2–3 câu mới**, có cả đời thường và công việc. Không chép mẫu; thay người, đồ vật hoặc thời điểm.',
        '',
        details('Gợi ý kiểm tra sau khi tự gõ', week.focus.map(key => `- **${key}:** ${traps[key][1][i][1]} / ${traps[key][1][i][2]}`).join('\n')),
        '',
        '### 1B. Trả lời câu hỏi ngắn (7 mins)',
        '',
        'Sáu thẻ: **3 đời thường + 3 công việc**. Trả lời trực diện **1 câu, 10–18 từ**. Mục tiêu 3 giây để bắt đầu nghĩ/nói, không phải gõ xong trong 3 giây. Gõ trước, lật so sánh sau; chọn ⚡ Nhanh hoặc 🐢 Chậm. Hai mẫu là hai bối cảnh dùng cụm, không phải hai bản dịch cùng tình huống.',
        '',
        numbered(targets.map((p, n) => `**${n % 2 ? 'Công việc' : 'Đời thường'}:** ${n % 2 ? p.techQ : p.dailyQ} → dùng \`${p.term}\`.`)),
        '',
        details('✅ Hai cách dùng để so sánh', numbered(targets.map(p => `**Đời thường:** ${p.daily}<br>**Kỹ thuật:** ${p.tech}`))),
        '',
        ...block2Lines,
        '',
        '## Block 3: 🔴 Cấp 3 — Khó (20 mins)',
        '',
        '### 3A. Trả lời theo Linearthinking (8 mins)',
        '',
        `**Question:** ${lesson.hard}`,
        '',
        `> **Must-Use:** ${mustUse(lesson)}`,
        '',
        isV2
          ? '**Bước 1 (1p):** Nháp nhanh **4 từ khóa** (`Answer | Reason | Example | Next`) trước — đừng viết câu dài. **Bước 2 (7p):** Nhìn 4 từ khóa đó gõ **4–6 câu ngắn** chia nhịp `/` (dùng 2–3 cụm Must-Use). Nếu ở nhà có thể ghi âm 60–90s.'
          : 'Gõ **4–6 câu**: trả lời thẳng → lý do/trade-off → ví dụ cụ thể → bước tiếp theo. Chọn 2–3 cụm phù hợp từ Cấp 1–2; biến đổi dạng động từ cho tự nhiên. Nếu ở nhà, có thể nói/ghi âm 60–90 giây thay cho gõ; không cần kéo dài để đủ thời gian.',
        '',
        details('✅ Bài mẫu — chỉ mở sau khi viết', lesson.model.join(' ')),
        '',
        '**Chấm bài:** nút dưới ô gõ tạo prompt chấm bài (hoặc bấm **📤 Xuất bài + câu trả lời** ở cuối buổi để chấm toàn bộ trong IDE và lưu lỗi + bản nâng cấp B2 vào D1).',
        '',
        ...block3BLines,
        '',
        '## Block 4: 📝 Chốt lỗi (5 mins)',
        '',
        'Ghi **2–3 lỗi có thật** từ bài vừa gõ hoặc phản hồi Fix. Không có lỗi rõ thì ghi “không có lỗi nổi bật”, không tự tạo lịch sử sai. Chọn một cụm 🐢 Chậm để đặt câu mới ở buổi kế tiếp.',
        '',
        '| Câu đã viết (❌) | Cách sửa (✅) | Nhóm lỗi | Cụm cần tái luyện | Mức độ |',
        '|---|---|---|---|---|',
        '| | | | | |',
        '',
        'Form bên dưới tự lưu theo tài khoản qua D1 khi đồng bộ; có thể thêm dòng thủ công. Cuối tuần bấm **📦 Xuất dữ liệu tuần**: kiểm tra lỗi lặp, cụm chậm, transcript và thẻ mới trước khi điều chỉnh tuần sau. Chỉ nâng trạng thái lỗi sau bằng chứng thực tế.',
        '',
        '**Ngày bận:** 10 phút Cấp 1 + 15 phút Cấp 2 + 3 phút ghi lỗi ≈ 28 phút; không đánh dấu Cấp 3 đã hoàn thành nếu bỏ qua.',
        '**Input riêng:** 4 bài nghe + 4 bài chép chính tả TOEIC, phân tích transcript và FSRS đến hạn; không tính vào 50 phút Output.',
        ''
      ];
      files.set(`${folder}/practice/day${day}-ai-practice.md`, lines.join('\n'));
      overview.push(`| Day ${day} | ${date(week.start, i)} | ${lesson.title} | ${codes(targets.map(p => p.term))} | [Mở bài](day${day}-ai-practice.md) |`);
      previous = lesson.targets;
    }
    overview.push(
      isDual
        ? `| Day 6 · tùy chọn | ${date(week.start, 5)} | Replay nhánh ngược lại + Ôn collocations | Collocations tuần ${week.week} và lỗi thực tế | [Mở bài](day6-ai-wrapup.md) |`
        : `| Day 6 · tùy chọn | ${date(week.start, 5)} | Ôn cụm chậm + stress test | Day 5 và lỗi thực tế | [Mở bài](day6-ai-wrapup.md) |`,
      '', '**Chủ nhật:** nghỉ Output hoặc ôn nhẹ; lịch nghe/chép TOEIC và FSRS là Input riêng.',
      '', '**Vòng lặp cuối tuần:** xuất nguồn thực tế → chọn hai nhóm lỗi cần sửa → cập nhật giáo án tuần kế. Tuần soạn sẵn không thay thế bước này.',
      '', '[Mẫu học mới](../../docs/daily-output-50m-blueprint.md) · [Lộ trình B2](../../b2-roadmap/roadmap-12-weeks.md)', '');
    files.set(`${folder}/practice/practice-overview.md`, overview.join('\n'));
    const allWeekCollocs = isDual ? [...new Set(week.days.flatMap(d => (d.collocations || []).map(c => c.phrase)))] : [];
    files.set(`${folder}/practice/day6-ai-wrapup.md`, isDual ? [
      `# Week ${week.week} — Day 6: Replay nhánh ngược lại & Ôn Collocations`,
      '', `> **${date(week.start, 5)} · Tùy chọn 30 phút.** Gõ/Chat mặc định; không học thêm cụm mới.`,
      '',
      '## Block 1: Ôn Plain Collocations & Lỗi thực tế trong tuần (10 mins)',
      '',
      `Lướt lại bộ Plain Collocations tuần ${week.week} (${codes(allWeekCollocs.slice(0, 12))}) và sổ lỗi Day 1–5. Chọn **3–4 cụm bạn ít dùng nhất** trong tuần, gõ nhanh 1 câu ngắn tự nhiên cho mỗi cụm (chú ý **${week.focus.join(' + ')}** và không đảo ngữ trong câu hỏi gián tiếp).`,
      '',
      '## Block 2: Replay nhánh ngược lại — Stress Test (15 mins)',
      '',
      `> **Gợi ý dùng lại tự nhiên (tùy chọn):** ${codes(allWeekCollocs.slice(0, 6))}`,
      '',
      'Mở lại **1 ngày bất kỳ trong Day 1–5** mà bạn thấy hay nhất, nhưng lần này chọn **nhánh ngược lại** với nhánh bạn đã đi trong tuần (ví dụ: trong tuần chọn thỏa hiệp → hôm nay thử hỏi kỹ / push back). Hoặc dùng prompt bên dưới để chạy 1 phiên tổng hợp 6 lượt với Gemini:',
      '',
      '```text',
      `Act as my conversation partner for a 6-turn review of Week ${week.week}. Mix two quick situations: first an everyday ${week.everydayTopic} mix-up (3 turns), then a workplace ${week.topic} discussion (3 turns).`,
      `Use plain, everyday English only—no fancy academic words or corporate buzzwords. Accept any natural way I handle each situation.`,
      `Encourage me to naturally reuse 2–3 of these plain collocations if they fit: ${allWeekCollocs.slice(0, 8).join('; ')}.`,
      `Focus on ${week.focus.join(' and ')} errors plus indirect questions (no inversion after "Could you tell me..."), only when I actually make those mistakes.`,
      'After each reply, give three short parts:',
      'Fix: [at most 1–2 real grammar/naturalness issues, or "Natural!"]',
      'Native option: [one shorter plain English version with / breath chunks as an optional idea]',
      'Partner: [your natural in-character reply moving the scenario forward]',
      'After 6 learner turns, stop and list at most 3 real recurring errors in a 5-column table.',
      'Start with the everyday situation now.',
      '```',
      '',
      '## Block 3: Ghi lỗi và xuất nguồn (5 mins)',
      '',
      'Nhập 2–3 lỗi thực tế bằng form cuối bài; nếu không có thì không bịa lỗi. Chọn 2–3 collocations bạn thích nhất đẩy vào FSRS, rồi bấm **📦 Xuất dữ liệu tuần** để chuẩn bị Week ' + (week.week + 1) + '.',
      ''
    ].join('\n') : [
      `# Week ${week.week} — Day 6: Ôn cụm chậm và stress test`,
      '', `> **${date(week.start, 5)} · Tùy chọn 30 phút.** Gõ/Chat mặc định; không học thêm cụm mới.`,
      '',
      '## Block 1: Chọn và tái luyện cụm chậm (10 mins)',
      '',
      'Xem các thẻ 🐢 Chậm và sổ lỗi Day 1–5. Chọn tối đa 6 cụm, gõ một câu đời thường và một câu công việc cho mỗi cụm. Nếu chưa có dữ liệu, tự chọn 3 cụm khó từ Day 5; không coi đó là điểm số đã lưu.',
      '',
      '## Block 2: Stress test tổng hợp (15 mins)',
      '',
      `> **Must-Use:** ${codes(selected(previous.slice(0, 3)).map(p => p.term))}`,
      '',
      'Gõ một đoạn 4–6 câu: điều đã quyết định → lý do → giới hạn → ai làm gì và khi nào. Sau đó dùng prompt để đấu tập. Ghi âm chỉ là tùy chọn.',
      '',
      '```text',
      `Act as a colleague reviewing ${week.topic}. Run six learner turns, mixing one everyday decision with one technical discussion.`,
      `Ask me to reuse ${selected(previous.slice(0, 3)).map(p => p.term).join('; ')} naturally.`,
      `Prioritize ${week.focus.join(' and ')} only when I actually make those errors.`,
      'Ask one question at a time and include two unexpected constraints.',
      'After each reply give “Fix:” (or Natural!) and “Native upgrade:” with / chunks, then continue.',
      'Have me retry a clearly incorrect sentence once. Stop after six learner turns and summarize real errors.',
      'Start now.',
      '```',
      '',
      '## Block 3: Ghi lỗi và xuất nguồn (5 mins)',
      '',
      'Nhập 2–3 lỗi thực tế bằng form cuối bài; nếu không có thì không bịa lỗi. Xuất dữ liệu tuần để cập nhật giáo án tuần sau. Không đổi trạng thái lỗi thành Cleared chỉ vì đã hoàn thành bài.',
      ''
    ].join('\n'));
    files.set(`${folder}/curriculum-source.md`, [
      `# Hồ sơ nguồn · Output Week ${week.week}`,
      '',
      `- **Soạn ngày:** ${isDual ? '2027-01-02' : '2026-12-28'}. **Tuần học:** ${week.start} → ${date(week.start, 6)}.`,
      '- **Nguồn thật:** [weekly-source Week 30](../week-30/weekly-source.md), xuất 2026-12-26: 24 thẻ, 0 transcript, 0 error notes; [sổ lỗi](../b2-roadmap/error-log.md).',
      isDual ? `- **Mô hình Output:** Dual Branching v2 — 1 chủ đề Đời thường (**${week.everydayTopic}**) + 1 chủ đề Công việc (**${week.topic}**) + Plain Collocations thông dụng & Ngữ pháp (${week.focus.join(' + ')}).` : '- **Không có:** transcript tuần trước để trích hội thoại. Mọi hội thoại trong bộ này là tình huống tự soạn, không phải hội thoại đã xuất từ D1.',
      ...(isDual ? ['- **Không có:** transcript tuần trước để trích hội thoại. Mọi tình huống rẽ nhánh là nội dung soạn sẵn gắn với sổ lỗi và chủ đề tuần.'] : []),
      `- **Trạng thái:** ${week.week === 30 ? 'Áp dụng từ hôm nay, T2 28/12/2026.' : isDual ? 'Đã nâng cấp sang mẫu Dual Branching cho Week 31 (bắt đầu T2 04/01/2027).' : 'Soạn trước; chưa có dữ liệu FSRS/transcript/lỗi thực tế của tuần liền trước.'}`,
      `- **Ưu tiên lỗi:** ${week.focus.join(' + ')} là trọng tâm giáo án từ các nhóm Active, không phải tần suất đo của một tuần chưa diễn ra.`,
      '- **Cuối tuần:** xuất weekly-source.md mới; thay nguồn và điều chỉnh bài của tuần kế. Không dùng notes/ tĩnh thay cho dữ liệu còn thiếu.',
      ...(isDual ? [] : ['- **Lặp có chủ đích:** cụm nguồn được dùng lại xuyên tuần để luyện truy xuất; bối cảnh 2B/3A/3B đổi theo ngày. Không ghi cụm bổ sung là thẻ đã ôn.']),
      '',
      isDual ? '| Plain Collocation | Chủ đề |' : '| Cụm | Nguồn |',
      '|---|---|',
      ...(isDual
        ? [...new Map(week.days.flatMap(d => (d.collocations || []).map(c => [c.phrase, c]))).values()]
            .map(c => `| ${c.phrase} | ${c.domain === 'everyday' ? week.everydayTopic : week.topic} |`)
        : [...new Set(week.days.flatMap(day => day.targets))].map(key => `| ${phrases[key].term} | ${phrases[key].source} |`)),
      ''
    ].join('\n'));
  }
  return files;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const files = curriculumFiles();
  if (process.argv.includes('--write')) {
    for (const [path, content] of files) {
      const target = resolve(root, path);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, content, 'utf8');
    }
    console.log(`Generated ${files.size} curriculum documents for Weeks 30–33 (local only).`);
  } else {
    const stale = [...files].filter(([path, content]) => {
      try { return readFileSync(resolve(root, path), 'utf8').replaceAll('\r\n', '\n') !== content; } catch { return true; }
    }).map(([path]) => path);
    if (stale.length) { console.error('Curriculum differs from authored source:\n' + stale.join('\n')); process.exitCode = 1; }
    else console.log(`Checked ${files.size} curriculum documents.`);
  }
}
