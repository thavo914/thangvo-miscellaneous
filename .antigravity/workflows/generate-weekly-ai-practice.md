---
description: Generate a clean, practical 5-day weekly pack of unified Text + Verbal AI practice lessons (45–50 mins/day) compatible with the review-app practice.js interactive UI (sub-tabs, 3s flashcards, chat bubbles, Must-Use chips, and voice recorder).
---

# Workflow: /generate-weekly-ai-practice

> [!IMPORTANT]
> **🎙️💬 CLEAN, PRACTICAL DAILY AI PRACTICE ENGINE (Text + Verbal | 45–50 Mins/Day)**
> - **100% Practical Reality Rule (CRITICAL)**: Every scenario MUST reflect the learner's real life as a **Data Engineer & working professional** (standup updates, Slack chats, pipeline delays, stakeholder syncs, running, travel, weekend plans). **NEVER** use artificial TOEIC roles (e.g., train attendant announcing a landslide, conference MC thanking sponsors). If a useful phrase came from a TOEIC clip, **transfer it into a real work or daily-life situation**.
> - **Anti-Clutter & Short-Sentence Rule**:
>   - Limit each day to **4–5 core phrases** (never cram 10–15 phrases into one day).
>   - Keep every model sentence **under 15–18 words** (breath-friendly Plain English).
>   - Keep the top header clean (max 2–3 short lines; no noisy metadata jargon).
> - **Deep Topic Repetition**: Lock **1 core workplace topic/week** from `english/b2-roadmap/roadmap-12-weeks.md` and practice it from fresh practical angles across Days 1–5.
> - **Mandatory `practice.js` UI Compatibility**: Every daily file MUST use exact `##` headings with `(N mins)` and direct `###` subheadings inside Block 2 so the web app's interactive sub-tabs, TTS buttons, 3s flashcard deck, chat bubbles, Must-Use chips, and 60–90s voice recorder work automatically!
> - **3-Tier Anti-Translation & 2-Line Feedback**: Tier 1 (natural VN Quick-Fire) ➔ Tier 2 (English Keyword-Cue `[...]` ONLY, no full VN, no duplicates from Tier 1) ➔ Tier 3 (100% EN AI Roleplay + O-R-E-O Speaking with `1. Fix` + `2. Native upgrade` + immediate retry/next turn).
> - **Git Rules**: Keep all generated files in the local working tree only. **Do not auto-commit or auto-push**.

---

## 📁 Output Folder Structure

```
english/week-<N>/practice/
├── practice-overview.md
├── day1-ai-practice.md
├── day2-ai-practice.md
├── day3-ai-practice.md
├── day4-ai-practice.md
├── day5-ai-practice.md
└── day6-ai-wrapup.md      # Light ~20m Saturday closing
```

---

## 📄 Exact Daily File Template (`day<D>-ai-practice.md` — `practice.js` Compatible)

Every daily file MUST follow this exact clean 5-block heading structure:

