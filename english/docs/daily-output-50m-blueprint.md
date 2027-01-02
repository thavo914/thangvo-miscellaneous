# 🎯 Sườn Bài Học Output Hằng Ngày — 50 Phút (Dual Branching · Từ Week 31)

> **Trạng thái:** 🟢 **Phiên bản v2 (Dual Branching + Plain Collocations & Grammar)** áp dụng từ **Week 31 · T2 04/01/2027**. *(Week 30 giữ nguyên lịch sử bản v1: 3 cấp độ 10/15/20/5).* Phát hành qua **GitHub `main` → CI/CD → Cloudflare**.
> **Triết lý cốt lõi (Anti-Exam Mode):** Giao tiếp thật **không có 1 đáp án đúng duy nhất**. Toàn bộ 50 phút chuyển sang **2 Câu chuyện rẽ nhánh song song** (*1 Đời thường + 1 Công việc*), gõ theo **Mục tiêu lượt nói (Intent)** thay vì bị ép theo cue cứng, đi kèm **Toolbox 3 lớp** *(Plain Collocations thông dụng, dễ hiểu — không fancy + Khung câu thực dụng + Điểm ngữ pháp từ `error-log.md`)*.
> **Nhịp chủ đề mỗi tuần (Cách A — 1+1):** **1 chủ đề Đời thường** + **1 chủ đề Công việc** xuyên suốt T2–T6 để lặp lại tự nhiên ~16–20 plain collocations & 2–3 điểm ngữ pháp trong nhiều bối cảnh khác nhau.
> **Cấu trúc 50 phút (v2 · từ Week 31):**
> - **Block 1 · 🧰 Nạp nhanh Toolbox (3 phút):** Lướt 4–5 Plain Collocations + 2 khung câu + 1–2 điểm ngữ pháp (từ `error-log.md`). Chỉ là hộp công cụ tùy chọn, không học thuộc lòng.
> - **Block 2 · ☕ Chuyện Đời Thường — Everyday Branching (20 phút):** Chọn 1 trong 3 nhánh thái độ (A/B/C) → gõ 2 lượt theo *Intent* → đấu **Biến cố Tầng 3 (Twist)** với Gemini Chat (4–5 lượt).
> - **Block 3 · 💼 Chuyện Công Việc — Workplace Branching (22 phút):** Chọn 1 trong 3 nhánh theo đối tượng/chiến lược (PM / Tech Lead / Push back) → gõ 2 lượt theo *Intent* → đấu **Twist kỹ thuật/áp lực** với Gemini Chat (5–6 lượt).
> - **Block 4 · 📝 Chốt lỗi & Lưu cụm hay (5 phút):** Lưu 2–3 lỗi thực tế (5 trường) + chọn 1–2 collocation/khung câu đắc dụng đẩy vào FSRS.
> - **Ngày bận (~25 phút):** Chọn **1 trong 2 câu chuyện** (hôm nay Đời thường, mai Công việc) + 3p chốt lỗi.
> - **Thứ 7 (Day 6 · Tùy chọn ~30 phút):** **Replay nhánh ngược lại** của 1 cảnh Đời thường + 1 cảnh Công việc trong tuần, kết hợp ôn collocations & lỗi thực tế.
> - **Luật phản hồi Gemini (Anti-Exam Mode):** 3 phần ngắn sau mỗi lượt — `Fix:` (tối đa 1–2 lỗi thật, ổn ghi `Natural!`), `Native option:` (1 cách nói Plain English gọn có `/`, **cấm từ fancy/buzzwords**), `Partner:` (phản ứng tiếp theo đẩy câu chuyện rẽ nhánh).
>
> **Luồng chấm trong mã hiện tại:** **📤 Xuất bài + câu trả lời** gom nguyên bài học, các ô đã gõ (bao gồm mọi nhánh đã thử), phiên chat ngoài và sổ lỗi. Xem trước → sao chép hoặc tải `.md` → dán vào **Gemini web / IDE** để chấm và tổng hợp lỗi; **không gọi API AI của app**. Phản hồi ngoài app cần bạn kiểm tra và lưu thủ công. Tuần 32–33 vẫn là bài soạn trước, chờ nguồn thật cuối tuần.
> **Tùy chọn chấm API:** nút **Chấm qua API · Free → Groq** dùng riêng `GEMINI_FREE_API_KEY` rồi `GROQ_API_KEY`, **không dùng khóa Pay**, chỉ gọi khi bấm. Có chọn model, Dừng và giữ kết quả cũ nếu lỗi; không tự ghi sổ lỗi. Free Tier do tài khoản/project quyết định, không phải tên biến. Giới hạn 32.000 ký tự/gói và 2.048 output tokens; không tự cắt bài dài — dùng xuất `.md` nếu vượt hạn mức.
> **3 Trụ cột nội dung trọng tâm:**
> 1. **Giao tiếp tình huống đời thường** *(hẹn lịch, đổi trả, xử lý việc phát sinh, trò chuyện tự nhiên hằng ngày)*.
> 2. **Thảo luận kỹ thuật** *(standup, giải trình sự cố, review giải pháp, bàn trade-off chi phí/hiệu năng, thương lượng timeline)*.
> 3. **Tập trả lời câu hỏi theo cấp độ** *(Cấp 1: 1 câu trực diện ➔ Cấp 2: 2–3 câu kèm lý do/chi tiết ➔ Cấp 3: 4–6 câu Linearthinking + xử lý câu hỏi vặn ngược)*.
> **Bối cảnh sử dụng:** Học chủ yếu tại công ty → **100% làm được bằng Gõ / Chat (Silent / Office-Friendly)**; phần **Nói / Ghi âm / Gemini Live** là **tùy chọn** khi ở nhà hoặc không gian riêng.
> **Phân tách rõ Input vs. Output:**
> - **INPUT (làm riêng):** Nghe 4 bài TOEIC + Chép chính tả 4 bài + Phân tích hội thoại bằng Gemini + Ôn từ vựng/ngữ pháp FSRS (`#vocab`).
> - **OUTPUT (50 phút — tài liệu này):** 100% thời gian dành cho **sản xuất ngôn ngữ chủ động** — không lặp lại việc đọc lý thuyết hay làm trắc nghiệm nhớ từ.

