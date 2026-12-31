---
description: Generate text/chat-first Output 50m lessons: Easy 10m, Medium 15m, Hard 20m, error wrap-up 5m.
---

# /generate-weekly-ai-practice

## Current contract — Week 30 onward

Read [English rules](../../english/AGENTS.md), [blueprint](../../english/docs/daily-output-50m-blueprint.md),
[roadmap](../../english/b2-roadmap/roadmap-12-weeks.md), [error log](../../english/b2-roadmap/error-log.md),
and the target week's `weekly-source.md` before generating. This replaces the legacy five-block template.

- **Default:** silent typing/chat at work. Speech, recording, TTS and Live are optional.
- **Sources:** exported FSRS cards + preceding-week analyzed transcripts + actual errors (`notes:`) + saved natural B2 upgrades (`upgrades:`). Recycle upgraded B2 collocations/phrasings into next week's Target Bank or 2A/2B/3A contexts. Do not substitute static `notes/`.
- Missing sources must be disclosed. Never invent a transcript, future error count, or FSRS result.
- For multiweek requests, label later weeks **prewritten**, cite the baseline, and require fresh exports before adaptation.
- Use 5–6 useful chunks/day, plain B1–B2 language, short sentences, `/` sound blocks and Linearthinking.
- Keep one weekly workplace topic; balance everyday and technical questions.
- Repeat source chunks intentionally for retrieval, but write fresh 2A/2B/3A/3B scenarios.
- Keep all changes local. Never stage, commit, push or deploy without permission.

## Files

`english/week-<N>/practice/`: overview, Day 1–5 `day<D>-ai-practice.md`, optional `day6-ai-wrapup.md`.
Document dates, Monday anchor, source gaps and phrase provenance in `curriculum-source.md`.
Do not overwrite an actual `weekly-source.md` export with a speculative pack.

## Exact daily headings for practice.js

```markdown
# Week <N> — Day <D>: <practical title>

> Date · weekly topic · Text/Chat first
> Six target chunks · three previous-session relay chunks
> Sources and missing-data disclosure

## Block 1: 🟢 Cấp 1 — Dễ (10 mins)
### Target Bank
<!-- 5–6 chunks, brief VI meaning, chunked example; not extra theory time -->
### 1A. Sửa lỗi chủ đích (3 mins)
<!-- 2–3 NEW sentences, everyday + technical; actual prior errors or labeled Active fallback -->
### 1B. Trả lời câu hỏi ngắn (7 mins)
<!-- direct ordered list: 6–8 questions with target chunks; half everyday, half technical -->
<details>
<summary>✅ Models — reveal after typing</summary>

<!-- ordered list with exactly one item per question; each has everyday AND workplace use -->
</details>

## Block 2: 🟡 Cấp 2 — Trung bình (15 mins)
### 2A. Ghép lõi & Ngữ pháp thực chiến — Sentence Builder (6 mins)
<!-- 3 items: short S–V–O core + target grammar/connector cue -> 1–2 clear cause/effect sentences + collapsed models -->
### 2B. Linearthinking: Bóc xương → Dựng lại đoạn (9 mins)
<!-- Step 1 (2m): collapsed 4-sentence natural B2 model + S–V–O/grammar breakdown -->
<!-- Step 2 (4m): 4 short English skeleton hooks to rebuild the paragraph mentally/typed -->
<!-- Step 3 (3m): Swap Context prompt reusing the exact same 4 frames in a fresh daily/work situation -->

## Block 3: 🔴 Cấp 3 — Khó (20 mins)
### 3A. Trả lời theo Linearthinking (8 mins)
<!-- one question; Step 1: 4 keyword hooks; Step 2: 4–6 sentences, 2–3 Must-Use chunks; collapsed model -->
> **Must-Use:** `chunk` · `chunk` · `chunk`
### 3B. Đấu tập Rẽ nhánh với AI ngoài (12 mins)
<!-- External AI branching prompt: 6–8 dynamic turns with twists, 🧭 Idea Map (3 hooks), 🔗 Connector cue -->
<!-- 4-line feedback: Fix + Sentence & Grammar Tip (VI) + Natural B2 Upgrade (no buzzwords) + Quick Retry; end with D1 error table & B2 upgrades -->

## Block 4: 📝 Chốt lỗi (5 mins)
<!-- Export to IDE -> verify -> save ≤3 real errors (notes:) and natural B2 upgrades (upgrades:) into D1 -->
```

## Pedagogy and UI

- `## Block N:` and `(N mins)` are parser contracts. Do not add extra top-level H2s to daily files.
- 1B models: 10–18 words per sentence. Three seconds is a thinking/speaking start cue, not a typing deadline.
- 2B and 3B: everyday Days 1/3/5; technical Days 2/4. Never provide full Vietnamese YOU sentences.
- 3A: direct answer → reason/trade-off → concrete example → next step. Do not inflate sentences to fill recording time.
- Keep speech optional and never request the microphone on page load.
- Reuse 3–4 previous-session chunks. Friday→Monday is not literally a 24h interval.
- Do not add FSRS, listening, dictation or theory time inside the 50 minutes.
- Busy day: 10 + 15 + 3 = 28 minutes. Saturday: slow-card review 10m + stress test 15m + log/export 5m.
- The app supports draft sync, five-field manual error capture, slow cards, weekly counts, and explicit Chat handoff.
- AI error suggestions require user verification before saving; do not claim automatic extraction-to-D1.

## Validation and handoff

1. Verify links, dates, 50-minute sums, prompt/model counts, English-only cues and 4–6 sentence models.
2. Verify the current Monday opens through `#practice`; future week files must not hijack today's lesson.
3. Test legacy five-block rendering as well as the new four-block layout; preserve old progress and personal notes.
4. Update the lesson registry, roadmap and calendar anchor; do not mark a learner session completed by generation.
5. Report source gaps and local-only status.

For the authored Weeks 30–33 pack, edit `scripts/output-curriculum-data.mjs` and the generator, then explicitly run
`node scripts/generate-output-curriculum.mjs --write`. Without `--write`, it only checks for drift.
Do not rerun over user-edited lessons without reviewing their diff.
