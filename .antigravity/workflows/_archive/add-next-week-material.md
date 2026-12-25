---
description: Capture, organize, and store user-supplied vocabulary, grammar rules, collocations, or technical language notes into a dedicated folder and file for the upcoming week's English lesson curriculum.
---

# Workflow: /add-next-week-material

Use this workflow whenever the user shares a new vocabulary item, grammar structure, phrase, collocation, or technical English note that they want prioritized in the **next week's lessons**.

---

## 🎯 Purpose & Scope

This workflow ensures that any spontaneous language insight, grammar discovery, or vocabulary request from the user is:
1. **Targeted to the upcoming week**: Automatically mapped to `english/week-<N>/notes/` (where `<N>` is the upcoming week number).
2. **Systematically structured**: Broken down into core definitions, Vietnamese explanations, authentic technical/workplace contexts, common pitfalls, and ready-to-use drill templates.
3. **Seamlessly linked to the lesson generation engine**: Preserved so that when `/generate-english-lesson` runs for that week, these notes are automatically consumed as **Priority 1 curriculum content**.

---

## 🧭 Core Principles & Constraints

All processed notes must strictly adhere to the repository guidelines in [english/AGENTS.md](../../english/AGENTS.md):
- **Plain English & Functional Self-Explanation**: Focus on how this language is actually used by engineers and professionals to explain situations, problems, actions, and results.
- **Strictly Avoid**: Show-off vocabulary, academic bloat, and empty corporate buzzwords (*synergy*, *bring to the table*, etc.).
- **Proactive Natural Alternative & Collocation Check (Must-Do)**: Always inspect the user-supplied phrase or sentence to identify if native speakers or engineers prefer a more idiomatic, punchier, or more natural everyday alternative (e.g., `keeps beeping` vs. `keeps making a beeping sound`; `by corporate` vs. `by the company`; `do their fair share` vs. `pull their weight`). Always document these natural alternatives in the note so the learner acquires both descriptive and rapid reflexive phrasing.
- **Grounding Contexts**: Root examples in the user's authentic life:
  1. *Data Engineering & Systems*: Pipelines, schemas, SQL, Spark jobs, cloud infrastructure, monitoring, disaster recovery, software licensing, internal data security.
  2. *Daily Workplace & Social*: Setting boundaries, handling ad-hoc requests, standup updates, cross-team alignment, logging off on time.
  3. *Personal Interests*: Running/marathon training, Liverpool FC / Premier League football.

---

## 🛠️ Execution Steps

### Step 1: Detect Target Upcoming Week & Folder Resolution
1. Read `currentWeek` from `english/b2-roadmap/workplace-speaking.json`. Future folders can already exist.
2. Default to `currentWeek + 1` (29 → 30). Honor `this week` / `tuần này` or an explicit week instead. If the configuration is unavailable, ask for the week.
3. Accept free text or this short form directly in IDE chat:
   ```
   /add-next-week-material
   Sentence: We've completed most of the hiring, but we are still looking for a general manager.
   Terms: most of, are still looking for
   ```
   For grammar, use `Grammar: a two-hour class` with `Sentence: It's a two-hour class.` A week and source are optional. Accept lists one item per line. Preserve the original sentence. Use its exact inflected span as `term`, the reusable form as `pattern`. If there is no sentence, supply a natural example and label it as an example in the note.
4. Resolve the target notes directory:
   ```
   english/week-<target>/notes/
   ```
5. If the directory does not exist, create it automatically.

---

### Step 2: Content Parsing & Linguistic Structuring
Analyze the user's input and organize it into the following standardized sections:

1. **Header & Metadata**:
   - Target item (e.g., `for [Noun/Adjective] use`, `point of failure`, `push back on`).
   - Category: Grammar Structure, Technical Collocation, Idiomatic Boundary Expression, or Vocabulary Pattern.
   - Core Meaning in Plain English + Vietnamese translation.
   - **Linearthinking Dissection**:
     - **Noise Stripped (Modifiers)**: Secondary clauses/prepositional phrases removed.
     - **Core Skeleton (`S - V - O`)**: Stripped-down core meaning in under 10 words.
     - **Logical Chain (`Cause ➔ Problem ➔ Solution` or `Condition ➔ Action ➔ Goal`)**: How the target expression connects in a logical mental model.
     - **Sound-Block Chunking (`/`)**: Rhythmic breath segmentation of the source sentence.

2. **Categorized Practical Usages**:
   - Group the expressions by authentic domains (e.g., *Licensing & Compliance*, *Internal Security & Access*, *Hardware & Technical Load*, *Daily Workplace*).
   - Provide concrete, natural example sentences for each group.

3. **Proactive Natural Alternatives & Sibling Collocations (Must-Check)**:
   - Always check if native speakers or senior engineers use a shorter, punchier, or more idiomatic alternative:
     - E.g., *keeps beeping* vs. *keeps making a beeping sound*.
     - E.g., *on the company dime* vs. *paid for by corporate*.
     - E.g., *do their fair share / pitch in* vs. *pull one's weight*.
   - Present a clear comparison table or breakdown highlighting when to use the descriptive form vs. the punchy spoken reflex.

4. **Core Rules & Pitfalls to Avoid (Common Mistakes)**:
   - Explicitly highlight what **NOT** to do (e.g., incorrect collocations, literal Vietnamese translation traps, invalid verb forms).
   - Present a clear comparison table: ❌ *Incorrect / Awkward* vs. ✅ *Natural Native English*.

5. **Curriculum Integration Blueprint (Ready for `/generate-english-lesson`)**:
   - **For Day 1/Day 4 Grammar Rules (`02-grammar-rules.md`)**:
     - Rule summary + formula.
     - 2 inline practice drills with model answers.
   - **For Sentence Templates (`03-sentence-templates.md`)**:
     - 1–2 slot-filling formulas with engineering examples.
   - **For Translation & Error Correction (`04-production-and-translation.md`)**:
     - 1 Vietnamese-to-English translation prompt testing this pattern.
   - **For AI Speaking Voice Practice (`05-ai-speaking-and-review.md`)**:
     - 1 ChatGPT Voice Mode rapid question or roleplay scenario.

---

### Step 3: Write to Dedicated Note File
Generate a clean, descriptive kebab-case filename based on the topic:
```
english/week-<target>/notes/<topic-slug>.md
```
*Examples*:
- `english/week-19/notes/target-grammar-for-use.md`
- `english/week-19/notes/collocation-iron-out-discrepancies.md`

Search that week's notes first. Extend matching notes rather than creating duplicate targets. Use the template below.

**Machine-readable review cards (required)**: put `review:` in YAML front matter at the very start of the file. Each entry creates one independent FSRS card. This list is authoritative: include **all** targets, including previous ones when upgrading an older note. Preserve unrelated front matter. The filename and term identify progress. Never put schedule or review history into notes.

- Required strings: `type` (`vocab` or `grammar`), `term` (exact contiguous English span, ≤180 characters), `sentence` (original English, ≤2,000 characters, no inserted `/`), `meaning` (short Vietnamese gloss or rule). Repeat the same sentence for multiple spans. Quote YAML values.
- Add `pattern`, `plain`, `example` and `chunked` with breath groups. Use `rewrite` for a natural equivalent without the target, retaining facts and modality. Grammar requires `rewrite`; also give `mistake` with one fixable error. Optional strings: `level`, `ipa`, `collocations`, `alternatives`, `skeleton` (core idea under ten words), `prompt` (one spoken practice question). Never make an incorrect form the answer.
- See `english/week-30/notes/workplace-meeting-opener-grand-opening-hiring.md` and `english/week-29/notes/grammar-duration-two-hours-long-vs-two-hour-class.md`. Do not edit `vocab_data.js` or SQLite directly.