---

## 1. Nguồn Dữ Liệu Đầu Vào Cho Bài Output

Mỗi bài học 50 phút được xây dựng từ đúng **3 nguồn thực tế** (bỏ hoàn toàn `notes/` tĩnh):

1. **Đang ôn (Active FSRS Cards):** Các cụm từ/ngữ pháp đang ở trạng thái mới học hoặc hay quên (`lapses > 0` / `again`) từ `study_cards`.
2. **Tuần trước (Analyzed Transcripts):** Các cụm `Idiom`/`B2`, `phrases`, bối cảnh hội thoại và câu hỏi từ `transcript_parts` đã phân tích bằng Gemini tuần trước (xuất qua `weekly-source.md`).
3. **Lỗi cá nhân (Error Log):** Các lỗi lặp (`E1–E4`, `that`, giới từ, chia thì...) ghi ở cuối buổi hôm qua và trong `english/b2-roadmap/error-log.md`.

---

## 2. Cấu Trúc 50 Phút Theo 3 Cấp Độ Khó (Dễ → Trung Bình → Khó)

| Cấp độ | Thời lượng | Chế độ mặc định (Ở công ty) | Tùy chọn khi ở nhà | Trình độ trả lời & Mục tiêu cốt lõi |
|---|:---:|---|---|---|
| **🟢 Cấp 1 — DỄ**<br>*(Câu đơn & Phản xạ nhanh)* | **10 phút** | Gõ câu ngắn (1 câu/lượt) | Nói to trong 3 giây | Diệt lỗi lặp (`E1–E4`) & trả lời **câu hỏi đơn (1 câu gọn 10–18 từ)** cho đời thường + kỹ thuật cơ bản. |
| **🟡 Cấp 2 — TRUNG BÌNH**<br>*(Ghép ngữ pháp & Bóc xương dựng đoạn)* | **15 phút** | `2A` Sentence Builder (6p) + `2B` Linearthinking Rebuild (9p) | Nói dựng lại từ 4 xương từ khóa | Luyện **lắp câu chắc ngữ pháp (`S–V–O` + connector)** và **dựng đoạn 4 câu trong đầu từ khung xương** (đã bỏ `2B` hội thoại tuyến tính & `2C` rẽ nhánh cứng vì trùng với `3B`). |
| **🔴 Cấp 3 — KHÓ**<br>*(Tự build đoạn & Rẽ nhánh AI ngoài)* | **20 phút** | `3A` Nháp 4 từ khóa → 4–6 câu (8p) + `3B` **Prompt Rẽ nhánh AI ngoài** (12p) | Ghi âm 60–90s + Chat/Voice AI ngoài | Tự dựng đoạn 4–6 câu từ con số 0 + **đấu tập rẽ nhánh 6–8 lượt** (kèm `🧭 Idea Map`, `🔗 Connector`, sửa ngữ pháp & nâng cấp B2 không buzzword). |
| **📝 Chốt buổi**<br>*(Trích xuất lỗi)* | **5 phút** | Trích xuất 2–3 lỗi từ Gemini/bài gõ | Nghe lại bản ghi âm + trích lỗi | Khép vòng lặp nuôi **🟢 Cấp 1 ngày mai** và **giáo án tuần `N+1`**. |

