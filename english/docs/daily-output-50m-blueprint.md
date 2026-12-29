# 🎯 Sườn Bài Học Output Hằng Ngày — 50 Phút (3 Cấp Độ: Dễ → Trung Bình → Khó)

> **Trạng thái:** 🟢 Đã triển khai mã và giáo án từ **Week 30 · T2 28/12/2026**: giáo án tuần 30–33, giao diện 4 bước 10/15/20/5, ô gõ tự lưu, form lỗi 5 trường, lưu cụm Chậm và tổng hợp khi xuất tuần. Phát hành qua **GitHub `main` → CI/CD → Cloudflare**.
> **Luồng chấm trong mã hiện tại:** **📤 Xuất bài + câu trả lời** gom nguyên bài học, các ô đã gõ, mọi thẻ phản xạ (kể cả thẻ không đang hiển thị), hội thoại theo cue, cụm Chậm và sổ lỗi. Xem trước → sao chép hoặc tải `.md` → dán vào **Gemini web / IDE** để chấm và tổng hợp lỗi; **không gọi API AI của app**. Phản hồi ngoài app cần bạn kiểm tra và lưu thủ công. Tuần 31–33 vẫn là bài soạn trước, chờ nguồn thật cuối tuần.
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
| **🟡 Cấp 2 — TRUNG BÌNH**<br>*(Mở rộng 2–3 câu & Hội thoại)* | **15 phút** | Gõ trả lời 2–3 câu + Gõ chat theo từ khóa | Nói theo từ khóa | Trả lời **câu hỏi có giải thích/so sánh (2–3 câu)** + ghép nhiều cụm vào **hội thoại đời thường / thảo luận kỹ thuật**. |
| **🔴 Cấp 3 — KHÓ**<br>*(Trả lời chuyên sâu & Phản biện)* | **20 phút** | Gõ trả lời 4–6 câu + **Chat với Gemini** | Ghi âm 60–90s + **Gemini Live** | Trả lời **câu hỏi mở khó (Linearthinking 4–6 câu)** + đấu tập **thảo luận kỹ thuật / đời thường không kịch bản** khi bị hỏi xoáy. |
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

### 🟡 Cấp 2 — TRUNG BÌNH: Trả Lời 2–3 Câu & Hội Thoại Tình Huống (15 Phút)
*Mục tiêu: Mở rộng câu trả lời thành **2–3 câu có lý do/ví dụ**, chuyển đổi sắc thái mượt và đối thoại tự nhiên không dịch từng chữ.*

- **Bài 2A — Tập trả lời câu hỏi cấp Trung bình (6 phút | 3–4 câu hỏi):**
  - Các câu hỏi **đời thường** và **thảo luận kỹ thuật** đòi hỏi **2–3 câu** theo mạch `Trả lời thẳng ➔ Lý do / Chi tiết ngắn` *(ví dụ: "Why did the job fail last night?", "Why did you pick option A over B?", "Why did you pass on that offer?")*.
  - Kết hợp yêu cầu dùng cụm **B2 đang ôn** và biết **hạ xuống cách nói B1 đời thường** (Register Shift) khi đối phương cần giải thích đơn giản.
- **Bài 2B — Hội thoại tình huống theo từ khóa / Keyword-Cue Chat (9 phút | 5–6 lượt):**
  - Lấy cảm hứng từ **transcript tuần trước**, xoay vòng giữa **tình huống đời thường** (Day 1, 3, 5) và **thảo luận kỹ thuật ngắn** (Day 2, 4).
  - Hiển thị dạng **bong bóng chat 2 chiều**: lượt đối tác bằng tiếng Anh đầy đủ; lượt của bạn chỉ hiện **3–5 từ khóa tiếng Anh** (tuyệt đối không có câu tiếng Việt đầy đủ) để bạn tự gõ thành lượt trả lời tự nhiên.
