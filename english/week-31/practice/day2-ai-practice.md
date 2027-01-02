# Week 31 — Day 2: Báo nhầm lẫn và làm rõ lỗi thay vì đoán

> **2027-01-05 · Dual Branching** *(Đời thường: Services & Shopping · Công việc: Asking & Clarifying)* · Output 50m · ⌨️ Gõ/Chat trước, 🎙️ tùy chọn.
> **Plain Collocations:** `send a photo` · `get a replacement` · `ask for a refund` · `check the numbers` · `find the cause`
> **Khung câu & Ngữ pháp (E2 + E4):** `Do you mean + [A] + or + [B]?` · `If + [S + V hiện tại đơn], + I'd rather / I can + [V0].` · `Once + [S + V hiện tại đơn], + I'll + [V0].` · `E2: these/those + số nhiều · a/an trước danh từ đơn` · `E1: wait for + [người/vật] + to + [V0]`
> **Ôn chéo FSRS:** `Could you clarify ...?` · `Just to confirm` · `Do you mean ...?` *(tùy chọn, dùng nếu thấy tự nhiên)*
> **Nguồn:** [hồ sơ tuần](../curriculum-source.md) · [sổ lỗi](../../b2-roadmap/error-log.md).

## Block 1: 🧰 Nạp nhanh Toolbox (3 mins)

Đọc lướt **3 phút** trước khi vào tình huống. Đây là **hộp công cụ tùy chọn** — không học thuộc lòng, không bị ép dùng hết; thấy cụm nào hợp nhánh bạn chọn thì rút ra dùng.

### Plain Collocations thông dụng (dễ hiểu, không fancy)

1. **`send a photo`** *(Đời thường)* — gửi ảnh chụp bằng chứng. *I can send a photo / of the wrong item / right now.*
2. **`get a replacement`** *(Đời thường)* — nhận hàng đổi mới. *I'd like to get a replacement / in the right color.*
3. **`ask for a refund`** *(Đời thường)* — yêu cầu hoàn tiền. *If it's out of stock, / I'll ask for a refund.*
4. **`check the numbers`** *(Công việc)* — kiểm tra lại số liệu. *Let's check the numbers / using the same date range.*
5. **`find the cause`** *(Công việc)* — tìm ra nguyên nhân. *One clear example / will help me find the cause faster.*

### Khung câu thực dụng & Điểm ngữ pháp

- **`Do you mean + [A] + or + [B]?`** — Khoanh vùng nhanh 2 khả năng thay vì đoán mò. *Do you mean / the daily total / or the monthly total?* *(Lưu ý: Cực hiệu quả khi đối phương nói chung chung ("the numbers are wrong"))*
- **`If + [S + V hiện tại đơn], + I'd rather / I can + [V0].`** — Đưa điều kiện rõ ràng khi chọn phương án. *If the blue pair is out of stock, / I'd rather ask for a refund.* *(Lưu ý: ❌ If it will be out of stock → ✅ If it is out of stock)*
- **`Once + [S + V hiện tại đơn], + I'll + [V0].`** — Ngay khi xong việc A thì sẽ làm việc B. *Once I check the source file, / I'll send you an update.* *(Lưu ý: Dùng hiện tại đơn sau once / before / when)*
- **Ngữ pháp E2 · these/those + số nhiều · a/an trước danh từ đơn:** Đi với đồ vật có cặp (shoes, earbuds) dùng these/those + số nhiều; 1 lỗi/1 ảnh dùng an error / a photo. — ❌ *this earbuds / send photo / a example* → ✅ *these earbuds / send a photo / an example*
- **Ngữ pháp E1 · wait for + [người/vật] + to + [V0]:** Chờ ai hoặc cái gì làm gì luôn dùng for + to V0. — ❌ *waiting the courier comes / wait you check* → ✅ *waiting for the courier to come / waiting for you to check*

## Block 2: ☕ Chuyện Đời Thường — Services & Shopping (20 mins)

> **Bối cảnh:** Đặt mua đôi giày chạy màu xanh online, nhưng shop giao nhầm màu trắng và hộp bị móp · **Toolbox gợi ý:** `send a photo` · `get a replacement` · `ask for a refund` · `If + S + V hiện tại...` · `these shoes` · **Không có 1 đáp án đúng duy nhất** — chọn nhánh bạn muốn đi, gõ theo ý mình rồi đấu tiếp biến cố với Gemini.

