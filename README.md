# Miscellaneous · English & Running

Chạy từ thư mục `thangvo-miscellaneous` với Node.js 22.13+ (khuyến nghị Node 24):

```sh
npm install
npm run dev
```

Mở [http://127.0.0.1:3000](http://127.0.0.1:3000). Nếu đã đặt `PORT`, dùng cổng đó. Khi chạy bằng `npm run dev`, trình sửa bài ghi trực tiếp vào các tệp Markdown trên máy. Dữ liệu học của Express dùng SQLite riêng trên máy, không kết nối D1 online.

## Cloudflare Workers

[Miscellaneous online](https://miscellaneous.thangvo.workers.dev/) dùng Cloudflare Access. Bản build đóng gói giao diện, nội dung Markdown trong `english/` và `running/` cùng các GIF hướng dẫn tập. Trình sửa bài trên web lưu bản sửa trong D1 (`miscellaneous-stride-edits`). Bản sửa được ưu tiên so với tệp cùng đường dẫn trong lần deploy tiếp theo. Để đưa thay đổi về Git, sao chép Markdown từ trình sửa bài về tệp tương ứng.

Kiểm tra bản Worker trên máy với Node 24, sau khi chạy `npm install`:

```sh
cf d1 migrations apply a555be9c-3db9-4d65-8378-cf13017db3c4 --local
npm run dev:worker
```

**Quy trình production bắt buộc: GitHub `main` → CI/CD → Cloudflare.** Kiểm thử và build trên máy, sau đó commit/push lên `main` khi chủ repo yêu cầu; để pipeline đã kết nối với repository triển khai. Kiểm tra kết quả pipeline trước khi xác nhận website đã cập nhật. Nếu pipeline lỗi, sửa pipeline thay vì deploy thủ công để bỏ qua lỗi.

Không chạy `cf deploy`, `cf deploy --prebuilt`, `npm run deploy` hoặc upload từ dashboard để cập nhật production, trừ khi chủ repo cho phép ngoại lệ rõ ràng cho lần đó. `cf deploy --dry-run` chỉ dùng kiểm tra build, không thay đổi production. Migration/backfill D1 cần được duyệt riêng, sao lưu và kiểm tra kết quả. Các API key là secret của Worker/CI/CD, không đưa `.env` hoặc giá trị secret vào Git.

## Đồng bộ và sao lưu

- Đăng nhập **cùng tài khoản** và mở website một lần trên từng trình duyệt đã dùng. Lần đầu, ứng dụng nhập dấu đã học, checklist B2, hoàn thành buổi nói, các phần luyện hằng ngày, thời gian, ghi chú và sổ nghe sai. Dữ liệu cũ đã có trên máy chủ được ưu tiên, ghi chú khác nhau được ghép lại. Việc bỏ dấu hoặc xóa câu đã đồng bộ không bị đảo ngược khi nhập dữ liệu cũ từ máy khác.
- Migration `0003_learning.sql` tạo `learning_progress` và `transcript_parts` theo tài khoản. Tiến độ được tự động ghi khi thay đổi; hàng đợi trên máy giữ các thay đổi chờ gửi nếu mất kết nối sau khi tải. Trên thiết bị đang mở sẵn trang, bấm **đám mây → Đồng bộ và tải lại** để nhận dữ liệu mới. Chấm vàng: đang chờ; chấm đỏ: mở để kiểm tra lỗi.
- **Đám mây → Tải bản sao JSON** xuất tiến độ, sổ nghe sai, toàn bộ transcript đã lưu, thẻ gốc và thẻ cá nhân, trạng thái và từng lượt ôn FSRS. Đây là bản sao dữ liệu học, không gồm các chỉnh sửa Markdown dùng chung, nội dung chat hay âm thanh Live.
- Trong **Phân tích transcript → Lịch sử phân tích**, tìm theo phần mở đầu, mở lại hoặc xóa bài. Mỗi phần được lưu sau khi phân tích; dán lại đúng nội dung sẽ dùng kết quả đã có. Chỉ những phần còn thiếu mới cần Gemini. Khi lưu lỗi, bấm **Thử lưu lại** trước khi rời trang.
- **Thẻ từ trong transcript:** khi thêm từ, ứng dụng lấy câu chứa cụm đã chọn. Nếu câu dài hơn 14 từ, ứng dụng ưu tiên ví dụ ngắn đã phân tích có chứa đúng cụm, nếu không sẽ trích phần xung quanh cụm và đánh dấu `…`. Từ đã có trong kho hiển thị **Sửa thẻ** kể cả khi gặp trong câu khác. Có thể chọn giữa nhiều nghĩa, thay câu dài bằng câu ngắn và lưu lại mà vẫn giữ lịch ôn.

## Học và luyện nghe

- **Thư viện:** mở [lộ trình B2](english/b2-roadmap/roadmap-12-weeks.md) và [sổ lỗi](english/b2-roadmap/error-log.md) trong **Góc học tập**. Nhấn `/` để tìm tài liệu không dấu. Nút **Hỏi Gemini** soạn yêu cầu theo phần đang luyện trong buổi hằng ngày. Với tài liệu khác, nút này đính kèm tối đa 3.500 ký tự đầu của bài.
- **[Luyện hằng ngày](https://miscellaneous.thangvo.workers.dev/#practice):** từ **T2 28/12/2026 · Tuần 30**, dùng [mẫu Output 50m](english/docs/daily-output-50m-blueprint.md): **Dễ 10 → Trung bình 15 → Khó 20 → Chốt lỗi 5 phút**. Mặc định gõ/chat tại công ty; nói/ghi âm/Live tùy chọn. Lịch `practiceSchedule` trong [workplace-speaking.json](english/b2-roadmap/workplace-speaking.json) tự chuyển tuần/ngày theo giờ Việt Nam, không nhảy đến thư mục tương lai mới nhất. Bộ chọn tuần cho phép đọc trước [30](english/week-30/practice/practice-overview.md), [31](english/week-31/practice/practice-overview.md), [32](english/week-32/practice/practice-overview.md), [33](english/week-33/practice/practice-overview.md). Có 20 bài chính + 4 buổi ôn thứ Bảy 30 phút; Chủ nhật xem tổng quan. Tuần 31–33 soạn trước từ nguồn hiện có, phải cập nhật sau mỗi bản xuất thật.
- **Output tự lưu:** các ô gõ và đánh dấu 🐢 Chậm đồng bộ theo tài khoản; tiến độ mẫu mới tách khỏi các block cũ, không xóa lịch sử hay FSRS. Form lỗi có 5 trường: câu gốc, sửa, nhóm, cụm tái luyện, mới/lặp. Nút chấm/gợi ý lỗi chỉ soạn yêu cầu trong Chat để bạn xem trước; lỗi AI gợi ý cần kiểm tra và lưu thủ công. **📦 Xuất dữ liệu tuần** gom ghi chú của đúng tuần, số dòng lỗi theo nhóm, cụm Chậm, transcript gần đây và thẻ FSRS; không giả định các transcript đều thuộc tuần trước. Input/FSRS làm riêng ngoài 50 phút.
- **Bảo trì giáo án:** sửa nội dung nguồn tại `scripts/output-curriculum-data.mjs`, chạy `node scripts/generate-output-curriculum.mjs` để kiểm tra lệch. Chỉ chạy thêm `--write` khi muốn tái tạo 32 tài liệu của gói tuần 30–33 và đã xem diff các bài có sửa tay. Kiểm thử: `node --test`, `npm run build`; kiểm thử browser local: `node scripts/check-output-browser.cjs` khi preview chạy tại `127.0.0.1:8788` và có `playwright-core` (hoặc trỏ `PLAYWRIGHT_MODULE` tới package đã cài).
- **[Luyện nghe](http://127.0.0.1:3000/#dictation):** chọn bài TOEIC, nghe, gõ và kiểm tra trên DailyDictation. Nếu cần đăng nhập hoặc phát âm thanh trong tab riêng, bấm **Mở ở tab riêng**. Hai trang không tự đồng bộ đáp án hoặc điểm.
- **[Phân tích transcript](https://miscellaneous.thangvo.workers.dev/#transcript):** vào **Luyện nghe** hoặc **Gemini**, dán hội thoại hay phụ đề tiếng Anh và bấm **Phân tích với Gemini**. So sánh bản gốc với bản A2–B1, chọn cụm in đậm để xem nghĩa theo ngữ cảnh, cách nói đơn giản và ví dụ. Mở **Chunked Transcript** để luyện nói. Bài dài được gửi từng phần qua Gemini API; có thể dừng rồi tiếp tục trên cùng trang. Sao chép bản đơn giản trước khi sửa đầu vào hoặc tải lại trang.
- **Lịch sử transcript & playlist:** mặc định **Mới cập nhật → Cũ hơn** ở mọi tab; có thể đổi chiều, không ghim bài hôm nay làm lệch thứ tự. **Phát nối tiếp** mặc định lấy đúng **4 bài Nghe lại** theo mốc TOEIC trong tab Luyện nghe (không lấy 2 bài Chép mới hoặc 2 bài Chép lại). Mỗi mã bài dùng bản mới nhất đang có audio; báo rõ bài thiếu, bỏ qua file hết hạn khi phát. Chọn **Tự chọn nhiều audio** rồi tích từng dòng, hoặc **Chọn audio đang lọc** / **Bỏ chọn**. Lựa chọn được đồng bộ theo tài khoản và không mất khi đổi bộ lọc; playlist đang phát là một bản chụp cố định, đổi lựa chọn dùng cho lượt sau. Tự chọn phát mới → cũ; chế độ 4 bài phát theo thứ tự lịch TOEIC, mỗi bài giữ số lần lặp đã chọn. Không tự đánh dấu hoàn thành hay gọi Gemini.
- **[Luyện nói công sở](https://miscellaneous.thangvo.workers.dev/#voice):** mỗi tuần tập hai chủ đề, mỗi chủ đề hai ngày. Thứ Sáu kết hợp, thứ Bảy đổi tình huống, Chủ nhật ôn lỗi. Lịch 60 phút dành cho buổi luyện nói riêng. Chọn ngày, mở gợi ý B1–B2, tự đặt câu rồi đóng vai với Gemini Live. Bấm **Dùng câu vừa nói** để đưa câu gần nhất vào ô nháp, kiểm tra lời nhận dạng rồi bấm **Sửa câu**. Dấu hoàn thành lưu theo tuần và ngày. Lịch, chủ đề và tuần mặc định được cấu hình tại [workplace-speaking.json](english/b2-roadmap/workplace-speaking.json).
- **Sổ nghe sai:** dán câu đã gõ và đáp án để so sánh theo từ, bỏ qua chữ hoa và dấu câu thông thường. **Lưu câu** lưu theo tài khoản; lưu lại cùng đáp án sẽ cập nhật lần thử. **Hỏi Gemini** soạn sẵn yêu cầu để bạn xem trước.
- **Lưu nhanh từ khi nghe:** bôi đen cụm trong ô nhập của Sổ nghe sai hoặc Hội thoại gốc → **Lưu cụm đã chọn**. Trong bản gốc, bản đơn giản hoặc Chunked Transcript, bôi đen rồi bấm **Lưu cụm từ**. Kiểm tra câu gốc, tự nhập nghĩa hoặc chọn **Gemini phân tích & lưu**. Nếu cụm đã được đánh dấu, nghĩa được điền sẵn. Thẻ được lưu vào kho cá nhân, bạn vẫn ở bài đang nghe. Khung DailyDictation là trang riêng, cần sao chép câu sang ô **Đáp án gốc** trước.
- **[Chạy bộ](http://127.0.0.1:3000/#running):** xem [kế hoạch 10 tuần](running/maf-plan/plan-overview.md), lịch chi tiết và các hướng dẫn bổ trợ. Thêm lịch `running/maf-plan/week-*.md` rồi tải lại trang để cập nhật danh sách.

## Từ vựng & ngữ pháp

- **Lưu thẻ đầy đủ:** thêm/sửa cần từ/cụm, nghĩa Việt, Plain English, một Level CEFR, loại chi tiết, ví dụ, nhóm và nguồn; cấu trúc câu cần `pattern`. Form và API cùng kiểm tra, nêu trường còn thiếu. Thẻ cũ vẫn đọc/xóa/khôi phục được; sửa nội dung thì bổ sung các trường thiếu. Gemini trong form lấp chỗ trống, giữ định nghĩa cá nhân đã có. Lưu nhanh nếu thiếu metadata sẽ hiện **Gemini bổ sung & lưu**, không coi chỉ có nghĩa là thẻ hoàn chỉnh.
- **Transcript → Lịch sử → Phân tích lại:** gọi Gemini có xác nhận và có thể tính phí. Chỉ thay từng phần sau khi kết quả mới hợp lệ và lưu thành công; không xóa bản cũ trước. Lỗi mạng khi lưu có thể tiếp tục mà không gọi lại model cho kết quả đang giữ trong phiên; transcript đổi/xóa ở máy khác thì không ghi đè. Các thẻ đã lưu và lịch FSRS không đổi.
- **Quay lại đúng chỗ:** khi mở form thẻ từ transcript hoặc bài đọc, **Lưu**, **Hủy** và **Quay lại** đưa bạn về trang/vị trí cuộn ban đầu, giữ nội dung và phần đang mở. Sửa thẻ từ Kho thẻ giữ bộ lọc, trang và dòng đang mở. Tab Transcript có thanh audio cố định phía trên vùng cuộn riêng; chuyển sang form thẻ rồi quay lại không tải lại audio, không đặt lại vị trí/tốc độ/âm lượng.
- [Prompt chuyển giao nâng cấp transcript/thẻ sang Bum](english/docs/prompt-bum-transcript-vocabulary-upgrade.md): ánh xạ schema, tiêu chí test và điều kiện nhà cung cấp; chưa bật Gemini trong repo Bum.

- **Format thẻ:** từ/cụm, nghĩa tiếng Việt, Plain English, Level CEFR (A1–C2, ước lượng theo ngữ cảnh), loại chi tiết, ví dụ ngắn có `/`, nguồn. Ba nhóm là **Từ vựng**, **Ngữ pháp**, **Cấu trúc câu**; tab Ngữ pháp ôn cả quy tắc và cấu trúc. Kho thẻ lọc được theo nhóm và Level. Ưu tiên ví dụ ngắn; câu nguồn dài vẫn giữ trong **Xem thêm cách dùng → Ngữ cảnh gốc**.
- **Chuẩn hóa dữ liệu:** `study-deck.js` gộp notes và 118 thẻ gốc, áp phần bổ sung trong `english/vocabulary/study-metadata.json`. Mã thẻ và câu nguồn không đổi; không sửa trực tiếp hàng trăm notes hoặc làm mất lịch FSRS. Phần bổ sung có dấu vân tay của đầu vào: khi notes thay đổi, phần bổ sung cũ không tự áp vào ngữ cảnh mới.

- **[Hôm nay](https://miscellaneous.thangvo.workers.dev/#vocab):** ôn thẻ đến hạn trước. FSRS đặt mục tiêu nhớ 90%, tối đa 10 thẻ mới mỗi ngày theo giờ Việt Nam, dùng chung cho cả hai loại. Chọn **Ngữ pháp** để luyện riêng. Nói hoặc gõ, xem đáp án rồi tự chấm Again / Hard / Good / Easy; thời gian là dự kiến. **Ôn tự do** trong Kho thẻ không ghi lượt ôn.
- **Smart Review** mặc định cho từ vựng: lật thẻ → trắc nghiệm → điền cụm → nhớ lại từ tiếng Việt → tự đặt câu và nói. **Again** quay về lật thẻ, **Hard** giữ mức, **Good/Easy** tăng một mức. Mức của từng thẻ được lưu cùng lượt ôn. Thẻ thiếu dữ liệu sẽ dùng dạng bài phù hợp. Chọn **Kiểu bài** để luyện riêng từng dạng, kể cả biến đổi câu và sửa lỗi ngữ pháp.
- **Trắc nghiệm** lấy 4 lựa chọn từ kho thẻ, báo đúng/sai ngay. Chỉ khi tự chấm mới ghi lịch ôn. Bấm **Space** xem đáp án, **1–4** để tự chấm sau khi xem (ngoài ô nhập liệu). **Nghe phát âm / Nghe câu** dùng giọng đọc tiếng Anh của trình duyệt. Thanh tiến độ đếm số lượt đã chấm trong buổi và cập nhật khi có thêm thẻ đến hạn. Các hoạt động này không gọi Gemini.
- **Thêm thẻ:** dán câu, chọn cụm ngay trong ô hoặc nhập nhiều cụm bằng dấu phẩy/Enter. Nhập nghĩa thủ công hoặc phân tích bằng Gemini rồi kiểm tra và lưu. Một câu có thể có nhiều thẻ với lịch riêng. Cũng có thể chọn chữ trong Thư viện hoặc mở giải nghĩa trong Phân tích transcript để lưu.
- **Kho thẻ:** tìm kiếm và lọc theo tuần, loại thẻ hoặc nguồn. Toàn bộ bộ cũ và ghi chú trong `english/week-*/notes/` (trừ mục lục) được đưa vào hàng chờ. Thẻ cũ được tách theo tiêu đề, bảng từ và ví dụ có sẵn nên đôi khi hiển thị giải thích chung của bài; mở liên kết gốc hoặc sửa thẻ để bổ sung ngữ cảnh. Chỉ bài có cặp sai/đúng mới hỗ trợ sửa lỗi. Phiên bản cá nhân không ghi đè Markdown.
- **Xóa và khôi phục:** nút **Xóa thẻ** có ngay trên thẻ đang ôn và mỗi dòng Kho thẻ, có xác nhận. Thẻ được chuyển vào **Đã xóa**, không xóa lịch sử FSRS hoặc Markdown gốc; có thể **Khôi phục thẻ**. Nếu nhiều bản giống hệt về cụm, nghĩa và câu nguồn, xác nhận sẽ ghi rõ số bản được gỡ để tránh bản sao xuất hiện trở lại. Cùng từ nhưng khác nghĩa/câu nguồn vẫn là các thẻ độc lập, không tự xóa gộp.
- **IDE:** dùng [workflow](.antigravity/workflows/add-next-week-material.md) với `Sentence:` và `Terms:` hoặc `Grammar:`. `review:` trong YAML đầu tệp là danh sách đầy đủ các thẻ của ghi chú. Xem [ví dụ nhiều cụm](english/week-30/notes/workplace-meeting-opener-grand-opening-hiring.md) và [ví dụ ngữ pháp](english/week-29/notes/grammar-duration-two-hours-long-vs-two-hour-class.md). Chạy `npm run study:check`, sau đó tải lại trang local; trên Workers, bộ thẻ từ Git cập nhật sau build/deploy.
- Thẻ cá nhân và lịch sử ôn lưu theo tài khoản Cloudflare Access trong D1 (migration `0002_study.sql`). `study_cards` chứa nội dung, nguồn, chỉnh sửa và trạng thái ẩn; `study_reviews` lưu từng lần chấm cùng lịch FSRS. Khi dùng Express, dữ liệu lưu riêng trong `study.sqlite` (đổi bằng `STUDY_DB`). Thẻ gốc không cần nhập lại vào D1: máy chủ chỉ lưu thay đổi và lịch ôn theo mã thẻ. Ôn tập và lưu với nghĩa có sẵn không gọi Gemini.

### Bảo trì các trường thiếu (chạy có chủ đích)

`scripts/study-maintenance.mjs` không chạy trong lượt ôn hoặc build. Tạo bản sao trước khi cập nhật D1; các lệnh dưới đây dùng `cf` đã đăng nhập, không in khóa Gemini hoặc email chủ thẻ:

1. `node scripts/study-maintenance.mjs snapshot --database <D1 UUID>`: chụp thẻ và lịch sử ôn vào `.study-maintenance/cloud-before.json`, từ chối ghi đè bản sao đã có. Dùng `--directory <thư mục riêng>` cho đợt mới.
2. `npm run study:audit`: đếm trường thiếu của toàn bộ bộ nguồn và snapshot cá nhân.
3. `npm run study:enrich -- --limit 20`: xử lý tối đa 20 thẻ bằng Gemini Flash-Lite. **Có thể tính phí API.** Chạy lại tiếp tục phần chưa có kết quả hợp lệ; tăng `--limit` sau khi kiểm tra mẫu. Không gửi email hoặc lịch ôn cho model. Các trường hợp chưa rõ nằm trong `report.json`; không tự áp chúng vào dữ liệu.
   Những quyết định đã đối chiếu thủ công được ghi trong `scripts/study-review.json`; `node scripts/study-maintenance.mjs review` áp chúng vào kết quả trước bước publish. Kiểm tra lại notes nguồn trước khi sử dụng quyết định cũ. Các mẫu sai có chủ đích được gắn **Ngữ pháp · Lỗi cần sửa**, không dùng làm câu ví dụ đúng.
4. `node scripts/study-maintenance.mjs publish`: ghi phần bổ sung **chỉ cho học liệu nguồn**; build/deploy để cập nhật web. Giữ bản gốc trong Git. Không chứa thẻ riêng trong file public. `.study-maintenance/public-catalog.json` là bản xuất đủ trường của toàn bộ thẻ nguồn để đối chiếu.
5. `node scripts/study-maintenance.mjs apply-cloud --database <D1 UUID>`: xem trước kế hoạch; thêm `--apply` mới cập nhật. Chỉ `UPDATE` các thẻ đã chụp và còn nguyên nội dung/phiên bản/trạng thái; không `INSERT`, không xóa, không ghi `study_reviews`, không cập nhật thời điểm thêm thẻ. Thẻ đã thay đổi sau khi chụp được bỏ qua.
6. `node scripts/study-maintenance.mjs verify-cloud --database <D1 UUID>`: đọc lại D1, so mã/cụm/câu nguồn và toàn bộ lượt ôn cũ với snapshot; kiểm tra các trường bắt buộc. Giữ bản chụp sau cập nhật trong cùng thư mục riêng.

Chỉ lấp chỗ trống hoặc thay các câu dẫn rõ ràng không phải định nghĩa; giữ nghĩa hợp lệ người dùng đã viết. Kiểm tra `report.json` và mẫu kết quả trước khi publish/apply. `.study-maintenance/` được loại khỏi Git, Docker và tài sản web: đây là dữ liệu cá nhân, không được commit hoặc chia sẻ công khai. Tệp `results.json` giúp tiếp tục khi mất mạng; không chỉnh nó trong lúc lệnh enrich đang chạy.

**Rà soát chất lượng, không tự sửa/xóa:** `node scripts/study-duplicates-audit.mjs` kiểm tra cụm trùng và mục quá dài. `node --env-file-if-exists=.env scripts/study-classification-audit.mjs --ai --limit 20` tạo đề xuất ngữ nghĩa/phân loại (có dùng API); chạy không có `--ai` chỉ tổng hợp kết quả có sẵn. `--export-public` xuất báo cáo học liệu nguồn vào `english/vocabulary/reviews/`, loại thẻ cá nhân ra khỏi báo cáo công khai. Kết quả AI chỉ là ứng viên cần kiểm tra, không phải đáp án hay danh sách xóa tự động.

Xem [báo cáo rà soát ngày 28/12/2026](english/vocabulary/reviews/2026-12-28-review.md) để phân biệt lỗi nội dung đã đối chiếu, đề xuất phân loại và các nhóm cùng cụm cần duyệt trước khi gộp/xóa.

## Dùng Gemini

1. **Dùng tài khoản Google AI Pro:** trong tab Gemini, chọn **Sao chép yêu cầu** → **Mở Gemini**, dán và gửi. Nội dung sao chép gồm hướng dẫn của vai đang chọn, câu hỏi hiện tại và đoạn tài liệu đính kèm nếu có. Tiếp tục hội thoại trong ứng dụng Gemini.
2. **Chat trực tiếp hoặc Live Voice:** tạo [API key trong Google AI Studio](https://aistudio.google.com/api-keys), thêm `GEMINI_API_KEY=...` vào `.env` ở thư mục gốc rồi khởi động lại máy chủ. Hạn mức và [thanh toán API](https://ai.google.dev/gemini-api/docs/billing) phụ thuộc vào dự án. Trạng thái “Đã cấu hình API key” chỉ cho biết máy chủ đã nhận khóa.