---

### Step 4: Maintain Master Notes Index
Check if `english/week-<target>/notes/README.md` exists:
- If it does not exist, create it with an index table of upcoming notes for that week.
- If it exists, append the new note file link and a 1-line summary to the table.

This allows `/generate-english-lesson` to inspect a single index file to discover all custom requests for that week.

---

### Step 5: Deliver Response to User
Present a concise summary to the user:
- Clickable link to the newly created file: `[<filename>](file:///...)`
- Short summary of the target rule/words captured.
- Run `npm run study:check` at the repo root and fix any invalid entries. Report the target week, cards added and validation outcome. Reload `npm run dev` in the browser to verify the week under **Từ vựng → Kho thẻ**. Online notes update on build/deploy, not when saving in the IDE. Do not automatically commit, push or deploy.

---

## 📋 Standard Note File Template (`<topic-slug>.md`)

```markdown
---
review:
  - type: vocab
    term: "most of"
    sentence: "We've fixed most of the issues."
    meaning: "Phần lớn trong một nhóm cụ thể"
    pattern: "most of + the / our / these + noun"
    plain: "the greater part of"
    chunked: "We've fixed / most of the issues."
    rewrite: "We've fixed the majority of the issues."
    example: "Most of the team / works from home."
---
# 📘 Week <N> Curriculum Note: <Topic Title>

> **Target Week**: Week <N>  
> **Type**: [Grammar Rule | Collocation Group | Vocabulary Focus | Workplace Formula]  
> **Core Concept**: [1-sentence explanation in English] *(Vietnamese: [Bản dịch tiếng Việt])*

---

## 🌟 1. Core Explanation & Mechanics

[Detailed breakdown of the rule or word, why it matters, and how it functions grammatically.]

* **Formula**: `[Formula pattern here]`
* **Key Principle**: [Underlying native intuition or usage condition]

---

## 📚 2. Categorized Usages & Real-Life Examples

### Domain A: [e.g. Data Engineering & Cloud Infrastructure]
* **[Expression 1]**: [Meaning]
  * *Example*: *"[Natural B1-B2 sentence]"*
* **[Expression 2]**: [Meaning]
  * *Example*: *"[Natural B1-B2 sentence]"*

### Domain B: [e.g. Daily Workplace & Communication]
* **[Expression 1]**: [Meaning]
  * *Example*: *"[Natural B1-B2 sentence]"*

---

## 💡 3. Proactive Native Alternatives & Variations

| Style / Register | Expression / Collocation | Practical Nuance / When to Use |
| :--- | :--- | :--- |
| **Descriptive / Diagnostic** | *[User's phrase or formal phrasing]* | Detailed explanation, bug tickets, or formal communication. |
| **Punchy Native Reflex** | *[Shorter, more natural idiom/verb]* | ⚡ Rapid daily speech, standups, Slack chats. |
| **Sibling / Related Collocation**| *[Counterpart or contrasting phrase]* | Complementary usage (e.g., *pull one's weight* vs. *pick up the slack*). |

---

## ⚠️ 4. Common Pitfalls & Vietlish Traps

| ❌ Common Mistake / Awkward Phrasing | ✅ Natural Native English | Why / Linguistic Reason |
| :--- | :--- | :--- |
| *[Wrong example]* | *[Correct example]* | [Short explanation] |

---

## 🎯 5. Lesson Integration Blueprint (For `/generate-english-lesson`)

### A. Grammar / Template Slot Formula:
* `[Slot-Filling Formula]`
* *Engineering Example*: `...`

### B. Practice Drill:
* **Drill Prompt**: `...`
* **Suggested Answer**: `...`

### C. AI Speaking Simulation Prompt:
* *"In ChatGPT Voice Mode, ask me to explain [scenario] using [target expression]."*
```
