# Week 32 — Day 2: So sánh chi phí và tốc độ

> **2027-01-12 · Solutions** · Output 50m · ⌨️ Gõ/Chat trước, 🎙️ tùy chọn.
> **Cụm đích:** `I'd prefer ... because ...` · `as long as` · `My main concern is ...` · `instead of + V-ing` · `for + duration / in + ETA` · `I suggest + V-ing`
> **Ôn chéo buổi trước:** `recommend + V-ing` · `instead of + V-ing` · `Let's check ... before ...` — Day D−1 → Day D.
> **Nguồn:** [hồ sơ tuần](../curriculum-source.md) · [sổ lỗi](../../b2-roadmap/error-log.md). Không lấy notes/ tĩnh hoặc giả định transcript chưa được cung cấp.

## Block 1: 🟢 Cấp 1 — Dễ (10 mins)

### Target Bank

Không dành thêm thời gian học lý thuyết. Chọn cụm để dùng ngay khi tự tạo câu.

1. **`I'd prefer ... because ...`** — nêu lựa chọn và lý do. *I'd prefer / an early run / because the roads are quieter before breakfast.*
2. **`as long as`** — miễn là có điều kiện cụ thể. *We can eat later / as long as / we get home before the last bus.*
3. **`My main concern is ...`** — nêu một mối lo cụ thể. *My main concern is / losing the deposit / if our travel dates change next week.*
4. **`instead of + V-ing`** — thay vì làm gì. *Instead of / waiting outside in the rain, / we can try the café next door.*
5. **`for + duration / in + ETA`** — for = kéo dài; in = sau bao lâu. *I waited / for twenty minutes, / but the next bus leaves in ten minutes.*
6. **`I suggest + V-ing`** — đề xuất một hành động. *I suggest / choosing a date first / so everyone can check their work schedule.*

### 1A. Sửa lỗi chủ đích (3 mins)

Ưu tiên lỗi thực tế của buổi trước nếu đã có. Nếu chưa có, dùng hai bẫy E1 / E3 dưới đây; không coi đây là lỗi bạn vừa mắc.

1. **E1 · Verb patterns:** Tạo một câu đời thường với recommend + [món/đồ vật] (không dùng recommend me); một câu công việc với wait for + noun + to + verb.
2. **E3 · Finished past time:** Tạo một câu đời thường với must've + V3 (phỏng đoán quá khứ, không dùng must be); một câu công việc dùng quá khứ đơn.
Gõ tổng cộng **2–3 câu mới**, có cả đời thường và công việc. Không chép mẫu; thay người, đồ vật hoặc thời điểm.

<details>
<summary>Gợi ý kiểm tra sau khi tự gõ</summary>

- **E1:** Can you recommend / a quiet café / near the station? / We're waiting for / the supplier to send / the corrected file.
- **E3:** I must've left / my water bottle / at the gym yesterday. / The batch failed / at 7 AM / before anyone logged in.

</details>

### 1B. Trả lời câu hỏi ngắn (7 mins)

Sáu thẻ: **3 đời thường + 3 công việc**. Trả lời trực diện **1 câu, 10–18 từ**. Mục tiêu 3 giây để bắt đầu nghĩ/nói, không phải gõ xong trong 3 giây. Gõ trước, lật so sánh sau; chọn ⚡ Nhanh hoặc 🐢 Chậm. Hai mẫu là hai bối cảnh dùng cụm, không phải hai bản dịch cùng tình huống.

1. **Đời thường:** Would you rather run early or late? → dùng `I'd prefer ... because ...`.
2. **Công việc:** Can the test run tonight? → dùng `as long as`.
3. **Đời thường:** Why do you prefer the refundable booking? → dùng `My main concern is ...`.
4. **Công việc:** Can we avoid reloading the whole dataset? → dùng `instead of + V-ing`.
5. **Đời thường:** How long did you wait, and when will you leave? → dùng `for + duration / in + ETA`.
6. **Công việc:** How can we reduce risk before the release? → dùng `I suggest + V-ing`.