> **Chế độ ngày bận (~25–30 phút):** Chỉ cần làm trọn **🟢 Cấp 1 (10p) + 🟡 Cấp 2 (15p) + 📝 Chốt lỗi (3p)** là vẫn giữ đều thói quen Output.

---

## 3. Chi Tiết Từng Cấp Độ & Dạng Bài Tập

### 🟢 Cấp 1 — DỄ: Sửa Lỗi & Trả Lời Câu Hỏi Ngắn (10 Phút)
*Mục tiêu: Trả lời trực diện trong **1 câu gọn (10–18 từ)**, đúng ngữ pháp cốt lõi và bật nhanh cụm đang ôn.*

- **Bài 1A — Sửa lỗi chủ đích (3 phút | 2–3 câu):**
  - Lấy trực tiếp 2–3 lỗi từ buổi hôm qua / `error-log.md` (hoặc câu `mistake` từ thẻ FSRS hay quên).
  - **Nhiệm vụ:** Gõ **2–3 câu mới hoàn toàn** (1 câu giao tiếp đời thường + 1–2 câu trao đổi kỹ thuật) tránh đúng lỗi đó — không chép lại câu mẫu cũ.
- **Bài 1B — Trả lời câu hỏi ngắn & Phản xạ 1 câu (7 phút | 6–8 thẻ):**
  - Chia cân bằng **~50% đời thường** *(hỏi lịch, đổi hàng, rủ cà phê, xử lý việc vặt)* và **~50% kỹ thuật cơ bản** *(hỏi tiến độ standup, báo lỗi log, hỏi quyền truy cập)*.
  - Mỗi thẻ đưa **1 câu hỏi/tình huống ngắn** + **1 cụm mục tiêu đang ôn** → gõ nhanh **1 câu trả lời trực diện** → lật so sánh 2 phiên bản (*Đời thường* & *Kỹ thuật/Công sở*) → chấm `⚡ Nhanh` hoặc `🐢 Chậm`.

---

### 🟡 Cấp 2 — TRUNG BÌNH: Build Câu, Ngữ Pháp & Dựng Đoạn Từ Khung Xương (15 Phút)
*Mục tiêu: Sửa trực tiếp lỗi "không build được hoàn toàn 1 câu & 1 đoạn trong đầu" — thay thế `2B` hội thoại tuyến tính và `2C` rẽ nhánh cứng trên web từ **Week 30 Day 5** và **Week 31+**.*

- **Bài 2A — Ghép lõi & Ngữ pháp thực chiến · Sentence Builder (6 phút | 3 mục):**
  - Cho sẵn **1 lõi `S–V–O` ngắn** + **1 cấu trúc ngữ pháp/cầu nối mục tiêu** (`due to`, `before + present simple`, `even though`, `as long as`, `instead of + V-ing`...).
  - Tự mở rộng thành **1–2 câu hoàn chỉnh rõ nhân–quả** (10–18 từ, chia nhịp `/`), không dùng buzzword.
- **Bài 2B — Linearthinking: Bóc Xương → Dựng Lại Đoạn (9 phút | 1 đoạn 4 câu):**
  - **Bước 1 (2p — `<details>` gập lại sau khi đọc):** Đọc 1 đoạn B2 tự nhiên 4 câu chia `/` đã bóc sẵn `S–V–O` và sơ đồ nối.
  - **Bước 2 (4p — Dựng lại):** Che đoạn mẫu, chỉ nhìn **4 khung xương từ khóa + cầu nối** (`[Status] → [Reason] → [Action] → [Next]`) để tự gõ/nói lại 4 câu ngắn (chấm câu để xả RAM).
  - **Bước 3 (3p — Đổi bối cảnh / Swap Context):** Giữ nguyên đúng 4 khung ngữ pháp đó, đổi sang 1 tình huống đời thường/công việc mới của bạn.

---

