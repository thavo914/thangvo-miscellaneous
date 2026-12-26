# Day 3 · Báo Sự Cố Phát Sinh & Kiểm Tra Lỗi

> **Chủ đề tuần**: Topic 1 — **Work Updates** · **Mục tiêu hôm nay**: Báo sự cố bất ngờ, báo việc chưa làm được do thiếu dữ liệu/quyền, và nhờ đồng nghiệp kiểm tra cùng *(ôn lại cụm Day 1–2)*.

## Block 1: Error Warm-up (2 mins)

Nói to **2 câu ngắn** ôn lại lỗi thẻ FSRS:
1. **`reserve` (Verb) vs `reservation` (Noun)**: ❌ *I will reservation a room.* ➔ ✅ *"I'll **reserve** a meeting room for 2 p.m."*
2. **`long-term` (tính từ không có `-s`)**: ❌ *long-terms assignments* ➔ ✅ *"He's handling two **long-term** projects."*

## Block 2: Active Reflex (15 mins)

### Target Bank

1. **`happen to [V0]`** — Tình cờ có / tình cờ biết *(dùng để hỏi khéo hoặc báo có sẵn thông tin)*.  
   *VD: "Do-you-happen-to-have / the-API-logs?"*
2. **`unable to [V0]`** — Chưa thể làm được *(lịch sự, rõ ràng khi báo blocker)*.  
   *VD: "I'm-unable-to-run-the-job / without-the-missing-file."*
3. **`do a quick inspection` / `check`** — Kiểm tra kỹ lại *(hệ thống, dữ liệu, thiết bị)*.  
   *VD: "We-need-a-quick-inspection / before-we-push-live."*
4. **`by any chance`** — Có khi nào / tình cờ *(làm mềm câu hỏi nhờ đồng nghiệp)*.  
   *VD: "By-any-chance, / did-you-update-that-table?"*
5. **`That's a bummer`** — Tiếc quá / xui thật *(phản hồi tự nhiên khi nghe tin sự cố nhỏ)*.  
   *VD: "Oh, / that's-a-bummer— / let's-fix-it-together."*

### Tier 1: Quick-Fire (3s)

1. Tình cờ bạn có lưu lại file log lỗi sáng nay không?
2. Hiện tại mình chưa thể chạy báo cáo vì thiếu mất hóa đơn từ bên kế toán.
3. Tụi mình cần kiểm tra kỹ dữ liệu một lượt trước khi gửi khách hàng.
4. Có khi nào hôm qua bạn vô tình đổi tên cột này không?
5. Tiếc thật, tự dưng mạng lag đúng lúc mình đang chạy test.

<details>
<summary>✅ Đáp án mẫu</summary>

1. "Do you happen to have / the error logs / from this morning?"
2. "I'm unable to run the report / because we're missing / the receipts from Finance."
3. "We need a quick inspection / of the data / before sending it out."
4. "By any chance, / did you rename / this column yesterday?"
5. "That's a bummer— / the network lagged / right during my test."

</details>

### Tier 2: Keyword-Cue Dialogue

*Tình huống: Báo lỗi thiếu dữ liệu với đồng nghiệp backend giữa buổi chiều.*

- **Backend Dev:** "Hey, did the staging sync finish okay?"
- **YOU:** `[bummer / unable to finish / due to / missing fields / raw table]`
- **Backend Dev:** "Wait, really? We didn't touch that table today."
- **YOU:** `[by any chance / happen to know / who updated it / yesterday]`
- **Backend Dev:** "Oh, maybe Alex ran a migration script. Want me to look?"
- **YOU:** `[yes please / quick inspection / talk it over / once you find out]`

<details>
<summary>✅ Đáp án mẫu</summary>

- **YOU (1):** "It's a bit of a bummer—I'm unable to finish the sync due to missing fields in the raw table."
- **YOU (2):** "By any chance, do you happen to know who updated it yesterday?"
- **YOU (3):** "Yes, please! If you can do a quick inspection, we can talk it over once you find out."