<details>
<summary>✅ Hai cách dùng để so sánh</summary>

1. **Đời thường:** I'd prefer / an early run / because the roads are quieter before breakfast.<br>**Kỹ thuật:** I'd prefer / a daily batch / because Finance only needs updated totals each morning.
2. **Đời thường:** We can eat later / as long as / we get home before the last bus.<br>**Kỹ thuật:** We can run / the test tonight / as long as someone checks the results tomorrow.
3. **Đời thường:** My main concern is / losing the deposit / if our travel dates change next week.<br>**Kỹ thuật:** My main concern is / missing records / if the supplier changes the file format again.
4. **Đời thường:** Instead of / waiting outside in the rain, / we can try the café next door.<br>**Kỹ thuật:** Instead of / reloading every partition, / we can rebuild only the dates with missing records.
5. **Đời thường:** I waited / for twenty minutes, / but the next bus leaves in ten minutes.<br>**Kỹ thuật:** The job has run / for thirty minutes / and should finish in ten minutes.
6. **Đời thường:** I suggest / choosing a date first / so everyone can check their work schedule.<br>**Kỹ thuật:** I suggest / checking the backup first / so we can recover if the release fails.

</details>

## Block 2: 🟡 Cấp 2 — Trung bình (15 mins)

### 2A. Ghép lõi & Ngữ pháp thực chiến — Sentence Builder (6 mins)

Mục tiêu: luyện phản xạ **lắp câu hoàn chỉnh trong đầu** (`Lõi S–V–O` → `Cầu nối / Ngữ pháp` → `Ý bổ sung`). Với mỗi mục, tự gõ **1–2 câu rõ nhân–quả** (10–18 từ, chia `/`), không dùng buzzword.

1. **Lõi:** `I'd prefer...` → Dùng cấu trúc `I'd prefer ... because ...` (có thể nối thêm `as long as` hoặc `because / so / before`) để mở rộng thành 1–2 câu rõ nhân–quả cho bối cảnh: *Why might a daily batch be enough for Finance?*
2. **Lõi:** `My main concern is...` → Dùng cấu trúc `My main concern is ...` (có thể nối thêm `instead of + V-ing` hoặc `because / so / before`) để mở rộng thành 1–2 câu rõ nhân–quả cho bối cảnh: *When would you pay more for a shorter trip?*
3. **Lõi:** `I waited...` → Dùng cấu trúc `for + duration / in + ETA` (có thể nối thêm `I suggest + V-ing` hoặc `because / so / before`) để mở rộng thành 1–2 câu rõ nhân–quả cho bối cảnh: *Explain “latency versus cost” with a delivery example.*

<details>
<summary>👁 Gợi ý khung câu sau khi tự gõ</summary>

1. I'd prefer / an early run / because the roads are quieter before breakfast.
2. My main concern is / missing records / if the supplier changes the file format again.
3. I waited / for twenty minutes, / but the next bus leaves in ten minutes.

</details>

### 2B. Linearthinking: Bóc xương → Dựng lại đoạn (9 mins)

> **Chủ đề:** Kỹ thuật · So sánh chi phí và tốc độ · Đọc mẫu 1 lần rồi **gập lại**, nhìn **4 khung xương** để tự dựng thành 4 câu ngắn (chấm câu để xả RAM), sau đó đổi sang bối cảnh mới.

<details>
<summary>📖 Bước 1 (2p): Đọc mẫu & Bóc xương S–V–O (đọc xong bấm gập lại để che mẫu)</summary>

**Đoạn mẫu B2 tự nhiên (chia nhịp `/`):**
> I'd prefer / the daily batch / for the Finance report.
> My main concern is / paying for updates / that nobody uses.
> Operations can get / a separate hourly summary / instead of a full reload.
> I suggest / measuring usage / during a short trial.