- **Opening (Shop Support):** Hi there! Thanks for reaching out. I see your order was delivered this morning—what seems to be the issue?

#### 🔀 Nhánh A: Yêu cầu đổi đúng màu mình đặt (Get a replacement)
- **Mục tiêu lượt 1:** Báo shop giao nhầm màu trắng thay vì màu xanh, nói bạn có thể gửi ảnh ngay và muốn đổi đúng đôi màu xanh.
- **Gợi ý 1:** Hi, you sent me / the white running shoes / instead of the blue pair I ordered. / I can send a photo right now, / and I'd like to get a replacement / in blue.
- **Phản hồi (Shop Support):** Sorry about the mix-up! Please send a photo of the box label. Just a heads-up, the blue pair is low in stock and takes three days to ship.
- **Mục tiêu lượt 2:** Nói bạn chờ được 3 ngày, nhưng hỏi rõ ai trả phí ship gửi trả đôi cũ.
- **Gợi ý 2:** Waiting for three days / is fine with me. / Before I send these shoes back, / could you tell me / whether return shipping is free?
- **Biến cố Tầng 3 (Gemini Twist):** The agent says their courier can only pick up during working hours (9 AM–5 PM), and you're at the office all day—ask for another option.

#### 🔀 Nhánh B: Xin hoàn tiền luôn vì cần dùng gấp cuối tuần (Ask for a refund)
- **Mục tiêu lượt 1:** Giải thích bạn cần giày chạy cuối tuần này nên không chờ đổi được, muốn gửi trả và hoàn tiền.
- **Gợi ý 1:** My order arrived with the wrong color, / and the box is damaged too. / Because I need these shoes this weekend, / I'd like to return them / and ask for a refund.
- **Phản hồi (Shop Support):** I understand. We can give you store credit today, or refund your card in five business days after we receive the shoes. Which do you prefer?
- **Mục tiêu lượt 2:** Chọn hoàn tiền về thẻ (không lấy voucher) và hỏi rõ bao lâu nhận được nhãn gửi trả.
- **Gợi ý 2:** I'd rather get a card refund / instead of store credit. / Could you tell me / when you'll email me the return label?
- **Biến cố Tầng 3 (Gemini Twist):** The support agent says original shipping ($5) isn't normally refunded—politely push back because the mistake was on their side.

#### 🔀 Nhánh C: Cân nhắc giữ đôi màu trắng nếu được giảm giá (Keep with discount)
- **Mục tiêu lượt 1:** Hỏi xem nếu bạn giữ luôn đôi màu trắng cho đỡ mất công đổi trả thì shop có hỗ trợ giảm một phần tiền không.
- **Gợi ý 1:** Even though I ordered blue, / these white shoes fit fine. / To save time for both of us, / would it be possible / to keep them with a small discount?
- **Phản hồi (Shop Support):** We can offer a 15% partial refund if you keep them, or a full free exchange if you prefer blue.
- **Mục tiêu lượt 2:** Xác nhận rõ số tiền hoàn 15% là bao nhiêu và khi nào tiền về thẻ.
- **Gợi ý 2:** That makes sense—I'll keep them. / Just to make sure, / how much is the 15% refund, / and when will it show up on my card?
- **Biến cố Tầng 3 (Gemini Twist):** After checking the shoes closely, you notice a small glue stain near the toe and need to decide whether to still keep them or switch to a return.

## Block 3: 💼 Chuyện Công Việc — Asking & Clarifying (22 mins)

> **Bối cảnh:** Finance nhắn "The dashboard numbers look wrong again" mà không nói rõ ngày hay chỉ số nào · **Toolbox gợi ý:** `check the numbers` · `find the cause` · `Do you mean [A] or [B]?` · `Once + S + V hiện tại...` · **Không có 1 đáp án đúng duy nhất** — chọn nhánh bạn muốn đi, gõ theo ý mình rồi đấu tiếp biến cố với Gemini.

- **Opening (Finance Lead):** Hey, the dashboard numbers look wrong again—they don't match my spreadsheet. Can you fix it quickly?

