---
description: Propose next week's text/chat-first Output 50m curriculum from actual exported FSRS cards, transcripts and errors.
---

# /suggest-next-week-curriculum

## Sources and scope

Read [blueprint](../../english/docs/daily-output-50m-blueprint.md), [English rules](../../english/AGENTS.md),
[roadmap](../../english/b2-roadmap/roadmap-12-weeks.md), [error log](../../english/b2-roadmap/error-log.md),
and [registry](../../english/lesson-registry.md).

1. Use the user-specified teaching week, not ISO calendar week or the largest folder.
2. Read `english/week-<N>/weekly-source.md`: actual FSRS cards, analyzed transcripts, five-field error rows (`notes:`), saved natural B2 upgrades (`upgrades:`), and slow cards.
3. Never use static `notes/` as a substitute for the export. If data is absent, state the gap.
4. Rank real recorded error groups when enough data exists; otherwise choose two Active groups as labeled curriculum priorities.
5. For a multiweek request, label future packs **prewritten**, not data-adapted. Preserve the baseline export.
6. Include the learner's Monday date and Vietnam timezone; account for year boundaries.

## Proposal

Create `english/week-<N>/curriculum-proposal.md` with:

- weekly workplace topic and phase, plus practical everyday contexts;
- source provenance, gaps, six or fewer target chunks/day, and two error priorities;
- five daily scenarios, alternating everyday roleplay Days 1/3/5 and technical roleplay Days 2/4;
- three previous-session relay chunks/day, with a labeled initial seed if no prior session is available;
- genuinely new dialogue/reasoning contexts, while deliberately reusing FSRS chunks for retention;
- explicit prewritten/adapted status, never fabricated completion or measured error rates.

## Mandatory daily budget

| Level | Minutes | Deliverable |
|---|---:|---|
| Easy | 10 | 1A fresh error-correction production 3m; 1B six–eight one-sentence answers 7m, half everyday/half technical |
| Medium | 15 | 2A Sentence & Grammar Builder (3 core S–V–O + grammar/connector expansions) 6m; 2B Linearthinking Rebuild (read & strip 4-sentence model → hide & rebuild from 4 skeleton hooks → swap context) 9m |
| Hard | 20 | 3A 4-keyword outline + 4–6 sentence Linearthinking answer 8m; 3B External AI Full Branching Roleplay prompt (6–8 turns with Idea Map, Connector cue, 4-line Fix/Grammar/Natural B2 feedback, D1 summary) 12m |
| Wrap-up | 5 | Export for IDE grading → save ≤3 real errors (`notes:`) + natural B2 upgrades (`upgrades:`) to D1 |

Everything is doable by typing silently. Speech/recording/Live is optional. Keep `/` chunked models and plain, natural
B1–B2 answers. Do not invent C1 vocabulary just to label a register upgrade. Input (TOEIC, transcript analysis, FSRS) is separate.

## Handoff

- If the user has only requested a proposal, present it and request approval before generating.
- If the user explicitly asked to apply the blueprint and create lessons, proceed with the scoped pack.
- Follow [generation workflow](generate-weekly-ai-practice.md) for exact Markdown/UI contracts.
- Keep all work local; do not stage, commit, push or deploy without permission.
- After the week, export real data and revise the next pack. Do not claim future packs already contain future activity.
