# 📚 English Learning Platform Blueprint (Trích Xuất Toàn Bộ Tính Năng Tiếng Anh Cho Repo Của Bum)

> **Mục đích tài liệu**: Tài liệu đặc tả đầy đủ phương pháp học, 7 nhóm tính năng web app, kiến trúc Cloudflare Workers/D1/R2, API endpoints, và danh sách file cần trích xuất từ repo `thangvo-miscellaneous` *(đã tách bỏ hoàn toàn phần Chạy bộ / Running)* để mang sang dựng nhanh một hệ thống học Tiếng Anh riêng cho **Bum**.

---

## 1. Triết Lý & Phương Pháp Học Cốt Lõi (Pedagogy)

Hệ thống được thiết kế xoay quanh **4 nguyên tắc nền tảng** (định nghĩa trong `english/AGENTS.md` và `.antigravity/workflows/`):

1. **Plain English & Functional Self-Explanation**: Ưu tiên nói **rõ ràng, đơn giản, trực diện** thay vì cố dùng từ vựng hàn lâm hoặc ngữ pháp rườm rà. Câu mẫu ngắn gọn (12–18 từ), nói hết trong một hơi thở.
2. **Linearthinking (Tư duy tuyến tính)**: Loại bỏ thói quen dịch từng từ tiếng Việt. Luôn dựng trục xương sống `S – V – O` trước, nối ý theo mạch nhân quả thẳng (`Cause ➔ Problem ➔ Solution` / `O-R-E-O`: Opinion → Reason → Example → Outcome).
3. **Sound-Block Chunking (Ngắt nhịp theo cụm âm `/`)**: Chia câu thành các cụm 2–5 từ dễ đọc theo hơi thở *(VD: `"Long-story-short, / the-bus-was-delayed / due-to-heavy-rain."`)* để hình thành phản xạ nói theo cụm.
4. **Deep Topic Repetition (Lặp sâu 1 chủ đề / tuần)**: Khóa **1 chủ đề thực tế duy nhất xuyên suốt 6 ngày** (`Day 1` → `Day 6`), tái sử dụng cụm từ ngày trước sang ngày sau, kết thúc bằng bài tự ghi âm 2 phút cuối tuần trước khi sang chủ đề mới.
5. **Quy tắc Chat cho AI Agent** (`AGENTS.md`):
   - **Spontaneous Natural Translation**: Khi người học nhắn tiếng Việt, AI luôn tự động gợi ý câu diễn đạt tiếng Anh tự nhiên tương đương.
   - **Proactive Naturalness Check**: Khi người học gõ câu tiếng Anh, AI luôn kiểm tra độ tự nhiên và đề xuất 1–2 cách nói bản xứ gọn hơn.

---

## 2. Toàn Bộ 7 Module Tính Năng Tiếng Anh Trên Web App

### Module 1: 📖 Thư Viện Markdown & Bài Luyện Hằng Ngày (`reader.js`, `practice.js`)
- **Trình đọc Markdown chuyên dụng**: Sidebar phân nhóm theo tuần (`Week N`), tìm kiếm nhanh (`/`), tự động tạo Mục lục (TOC), chỉnh cỡ chữ / Auto-fit màn hình điện thoại, theo dõi bài đã học (`doc:<path>`).
- **Daily Practice 2.0 (6 ngày/tuần — tương tác hoàn toàn từ file `day1..5-ai-practice.md` & `day6-ai-wrapup.md`)**:
  - Thanh lịch tuần (`Thứ 2` – `Thứ 7`) + đồng hồ đếm ngược cho từng Block.
  - **Block 1 — Error Warm-up (2p)**: Tự động kéo danh sách lỗi ghi ở cuối buổi hôm trước lên đầu buổi hôm nay + checkbox sửa lỗi.
  - **Block 2 — Active Reflex (15p)** tự động chia thành 4 sub-tab:
    1. `Target Bank`: Thẻ cụm từ mục tiêu kèm nút nghe phát âm **🔊 TTS**.
    2. `⚡ Phản xạ 3s`: Flashcard từng câu một có thanh đếm ngược 3 giây, **ô nhập câu trả lời + nút 🎙️ ghi âm Voice-to-Text + nút 🤖 Chấm AI**, tự đánh giá `⚡ Nhanh / 🐢 Chậm`.
    3. `💬 Hội thoại`: Giao diện bong bóng chat 2 vai, lượt của người học có **ô nhập + nút 🎙️**, mở gợi ý từng lượt và nút **🤖 Chấm cả hội thoại với Gemini**.
    4. `🎙️ Roleplay AI`: Mở trực tiếp khung **Chat với Gemini** hoặc **Nói với Gemini Live** kèm prompt đóng vai cài sẵn.
  - **Block 3 — Plain English Switching (10p)**: Tập đổi câu phức tạp/B2 sang B1 đơn giản — mỗi dòng có **ô nhập + nút 🎙️ + nút 🤖 Chấm AI** và mở đáp án + TTS.
  - **Block 4 — O-R-E-O Speaking (15p)**: Chip **Must-Use** bấm tick khi nói trúng + **máy ghi âm 60–90s** tích hợp sẵn (tự tô xanh khi vào khung 60–90s, nghe lại ngay tại chỗ) + nút đấu phản xạ với Gemini.
  - **Block 5 — Quick Error Log (3p)**: Form thêm lỗi nhanh (`❌ Câu đã nói → ✅ Cách sửa [Tag lỗi]`), tự lưu D1 để nhắc lại ở Block 1 ngày hôm sau.
  - **Nút `📦 Xuất dữ liệu tuần` (`weekly-source.md`)**: Tự gom toàn bộ transcript đã phân tích, thẻ FSRS mới/hay quên và lỗi Block 5 trong 10 ngày gần nhất ra 1 file Markdown để sinh giáo án tuần sau.