### 🔴 Cấp 3 — KHÓ: Trả Lời Chuyên Sâu & Thảo Luận Phản Biện Với Gemini (20 Phút)
*Mục tiêu: Trả lời câu hỏi khó thành **đoạn mạch lạc 4–6 câu** và giữ phong độ khi **giao tiếp / thảo luận kỹ thuật trực tiếp** dưới áp lực hỏi xoáy.*

- **Bài 3A — Trả lời câu hỏi khó theo Linearthinking (8 phút | 1 câu hỏi mở 4–6 câu):**
  - Xoay vòng trong tuần giữa **câu hỏi thảo luận kỹ thuật** *(chọn kiến trúc, cân đối chi phí vs. tốc độ, giải trình sự cố, từ chối/đẩy lùi scope)* và **câu hỏi tình huống đời thường sâu** *(quyết định cá nhân, cân bằng công việc–tập luyện, giải quyết bất đồng)*.
  - **Nhiệm vụ:** Gõ câu trả lời **4–6 câu** *(hoặc ghi âm 60–90s nếu ở nhà)* theo đúng trục **Linearthinking** (`1. Trả lời thẳng ➔ 2. Lý do / Trade-off ➔ 3. Ví dụ thực tế ➔ 4. Đề xuất bước tiếp theo`), lồng tự nhiên **2–3 cụm Must-Use** từ Cấp 1–2.
   - **Tạo prompt chấm bài:** xem trước và sao chép câu hỏi + bài gõ sang Gemini web / IDE. Yêu cầu 3 ý gọn: *(1) Mạch logic, (2) Lỗi ngữ pháp/Vietlish, (3) Một bản Plain English B2 có `/`*. Không tự gửi API hoặc xóa ô đang viết.

- **Bài 3B — Đấu tập Rẽ nhánh với AI ngoài (12 phút | 6–8 lượt, 100% English):**
  - **1 phiên rẽ nhánh duy nhất trên AI ngoài** (Gemini web / ChatGPT / Claude / IDE) — không bị giới hạn bởi model nhỏ trên web.
  - **Cấu trúc prompt 4 trụ cột:** AI đóng vai đối tác tự bẻ nhánh & tung Twist theo lựa chọn thật của bạn, mỗi lượt kèm **`🧭 Idea Map (3 hooks)`** + **`🔗 Connector / Grammar cue`** (không lộ đáp án), phản hồi 4 dòng (**`Fix`** + **`Sentence & Grammar Tip (VI)`** + **`Natural B2 Upgrade`** chia `/` không buzzword + **`Quick Retry`** khi cần), và chốt phiên bằng bảng ≤3 lỗi 5 cột + 3–4 B2 upgrades sẵn sàng lưu D1.

---

### 📝 Chốt Buổi — Trích Xuất Lỗi & Nuôi Tuần Sau (5 Phút)
*Mục tiêu: Biến mọi lỗi vấp trong buổi (đặc biệt ở Cấp 2 & Cấp 3) thành **dữ liệu có cấu trúc** để nuôi cả **🟢 Cấp 1 ngày mai** lẫn **giáo án tuần tiếp theo (`Week N+1`)**.*

- **Nguồn trích xuất ngay trong buổi:**
  1. Các thẻ bạn bấm `🐢 Chậm` ở **Cấp 1B**.
  2. Các lỗi ngữ pháp/từ vựng từ dòng `Fix:` của Gemini ở **Cấp 3A** (viết đoạn ngắn) và **Cấp 3B** (đấu tập chat).
- **2 cách trích xuất nhanh:**
   - **Xuất để chấm ngoài app:** nút **📤 Xuất bài để chấm & tổng hợp 2–3 lỗi** tạo gói Markdown cùng hướng dẫn chấm theo từng mục và điểm /10 cho phần thực sự đã nộp. Chỉ gợi ý tối đa 3 lỗi thật; mục trống ghi **Not submitted**, không giả là câu sai. Không suy ra phát âm hoặc tốc độ nói từ bài gõ; ví dụ mẫu và câu sai có chủ đích không phải bài làm của bạn.
   - **Nhập nhanh thủ công:** kiểm tra phản hồi rồi dùng form đủ **5 trường** để lưu lên D1 (`learning_progress`). Không tự nhập kết quả AI hoặc đánh dấu lỗi Cleared.
- **Định dạng mỗi lỗi trích xuất (5 trường):**
  `| Câu đã viết/nói (❌) | Cách sửa chuẩn (✅) | Nhóm lỗi (E1–E4 / that / Vietlish) | Cụm cần tái luyện | Mức độ (🔁 Lặp / 🆕 Mới) |`