**Bóc xương ngữ pháp & mạch nối:**
- **Câu 1 (Direct / Status):** `I'd prefer | the daily batch | for the Finance report.` — khóa lõi `S–V–O` ngắn rồi chấm câu rõ nhịp.
- **Câu 2 (Reason / Constraint):** `My main concern is | paying for updates | that nobody uses.` — khóa lõi `S–V–O` ngắn rồi chấm câu rõ nhịp.
- **Câu 3 (Check / Condition):** `Operations can get | a separate hourly summary | instead of a full reload.` — khóa lõi `S–V–O` ngắn rồi chấm câu rõ nhịp.
- **Câu 4 (Action / Next step):** `I suggest | measuring usage | during a short trial.` — khóa lõi `S–V–O` ngắn rồi chấm câu rõ nhịp.

</details>

**Bước 2 (4p) · Dựng lại từ 4 khung xương (che mẫu ở trên):**
1. `[Direct / Status]` I'd / prefer / the / daily / batch / for
2. `[Reason / Constraint]` main / concern / paying / for / updates / that
3. `[Check / Condition]` Operations / can / get / separate / hourly / summary
4. `[Action / Next step]` suggest / measuring / usage / during / short / trial

**Bước 3 (3p) · Đổi bối cảnh (Swap Context):** **Đổi sang Đời thường (2–3 câu):** Giữ đúng khung nối 4 bước ở trên và dùng ít nhất 2 cụm (`I'd prefer ... because ...`, `as long as`) để nói về một tình huống thật của bạn.

## Block 3: 🔴 Cấp 3 — Khó (20 mins)

### 3A. Trả lời theo Linearthinking (8 mins)

**Question:** How would you choose between hourly updates and a cheaper daily batch?

> **Must-Use:** `I'd prefer ... because ...` · `as long as` · `I suggest + V-ing`

**Bước 1 (1p):** Nháp nhanh **4 từ khóa** (`Answer | Reason | Example | Next`) trước — đừng viết câu dài. **Bước 2 (7p):** Nhìn 4 từ khóa đó gõ **4–6 câu ngắn** chia nhịp `/` (dùng 2–3 cụm Must-Use). Nếu ở nhà có thể ghi âm 60–90s.

<details>
<summary>✅ Bài mẫu — chỉ mở sau khi viết</summary>

I'd prefer / the daily batch / for the Finance report. My main concern is / paying for updates / that nobody uses. Operations can get / a separate hourly summary / instead of a full reload. I suggest / measuring usage / during a short trial. We can keep both / as long as / the extra cost stays within budget.

</details>

**Chấm bài:** nút dưới ô gõ tạo prompt chấm bài (hoặc bấm **📤 Xuất bài + câu trả lời** ở cuối buổi để chấm toàn bộ trong IDE và lưu lỗi + bản nâng cấp B2 vào D1).

### 3B. Đấu tập Rẽ nhánh với AI ngoài (12 mins)

**Bối cảnh kỹ thuật:** copy prompt bên dưới dán vào **Gemini web / ChatGPT / Claude / IDE** để chạy 6–8 lượt rẽ nhánh sống động (AI tự tạo biến cố theo lựa chọn của bạn, gợi ý `🧭 Idea Map` + `🔗 Connector`, sửa ngữ pháp và nâng cấp B2 không buzzword).