</details>

### Tier 3: Roleplay AI

*Tình huống (100% Tiếng Anh — dùng trong Gemini Chat hoặc Luyện nói):* Báo blocker với đồng nghiệp Backend khi job dữ liệu bị kẹt, hỏi dò nguyên nhân khéo léo và chốt bước kiểm tra *(tái sử dụng cụm Day 1–3)*.

```text
Act as my Backend Engineer teammate. I am a Data Engineer pinging you because my staging sync is blocked by missing fields. I may type or speak via voice.
Goal: Run a realistic 5–6 turn troubleshooting update where I naturally use phrases from Days 1–3 ("long story short", "unable to", "due to", "by any chance", "happen to", "bummer", "inspection", "talk it over").
Rules:
- Speak in plain, everyday engineering English (1–2 short sentences per turn).
- After EACH of my replies, give a 2-line review:
  1. Fix: [Quick grammar/Vietlish fix, or "Natural!"]
  2. Native upgrade: [1 shorter version with / breath chunks]
- If there was a clear mistake, ask me to repeat the fixed sentence once, then immediately continue.
Start now by asking how the staging sync went.
```

## Block 3: Plain English Switching (10 mins)

Tập đổi nhanh 3 cụm B2/C1 sang cách nói B1 đơn giản:
1. **`unable to process`** ➔ Nói đơn giản bằng B1 như thế nào?
2. **`thorough inspection`** ➔ Nói đơn giản bằng B1 như thế nào?
3. **`unforeseen issue`** ➔ Nói đơn giản bằng B1 như thế nào?

<details>
<summary>✅ Gợi ý chuyển đổi</summary>

1. `unable to process` ➔ **"can't run / can't finish"** *(VD: "We can't run the job right now.")*
2. `thorough inspection` ➔ **"careful check"** *(VD: "Let's do a careful check before lunch.")*
3. `unforeseen issue` ➔ **"surprise problem"** *(VD: "We hit a surprise problem this morning.")*

</details>

## Block 4: O-R-E-O Speaking (15 mins)

> **Must-Use**: `unable to` · `by any chance` · `long story short`

**Câu hỏi phân tích (Ghi âm 60–90s hoặc đấu phản xạ AI):** *"When you're blocked by another team's bug, how long should you debug it yourself before asking them for help?"*

- **O (Opinion):** Chốt mốc thời gian rõ ràng trong 1 câu ngắn (`S – V – O`).
- **R (Reason):** Nêu lý do (`because wasting half a day...`).
- **E (Example):** Kể 1 ví dụ thật khi gặp lỗi bảng/API.
- **O (Outcome):** Chốt 1 câu kết luận ngắn (`Long story short...`).

```text
Act as my Senior Engineer teammate. Ask me: "When you're blocked by another team's bug, how long should you debug it yourself before reaching out?" I may reply in text or voice.
Rules:
- Coach me across 4–5 turns using O-R-E-O (Opinion -> Reason -> Example -> Outcome) with 1–2 pushbacks (e.g., "What if asking too early interrupts their deep work?").
- After EACH reply, give a 2-line review (1. Fix, 2. Native upgrade with / chunks), then immediately ask the next question.
Start with Question 1 now.
```

<details>
<summary>✅ Bài mẫu O-R-E-O (4 câu gọn)</summary>

*"I-usually-spend / about-thirty-minutes / checking-the-logs-myself / before-reaching-out. / That-way, / I-don't-interrupt-people / with-easy-questions, / but-I-also-don't-waste / half-a-day. / For-example, / if-I'm-unable-to-run-a-job, / I-check-the-error-first / and-then-ask, / 'By-any-chance, / did-this-table-change?' / Long-story-short, / thirty-minutes / is-the-right-balance."*

</details>

## Block 5: Quick Wrap-up (3 mins)

Ghi nhanh 2–3 lỗi cần nhớ cho buổi Warm-up ngày mai:

| Câu mình nói | Cách nói tự nhiên hơn (`/`) |
|---|---|
| | |
| | |
