---
description: Generate a 5-day weekly pack (+ Day 6 wrap-up) of unified active-output AI practice lessons from last week's web-exported weekly-source.md (analyzed transcripts, saved/forgotten FSRS cards, and error logs), formatted for the Daily Practice 2.0 interactive web UI.
---

# Workflow: /generate-weekly-ai-practice

> [!IMPORTANT]
> **🎙️💬 UNIFIED DAILY 50-MINUTE ACTIVE-OUTPUT ENGINE (Text + Verbal | Prime → Practice → Produce)**
> - **When to Run**: Run on the **weekend** after exporting `english/week-<N>/weekly-source.md` from the web app (`📦 Xuất dữ liệu tuần`) and approving `english/week-<N>/curriculum-proposal.md`, using [roadmap-12-weeks.md](../../english/b2-roadmap/roadmap-12-weeks.md) and [error-log.md](../../english/b2-roadmap/error-log.md).
> - **Web UI Compatibility (Daily Practice 2.0)**: Keep heading markers consistent (`## 🛠️ Block 1: ... (2 Mins)`, `### 2A. Target Bank`, `### 0B. Tier 1`, `### 0C. Tier 2`, `### 2B. Tier 3A`, `## 🔄 Block 3: ... (15 Mins)` with `### 3A` table + `### 3B` drills, `## 🧠 Block 4: ... (15 Mins)`, `## 📝 Block 5: ... (3 Mins)`) so the web app automatically transforms each day into interactive sub-tabs, 3-second flashcards, chat-bubble dialogues, 60–90s voice recorder, and one-click Gemini Chat / Gemini Live launches.
> - **Modality-Agnostic Design**: Every daily file is built as **one unified flow** so the learner can **type (text chat) OR speak (voice/dictation)** on any turn depending on convenience. *(Shadowing is practiced separately outside this 50-minute session.)*
> - **Mandatory 5-Block Daily Order (50 Mins Total)**:
>   1. **Block 1 — Error Warm-up (2 mins)**: Speak 2 fresh sentences fixing yesterday's slips from `error-log.md` to activate error awareness before speaking.
>   2. **Block 2 — Active Reflex (15 mins)**: Fast Target Bank + Tier 1/2 warm-up (5m) → **Tier 3A** Everyday/Workplace Roleplay (10m, 100% English, 24h staggered relay from Day `D-1`).
>   3. **Block 3 — Vocab Switching: B2–C1 ↔ Daily (15 mins)**: Drill **3–4 tougher B2–C1 items** from `weekly-source.md` (prioritizing newly analyzed transcript terms & forgotten FSRS cards) in two directions: **Downshift** (B2–C1 → effortless B1 everyday fallback) and **Upgrade** (B1 → sharp B2–C1 workplace phrasing), priming them right before free speaking.
>   4. **Block 4 — Linearthinking Speaking & Sparring (15 mins)**: **Tier 3B** 60–90s spoken/recorded response + AI follow-up sparring (`Direct Answer ➔ Reason/Trade-off ➔ Example ➔ Outcome`), forcing 2–3 **Must-Use** chunks from Blocks 2 & 3.
>   5. **Block 5 — Error Log Wrap-up (3 mins)**: Log 2–3 mistakes caught today (especially from replaying Block 4) into `error-log.md` for tomorrow's Block 1.
> - **3-Tier Anti-Translation Progression (CRITICAL)**: To prevent getting stuck translating in your head while avoiding idea freeze at B1–B2:
>   1. **Tier 1 — Quick-Fire Warm-Up (5–6 prompts)**: Natural Vietnamese meaning cues (*strictly NO literal word-by-word tense telegraphing like "sẽ đang bận"*) → fire English Sound-Blocks in 3 seconds.
>   2. **Tier 2 — Keyword-Cue Mini-Dialogue (4–6 turns)**: Learner's turns use **English Keyword Cues ONLY** (e.g., `[No way! / face value / Chloe in HR / give them up / hosting a workshop]`) — **strictly NO full Vietnamese sentences** and **NO copy-pasting sentences from Tier 1**.
>   3. **Tier 3 — 100% English AI Interactive Practice (Blocks 1 & 2 — 24-Hour Staggered Relay)**: Zero Vietnamese prompts — direct English-to-English reflexes in both Everyday Roleplay and Analytical Sparring. **CRITICAL STAGGER RULE (`Day D-1 ➔ Day D`)**: On **Day `D`** (Days 2–5), Tier 3 (Blocks 1 & 2) MUST test **Day `D-1`'s target phrases** (after 24h sleep consolidation) rather than today's fresh material!
>      - **Day 1 Tier 3**: Reviews **Week `<N-1>` Day 5** target phrases (or a light warm-up if starting fresh).
>      - **Day 2–5 Tier 3**: Reviews **Day `D-1`** target phrases (e.g., Tuesday's Tier 3 drills Monday's phrases).
>      - **Day 6 (Optional Light Saturday Session, ~25m)**: Closes the loop with Tier 3 for **Day 5**.
> - **2-Line Inline Feedback Protocol (MANDATORY IN ALL AI PROMPTS)**: After every learner turn, the AI must give a concise 2-line fix/upgrade and immediately fire the next conversational turn so the momentum never breaks.
> - **Plain English & Functional Self-Explanation**: Strictly follow [english/AGENTS.md](../../english/AGENTS.md), [linearthinking.md](./linearthinking.md), and [chunk-text-and-lessons.md](./chunk-text-and-lessons.md). Keep sentences breath-friendly (12–20 words); avoid academic bloat and corporate clichés.
> - **Git Rules**: Keep all generated files in the local working tree only. **Do not auto-commit or auto-push** without explicit user permission.

