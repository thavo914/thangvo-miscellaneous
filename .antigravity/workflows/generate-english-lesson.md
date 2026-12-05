---
description: The core topic-agnostic project backbone of the English learning system. Generates comprehensive weekly study modules engineered for Story-Driven High-Intensity Speed Reflex (90–120 mins/day, 1 consolidated file/day from Day 1 to Day 5, plus a 90-minute Written Proficiency Review Test on Day 6), focusing on rapid sentence construction, 3-second quick-fire drills, situational dialogues, and ChatGPT Voice Mode simulations anchored directly in the previous week's notes.
---

# Workflow: /generate-english-lesson (Story-Driven High-Intensity Speed Reflex & Weekly 90-Min Proficiency Review)

> [!IMPORTANT]
> **⚓ CORE PROJECT BACKBONE (Story-Driven Speed Reflex Engine & Data Engineer Communication)**
> - This workflow rule is the permanent structural engine for weekly lesson generation in this repository.
> - **Daily Commitment (45–60 Mins/Day Core AI Practice, expandable to 90 Mins with extra drills)**: Aligned with the unified **Text + Verbal AI Practice** format ([generate-weekly-ai-practice.md](file:///c:/Users/Admin/source/repos/thangvo-miscellaneous/.antigravity/workflows/generate-weekly-ai-practice.md)). For the streamlined 45–60 min daily AI Text + Verbal pack (without the Day 6 written exam), prefer running `/generate-weekly-ai-practice`.
> - **Single Consolidated Daily File**: Every day from Day 1 to Day 5 is contained in **1 single file** (`day<N>-speed-reflex.md`) covering **both Everyday Communication and Analytical/Reasoning Sparring** in a modality-agnostic flow (Text or Voice).
> - **Story-Driven Narrative Journey**: Each week is organized around **2–3 connected real-life story arcs** (e.g. from planning a launch/migration, to handling system incidents, coordinating with teammates, reporting to leadership, celebrating milestones, and casual coffee banter). The notes from `english/week-<N>/notes/` serve as the narrative fabric and target formulas.
> - **The 3-Second Rule**: Train involuntary spoken reflexes — hear/read a Vietnamese prompt and fire out natural B1-B2 spoken English within 3 seconds.
> - **Day 6 Review Test (90 Mins / 100 Pts)**: A rigorous 4-part written milestone test validating mastery of collocations, Vietlish trap avoidance, sentence formulas, and contextual dialogue transcreation.
> - **Plain English & Functional Self-Explanation**: All content strictly follows [english/AGENTS.md](file:///c:/Users/adm.thangvm/repos/thangvo-miscellaneous/english/AGENTS.md). Strictly avoid academic bloat, show-off vocabulary (*utilize*, *facilitate*), and empty corporate clichés (*bring to the table*, *synergy*).
> - **Mandatory Sound-Block Chunking (Keith Method) & Linearthinking**: Every generated lesson, note, and transcript reference must apply both the Sound-Block Chunking workflow ([chunk-text-and-lessons.md](file:///c:/Users/Admin/source/repos/thangvo-miscellaneous/.antigravity/workflows/chunk-text-and-lessons.md)) and the Linearthinking methodology ([linearthinking.md](file:///c:/Users/Admin/source/repos/thangvo-miscellaneous/.antigravity/workflows/linearthinking.md))—exposing core `S - V - O` skeletons, `Cause ➔ Problem ➔ Solution` vocabulary chains, and linear `Specify ➔ Cause–Effect ➔ Next Action` speaking outlines segmented into speakable sound blocks (`/`).

---

## 📁 Output Folder Structure
```
english/week-<N>/lessons/
├── lesson-overview.md
├── day1-speed-reflex.md
├── day2-speed-reflex.md
├── day3-speed-reflex.md
├── day4-speed-reflex.md
├── day5-speed-reflex.md
└── day6-review-test-90min.md
```

---

## 🛠️ Step 0 - Gather Notes & Design Weekly Story Arcs (Before File Creation)

> [!IMPORTANT]
> **Primary Source: User-Supplied Notes (`english/week-<N>/notes/`)**:
> 1. Read all note files in `english/week-<N>/notes/` and `README.md`.
> 2. Group the notes into **2–3 overarching, logical story arcs** that simulate realistic everyday and data engineering workplace scenarios.
> 3. Map notes evenly across Day 1 to Day 5 so each day targets 4–6 cohesive sentence patterns and collocations.

### Story Arc Framework:
* **Arc 1 (Days 1–2): Daily Social, Workplace Sync & Planning**: Casual interactions, ordering, scheduling earliest time, team standups, asking for accommodations, polite suggestions.
* **Arc 2 (Days 3–4): System Incidents, Triage & Empathy**: PagerDuty alerts going off, laptop freezing up, de-escalating customer/stakeholder frustration, diagnosing issues, separating services.
* **Arc 3 (Day 5): Milestone Celebrations, Leadership & Solution Pitching**: All-hands town halls, pseudo-cleft praises (*is what has made us...*), attributing growth to diligence, handing over the stage, and customer service call-to-actions.

---

## 📄 Step 1 - Generate `lesson-overview.md`

This file introduces the weekly story roadmap, target vocabulary, schedule matrix, and direct links to all daily reflex files.

### Contents:
1. **Metadata Table**: Week, Theme, Target Level (B1–B2 Spoken & Workplace Reflex), Target Output Files.
2. **Weekly Storyline Roadmap**: Summary of the 3 Story Arcs and what happens each day.
3. **Core Target Patterns & Collocations Registry**: Comprehensive table mapping target notes to days.
4. **Weekly Study Schedule (Monday to Saturday)**: Table listing daily 4 action blocks and Day 6 Review Test.

---

## 📄 Step 2 - Generate Daily Reflex Files: `day<N>-speed-reflex.md` (Days 1 to 5)

Each daily file contains a complete 4-block training engine taking 90–120 minutes:

### Block 1: Story Mission & Pattern Activation 🎯 (15–20 Mins)
* **Today's Story Mission**: Short narrative brief setting the scene (*Who you are, who you're talking to, and the crisis/goal of today's episode*).
* **Target Sentence Formulas from Notes (4–6 Patterns)**:
  * Dynamic formula box with bracketed components: e.g. `[Effort] + is what has made + [Subject] + [Adjective]`.
  * Communicative function & Why native speakers use it.
  * 3 quick slot-filling prompts per formula with collapsed answers.
* **🧱 5-Minute Chunking Warm-Up (Keith Method — MANDATORY)**:
  * **3 Verb / Starter Chunks** (e.g., `I tend to...`, `It shouldn't take this long to...`, `get [something] set up`) + **3 Adverbial Chunks** (e.g., `At the moment`, `By and large`, `On top of that`), broken into sound blocks (`/`).
  * **15-Second Rapid Mini-Story Drill**: 3–4 connected sentences combining today's chunks at natural speaking speed (following the 90/10 logic guard in [english/AGENTS.md](file:///c:/Users/adm.thangvm/repos/thangvo-miscellaneous/english/AGENTS.md)).
  * **Transcripts / Reference Sheets**: When generating listening or reading reference files, include a collapsible `🧱 Chunked Transcript` section with sound-block markers (`/`) and extracted reusable chunks.

### Block 2: Tier 1 — 3-Second Quick-Fire Reflex Drills ⚡ (15–20 Mins)
* **6–10 Rapid Situational Prompts (Natural Vietnamese Only)**:
  * Format: Natural, idiomatic Vietnamese thought $\longrightarrow$ Speak out native English Sound-Blocks in 3 seconds.
  * **Anti-Literal Rule**: NEVER write unnatural Vietnamese wording (like *"sẽ đang bận"*) just to telegraph an English tense — keep the Vietnamese 100% natural so the learner thinks in context, not word-by-word translation.
  * Covering both **Daily Life** and **Data Engineering Workplace** scenarios.
  * Explicit **De-Vietlish Traps**: Highlight common mistranslations and explain why the native phrasing works better.
  * Collapsible model answers with alternative reflexes (Spoken reflex vs. Workplace reflex).

### Block 3: Tier 2 — Keyword-Cue Storyline Dialogue 🎭 (15–20 Mins — NO Full Vietnamese!)
* **Storyline Multi-turn Dialogue (8–12 Turns)**:
  * Realistic conversational script between the learner and a coworker/client/lead using **fresh situations** (*strictly DO NOT copy-paste or repeat sentences from Block 2*).
  * **Keyword-Cue Format (Anti-Translation Guard)**: For all learner turns, provide **English Keyword Cues ONLY** in brackets (e.g., `[No way! / face value / Chloe in HR / give them up / hosting a workshop]`) — **NO full Vietnamese sentences**. This removes idea freeze while forcing direct English sentence assembly.
  * Collapsible model answers + nuance analysis of collocations and natural phrase choices.

### Block 4: Tier 3 — Unified AI Interactive Practice (Text or Verbal | **24-Hour Staggered Relay: Day `D-1` Targets**) 🎙️💬 (45 Mins Total: Everyday + Analytical)
Aligned with [generate-weekly-ai-practice.md](file:///c:/Users/Admin/source/repos/thangvo-miscellaneous/.antigravity/workflows/generate-weekly-ai-practice.md), every daily lesson uses the **24-Hour Staggered Relay Rule (`Day D-1 ➔ Day D`)** so Block 4 tests **yesterday's material** after sleep consolidation (active retrieval) rather than today's fresh notes:
* **Stagger Mapping**:
  * **Day 1 Block 4**: Tests **Week `<N-1>` Day 5** targets (read from `english/week-<N-1>/` if available; otherwise light warm-up).
  * **Days 2–5 Block 4**: Tests **Day `D-1`** targets (e.g., Tuesday's Block 4 drills Monday's phrases).
  * **Day 6 (Saturday)**: Includes a light 25-min Tier 3 closing prompt for **Day 5**'s targets before/instead of heavy writing.
* **Mandatory 2-Line Inline Feedback Protocol**: Both prompts below work in Text Chat or Voice Mode and enforce `1. Fix` + `2. Native upgrade` (with `/` sound blocks), then immediately continue:
* **Part 4A — Everyday Communication Roleplay (~20 Mins | 6–8 Turns)**:
  * Ready-to-use AI prompt for a casual daily or workplace situation requiring at least **3 target phrases from Day `D-1`**.
* **Part 4B — Analytical & Reasoning Sparring (~25 Mins | 5–6 Deep Turns)**:
  * Open-ended question requiring analysis, trade-offs, or defending a decision using **Linearthinking + O-R-E-O** (*Opinion ➔ Reason/Trade-off ➔ Example ➔ Outcome/Decision*) while recycling **Day `D-1`** concepts.
  * Includes **3 Escalating Follow-Up Layers** (*Open Stance ➔ "What if...?" Pushback ➔ Final Decision*) and a collapsible 3-sentence model answer (Level 1 Clean S–V–O & Level 2 Polished).
* **Daily Takeaways & Next-Week Seed Log**: Quick 3–5 row table to record errors and native upgrades to feed back into next week's `notes/`.

---

## 📄 Step 3 - Generate `day6-review-test-90min.md` (Saturday Milestone)

A rigorous, professional 90-minute written examination (100 Points Total) covering all story arcs and notes from the week.

### Test Structure (4 Parts):
* **Part 1: Vocabulary & Collocation Slot-Filling (20 Points / 10 Questions)**:
  * Fill in missing prepositions, phrasal verb particles, and technical terms in realistic sentences.
* **Part 2: Vietlish Trap Detection & Deconstruction (20 Points / 5 Scenarios)**:
  * Identify subtle Vietlish errors, explain the underlying cultural/grammatical failure, and provide the native alternative.
* **Part 3: Dynamic Sentence Construction & Transformation (30 Points / 6 Scenarios)**:
  * Transform flat sentences into high-impact native patterns (e.g., Wh-clefts, future continuous, passive participles, comparative growth formulas).
* **Part 4: Contextual Situational Transcreation (30 Points / 3 Multi-turn Dialogues)**:
  * Transcreate 3 complex Vietnamese workplace/social scenarios into polished native English.

### Answer Key & Grading Rubric:
* Include comprehensive answer key and explanatory rubrics under collapsible `<details>` blocks.