### Module 2: 🎧 Luyện Nghe & Lịch Nghe Chép Hằng Ngày (`dictation.js`)
- **Bảng `📋 Lịch nghe hôm nay` (4 Chép + 4 Nghe lại)**:
  - Tự động xếp danh sách bài nghe theo vòng lặp **2 bài mới/ngày** (`2 Chép mới` + `2 Chép lại` + `4 Nghe lại không nhìn chữ`), đồng bộ tiến độ lên Cloudflare D1 (`toeic:schedule`).
  - Nút **`✅ Xong hôm nay (+2)`** để chuyển sang bộ bài tiếp theo & cộng **🔥 Daily Streak**, kèm dropdown chọn nhanh mốc bài và nút lùi hoàn tác.
  - *(Gợi ý cho Bum: Có thể thay hàm `buildToeicFreeList()` bằng danh sách bài nghe IELTS / DailyDictation Short Stories / Cambridge / YouTube phù hợp trình độ của Bum).*
- **Khung DailyDictation + Sổ Nghe Sai**:
  - Nhúng trực tiếp DailyDictation (hoặc mở tab riêng) cạnh **Sổ nghe sai**.
  - Thuật toán căn dòng LCS (`compareDictation`) tự báo chính xác **từ nghe thiếu** / **từ nghe dư**.
  - Bôi đen cụm bất kỳ để lưu ngay vào kho từ vựng FSRS + nút **Hỏi Gemini** giải thích vì sao nghe nhầm (nối âm, nuốt âm, giảm âm).

### Module 3: 📝 Tab Riêng `Transcript & Audio` (`transcript.js`, `transcript-lesson.js`)
- **Kho lưu hiển thị trực tiếp, chia 2 nguồn rõ ràng**:
  - **`🎯 Bài đang học (TOEIC / Giáo trình chính)`**: Tự động nhận diện và **ghim các bài thuộc lịch hôm nay lên đầu** với badge **`⭐ Hôm nay`**, kèm 4 nút tick tiến độ **`[C1][C2][N1][N2]`** lưu D1.
  - **`🎙️ Nguồn khác (YouTube / Podcast / Truyện)`**: Lưu các đoạn video/podcast dài (hỗ trợ tối đa **3.000 từ/bài**, tự chia batch gửi Gemini).
  - Bộ lọc nhanh: `Tất cả`, `🎵 Chỉ có Audio`, ô tìm kiếm, và nút đổi phân loại 1 chạm trên từng dòng bài.