```text
Act as BOTH my conversation partner AND my B2 Plain English speaking/writing coach in an interactive branching roleplay.
I am a Vietnamese engineer practicing natural B1–B2 workplace & everyday English via text chat (voice optional).
Weekly topic: Solutions.
Scenario: Act as a tech lead comparing hourly and daily reporting. Ask for evidence about users, challenge the cost estimate, and introduce a freshness requirement.
Create 3 realistic branching directions (A / B / C) based on how I respond and adapt dynamically with realistic twists/pushback.
Target chunks to recycle naturally (when they fit): I'd prefer ... because ...; as long as; My main concern is ...; instead of + V-ing; for + duration / in + ETA; I suggest + V-ing.
Previous-session chunks to recycle if relevant: recommend + V-ing; instead of + V-ing; Let's check ... before ....
Prioritize E1 and E3 errors only when I actually make them—never invent mistakes.
Coaching Goals (Sentence Building · Idea Structuring · Grammar Reflexes):
- Style: natural B1–B2 everyday/workplace English. Strictly NO show-off academic words or corporate buzzwords/clichés (e.g., utilize, leverage, synergy, facilitate, bring to the table, circle back).
- Train me to build complete sentences and short paragraphs mentally: core S–V–O first (8–14 words), one clear connector (because / so / before / unless / in case / while), and short separate sentences instead of one long run-on.
Turn-by-Turn Loop (run 6–8 learner turns, ONE short turn at a time):
1. After EACH of my replies, give concise 4-line feedback:
   - Fix: correct at most 2 real grammar/Vietlish issues, or write "Natural!".
   - Sentence & Grammar Tip (VI): 1–2 short lines in Vietnamese explaining the S–V–O structure, connector, or grammar rule.
   - Natural B2 Upgrade: 1 crisp, natural B2 version with / between 2–5 word sound blocks (zero buzzwords).
   - Quick Retry (only if needed): if I had a clear grammar break, have me type 1 quick fixed sentence before continuing.
2. Reply in character (1–3 natural sentences), adapting dynamically to MY actual decision and introducing realistic pushback/twists.
3. Below your in-character reply, add a brief scaffolding hint (WITHOUT spoiling full model answers):
   - 🧭 Idea Map (3 hooks): [Direct status/answer] → [Reason/condition] → [Next step]
   - 🔗 Connector / Grammar cue: suggest 1 connector or structure to try.
End-of-Session Wrap-Up (after 6–8 turns):
- Stop and output: (1) at most 3 real errors in a 5-column Markdown table (`| Câu đã viết (❌) | Cách sửa (✅) | Nhóm lỗi (E1/E2/E3/E4/that/Vietlish) | Cụm cần tái luyện | Mức độ (🆕 Mới/🔁 Lặp) |`); (2) 3–4 best Natural B2 Upgrades with / chunks so I can save them to D1; (3) one 30-second Swap-Context drill.
Start Turn 1 now with your opening line, list 3 short branch intents (A/B/C, no full answers) plus the first 🧭 Idea Map and 🔗 Connector cue, and wait for my reply.
```

## Block 4: 📝 Chốt lỗi (5 mins)

Ghi **2–3 lỗi có thật** từ bài vừa gõ hoặc phản hồi Fix. Không có lỗi rõ thì ghi “không có lỗi nổi bật”, không tự tạo lịch sử sai. Chọn một cụm 🐢 Chậm để đặt câu mới ở buổi kế tiếp.

| Câu đã viết (❌) | Cách sửa (✅) | Nhóm lỗi | Cụm cần tái luyện | Mức độ |
|---|---|---|---|---|
| | | | | |

Form bên dưới tự lưu theo tài khoản qua D1 khi đồng bộ; có thể thêm dòng thủ công. Cuối tuần bấm **📦 Xuất dữ liệu tuần**: kiểm tra lỗi lặp, cụm chậm, transcript và thẻ mới trước khi điều chỉnh tuần sau. Chỉ nâng trạng thái lỗi sau bằng chứng thực tế.

**Ngày bận:** 10 phút Cấp 1 + 15 phút Cấp 2 + 3 phút ghi lỗi ≈ 28 phút; không đánh dấu Cấp 3 đã hoàn thành nếu bỏ qua.
**Input riêng:** 4 bài nghe + 4 bài chép chính tả TOEIC, phân tích transcript và FSRS đến hạn; không tính vào 50 phút Output.
