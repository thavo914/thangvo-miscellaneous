---
description: Propose and preview a cohesive curriculum blueprint for the upcoming week BEFORE generating lessons with /generate-weekly-ai-practice (or /generate-english-lesson). Integrates all user notes from week-<N>/notes/, pairs Everyday Communication + Analytical Reasoning every day, and applies the 3-Tier Anti-Translation Progression.
---

# Workflow: /suggest-next-week-curriculum (or /propose-next-week-curriculum)

> [!IMPORTANT]
> **🎯 PRE-GENERATION CURRICULUM BLUEPRINT & ENRICHMENT ENGINE**
> - **When to Run**: Run this workflow on the weekend **BEFORE** invoking `/generate-weekly-ai-practice` (or `/generate-english-lesson`).
> - **Core Objective**: Analyze all user-supplied notes queued in `english/week-<N>/notes/` alongside [roadmap-12-weeks.md](file:///c:/Users/adm.thangvm/personal-repos/thangvo-miscellaneous/english/b2-roadmap/roadmap-12-weeks.md) and [error-log.md](file:///c:/Users/adm.thangvm/personal-repos/thangvo-miscellaneous/english/b2-roadmap/error-log.md), design **5 unified daily 50-minute active-output sessions (Text + Verbal)** following the exact order: **Error Warm-up (2m) ➔ Active Reflex (15m) ➔ Vocab Switching B2–C1 ↔ Daily (15m) ➔ Linearthinking Speaking & Sparring (15m) ➔ Error Log Wrap-up (3m)** (*keep Shadowing separate*).
> - **Plain English & Functional Self-Explanation (CRITICAL)**: All proposed additions must strictly adhere to [english/AGENTS.md](file:///c:/Users/Admin/source/repos/thangvo-miscellaneous/english/AGENTS.md).
>   - Prioritize natural, high-frequency spoken English for daily workplace syncs, coffee talk, and engineering teamwork.
>   - Strictly avoid show-off words (*utilize, facilitate, commence*), empty corporate buzzwords (*bring to the table, synergy, go above and beyond*), and stiff academic bloat.
>   - Keep formulas breath-friendly (12–20 words on average).
>   - **Mandatory Sound-Block Chunking & 3-Tier Anti-Translation Progression**: Apply [chunk-text-and-lessons.md](file:///c:/Users/Admin/source/repos/thangvo-miscellaneous/.antigravity/workflows/chunk-text-and-lessons.md) and [linearthinking.md](file:///c:/Users/Admin/source/repos/thangvo-miscellaneous/.antigravity/workflows/linearthinking.md) across all days: *Tier 1 (5–6 natural Vietnamese Quick-Fire drills)* ➔ *Tier 2 (English Keyword-Cue Dialogue, NO full Vietnamese & NO duplicates from Tier 1)* ➔ *Tier 3 (100% English Text/Verbal AI Roleplay + Analytical Sparring)*.
> - **Git Rules**: Keep all generated files and proposals in the local working tree only. **Do not auto-commit or auto-push** without explicit user permission.

---

## 🛠️ Step-by-Step Execution Guide

### Step 1: Detect Target Week & Audit Staged Notes
1. Identify the upcoming week folder:
   - Check `english/` to find existing `week-<N>` directories.
   - Determine target upcoming week `<N>` (e.g., `week-20`).
2. Read the backlog:
   - Open and read `english/week-<N>/notes/README.md`.
   - Read the individual `.md` note files inside `english/week-<N>/notes/` to grasp all target concepts, phrases, grammar rules, and idioms already submitted by the user.
3. Check the 12-Week Roadmap & Error Log:
   - Read [roadmap-12-weeks.md](file:///c:/Users/adm.thangvm/personal-repos/thangvo-miscellaneous/english/b2-roadmap/roadmap-12-weeks.md) to tag the exact **Phase & Roadmap Week**.
   - Read [error-log.md](file:///c:/Users/adm.thangvm/personal-repos/thangvo-miscellaneous/english/b2-roadmap/error-log.md) and select **2 `🔴 Active` error groups** as the week's **Target Error-Log Focus**.
4. Check the Registry Anti-Duplication Guard:
   - Review [english/lesson-registry.md](file:///c:/Users/adm.thangvm/personal-repos/thangvo-miscellaneous/english/lesson-registry.md) for the **last 3 generated weeks** to ensure newly suggested topics, vocabulary, and formulas do not repeat recent material.

---

### Step 2: Thematic Clustering & 50-Minute Block Mapping (Prime → Practice → Produce)
Cluster the staged user notes across **Day 1 – Day 5** so that **every single day** follows the 50-minute active-output flow (usable seamlessly in **Text Chat OR Verbal Voice**, with Shadowing kept separate):

* **Block 1 — Error Warm-up (2m)**: 2 spoken sentences targeting yesterday's slips in `error-log.md`.
* **Block 2 — Active Reflex (15m)**: Quick Level 1 phrase warm-up → **Level 3** Everyday/Workplace Roleplay (100% English, 24h staggered relay).
* **Block 3 — Vocab Switching: B2–C1 ↔ Daily (15m)**: Select **3–4 tougher B2–C1 items** from `week-<N>/notes/` each day — practice (1) explaining in Plain English, (2) downshifting to an effortless B1 everyday fallback, and (3) upgrading a B1 workplace sentence to B2–C1.
* **Block 4 — Linearthinking Speaking & Sparring (15m)**: Open-ended workplace/daily question requiring **Linearthinking** (`Direct Answer ➔ Reason/Trade-off ➔ Example ➔ Outcome`) spoken/recorded in 60–90s, forcing 2–3 **Must-Use** chunks from Blocks 2 & 3.
* **Block 5 — Error Log Wrap-up (3m)**: Log 2–3 mistakes caught today into `error-log.md`.
* **Topic Balance**: Aim for ~50% real-world daily life/personal decisions & ~50% practical Data Engineering/workplace trade-offs (anchored directly in `week-<N>/notes/`).

---

### Step 3: Curriculum Enrichment & Expansion
The user's notes are Priority 1, but they may not fill all 5–7 target phrase/chunk slots per day across the 5-day cycle.

**Enrichment Guidelines**:
1. **Fill Missing Gaps**: Propose complementary, high-yield words and expressions that naturally connect with the user's staged notes.
2. **Level Calibration**: Keep vocabulary within natural **B1–B2 conversational range**.
3. **Functional Utility**: Choose expressions that engineers and working professionals actually use in daily English (Slack messages, standup updates, PR discussions, casual banter).
4. **Contrast & Nuance**: Include common pitfalls and Vietlish traps for newly suggested items.

*Example of Natural Pairings*:
- If user noted `throw money down the drain` & `a money pit` $\rightarrow$ Add complementary FinOps expressions: `cost-effective`, `scale down`, `tighten our budget`, `cut down on unnecessary compute`.
- If user noted `I think I can make that work` $\rightarrow$ Add complementary negotiation phrases: `as long as`, `push back on`, `meet halfway`, `bandwidth`.
- If user noted `It's your call` $\rightarrow$ Add complementary delegation terms: `leave it to you`, `weigh the trade-offs`, `good call`.

---

### Step 4: Generate the Interactive Curriculum Proposal Blueprint

Create a comprehensive proposal file at:
```
english/week-<N>/curriculum-proposal.md
```
Present the proposal clearly using the standard blueprint format:

```markdown
# 📋 Week <N> Curriculum Proposal & Exercise Blueprint

> **Target Week**: Week <N>  
> **Roadmap Phase**: Phase [1/2/3] – Week [X]/12 ([Phase Name])  
> **Target Error-Log Focus**: [e.g., E1 Verb Patterns + E3 Past Tense & `must've + V3`]  
> **Weekly Must-Use Checklist (5–7 Core Chunks)**: `[Chunk 1]`, `[Chunk 2]`, `[Chunk 3]`, `[Chunk 4]`, `[Chunk 5]`  
> **Status**: 🟡 Proposed / Awaiting User Approval  
> **Topic 1 (Days 1–3)**: [e.g. Workplace Flexibility, Polite Boundaries & Team Collaboration]  
> **Topic 2 (Days 4–5)**: [e.g. Cloud Cost Optimization, Capacity Planning & System Reliability]  

---

## 📑 1. Weekly Mapping Overview (50m/Day Active-Output Flow | Shadowing Separate)

| Day | User-Staged Notes (Priority 1) | Block 2: Active Reflex Roleplay (15m) | Block 3: Vocab Switching B2–C1 ↔ Daily (15m) | Block 4: Linearthinking Speaking & Sparring (15m) |
| :--- | :--- | :--- | :--- | :--- |
| **Day 1** | • `[User Note 1]`<br>• `[User Note 2]` | [Everyday / Workplace Scenario] | `[B2–C1 Item 1 ↔ B1]`<br>`[B2–C1 Item 2 ↔ B1]` | [Analytical / Trade-off Question] |
| **Day 2** | • `[User Note 3]`<br>• `[User Note 4]` | [Everyday / Workplace Scenario] | `[B2–C1 Item 3 ↔ B1]`<br>`[B2–C1 Item 4 ↔ B1]` | [Analytical / Trade-off Question] |
| **Day 3** | • `[User Note 5]`<br>• `[User Note 6]` | [Everyday / Workplace Scenario] | `[B2–C1 Item 5 ↔ B1]`<br>`[B2–C1 Item 6 ↔ B1]` | [Analytical / Trade-off Question] |
| **Day 4** | • `[User Tech Note 1]`<br>• `[User Tech Note 2]` | [Quick Tech/Office Sync Scenario] | `[B2–C1 Item 7 ↔ B1]`<br>`[B2–C1 Item 8 ↔ B1]` | [Engineering Trade-off / Root-Cause Question] |
| **Day 5** | • `[User Tech Note 3]`<br>• `[User Note 4]` | [Social / Wrap-up Scenario] | `[B2–C1 Item 9 ↔ B1]`<br>`[Review Mix]` | [Decision / Reflection Question] |

---

## 💡 2. Detailed Breakdown of Newly Suggested Additions

### A. General Workplace Expressions (Days 1–3):
* **`[Expression 1]`**: [Meaning in Plain English + Vietnamese]. Why it complements `[User Note X]`.
* **`[Expression 2]`**: [Meaning in Plain English + Vietnamese]. Common pitfall / Vietlish trap.

### B. Technical & Data Engineering Collocations (Days 4–5):
* **`[Tech Expression 1]`**: [Meaning + Engineering application].
* **`[Tech Expression 2]`**: [Meaning + Engineering application].

---

## 🎙️💬 3. Unified AI Practice Preview (2-Line Inline Feedback Loop)

* **How It Runs**: Every day works identically for **Text Chat OR Verbal Voice** with immediate 2-line feedback (`Fix` + `Native upgrade` with `/` chunks) after every turn.
* **Sample Everyday Triggers**: [2 quick highlights from Days 1–5]
* **Sample Analytical Pushbacks ("What if...?")**: [2 quick highlights from Days 1–5]
```

---

### Step 5: Present Summary to User & Handoff
1. Display a concise executive summary in chat with a clickable link to `[curriculum-proposal.md](file:///...)`.
2. Highlight:
   - Which staged notes are assigned to which days.
   - The paired **Everyday Roleplay** + **Analytical Question** for each day.
   - Any key newly suggested B1–B2 chunks added for balance.
3. Solicit user feedback:
   - Ask if the user wants to swap any topic, adjust difficulty, or add personal situations.
   - Once approved, guide the user that they can run **`/generate-weekly-ai-practice week-<N>`** (recommended for the 45–60 min daily Text + Verbal AI format) or `/generate-english-lesson week-<N>`.
4. **Remember Git Rules**: Keep all files in the working tree without committing or pushing.