- **Phân tích Transcript bằng Gemini & Lưu Cache D1**:
  - Trả về 2 cột so sánh **Bản gốc** ↔ **Plain English (A2–B1)**, tự bôi đậm từ vựng/thành ngữ **B2 / C1 / C2 / Idiom** (bấm vào xem nghĩa tiếng Việt, cách nói đơn giản, ví dụ và lưu 1 chạm vào FSRS).
  - Sinh sẵn **`🧱 Chunked Transcript`** (ngắt nhịp `/`), cụm từ tái sử dụng và câu hỏi mở rộng.
  - Toàn bộ kết quả phân tích lưu vĩnh viễn vào D1 (`transcript_parts`) — mở lại không bao giờ tốn lại lượt gọi Gemini.
- **Trình phát Audio chuyên sâu (Cloudflare R2 · Retention 90 ngày)**:
  - Upload MP3/M4A/WAV tùy chọn (tối đa 15 MB/file), tự động dọn file quá 90 ngày bằng Cron Trigger + R2 Lifecycle Rule.
  - **Phát 1 chạm (`▶`)** ngay từ danh sách mà không cần mở chi tiết bài.
  - **Chế độ `▶ Phát nối tiếp (Playlist)`**: Tự động phát lần lượt tất cả audio đang lọc (kèm nút `⏭ Bài tiếp`).
  - Đầy đủ điều khiển: `−5s / +5s`, **A–B Loop** (lặp 1 đoạn khó), tốc độ `0.85× / 1.0× / 1.15×`, lặp `1 / 2 / 3 / 5 / ∞`, thanh âm lượng, phím tắt `Alt+Space / Alt+←/→`.
- **🙈 Chế độ Nghe Mù (`Ẩn chữ`) + 🎬 Kể Lại Câu Chuyện (Storytelling 3–4 câu)**:
  - Bật `Ẩn chữ` để làm mờ phần transcript khi nghe lại không nhìn chữ.
  - Hộp **🎬 Kể lại câu chuyện** ngay dưới mỗi phần: khung 4 cảnh (`Ai/Ở đâu ➔ Vấn đề ➔ Cách chốt ➔ Cảm nhận`), ô nhập + **🎙️ ghi âm Gemini Audio**, nút **🤖 Chấm bài kể** và nút **✨ AI tạo bài kể mẫu**.

### Module 4: 🃏 Kho Từ Vựng & Ôn Tập Ngắt Quãng FSRS (`study-ui.js`, `study.js`, `study-notes.js`)
- **Thuật toán `ts-fsrs` (Spaced Repetition, mục tiêu nhớ 90%)**: Tự động tính ngày ôn lại tối ưu cho từng thẻ, lưu lịch sử review vào D1 (`study_reviews`).
- **Tạo thẻ 1 chạm từ mọi nơi trên web**: Bôi đen từ/cụm tiếng Anh bất kỳ trong Thư viện, Sổ nghe sai hoặc Transcript ➔ bấm `＋ Lưu cụm đã chọn` ➔ **Gemini tự phân tích** ra đầy đủ 13 trường: `meaning`, `plain`, `pattern`, `level`, `ipa`, `collocations`, `alternatives`, `skeleton`, `chunked`, `example`, `rewrite`, `mistake`, `prompt`.
- **Đa dạng kiểu bài ôn tập theo độ thuộc (`stage 0 → 4`)**:
  - Thẻ mới: Gợi nhớ nghĩa / Plain English.
  - Đã quen: Điền cụm vào câu, sửa câu sai (`mistake`), viết lại câu (`rewrite`), trả lời câu hỏi ngắn (`prompt`).

### Module 5: 🎙️ Luyện Nói, Chấm Phát Âm Azure AI Speech & Gemini Live (`speaking.js`, `worker.js`)
- **🎯 Luyện phát âm theo đoạn văn tự nhập (Azure AI Speech — gói `Free F0`: 5 giờ audio/tháng miễn phí)**:
  - Dán 1–4 câu tiếng Anh bất kỳ (tối đa 1.500 ký tự).
  - Bộ mã hóa ngay trên trình duyệt (`encodeBlobToWav16k`) tự chuyển mọi file ghi âm (Chrome, Edge, Android, iPhone Safari) thành chuẩn **16 kHz 16-bit Mono PCM WAV** gửi Azure Speech REST API.
  - Chấm **5 điểm chi tiết (0–100)**: **Tổng điểm (Overall)** · **Chính xác (Accuracy)** · **Trôi chảy (Fluency)** · **Ngữ điệu (Prosody)** · **Đầy đủ (Completeness)**.
  - **Bản đồ màu từng từ (`🟢 ≥80 · 🟡 60–79 · 🔴 <60 / thiếu`)**: Bấm vào bất kỳ từ nào để xem điểm chi tiết từng **âm vị (`/phoneme/`)** và nghe phát âm chậm của từ đó.
  - Tự lọc danh sách từ/âm yếu + nút **🤖 Hỏi Gemini cách sửa âm** (chỉ cách đặt lưỡi/môi bằng tiếng Việt).