```markdown
# Day <D> · <Short Practical Title>

> **Chủ đề tuần**: <Locked Workplace Topic> · **Mục tiêu hôm nay**: <1 short plain Vietnamese line>

## Block 1: Error Warm-up (2 mins)
Nói to **2 câu ngắn** sửa nhanh lỗi hay gặp từ tuần trước:
1. `<Error Pattern 1>`: ❌ *<wrong>* ➔ ✅ *<clean fix>*
2. `<Error Pattern 2>`: ❌ *<wrong>* ➔ ✅ *<clean fix>*

## Block 2: Active Reflex (15 mins)

### Target Bank
1. **`<phrase 1>`** — <short VI meaning>. *VD: "<short model <= 15 words with />"*
2. **`<phrase 2>`** — <short VI meaning>. *VD: "<short model <= 15 words with />"*
3. **`<phrase 3>`** — <short VI meaning>. *VD: "<short model <= 15 words with />"*
4. **`<phrase 4>`** — <short VI meaning>. *VD: "<short model <= 15 words with />"*
5. **`<phrase 5>`** — <short VI meaning>. *VD: "<short model <= 15 words with />"*

### Tier 1: Quick-Fire (3s)
1. <Natural Vietnamese prompt 1 — NO literal tense telegraphing>
2. <Natural Vietnamese prompt 2>
3. <Natural Vietnamese prompt 3>
4. <Natural Vietnamese prompt 4>
5. <Natural Vietnamese prompt 5>

<details>
<summary>✅ Đáp án mẫu</summary>

1. "<Clean B1–B2 spoken answer>"
2. "<Clean B1–B2 spoken answer>"
3. "<Clean B1–B2 spoken answer>"
4. "<Clean B1–B2 spoken answer>"
5. "<Clean B1–B2 spoken answer>"

</details>

### Tier 2: Keyword-Cue Dialogue
*Tình huống thực tế (công việc / đời sống — không lặp câu ở Tier 1):*

- **Coworker:** "<Natural opening line>"
- **YOU:** `[cue 1 / cue 2 / cue 3]`
- **Coworker:** "<Natural follow-up>"
- **YOU:** `[cue 1 / cue 2 / cue 3]`
- **Coworker:** "<Natural closing question>"
- **YOU:** `[cue 1 / cue 2 / cue 3]`

<details>
<summary>✅ Đáp án mẫu</summary>

- **YOU (1):** "<Natural reply>"
- **YOU (2):** "<Natural reply>"
- **YOU (3):** "<Natural reply>"

</details>

### Tier 3: Roleplay AI
*Tình huống (100% Tiếng Anh — dùng trong Gemini Chat hoặc Voice):* <1-line realistic workplace/daily scenario>

```text
Act as my [real coworker / Tech Lead / friend] in [realistic workplace or daily situation]. I may type or speak via voice.
Goal: Run a natural 5–6 turn conversation where I practice [target phrases].
Rules:
- Speak in plain, everyday English (1–2 short sentences per turn).
- After EACH of my replies, give a 2-line review:
  1. Fix: [Quick grammar/Vietlish fix, or "Natural!"]
  2. Native upgrade: [1 shorter version with / breath chunks]
- Ask me to repeat the fixed sentence once if there was a clear mistake, then immediately continue the conversation.
Start with your opening line now.
```

## Block 3: Plain English Switching (10 mins)
Chuyển đổi nhanh 3 cụm B2/C1 sang cách nói B1 đời thường (để không bao giờ bị bí từ khi nói):
1. **`<B2/C1 phrase 1>`** ➔ Nói đơn giản hơn bằng B1 như thế nào?
2. **`<B2/C1 phrase 2>`** ➔ Nói đơn giản hơn bằng B1 như thế nào?
3. **`<B2/C1 phrase 3>`** ➔ Nói đơn giản hơn bằng B1 như thế nào?

<details>
<summary>✅ Gợi ý chuyển đổi</summary>

1. `<B2/C1>` ➔ `<Simple B1 fallback>`
2. `<B2/C1>` ➔ `<Simple B1 fallback>`
3. `<B2/C1>` ➔ `<Simple B1 fallback>`

</details>

## Block 4: O-R-E-O Speaking (15 mins)

> **Must-Use**: `phrase 1` · `phrase 2` · `phrase 3`

**Câu hỏi phân tích (Ghi âm 60–90s hoặc đấu phản xạ AI):** *"<1 practical workplace or daily trade-off question>"*

- **O (Opinion):** Trả lời thẳng 1 câu ngắn (`S – V – O`).
- **R (Reason):** Giải thích 1–2 lý do (`because / due to / so`).
- **E (Example):** Nêu 1 ví dụ thực tế công việc / đời sống.
- **O (Outcome):** Chốt 1 câu hành động / kết luận (`In that case...` / `Long story short...`).

```text
Act as my Tech Lead / thoughtful colleague. Ask me: "<Analytical Question>". I may reply in text or voice.
Rules:
- Coach me across 4–5 turns using O-R-E-O (Opinion -> Reason -> Example -> Outcome) with 1–2 "What if...?" follow-ups.
- After EACH reply, give a 2-line review (1. Fix, 2. Native upgrade with / chunks), then immediately ask the next question.
Start with Question 1 now.
```

<details>
<summary>✅ Bài mẫu O-R-E-O (3–4 câu gọn)</summary>

*"<Clean 3–4 sentence O-R-E-O model with / chunks>"*

</details>

## Block 5: Quick Wrap-up (3 mins)
Ghi nhanh 2–3 lỗi cần nhớ cho buổi Warm-up ngày mai:

| Câu mình nói | Cách nói tự nhiên hơn (`/`) |
|---|---|
| | |
| | |
```