#### 🔀 Nhánh A: Khoanh vùng nhanh: hỏi rõ chỉ số nào & ngày nào (Pin down the example)
- **Mục tiêu lượt 1:** Hỏi xem họ đang xem tổng ngày hay tổng tháng, và xin 1 ví dụ cụ thể để kiểm tra ngay.
- **Gợi ý 1:** Sure, I'll look into it right away. / Do you mean the daily total / or the monthly total? / Could you send me one example date / so I can find the cause faster?
- **Phản hồi (Finance Lead):** It's yesterday's daily revenue—your dashboard shows $42,000, while my spreadsheet has $45,500.
- **Mục tiêu lượt 2:** Xác nhận sẽ kiểm tra chênh lệch $3,500 đó ở file nguồn và hẹn thời gian báo lại.
- **Gợi ý 2:** Got it, thanks for the clear numbers. / Once I check the source file / for that $3,500 gap, / I'll send you an update / in about 30 minutes.
- **Biến cố Tầng 3 (Gemini Twist):** Finance replies that they actually included pending orders in their spreadsheet while your dashboard only counts paid orders—explain the difference simply.

#### 🔀 Nhánh B: Kiểm tra bộ lọc & múi giờ trước khi sửa code (Check filters & time zone)
- **Mục tiêu lượt 1:** Hỏi rõ bảng tính của Finance đang tính theo giờ Việt Nam hay UTC và có lọc đơn hoàn tiền không.
- **Gợi ý 1:** Before I change anything in the pipeline, / let's check the numbers with the same rules. / Could you tell me / which time zone your spreadsheet uses, / and whether it includes refunds?
- **Phản hồi (Finance Lead):** Mine uses Vietnam time and doesn't remove refunds yet. Does the dashboard run on UTC?
- **Mục tiêu lượt 2:** Xác nhận đúng là lệch ở múi giờ hoặc đơn hoàn tiền, và hỏi xem họ muốn hai bên thống nhất theo quy tắc nào.
- **Gợi ý 2:** Yes, the dashboard uses UTC / and removes refunds automatically. / Do you want me to keep that rule, / or match your spreadsheet settings?
- **Biến cố Tầng 3 (Gemini Twist):** Finance says their director prefers seeing gross revenue before refunds—ask whether adding a second column works for both teams.

#### 🔀 Nhánh C: Báo đang chờ file gốc đồng bộ và xin 30 phút kiểm tra (Verify before guessing)
- **Mục tiêu lượt 1:** Nói bạn chưa muốn đoán vội, xin 30 phút kiểm tra file tải lên sáng nay rồi báo lại nguyên nhân rõ ràng.
- **Gợi ý 1:** I don't want to guess before I check the logs. / We're waiting for / one partner file to finish syncing, / so give me 30 minutes / to find the cause and update you.
- **Phản hồi (Finance Lead):** Okay, I have a budget review at 11 AM. Should I hold off on sharing the dashboard link until you reply?
- **Mục tiêu lượt 2:** Khuyên họ tạm khoan gửi bản mới, hoặc dùng số hôm qua đã xác nhận trong lúc chờ.
- **Gợi ý 2:** Yes, please wait for me / to confirm the numbers first. / If you need something before 11, / you can use yesterday's verified file.
- **Biến cố Tầng 3 (Gemini Twist):** At 10:45 AM, you discover the pipeline actually worked fine—Finance accidentally filtered out one region in Excel. Tell them politely without making them feel bad.

## Block 4: 📝 Chốt lỗi & Lưu cụm hay (5 mins)

Ghi **2–3 lỗi có thật** từ các lượt bạn vừa gõ hoặc từ phản hồi `Fix:` của Gemini. Nếu câu trả lời tự nhiên và không có lỗi nổi bật, đừng tự bịa lỗi. Chọn thêm **1–2 collocation hoặc khung câu** bạn thấy đắc dụng nhất để lưu vào FSRS.

| Câu đã viết (❌) | Cách sửa (✅) | Nhóm lỗi | Cụm cần tái luyện | Mức độ |
|---|---|---|---|---|
| | | | | |

Form bên dưới tự lưu theo tài khoản qua D1 khi đồng bộ. Cuối tuần bấm **📦 Xuất dữ liệu tuần** để tổng hợp lỗi lặp và chuẩn bị tuần sau.

**Ngày bận (~25 phút):** Chọn trọn **1 trong 2 câu chuyện** (hôm nay Đời thường, mai Công việc) + 3 phút ghi lỗi.
**Input riêng:** 4 bài nghe + 4 bài chép chính tả TOEIC, phân tích transcript và FSRS đến hạn; không tính vào 50 phút Output.
