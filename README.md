# Stride · English & Running

Chạy từ thư mục `thangvo-miscellaneous` với Node.js 22.9+ (khuyến nghị Node 24):

```sh
npm install
npm run dev
```

Mở [http://127.0.0.1:3000](http://127.0.0.1:3000). Nếu đã đặt `PORT`, dùng cổng đó. Hãy dùng cùng địa chỉ và trình duyệt để xem lại dữ liệu cá nhân. Khi chạy bằng `npm run dev`, trình sửa bài ghi trực tiếp vào các tệp Markdown trên máy.

## Cloudflare Workers

[Stride online](https://miscellaneous.thangvo.workers.dev/) dùng Cloudflare Access. Bản build đóng gói giao diện, nội dung Markdown trong `english/` và `running/` cùng các GIF hướng dẫn tập. Trình sửa bài trên web lưu bản sửa trong D1 (`miscellaneous-stride-edits`). Bản sửa được ưu tiên so với tệp cùng đường dẫn trong lần deploy tiếp theo. Để đưa thay đổi về Git, sao chép Markdown từ trình sửa bài về tệp tương ứng. Tiến độ cá nhân vẫn lưu riêng trên từng trình duyệt và địa chỉ web.

Kiểm tra bản Worker trên máy với Node 24, sau khi chạy `npm install`:

```sh
cf d1 migrations apply a555be9c-3db9-4d65-8378-cf13017db3c4 --local
npm run dev:worker
```

Để triển khai lại sau khi đăng nhập `cf`, chạy `cf deploy --dry-run` rồi `cf deploy --prebuilt`. Khi có migration mới, áp dụng cho D1 bằng lệnh trên bỏ `--local` trước khi deploy. `GEMINI_API_KEY` là Worker secret. Chỉ khi cần đổi khóa, thêm `--secrets-file .env` vào lệnh deploy và đảm bảo tệp đó chỉ chứa `GEMINI_API_KEY`.

## Học và luyện nghe

- **Thư viện:** bắt đầu từ [lộ trình B2](english/b2-roadmap/roadmap-12-weeks.md) và [sổ lỗi](english/b2-roadmap/error-log.md). Nhấn `/` để tìm tài liệu không dấu. Nút **Hỏi Gemini** đính kèm tối đa 3.500 ký tự đầu của bài. Có thể bỏ đính kèm và dán riêng đoạn cần hỏi.
- **Daily practice:** mở từng dòng trong lộ trình B2 để đọc hướng dẫn. Đánh dấu từng phần của buổi học 50 phút. Danh sách được lưu theo ngày trên trình duyệt, độc lập với nút **Hoàn thành** của cả tài liệu.
- **[Luyện nghe](http://127.0.0.1:3000/#dictation):** chọn bài TOEIC, nghe, gõ và kiểm tra trên DailyDictation. Nếu cần đăng nhập hoặc phát âm thanh trong tab riêng, bấm **Mở ở tab riêng**. Hai trang không tự đồng bộ đáp án hoặc điểm.
- **Sổ nghe sai:** dán câu đã gõ và đáp án để so sánh theo từ, bỏ qua chữ hoa và dấu câu thông thường. **Lưu câu** lưu trong trình duyệt; lưu lại cùng đáp án sẽ cập nhật lần thử. **Hỏi Gemini** soạn sẵn yêu cầu để bạn xem trước.
- **[Chạy bộ](http://127.0.0.1:3000/#running):** xem [kế hoạch 10 tuần](running/maf-plan/plan-overview.md), lịch chi tiết và các hướng dẫn bổ trợ. Thêm lịch `running/maf-plan/week-*.md` rồi tải lại trang để cập nhật danh sách.

## Dùng Gemini

1. **Dùng tài khoản Google AI Pro:** trong tab Gemini, chọn **Sao chép yêu cầu** → **Mở Gemini**, dán và gửi. Nội dung sao chép gồm hướng dẫn của vai đang chọn, câu hỏi hiện tại và đoạn tài liệu đính kèm nếu có. Tiếp tục hội thoại trong ứng dụng Gemini.
2. **Chat trực tiếp hoặc Live Voice:** tạo [API key trong Google AI Studio](https://aistudio.google.com/api-keys), thêm `GEMINI_API_KEY=...` vào `.env` ở thư mục gốc rồi khởi động lại máy chủ. Hạn mức và [thanh toán API](https://ai.google.dev/gemini-api/docs/billing) phụ thuộc vào dự án. Trạng thái “Đã cấu hình API key” chỉ cho biết máy chủ đã nhận khóa.