- **Bài 2C — Hội thoại rẽ nhánh (Branching Scenario — 2 tầng trong `.md` + Tầng 3 bàn giao Gemini Chat):**
  - Mở đầu bằng 1 lời thoại tình huống → bạn chọn **Nhánh A / B / C** (chỉ hiện ý định giao tiếp, không hiện sẵn câu mẫu) → tự gõ Lượt 1 theo từ khóa → đối tác phản ứng theo đúng nhánh vừa chọn → gõ Lượt 2 xử lý diễn biến mới.
  - Cuối nhánh có 2 nút song song: **`🔥 Đi tiếp nhánh này với Gemini Chat`** (truyền toàn bộ lịch sử nhánh + cụm Must-Use + biến cố Twist vào Chat trên web) và **`📋 Copy prompt (Gemini web miễn phí)`** + nút **`🔄 Thử rẽ nhánh khác`**.

---

### 🔴 Cấp 3 — KHÓ: Trả Lời Chuyên Sâu & Thảo Luận Phản Biện Với Gemini (20 Phút)
*Mục tiêu: Trả lời câu hỏi khó thành **đoạn mạch lạc 4–6 câu** và giữ phong độ khi **giao tiếp / thảo luận kỹ thuật trực tiếp** dưới áp lực hỏi xoáy.*

- **Bài 3A — Trả lời câu hỏi khó theo Linearthinking (8 phút | 1 câu hỏi mở 4–6 câu):**
  - Xoay vòng trong tuần giữa **câu hỏi thảo luận kỹ thuật** *(chọn kiến trúc, cân đối chi phí vs. tốc độ, giải trình sự cố, từ chối/đẩy lùi scope)* và **câu hỏi tình huống đời thường sâu** *(quyết định cá nhân, cân bằng công việc–tập luyện, giải quyết bất đồng)*.
  - **Nhiệm vụ:** Gõ câu trả lời **4–6 câu** *(hoặc ghi âm 60–90s nếu ở nhà)* theo đúng trục **Linearthinking** (`1. Trả lời thẳng ➔ 2. Lý do / Trade-off ➔ 3. Ví dụ thực tế ➔ 4. Đề xuất bước tiếp theo`), lồng tự nhiên **2–3 cụm Must-Use** từ Cấp 1–2.
   - **Tạo prompt chấm bài:** xem trước và sao chép câu hỏi + bài gõ sang Gemini web / IDE. Yêu cầu 3 ý gọn: *(1) Mạch logic, (2) Lỗi ngữ pháp/Vietlish, (3) Một bản Plain English B2 có `/`*. Không tự gửi API hoặc xóa ô đang viết.

- **Bài 3B — Đấu tập giao tiếp & thảo luận trực tiếp với Gemini Chat (12 phút | 6–8 lượt, 100% English):**
  - **Ôn chéo 24 giờ (`Day D-1 ➔ Day D`):** Kịch bản tập trung ép bạn dùng lại **3–4 cụm của ngày hôm qua** (đã qua 1 đêm ngủ).
  - **Chủ đề xoay vòng trong tuần:**
    - *Day 1, 3, 5:* **Giao tiếp đời thường thực tế** (xử lý sự cố dịch vụ, thương lượng lịch hẹn, trao đổi tự nhiên với đồng nghiệp/bạn bè).
    - *Day 2, 4:* **Thảo luận kỹ thuật chuyên sâu** (review thiết kế pipeline/schema, giải thích root cause cho PM/Tech Lead, bảo vệ phương án trước câu hỏi vặn ngược *"What if...?"*, *"Why not option B?"*).
   - **Cách chạy mặc định:** bấm **📋 Prompt hội thoại · Gemini web / IDE**, sao chép và chat ở dịch vụ ngoài app. Có thể dán lại phiên chat vào ô cuối buổi để xuất kèm bài làm. **Gemini Live** vẫn là tùy chọn rõ ràng và dùng API.
  - **Luật phản hồi 2 dòng sau mỗi lượt:**
    1. `Fix:` Sửa đúng 1–2 lỗi trọng tâm (hoặc ghi `"Natural!"`).
    2. `Native upgrade:` 1 cách diễn đạt ngắn, tự nhiên hơn (có `/` để đọc thầm lấy nhịp).
    → Sau đó Gemini đặt ngay câu hỏi/phản hồi tiếp theo.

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