---

## 4. Vòng Lặp Trích Xuất Lỗi ➔ Nội Dung Tuần Tiếp Theo (`Week N ➔ Week N+1`)

```mermaid
flowchart LR
    A["Trong tuần N (Day 1–5)<br/>Trích xuất 2–3 lỗi/ngày<br/>+ Thẻ 🐢 Chậm"] --> B["Cuối tuần: Xuất weekly-source.md<br/>(Tự gom & xếp hạng Top lỗi lặp)"]
    B --> C["Cập nhật error-log.md<br/>(Đánh dấu 🔴 Active / 🟢 Resolved)"]
    B --> D["Sinh bài Tuần N+1"]
    D --> E["• Cấp 1A–1B: Bẫy diệt lỗi lặp<br/>• Cấp 2A: Đổi câu tránh Vietlish<br/>• Cấp 3B: Prompt Gemini soi đúng lỗi đó"]
```

- **Tự động gom khi bấm `📦 Xuất dữ liệu tuần`:** File `weekly-source.md` sẽ có riêng mục **Bảng tổng hợp lỗi tuần N** (đếm số lần lặp theo từng nhóm `E1–E4 / Vietlish` + liệt kê nguyên văn các câu sai/sửa + danh sách cụm `🐢 Chậm`).
- **Đổ thẳng vào nội dung Tuần `N+1`:**
  1. **2 nhóm lỗi lặp nhiều nhất** trở thành `Target Error-Log Focus` của cả tuần `N+1`.
  2. **Các cụm/cấu trúc hay sai hoặc `🐢 Chậm`** được ưu tiên đưa vào **🟢 Cấp 1B** và **🟡 Cấp 2A** của tuần `N+1` (bối cảnh mới, không chép lại câu cũ).
  3. **Prompt Gemini ở 🔴 Cấp 3B** tự động nhúng quy tắc nhắc Gemini ưu tiên bắt đúng 2 nhóm lỗi đó trong dòng `1. Fix:`.

---

## 5. Phân Bổ Theo Tuần (Day 1 → Day 6)

| Ngày | Trọng tâm Output (50 phút) | Nguồn ưu tiên |
|---|---|---|
| **Day 1 – Day 5** *(T2 – T6)* | Đủ 3 cấp độ **🟢 Dễ (10p) → 🟡 Trung bình (15p) → 🔴 Khó (20p) + 📝 Chốt lỗi (5p)** | Chia đều transcript tuần trước + thẻ FSRS đang ôn; Bài 3B luôn ôn chéo cụm của ngày hôm trước (`Day D-1`). |
| **Day 6** *(T7 — Tùy chọn ~30p)* | **Wrap-up & Stress Test:** Chỉ ôn các thẻ bị đánh dấu `🐢 Chậm` trong tuần + 1 lượt **🔴 Cấp 3B** tổng hợp (chốt cụm Day 5 + lỗi lặp cả tuần). | Dữ liệu tích lũy từ Day 1–5. |

---

## 6. Mẫu Hình Hài 1 File Bài Học (`.md` Template)