---

## 📁 Output Folder Structure

```
english/week-<N>/practice/
├── practice-overview.md
├── day1-ai-practice.md    # Tier 3 (Week N-1 Day 5) + Tier 1 & 2 (Day 1 New)
├── day2-ai-practice.md    # Tier 3 (Day 1) + Tier 1 & 2 (Day 2 New)
├── day3-ai-practice.md    # Tier 3 (Day 2) + Tier 1 & 2 (Day 3 New)
├── day4-ai-practice.md    # Tier 3 (Day 3) + Tier 1 & 2 (Day 4 New)
├── day5-ai-practice.md    # Tier 3 (Day 4) + Tier 1 & 2 (Day 5 New)
└── day6-ai-wrapup.md      # Tier 3 (Day 5 — Light 25m Saturday Closing)
```

---

## 🛠️ Step 1: Audit Weekly Source & Approved Blueprint

1. Read `english/week-<N>/weekly-source.md` (exported from the web app: last week's analyzed transcripts, saved & forgotten FSRS cards, and Block 5 error logs; fallback to `notes/` only if legacy), plus [roadmap-12-weeks.md](../../english/b2-roadmap/roadmap-12-weeks.md) and [error-log.md](../../english/b2-roadmap/error-log.md).
2. If `english/week-<N>/curriculum-proposal.md` exists, use its approved 5-day theme, item mapping, and dual scenarios as the source of truth.
3. Check [lesson-registry.md](../../english/lesson-registry.md) (last 3 weeks) to avoid repeating identical topics or formulas.
4. Distribute last week's analyzed terms, phrases, and dialogue themes evenly across **Day 1 – Day 5** (5–7 target phrases/patterns per day), enriching lightly with B1–B2 everyday connectors where needed.

---

## 📄 Step 2: Generate `practice-overview.md`

Create `english/week-<N>/practice/practice-overview.md` with:
1. **Metadata**: Week `<N>`, Total Daily Time (`45–60 mins`), Mode (`Text Chat or Verbal Voice — Unified Flow`), Target Level (`B1–B2 Plain English`).
2. **5-Day Dual-Scenario Matrix**:
   - Table with columns: `Day | Target Notes / Chunks | Part 1: Everyday Roleplay (~20m) | Part 2: Analytical & Reasoning Topic (~25m) | File Link`.
3. **Quick Usage Guide**: How to practice directly in the web app (`miscellaneous.thangvo.workers.dev` — built-in 3s Flashcards, 60–90s Recorder, Gemini Chat & Gemini Live).

---

## 📄 Step 3: Generate Daily Files `day<D>-ai-practice.md` (Days 1 to 5)

Every daily file (**50 mins total**) MUST follow this exact 5-block sequence:

### Block 1: Error Warm-up 🛠️ (2 Mins)
- Pull 1–2 `🔴 Active` rules from `english/b2-roadmap/error-log.md` (plus yesterday's logged slips).
- Prompt the learner to speak **2 fresh sentences** out loud before starting Block 2.

### Block 2: Active Reflex — Target Bank & Tier 3A Roleplay ☕ (15 Mins)
- **2A. Target Bank & Quick-Fire Bridge (5 Mins)**:
  - 4–5 target patterns from `week-<N>/notes/` (Priority 1) with Chunked Form (`/`), Plain Meaning (EN + VI), 90/10 Grammar Logic Guard, and 1 Model Sentence.
  - 4 rapid Tier 1 Vietnamese-cue prompts + a compact 4-turn Tier 2 English Keyword-Cue Mini-Dialogue (fresh sentences, NO full Vietnamese, collapsible `<details>` answers).
- **2B. Tier 3A — Everyday/Workplace Roleplay (10 Mins | 5–6 Turns — Uses Yesterday's Day `D-1` Targets)**:
  - **Stagger Anchor**: Explicitly list the **Day `D-1` target phrases** (or Week `<N-1>` Day 5 on Day 1) being retrieved after 24 hours.
  - **Scenario Brief & Mission Checklist**: Use at least **3 target phrases from Day `D-1`** naturally; keep answers crisp (1–2 breath-friendly sentences per turn).
  - **Ready-to-Use AI Prompt (Text or Voice)** with the mandatory 2-line mini-review (`Fix` + `Native upgrade` with `/` chunks) + collapsed Quick Reference Cues.

### Block 3: Vocab Switching — B2–C1 ↔ Everyday Plain English 🔄 (15 Mins)
- Select **3–4 tougher B2–C1 expressions** from `week-<N>/notes/` (e.g., `friction`, `a toss-up`, `tax rebates`, `soaring out of control`, `clearance`).
- **3A. Switching Reference Table**: Columns: `B2–C1 Term | Plain-English Meaning | Everyday B1 Fallback(s) | Chunked Example (/)`.
- **3B. Two-Way Switching Drill (2 Directions)**:
  - **Direction 1 — Downshift (B2–C1 → Daily B1)**: 3–4 realistic workplace/news sentences containing the B2–C1 term → learner immediately rephrases them into casual everyday B1 English so they never freeze in fast speech.
  - **Direction 2 — Upgrade (Daily B1 → Workplace B2–C1)**: 3–4 casual B1 sentences → learner upgrades them into crisp B2–C1 workplace sentences for emails, Slack updates, or management syncs.
  - Include collapsible `<details>` Model Answers with `/` breath chunks.

### Block 4: Linearthinking Speaking & Sparring 🧠 (15 Mins | 60–90s Recording + 4–5 Turns)
- **Must-Use Injection**: Explicitly list **2–3 chunks from Blocks 2 & 3** that the learner must weave into their answer right while those phrases are hot.
- **Core Thinking Question**: A realistic workplace/daily trade-off or root-cause question.
- **Linearthinking + O-R-E-O Guide**:
  - **Specify (2-Second Split)**: 2–3 concrete angles.
  - **O-R-E-O Linear Axis**: `Opinion (Direct Answer) ➔ Reason / Trade-off ➔ Example ➔ Outcome`.
  - **60–90s Voice Recording Prompt**: Speak aloud & record once before starting the AI pushback turns (catches missing `-s`, `-ed`, and rhythm).
- **Escalating AI Sparring Prompt (4–5 Turns)**: Open stance → `"What if..."` trade-off pushback → final call, with the mandatory 2-line mini-review (`Fix` + `Native upgrade` with `/` chunks).
- **Model 3-Sentence Linear Answer (Collapsed `<details>`)**: Level 1 (Clean S–V–O) + Level 2 (Natural Workplace Polish) with `/` sound blocks.

### Block 5: Error Log Wrap-up 📝 (3 Mins)
- Compact 3-row table (`What I Said ❌ | Natural Fix ✅ | Error Group (E1–E4 / New)`) to copy directly into `english/b2-roadmap/error-log.md` for tomorrow's Block 1 warm-up.

---

## ✅ Step 4: Registry Update & Handoff

1. Append the week's summary (topics, target phrases, grammar/reasoning patterns) to [lesson-registry.md](../../english/lesson-registry.md) if not already logged.
2. Output a concise summary in chat with clickable `file:///` links to `practice-overview.md` and `day1-ai-practice.md`–`day5-ai-practice.md`.
3. **Never auto-commit or auto-push.**