- **🔊 6 Giọng Đọc Mẫu Chuẩn Bản Xứ (Azure Neural TTS — miễn phí 500.000 ký tự/tháng cùng 1 key `Free F0`)**:
  - Chọn 6 giọng Neural: 🇺🇸 US (`Jenny`, `Guy`, `Aria`), 🇬🇧 UK (`Sonia`, `Ryan`), 🇦🇺 AU (`Natasha`) + 3 tốc độ (`0.85× / 1.0× / 1.1×`).
  - **Trình phát so sánh song song**: đặt thanh audio **🎧 Giọng chuẩn Azure Neural** ngay cạnh **🎙️ Bản bạn tự đọc** để tự nghe đối chiếu.
- **🗣️ Hội thoại giọng nói trực tiếp (`gemini-3.8-live` WebSocket)** + **Xưởng Luyện Nói 60p/ngày** (`workplace-speaking.json`).

### Module 6: ✨ Gemini AI Coach & Ghi Âm Voice-to-Text Toàn App (`gemini.js`, `practice.js`)
- **Multi-turn Gemini Chat (SSE Streaming)**: Chọn nhanh vai trò Coach + model (`gemini-3.1-flash-lite` / `gemini-3.8-flash`), tự đính kèm ngữ cảnh bài học hiện tại.
- **Nút `🎙️` Ghi Âm + Gemini Audio STT (`POST /api/transcribe`)**:
  - Thay thế hoàn toàn Web Speech API (không bị ngắt khi ngập ngừng suy nghĩ, hỗ trợ cả tiếng Anh và tiếng Việt, giữ nguyên lỗi ngữ pháp thật để AI Coach chấm chính xác).
  - Dùng chung ở khắp web app: **Daily Practice**, **Transcript Storytelling**, **Luyện nói** và **Gemini Chat**.

### Module 7: 🍅 Pomodoro, 🔥 Daily Streak, ✍️ Soạn Bài & Đồng Bộ D1 (`pomodoro.js`, `sync.js`, `learning.js`)
- **Đồng hồ Pomodoro toàn trang**: Nút `🍅 25:00` luôn nổi trên thanh topbar & tiêu đề tab trình duyệt; 3 chế độ (Tập trung `15/25/30/45p`, Nghỉ ngắn `5p`, Nghỉ dài `15p`), 4 nhãn phiên học, âm báo nhẹ Web Audio API, tự lưu qua reload.
- **🔥 Daily Streak**: Tự động điểm danh chuỗi ngày học liên tiếp khi hoàn thành Pomodoro, Daily Practice, Lịch Nghe, Luyện Phát Âm hoặc Storytelling.
- **✍️ Trình soạn thảo Markdown trực tiếp**: Tạo/sửa bài học ngay trên web, lưu đè vào bảng `edits` trong D1.
- **☁️ Đồng bộ Cloud & Sao lưu cá nhân**: `learningStore` tự động gom hàng đợi offline (queue) đồng bộ hai chiều lên Cloudflare D1 + nút xuất bản sao JSON đầy đủ.

---

## 3. Kiến Trúc Kỹ Thuật & Danh Sách File Cần Trích Xuất

### Stack Công Nghệ
- **Frontend**: Vanilla HTML + CSS (biến CSS hỗ trợ Light/Dark mode + Responsive Mobile) + ES Modules JS (không cần React/Next.js, build cực nhanh ~200ms).
- **Build & Deploy**: Vite 8 + `@cloudflare/vite-plugin` (`cf build` / `cf deploy`) trên **Cloudflare Workers**.
- **Lưu trữ**: **Cloudflare D1** (SQLite serverless) + **Cloudflare R2** (lưu file audio MP3, miễn phí 10 GB/tháng).
- **AI & Speech APIs**:
  - **Google Gemini API** (`@google/genai`): Chat, phân tích Transcript, tạo thẻ FSRS, Gemini Live Voice, Gemini Audio STT (`/api/transcribe`).
  - **Azure AI Speech (`Free F0`)**: Chấm phát âm từng âm vị (`/api/pronunciation`) + 6 giọng Neural TTS (`/api/tts`).

