# 🔄 Hướng Dẫn Điều Chỉnh Giáo Án Theo HRV (HRV-Based Adaptation Guide)
**Sơ đồ ra quyết định hàng ngày dựa trên chỉ số HRV buổi sáng**

---

## 📊 Cây Quyết Định HRV Buổi Sáng (Morning HRV Decision Tree)

```
Thức dậy → Đo chỉ số HRV (Garmin HRV Status hoặc HRV4Training)
         ↓
         
HRV < 45ms  HOẶC  Garmin báo "Unbalanced" (Mất cân bằng)?
├─ CÓ → 🔴 ĐỎ (RED): Thay thế MỌI buổi tập chất lượng (quality session) bằng chạy nhẹ Zone 2
│           • Bỏ hoàn toàn Finish Strong
│           • Nếu hôm nay là Thứ Ba: chỉ chạy easy Zone 2, không tempo/intervals
│           • Nếu hôm nay là ngày nghỉ: giữ nguyên Rest
│           • Ưu tiên số 1: NGỦ + RECOVERY
│
└─ KHÔNG → HRV 45–49ms  HOẶC  Garmin báo "Low" (Thấp)?
        ├─ CÓ → 🟡 VÀNG (YELLOW): Giảm cường độ (Intensity)
        │           • Thứ Ba: chỉ chạy easy tempo, RPE ≤ 6 tối đa
        │           • Không chạy các đoạn Finish Strong
        │           • Dừng ngay nếu HR tăng cao hoặc cảm giác quá nặng
        │
        └─ KHÔNG → HRV ≥ 50ms  VÀ  Garmin "Balanced" (Cân bằng) từ 2+ ngày?
                ├─ CÓ → 🟢 XANH (GREEN): Tập đúng theo kế hoạch
                │           • Thứ Ba: tập đầy đủ quality session như giáo án
                │           • Được phép chạy Finish Strong vào MLR và LR
                │           • Tuân thủ mọi chi tiết buổi tập
                │
                └─ HRV ≥ 55ms  VÀ  Garmin "Balanced" từ 3+ ngày?
                            └─ CÓ → 🟢+ THƯỞNG (BONUS): Có thể tăng nhẹ khối lượng
                                        • Long run: có thể tăng 5–10% (VD: 20→22 km)
                                        • Vẫn giữ trong giới hạn tăng tối đa 10%/tuần
                                        • Được phép chạy Finish Strong
```

---

## 🚦 Bảng Tra Cứu Nhanh (Quick Reference Table)

| HRV | Trạng Thái Garmin | Thứ Ba | MLR / LR | Finish Strong |
|-----|-------------------|--------|----------|---------------|
| < 45ms | Bất kỳ | **Easy Zone 2** | **Easy MAF** | ❌ Bỏ qua |
| 45–49ms | Low | **Easy Tempo**, RPE ≤ 6 | **Easy MAF** | ❌ Bỏ qua |
| ≥ 50ms | Balanced 2+ ngày | Đủ **quality session** | Bình thường | ✅ Đủ điều kiện |
| ≥ 55ms | Balanced 3+ ngày | Đủ **quality** + tùy chọn tăng 5–10% **volume** | Bình thường + tùy chọn tăng | ✅ Đủ điều kiện |

---

## 📋 Danh Sách Kiểm Tra Finish Strong (Eligibility Checklist)

Trước khi chạy đoạn **Finish Strong** ở buổi **MLR Thứ Năm/Thứ Sáu** hoặc **LR Thứ Bảy/Chủ Nhật**, phải thỏa mãn TẤT CẢ các điều kiện sau:

```
[ ] HRV buổi sáng ≥ 50ms
[ ] Garmin báo "Balanced" từ 2 ngày liên tiếp trở lên
[ ] Hôm nay KHÔNG phải ngày ngay sau một buổi Finish Strong (không chạy liên tiếp)
[ ] Tuần này KHÔNG phải recovery week (Tuần 4, 8, 12)

Nếu Thứ Ba tuần đó đã chạy FULL quality session:
    → Giới hạn Finish Strong tối đa 1 km (không chạy 2 km)

Giới hạn theo giai đoạn (Phase restrictions):
    → Base (Tuần 1–4): Chỉ chạy MRP, tối đa 1 km
    → Build (Tuần 5–10): MRP hoặc Tempo, 1–2 km
    → Peak (Tuần 11–14): MRP hoặc Tempo, 1–2 km (tối đa 1 km nếu Thứ Ba đã chạy full quality)
    → Taper (Tuần 15–16): Chỉ chạy MRP, tối đa 1 km

Đạt đủ mọi điều kiện? → Thực hiện Finish Strong
Trượt bất kỳ điều kiện nào? → Chạy thuần MAF, không Finish Strong
```

---

## 🔴 Quy Trình Cờ Đỏ — Khi Nào Cần Giảm Tải Ngay Lập Tức

Dừng buổi tập hoặc giảm cường độ NGAY LẬP TỨC nếu thấy:

| Tín Hiệu (Signal) | Hành Động (Action) |
|-------------------|--------------------|
| **HR** > 147 bpm trong buổi chạy **"easy"** | Đi bộ đến khi **HR** hạ xuống 140, rồi chạy chậm lại |
| **RPE** nhảy từ 5 lên 8 dù **pace** không đổi | Đây là căng thẳng tim mạch (**cardiac stress**) — lùi cường độ ngay |
| Thở dốc nặng nhọc ở mức gắng sức **"easy"** | Dừng lại, đi bộ, đánh giá lại cơ thể |
| Chân nặng trĩu VÀ **HR** tăng cao | Kết thúc buổi tập sớm — đây là mệt mỏi tích lũy (**accumulated fatigue**) |
| Buồn nôn hoặc chóng mặt khi đang chạy | Dừng ngay lập tức, ngồi xuống, bù nước (**hydrate**) |

---

## 📈 Mẹo Theo Dõi HRV (HRV Tracking Tips)

**Thời điểm đo HRV:**
- Mỗi sáng ngay khi vừa thức dậy, trước khi đứng lên khỏi giường.
- Nằm yên 2 phút rồi tiến hành đo.
- Đo vào khung giờ cố định mỗi ngày (±15 phút).

**Mức "bình thường" của riêng bạn (khoảng HRV 40–49ms):**
- Đường nền trung bình (**baseline**) của bạn là ~40–49ms.
- Mức "Tốt" = cao hơn trung bình 7 ngày cá nhân.
- Mức "Thấp" = tụt hơn 8–10ms so với trung bình 7 ngày cá nhân.

**Xu hướng HRV quan trọng hơn chỉ số đơn lẻ:**
- Chỉ số thấp 1 ngày sau buổi tập nặng = bình thường, tập thận trọng.
- **HRV** giảm 3+ ngày liên tiếp = mệt mỏi toàn hệ thống → chèn thêm ngày **recovery**.
- **HRV** tăng dần trong tuần **build** = cơ thể thích nghi cực tốt với giáo án.

**Mục tiêu đèn xanh HRV:**
| Giai Đoạn (Phase) | Target HRV Cho Quality Session Thứ Ba |
|-------------------|---------------------------------------|
| Base (Tuần 1–4) | ≥ 48ms (chưa có buổi quality, chỉ theo dõi) |
| Build (Tuần 5–10) | ≥ 50ms |
| Peak (Tuần 11–14) | ≥ 50ms, lý tưởng là 52ms+ |
| Taper (Tuần 15–16) | Theo dõi xu hướng tăng; mục tiêu 55ms+ vào sáng **race** |

---

## 💤 Đòn Bẩy Phục Hồi (Kéo Ngay Nếu HRV Kẹt Ở Mức Thấp)

Khi **HRV** duy trì dưới 45ms từ 2+ ngày liên tiếp, xử lý theo thứ tự ưu tiên:

1. **Giấc ngủ (Sleep)** — Ngủ thêm 30–60 phút. Đi ngủ sớm hơn. Không dùng màn hình sau 9 giờ tối.
2. **Dinh dưỡng (Nutrition)** — Tăng **carbs** (tập **aerobic** làm cạn **glycogen**). Ăn trong vòng 45 phút sau chạy.
3. **Giảm Stress** — Áp lực công việc, xã hội ảnh hưởng tới **HRV** không kém gì chạy bộ.
4. **Giảm tải ngoài chạy bộ** — Cắt giảm thời gian đứng, đi bộ nhiều và các hoạt động phụ không cần thiết.
5. **Giảm khối lượng tập** — Nếu áp dụng các bước trên 48h vẫn không cải thiện, hãy rút ngắn hoặc bỏ buổi tập.
6. **Magnesium Glycinate** — Uống 300–400mg trước khi ngủ mỗi tối để hỗ trợ trực tiếp cho **HRV**.

---

## 🗓️ Nhịp Độ Kiểm Tra HRV Hàng Tuần

| Thứ | Hành Động Với HRV |
|-----|-------------------|
| **Thứ Hai** | Đo: lấy chỉ số **baseline** sau ngày nghỉ. Làm mốc khởi đầu tuần. |
| **Thứ Ba** | Đo: quyết định có chạy **quality session** không (xem bảng trên). |
| **Thứ Tư** | Đo: kiểm tra mức độ **recovery** sau buổi Thứ Ba. |
| **Thứ Năm** | Theo dõi xu hướng giữa tuần trước buổi **MLR**. |
| **Thứ Sáu** | Đo: kiểm tra trạng thái sẵn sàng trước ngày **Long Run** Thứ Bảy. |
| **Thứ Bảy** | Ngày **Long Run** — kiểm tra mức độ sẵn sàng **Finish Strong**. |
| **Chủ Nhật** | Đo: đánh giá mức độ tiêu hao sau **Long Run**. |

> **Quy tắc vàng**: **HRV** tụt sau các buổi tập nặng (Thứ Ba) là hoàn toàn bình thường. Điều quan trọng là khả năng hồi phục vào Thứ Tư/Thứ Năm. Nếu đến Thứ Năm vẫn chưa hồi phục, Thứ Ba tuần sau cần chạy nhẹ hơn.
