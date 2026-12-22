# Miscellaneous · English & Running

Chạy từ thư mục `thangvo-miscellaneous` với Node.js 22.9+ (khuyến nghị Node 24):

```sh
npm install
npm run dev
```

Mở [http://127.0.0.1:3000](http://127.0.0.1:3000). Nếu đã đặt `PORT`, dùng cổng đó. Hãy dùng cùng địa chỉ và trình duyệt để xem lại dữ liệu cá nhân. Khi chạy bằng `npm run dev`, trình sửa bài ghi trực tiếp vào các tệp Markdown trên máy.

## Cloudflare Workers

[Miscellaneous online](https://miscellaneous.thangvo.workers.dev/) dùng Cloudflare Access. Bản build đóng gói giao diện, nội dung Markdown trong `english/` và `running/` cùng các GIF hướng dẫn tập. Trình sửa bài trên web lưu bản sửa trong D1 (`miscellaneous-stride-edits`). Bản sửa được ưu tiên so với tệp cùng đường dẫn trong lần deploy tiếp theo. Để đưa thay đổi về Git, sao chép Markdown từ trình sửa bài về tệp tương ứng. Tiến độ cá nhân vẫn lưu riêng trên từng trình duyệt và địa chỉ web.

Kiểm tra bản Worker trên máy với Node 24, sau khi chạy `npm install`:

```sh
cf d1 migrations apply a555be9c-3db9-4d65-8378-cf13017db3c4 --local
npm run dev:worker
```

Để triển khai lại sau khi đăng nhập `cf`, chạy `cf deploy --dry-run` rồi `cf deploy --prebuilt`. Khi có migration mới, áp dụng cho D1 bằng lệnh trên bỏ `--local` trước khi deploy. `GEMINI_API_KEY` là Worker secret. Chỉ khi cần đổi khóa, thêm `--secrets-file .env` vào lệnh deploy và đảm bảo tệp đó chỉ chứa `GEMINI_API_KEY`.

## Học và luyện nghe

- **Thư viện:** mở [lộ trình B2](english/b2-roadmap/roadmap-12-weeks.md) và [sổ lỗi](english/b2-roadmap/error-log.md) trong **Góc học tập**. Nhấn `/` để tìm tài liệu không dấu. Nút **Hỏi Gemini** soạn yêu cầu theo phần đang luyện trong buổi hằng ngày. Với tài liệu khác, nút này đính kèm tối đa 3.500 ký tự đầu của bài.
- **[Luyện hằng ngày](https://miscellaneous.thangvo.workers.dev/#practice):** trang chủ mở bài theo thứ trên thiết bị, dùng `currentWeek` trong [workplace-speaking.json](english/b2-roadmap/workplace-speaking.json). [Tuần 29](english/week-29/practice/practice-overview.md) gồm 5 buổi 50 phút, thứ Bảy ôn 25 phút, Chủ nhật xem tổng quan. Bấm **Bắt đầu** để đếm giờ từng phần, **Hoàn thành phần này** để chuyển tiếp. Phần đóng vai có sẵn yêu cầu cho Gemini Chat và Live. Tiến độ và ghi chú lưu theo bài trên trình duyệt; lỗi đã ghi xuất hiện ở đầu buổi kế tiếp. Mở **Lộ trình B2** để dùng checklist theo ngày như trước.
- **[Luyện nghe](http://127.0.0.1:3000/#dictation):** chọn bài TOEIC, nghe, gõ và kiểm tra trên DailyDictation. Nếu cần đăng nhập hoặc phát âm thanh trong tab riêng, bấm **Mở ở tab riêng**. Hai trang không tự đồng bộ đáp án hoặc điểm.
- **[Phân tích transcript](https://miscellaneous.thangvo.workers.dev/#transcript):** vào **Luyện nghe** hoặc **Gemini**, dán hội thoại hay phụ đề tiếng Anh và bấm **Phân tích với Gemini**. So sánh bản gốc với bản A2–B1, chọn cụm in đậm để xem nghĩa theo ngữ cảnh, cách nói đơn giản và ví dụ. Mở **Chunked Transcript** để luyện nói. Bài dài được gửi từng phần qua Gemini API; có thể dừng rồi tiếp tục trên cùng trang. Sao chép bản đơn giản trước khi sửa đầu vào hoặc tải lại trang.
- **[Luyện nói công sở](https://miscellaneous.thangvo.workers.dev/#voice):** mỗi tuần tập hai chủ đề, mỗi chủ đề hai ngày. Thứ Sáu kết hợp, thứ Bảy đổi tình huống, Chủ nhật ôn lỗi. Lịch 60 phút dành cho buổi luyện nói riêng. Chọn ngày, mở gợi ý B1–B2, tự đặt câu rồi đóng vai với Gemini Live. Bấm **Dùng câu vừa nói** để đưa câu gần nhất vào ô nháp, kiểm tra lời nhận dạng rồi bấm **Sửa câu**. Dấu hoàn thành lưu theo tuần và ngày trên trình duyệt. Lịch, chủ đề và tuần mặc định được cấu hình tại [workplace-speaking.json](english/b2-roadmap/workplace-speaking.json).
- **Sổ nghe sai:** dán câu đã gõ và đáp án để so sánh theo từ, bỏ qua chữ hoa và dấu câu thông thường. **Lưu câu** lưu trong trình duyệt; lưu lại cùng đáp án sẽ cập nhật lần thử. **Hỏi Gemini** soạn sẵn yêu cầu để bạn xem trước.
- **[Chạy bộ](http://127.0.0.1:3000/#running):** xem [kế hoạch 10 tuần](running/maf-plan/plan-overview.md), lịch chi tiết và các hướng dẫn bổ trợ. Thêm lịch `running/maf-plan/week-*.md` rồi tải lại trang để cập nhật danh sách.

## Dùng Gemini

1. **Dùng tài khoản Google AI Pro:** trong tab Gemini, chọn **Sao chép yêu cầu** → **Mở Gemini**, dán và gửi. Nội dung sao chép gồm hướng dẫn của vai đang chọn, câu hỏi hiện tại và đoạn tài liệu đính kèm nếu có. Tiếp tục hội thoại trong ứng dụng Gemini.
2. **Chat trực tiếp hoặc Live Voice:** tạo [API key trong Google AI Studio](https://aistudio.google.com/api-keys), thêm `GEMINI_API_KEY=...` vào `.env` ở thư mục gốc rồi khởi động lại máy chủ. Hạn mức và [thanh toán API](https://ai.google.dev/gemini-api/docs/billing) phụ thuộc vào dự án. Trạng thái “Đã cấu hình API key” chỉ cho biết máy chủ đã nhận khóa.