### Danh Sách File Cần Copy Sang Repo Của Bum *(Chỉ Giữ Phần Tiếng Anh)*

| Nhóm | File nguồn trong repo này | Vai trò | Lưu ý khi chuyển sang repo của Bum |
|---|---|---|---|
| **Config & Build** | `package.json`, `vite.config.js`, `cloudflare.config.ts`, `build-assets.js` | Build static assets & Worker | Đổi `worker.name`, D1 `id`, R2 `name` riêng cho Bum; bỏ `running` khỏi vòng lặp trong `build-assets.js` |
| **Backend Worker** | `worker.js`, `gemini.js`, `learning.js`, `study.js`, `study-notes.js`, `transcript-lesson.js`, `markdown.js` | Toàn bộ API backend | Có thể bỏ hàm `handleIntervalsSync` / bảng `running_*` trong `worker.js` |
| **Local Dev** | `server.js` | Chạy local không cần Cloudflare | Tùy chọn giữ lại để test máy cá nhân (`npm run dev`) |
| **Frontend UI** | `english/vocabulary/review-app/index.html`, `style.css`, `script.js`, `reader.js`, `practice.js`, `dictation.js`, `transcript.js`, `speaking.js`, `study-ui.js`, `pomodoro.js`, `sync.js` | Toàn bộ giao diện 7 module | Gỡ tab `#tab-btn-running`, `#view-running`, `running-ui.js` để giao diện 100% tập trung Tiếng Anh |
| **AI Guidelines & Workflows** | `AGENTS.md`, `english/AGENTS.md`, `.antigravity/workflows/*.md` | Sinh bài học & chấm sửa tự động | Điều chỉnh mục tiêu & chủ đề phù hợp với **Bum** |
| **Nội dung mẫu** | `english/b2-roadmap/roadmap-12-weeks.md`, `english/b2-roadmap/workplace-speaking.json`, `english/week-30/practice/` | Template giáo án tuần mới nhất | Thay nội dung bài học phù hợp trình độ của Bum |

### Bản Đồ API Endpoints (Backend `worker.js`)

| Method & Route | Chức năng |
|---|---|
| `GET /api/documents`, `GET /api/document?path=...` | Danh sách & nội dung Markdown (hợp nhất file tĩnh + bản sửa trong D1) |
| `POST /api/document/create`, `POST /api/document/save`, `POST /api/document/preview` | Tạo, lưu, xem trước file Markdown trong D1 |
| `GET /api/study`, `GET /api/study/deck`, `POST /api/study/{progress,sync,review-log,analyze,save,delete,review}` | FSRS cards, đồng bộ tiến độ (`learning_progress`), sinh thẻ bằng Gemini |
| `POST /api/study/{transcripts,transcript-save,transcript-read,transcript-delete}` | Lưu & đọc lịch sử phân tích Transcript trong D1 |
| `POST /api/transcript` | Gọi Gemini phân tích batch Transcript (Plain English + B2+ terms + chunks) |
| `GET/PUT/DELETE /api/transcript/audio/:id` | Phát (hỗ trợ HTTP Range), tải lên, xóa audio MP3 trên R2 (retention 90 ngày) |
| `POST /api/transcribe` | Chuyển file ghi âm (`MediaRecorder`) thành văn bản qua Gemini Audio |
| `POST /api/pronunciation` | Chấm phát âm từng âm vị qua Azure AI Speech (nhận WAV 16 kHz Mono) |
| `POST /api/tts` | Tạo audio MP3 giọng chuẩn bản xứ qua Azure Neural TTS |
| `POST /api/chat`, `POST /api/chat/stream` | Gemini AI Coach (non-streaming & SSE streaming) |
| `GET /api/live` (WebSocket) | Hội thoại trực tiếp thời gian thực với `gemini-3.8-live` |

### Lược Đồ D1, R2 & Biến Môi Trường (Cloudflare)
- **Cloudflare D1 Tables** *(tạo 1 database D1 riêng cho Bum)*:
  - `edits(path PRIMARY KEY, content, metadata, updated_at)`
  - `learning_progress(owner, item, content, updated, PRIMARY KEY(owner, item))` — hỗ trợ các khóa `doc`, `flow`, `speak`, `dict`, `block`, `notes`, `title`, `has_audio`, `tstep`, `tmeta`, `toeic`, `day`.
  - `study_cards(...)` & `study_reviews(...)` *(quản lý bộ thẻ và lịch sử ôn tập FSRS)*.
  - `transcript_parts(owner, id, part, total, source, content, updated, PRIMARY KEY(owner, id, part))`
