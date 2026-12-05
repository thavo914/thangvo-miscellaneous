---
description: Generate a 5-day weekly pack of unified Text + Verbal AI interactive practice lessons (45–60 mins/day) from the previous week's notes. Every daily session combines Everyday Communication Roleplay (~20m) and Analytical & Reasoning Sparring (~25m) with a 2-line inline correction loop.
---

# Workflow: /generate-weekly-ai-practice

> [!IMPORTANT]
> **🎙️💬 UNIFIED DAILY AI PRACTICE ENGINE (Text + Verbal | 45–60 Mins/Day)**
> - **When to Run**: Run on the **weekend** after approving `english/week-<N>/curriculum-proposal.md` (via `/suggest-next-week-curriculum`), using staged notes in `english/week-<N>/notes/`.
> - **Modality-Agnostic Design**: Every daily file is built as **one unified flow** so the learner can **type (text chat) OR speak (voice/dictation)** on any turn depending on convenience.
> - **Dual Communication Coverage (MANDATORY EVERY DAY)**:
>   1. **Everyday Communication (~20 mins)**: Natural daily life or casual workplace exchanges focusing on speed, short reflexes, and Sound-Block Chunks (`/`).
>   2. **Analytical & Reasoning Sparring (~25 mins)**: Open-ended questions requiring analysis, trade-offs, and structured reasoning using **Linearthinking + O-R-E-O** (*Opinion ➔ Reason/Trade-off ➔ Example ➔ Opinion/Outcome*) or **S-T-A-R** for workplace problem-solving.
> - **3-Tier Anti-Translation Progression (CRITICAL)**: To prevent getting stuck translating in your head while avoiding idea freeze at B1–B2:
>   1. **Tier 1 — Quick-Fire Warm-Up (5–6 prompts)**: Natural Vietnamese meaning cues (*strictly NO literal word-by-word tense telegraphing like "sẽ đang bận"*) → fire English Sound-Blocks in 3 seconds.
>   2. **Tier 2 — Keyword-Cue Mini-Dialogue (4–6 turns)**: Learner's turns use **English Keyword Cues ONLY** (e.g., `[No way! / face value / Chloe in HR / give them up / hosting a workshop]`) — **strictly NO full Vietnamese sentences** and **NO copy-pasting sentences from Tier 1**.
>   3. **Tier 3 — 100% English AI Interactive Practice (Blocks 1 & 2 — 24-Hour Staggered Relay)**: Zero Vietnamese prompts — direct English-to-English reflexes in both Everyday Roleplay and Analytical Sparring. **CRITICAL STAGGER RULE (`Day D-1 ➔ Day D`)**: On **Day `D`** (Days 2–5), Tier 3 (Blocks 1 & 2) MUST test **Day `D-1`'s target phrases** (after 24h sleep consolidation) rather than today's fresh material!
>      - **Day 1 Tier 3**: Reviews **Week `<N-1>` Day 5** target phrases (or a light warm-up if starting fresh).
>      - **Day 2–5 Tier 3**: Reviews **Day `D-1`** target phrases (e.g., Tuesday's Tier 3 drills Monday's phrases).
>      - **Day 6 (Optional Light Saturday Session, ~25m)**: Closes the loop with Tier 3 for **Day 5**.
> - **2-Line Inline Feedback Protocol (MANDATORY IN ALL AI PROMPTS)**: After every learner turn, the AI must give a concise 2-line fix/upgrade and immediately fire the next conversational turn so the momentum never breaks.
> - **Plain English & Functional Self-Explanation**: Strictly follow [english/AGENTS.md](file:///c:/Users/Admin/source/repos/thangvo-miscellaneous/english/AGENTS.md), [linearthinking.md](file:///c:/Users/Admin/source/repos/thangvo-miscellaneous/.antigravity/workflows/linearthinking.md), and [chunk-text-and-lessons.md](file:///c:/Users/Admin/source/repos/thangvo-miscellaneous/.antigravity/workflows/chunk-text-and-lessons.md). Keep sentences breath-friendly (12–20 words); avoid academic bloat and corporate clichés.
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

## 🛠️ Step 1: Audit Notes & Approved Blueprint

1. Read all files in `english/week-<N>/notes/` (including `README.md`).
2. If `english/week-<N>/curriculum-proposal.md` exists, use its approved 5-day theme, note mapping, and dual scenarios as the source of truth.
3. Check [english/lesson-registry.md](file:///c:/Users/Admin/source/repos/thangvo-miscellaneous/english/lesson-registry.md) (last 3 weeks) to avoid repeating identical topics or formulas.
4. Distribute staged notes evenly across **Day 1 – Day 5** (5–7 target phrases/patterns per day), enriching lightly with B1–B2 everyday connectors where needed.

---

## 📄 Step 2: Generate `practice-overview.md`

Create `english/week-<N>/practice/practice-overview.md` with:
1. **Metadata**: Week `<N>`, Total Daily Time (`45–60 mins`), Mode (`Text Chat or Verbal Voice — Unified Flow`), Target Level (`B1–B2 Plain English`).
2. **5-Day Dual-Scenario Matrix**:
   - Table with columns: `Day | Target Notes / Chunks | Part 1: Everyday Roleplay (~20m) | Part 2: Analytical & Reasoning Topic (~25m) | File Link`.
3. **Quick Usage Guide**: How to paste the prompt into Voice AI (Gemini Live / ChatGPT Voice) OR run it directly in Antigravity chat.

---

## 📄 Step 3: Generate Daily Files `day<D>-ai-practice.md` (Days 1 to 5)

Every daily file (`45–60 mins`) MUST follow this exact 4-block structure:

### Block 0: Target Bank, Quick-Fire & Keyword-Cue Bridge 🧱 (10 Mins)
- **0A. Target Bank & Sound-Block Warm-Up (5–7 Phrases)**:
  - Pulled from `week-<N>/notes/` (Priority 1) + complementary B1–B2 connectors.
  - For each item: **Chunked Form (`/`)**, **Plain Meaning (EN + VI)**, **90/10 Grammar Logic Guard**, and **1 Short Model Sentence** (12–20 words).
- **0B. Tier 1 — 3-Second Quick-Fire Reflex Drills (5–6 Prompts)**:
  - Short, **natural Vietnamese** thought prompts (*NEVER write unnatural literal Vietnamese like "sẽ đang bận" just to telegraph an English tense*) → speak out the English Sound-Block in 3 seconds.
  - Include collapsible `<details>` Model Answers (Spoken vs. Workplace).
- **0C. Tier 2 — Keyword-Cue Mini-Dialogue (4–6 Turns, NO Full Vietnamese)**:
  - Realistic short dialogue between AI/Coworker and Learner using **fresh sentences** (*do NOT repeat sentences from 0B*).
  - Learner's turns provide **English Keyword Cues ONLY** in brackets (e.g., `[No way! / face value / Chloe in HR / give them up / hosting a workshop]`) so the learner builds sentences directly in English without translating word-by-word from Vietnamese.
  - Include collapsible `<details>` Model Answers.

### Block 1: Tier 3A — Everyday Communication Roleplay ☕ (~20 Mins | 6–8 Turns — **Uses Yesterday's Day `D-1` Targets**)
- **Stagger Anchor**: Explicitly list the **Day `D-1` target phrases** (or Week `<N-1>` Day 5 on Day 1) being retrieved after 24 hours.
- **Scenario Brief**: Realistic everyday life or casual office situation (*Who you are, who AI plays, and your practical goal*).
- **Mission Checklist**: Use at least **3 target phrases from Day `D-1`** naturally without looking at notes; keep answers crisp (1–2 breath-friendly sentences per turn).
- **Ready-to-Use AI Prompt (Text or Voice)**:
  ```text
  Act as [Role] in [Everyday Situation]. We are having a natural, casual conversation (I may type or speak).
  Goal: Push me to handle [Practical Goal] naturally across 6–8 turns.
  Rules:
  - Speak in plain, everyday English (1–2 short sentences per turn).
  - After EACH of my replies, ALWAYS give a 2-line mini-review before continuing:
    1. Fix: [Correct grammar/Vietlish concisely, or write "Natural!"]
    2. Native upgrade: [1 shorter, more natural B1–B2 version with / breath chunks]
  - Then immediately continue the conversation with your next reply/question.
  Start now with your opening line.
  ```
- **Quick Reference Cues (Collapsed `<details>`)**: 3–4 natural starter/filler chunks (`To be honest,`, `Actually,`, `Sounds good, but...`) in case the learner freezes.

### Block 2: Tier 3B — Analytical & Reasoning Sparring 🧠 (~25 Mins | 5–6 Deep Turns — **Uses Yesterday's Day `D-1` Targets**)
- **Core Thinking Question**: A realistic question requiring analysis, weighing trade-offs, root-cause reasoning, or defending a decision (e.g., *personal finance/habits, health/training, or Data Engineering trade-offs*).
- **Linearthinking + O-R-E-O Guide (Before You Answer)**:
  - **Specify (2-Second Split)**: 2–3 concrete angles to choose from so the learner never rambles.
  - **O-R-E-O Linear Axis**:
    1. **O — Opinion (Direct Answer):** 1 crisp `S - V - O` sentence stating your clear stance.
    2. **R — Reason / Trade-off:** 1–2 sentences using `because / so / on the other hand / instead of`.
    3. **E — Example:** 1 grounded real-life or workplace example.
    4. **O — Opinion / Outcome (Wrap-up):** 1 short closing sentence (*"So overall..."* / *"That's why I'd..."*).
- **3 Escalating Sparring Layers**:
  - *Turn 1–2 (Core Stance):* Initial open-ended "Why / How" question.
  - *Turn 3–4 (Pushback / Trade-off):* Devil's advocate follow-up (*"What if [Constraint]?"* / *"Wouldn't that cause [Downside]?"*).
  - *Turn 5–6 (Decision & Summary):* Force a clear final recommendation or priority call.
- **Ready-to-Use AI Sparring Prompt (Text or Voice)**:
  ```text
  Act as [Thoughtful Colleague / Tech Lead / Coach]. Interview me on: [Analytical Topic]. I may reply in text or voice.
  Rules:
  - Ask 1 probing question at a time across 5–6 turns: start open, then challenge my reasoning with "What if..." trade-offs, and end by asking for my final call.
  - Coach me to answer in Plain English using the **O-R-E-O** linear flow (Opinion -> Reason/Trade-off -> Example -> Outcome/Decision).
  - After EACH of my replies, ALWAYS give a 2-line mini-review before asking the next question:
    1. Fix: [Point out any logic jump, run-on sentence, or Vietlish error, or write "Clear & logical!"]
    2. Native upgrade: [1 crisp B1–B2 version split into short / sound blocks]
  - Then immediately ask your next probing follow-up question.
  Start with Question 1 now.
  ```
- **Model 3-Sentence Linear Answer (Collapsed `<details>`)**:
  - **Level 1 (Clean S–V–O)** with `/` sound blocks.
  - **Level 2 (Natural Workplace/Everyday Polish)** with `/` sound blocks.

### Block 3: Daily Takeaways & Next-Week Seed Log 📝 (5–10 Mins)
- Compact markdown table for the learner to fill in after the session:
  - `My Original Sentence | Better Native Version | Key Takeaway / Trap to Avoid` (3–5 rows).
- Reminder: Feed the best takeaways into next week's `notes/` via `/add-next-week-material`.

---

## ✅ Step 4: Registry Update & Handoff

1. Append the week's summary (topics, target phrases, grammar/reasoning patterns) to [english/lesson-registry.md](file:///c:/Users/Admin/source/repos/thangvo-miscellaneous/english/lesson-registry.md) if not already logged.
2. Output a concise summary in chat with clickable `file:///` links to `practice-overview.md` and `day1-ai-practice.md`–`day5-ai-practice.md`.
3. **Never auto-commit or auto-push.**