```markdown
# 🎯 Week <N> — Day <D>: <Chủ Đề Ngắn Gọn> (Output 50m · Text/Chat-First)

> **Nguồn bài:** Transcript tuần trước (`<Tên đoạn hội thoại>`) + Thẻ FSRS đang ôn + Lỗi `E1, E3`
> **Cụm mục tiêu hôm nay (5–6 cụm):** `phrase 1`, `phrase 2`, `phrase 3`, `phrase 4`, `phrase 5`
> **Cụm ôn chéo 24h (từ Day D-1 cho Cấp 3B):** `prev 1`, `prev 2`, `prev 3`
> **Chế độ:** ⌨️ Gõ/Chat tại công ty *(🎙️ Nói/Ghi âm tùy chọn)* | **Thời lượng:** 50 phút (`10 + 15 + 20 + 5`)

---

## 🟢 Cấp 1 — Dễ: Sửa Lỗi & Trả Lời Câu Hỏi Ngắn (10 Mins)

### 1A. Sửa lỗi chủ đích (3 Mins)
<!-- 2–3 lỗi từ hôm qua / error-log -> Gõ 2–3 câu mới (đời thường + kỹ thuật) -->

### 1B. Trả lời câu hỏi ngắn & Phản xạ 1 câu (7 Mins | 6–8 thẻ)
<!-- 50% đời thường + 50% kỹ thuật cơ bản (trả lời thẳng 1 câu 10–18 từ) + <details> đáp án -->

---

## 🟡 Cấp 2 — Trung Bình: Trả Lời 2–3 Câu & Hội Thoại Tình Huống (15 Mins)

### 2A. Trả lời câu hỏi mở rộng & Đổi sắc thái (6 Mins | 3–4 câu hỏi)
<!-- Trả lời 2–3 câu (Direct Answer + Lý do/Chi tiết) + chuyển đổi B2 kỹ thuật ↔ B1 đời thường -->

### 2B. Hội thoại tình huống theo từ khóa (9 Mins | 5–6 lượt)
<!-- Hội thoại đời thường (Day 1,3,5) hoặc thảo luận kỹ thuật (Day 2,4): Partner (EN) ↔ YOU ([từ khóa EN]) -->

---

## 🔴 Cấp 3 — Khó: Trả Lời Chuyên Sâu & Thảo Luận Phản Biện Gemini (20 Mins)

### 3A. Trả lời câu hỏi khó theo Linearthinking (8 Mins | 4–6 câu · Tùy chọn nói 60–90s)
<!-- Câu hỏi thảo luận kỹ thuật hoặc đời thường khó + 2–3 cụm Must-Use + khung 4 bước + Prompt chấm bài Gemini -->

### 3B. Đấu tập giao tiếp & thảo luận trực tiếp với Gemini Chat (12 Mins | 6–8 lượt · Ôn chéo Day D-1)
<!-- Đời thường (Day 1,3,5) / Thảo luận kỹ thuật (Day 2,4) 100% EN + Prompt 2-line review (Chat hoặc Gemini Live) -->

---

## 📝 Chốt Buổi: Trích Xuất Lỗi Nuôi Ngày Mai & Tuần Sau (5 Mins)
<!-- Nút "🔍 Trích xuất lỗi từ Cấp 3" hoặc Form nhập nhanh: ❌ Câu lỗi | ✅ Cách sửa | Nhóm (E1–E4/Vietlish) | Cụm cần tái luyện -->
```

---

## 7. Quyết Định Áp Dụng Từ Week 30

1. Giữ **10 + 15 + 20 + 5 = 50 phút**. Input và FSRS không chen vào thời gian Output.
2. Gõ trực tiếp ở 1A/2A/3A và hội thoại, tự lưu theo tài khoản; xuất bài + câu trả lời theo đúng mục để chấm ở Gemini web / IDE. Bản xuất lấy cả thẻ phản xạ đã chuyển qua và giữ nguyên câu gõ, không chỉ ô đang hiển thị. Phiên chat ngoài là dữ liệu tùy chọn, tự lưu theo tài khoản tối đa 16.000 ký tự; không có thì ghi rõ thiếu.
3. Form lỗi có đủ **5 trường**; Gemini chỉ gợi ý, bạn xác nhận rồi lưu. Xuất tuần có số dòng ghi nhận theo nhóm và danh sách thẻ Chậm.
4. Tuần 30 bắt đầu **2026-12-28**; lịch tự chuyển tuần theo ngày Việt Nam. Có bộ chọn tuần để đọc trước tuần 31–33.
5. Bài soạn trước được xây từ nguồn hiện có + bổ sung có gắn nhãn; cuối tuần vẫn cần **xuất nguồn thật → điều chỉnh đề cương → tái tạo giáo án**, không bịa transcript hoặc kết quả học tương lai.
6. Tham khảo [bài đầu hôm nay](../week-30/practice/day1-ai-practice.md), [tổng quan tuần 30](../week-30/practice/practice-overview.md). Tiến độ mẫu cũ được giữ riêng; mẫu mới không đánh dấu hoàn thành dựa vào các block cũ.
7. Tab Chat của app mặc định **prompt-only**: Enter hoặc **Xuất prompt** chỉ mở bản xem trước để sao chép/tải, không xóa nháp hay gọi AI. Muốn gọi Chat API phải bật **Gọi API trực tiếp cho Chat (tốn token)**; tải lại trang tự tắt lựa chọn này. Phân tích transcript/thẻ và audio API là các chức năng riêng, không bị tắt.
8. Chấm bài API là endpoint riêng, chỉ Free → Groq. Kiểm tra đúng ID bài đã nộp, điểm 0–10 và câu lỗi có trong nguồn. Không gọi model cho bài trống, không đọc/ghi D1 hoặc FSRS trong handler chấm; gợi ý AI chỉ được lưu sau khi người học tự kiểm tra.