- **Cloudflare R2 Bucket**: tạo 1 bucket riêng *(VD: `bum-english-audio`)*, bật Lifecycle Rule tự xóa prefix `audio/` sau **90 ngày** + Cron Trigger `0 3 * * *`.
- **Cloudflare Secrets** *(Worker ➔ Settings ➔ Variables and Secrets — chọn Type: **Secret**)*:
  - `GEMINI_API_KEY` *(bắt buộc cho AI Coach, Transcript, FSRS analyze, STT, Live Voice)*
  - `AZURE_SPEECH_KEY` *(bắt buộc cho Chấm phát âm từng âm vị & 6 giọng chuẩn Neural TTS; dùng gói Free F0 miễn phí)*
  - `AZURE_SPEECH_REGION` *(tùy chọn, mặc định sẵn `southeastasia`)*
- ⚠️ **Lưu ý quan trọng tại Việt Nam**: Giữ dòng `placement: { mode: 'targeted', region: 'gcp:asia-southeast1' }` trong `cloudflare.config.ts` để Worker luôn chạy tại cụm **Singapore** (tránh lỗi Gemini `400/412 User location is not supported` khi Cloudflare định tuyến lưu lượng Việt Nam qua Hong Kong).

---

## 4. Checklist Tùy Biến Riêng Cho Bum Khi Dựng Repo Mới

1. **Tách hạ tầng sạch**: Tạo D1 database mới + R2 bucket mới + đổi `worker.name` trong `cloudflare.config.ts` để dữ liệu học của Bum hoàn toàn độc lập.
2. **Điều chỉnh trình độ & chủ đề (`roadmap` + `AGENTS.md` + `generate-weekly-ai-practice.md`)**:
   - Đổi vai trò ngữ cảnh (hiện đang là *Data Engineer / Workplace B1–B2*) sang ngữ cảnh thật của Bum *(VD: giao tiếp hằng ngày, đi học/IELTS, công việc ngành của Bum, hoặc A2→B1)*.
   - Điều chỉnh mức lọc từ vựng trong `transcript-lesson.js` (hiện đang lọc `B2 / C1 / C2 / Idiom`; có thể đổi sang `B1 / B2 / Idiom` nếu Bum ở nền A2–B1).
3. **Điều chỉnh Lịch Nghe (`dictation.js`)**:
   - Nếu Bum cũng luyện DailyDictation TOEIC thì đổi `DEFAULT_IDX = 0` (`Conversation 1`).
   - Nếu Bum luyện bộ nghe khác (Short Stories, IELTS Listening, YouTube), đổi mảng trong `buildToeicFreeList()` hoặc nhãn tab `🎯 Bài đang học`.
4. **Cài đặt bảo mật truy cập**: Bật **Cloudflare Zero Trust Access** (miễn phí) hoặc để Worker riêng tư để bảo vệ API key (`GEMINI_API_KEY`, `AZURE_SPEECH_KEY`).

---

## 5. Prompt Mẫu Để Giao Thẳng Cho AI Agent Ở Repo Của Bum

> Copy đoạn prompt sau kèm file Markdown này sang repo của Bum:
>
> ```text
> Hãy đọc file `english-platform-blueprint-for-bum.md` này và xây dựng cho tôi một web app học tiếng Anh hoàn chỉnh cho Bum trên Cloudflare Workers (D1 + R2) với đầy đủ 7 module (Thư viện & Daily Practice 2.0, Luyện nghe & Lịch nghe hằng ngày, Tab Transcript & Audio 2 kho có Playlist/Nghe mù/Storytelling, Từ vựng FSRS, Luyện phát âm Azure AI Speech + 6 giọng Neural TTS + Gemini Live, Ghi âm Gemini Audio STT toàn trang, Pomodoro & Daily Streak).
> Bỏ hoàn toàn phần Chạy bộ (Running). Trình độ & mục tiêu hiện tại của Bum là: [điền trình độ & mục tiêu của Bum vào đây].
> ```
