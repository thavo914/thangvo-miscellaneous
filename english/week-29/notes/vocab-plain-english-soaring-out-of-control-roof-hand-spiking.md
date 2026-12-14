# 📘 Week 29 Curriculum Note: `soaring out of control` (B2–C1) & Everyday Alternatives (`going through the roof`, `getting out of hand`, `spiking`)

> **Target Week**: Week 29  
> **Type**: B1–B2 Plain English Nuance Map (`soaring out of control` vs. `going through the roof`, `jumping way too fast`, `getting out of hand`, `spiking`)  
> **Core Concept**: Describing rapid cost or metric surges vividly (`soaring out of control`) and having instant B1–B2 spoken alternatives (`going through the roof`, `getting out of hand`, `spiking`) ready for FinOps and daily standups. *(Vietnamese: Diễn đạt xu hướng tăng phi mã mất kiểm soát (`soaring out of control`) và các cụm B1–B2 tự nhiên khi nói về chi phí/chỉ số tăng vọt (`going through the roof`, `getting out of hand`, `spiking`).)*

---

## 🧠 1. Linearthinking Dissection & Sound-Block Chunking

### A. Tư duy chọn từ (`Soaring Out of Control` ➔ Exact Everyday Nuance)
* **Tăng phi mã mất kiểm soát (hình ảnh mạnh, báo chí/báo động)** ➔ **`soaring out of control`**
* **Tăng kịch trần (hóa đơn, giá cả — thành ngữ B2 cực phổ biến)** ➔ **`going through the roof`**
* **Nhảy quá nhanh (B1 — siêu đơn giản)** ➔ **`jumping way too fast`** / **`rising fast`**
* **Bắt đầu vượt tầm kiểm soát / khó xử lý (B2 công sở)** ➔ **`getting out of hand`**
* **Tăng dựng đứng trên biểu đồ (B2 — Dân Tech/Data)** ➔ **`spiking`**

### B. Sound-Block Chunking (`/`)
```text
[Our cloud bills] / [have been soaring out of control] / [over the last few months.]
       └─                         └─                                └─
  Cost Subject              Continuous Surge                   Time Span

[If we don't optimize our queries,] / [these costs] / [will get out of hand.]
                 └─                        └─                  └─
           Condition Chunk            Cost Subject        Escalation Idiom
```

---

## 🌟 2. Core Vocabulary & Nuance Table

| Cụm từ (CEFR) | Nghĩa & Ngữ cảnh chuẩn | Ví dụ mẫu tự nhiên |
| :--- | :--- | :--- |
| **`soaring out of control`** *(B2–C1)* | Tăng vọt phi mã mất kiểm soát (`are soaring...` / `have been soaring...`). | *"Our cloud bills **have been soaring out of control** over the last few months."* |
| **`going through the roof`** *(B2 — Idiom)* | Tăng kịch trần (cực hay dùng cho hóa đơn, giá nhà, chi phí). | *"Our cloud costs **are going through the roof** lately."* |
| **`jumping way too fast`** *(B1)* | Nhảy vọt quá nhanh — trực diện, dễ nói nhất. | *"Our storage bills **have been jumping way too fast**."* |
| **`getting out of hand`** *(B2 — Công sở)* | Bắt đầu vượt tầm kiểm soát / khó xử lý (nhẹ hơn `out of control` một chút). | *"If we don't optimize our queries, these costs **will get out of hand**."* |
| **`spiking`** *(B2 — Tech/Data)* | Tăng dựng đứng / nhảy vọt đột biến trên biểu đồ. | *"Our BigQuery spend **has been spiking** every Monday."* |

---

## 📚 3. Categorized Usages & Real-Life Examples

### Domain A: Data Engineering & Cloud FinOps
* **Cost Alerts & Query Tuning**:
  * *"Our Snowflake spend has been **going through the roof** since we added hourly refreshes."*
  * *"CPU usage **spiked** right after the 9 AM backfill started."*
  * *"Without retention rules, S3 storage costs **will get out of hand** quickly."*

### Domain B: Daily Life & Inflation
* **Groceries / Rent**:
  * *"Rent in this neighborhood has been **going through the roof** over the past year."*

---

## ⚠️ 4. Common Pitfalls & Vietlish Traps

| ❌ Common Mistake / Vietlish | ✅ Natural Native English | Why / Linguistic Reason |
| :--- | :--- | :--- |
| *"Cloud bills **were soared** out of control."* | *"Cloud bills **soared** / **have been soaring** out of control."* | `soar` là **nội động từ** (tự tăng vọt) $\rightarrow$ **không bao giờ dùng bị động** (`was soared`). |
| *"going **over** the roof"* *(nhầm giới từ)* | *"going **through** the roof"* | Thành ngữ cố định là **`go through the roof`** (đâm xuyên mái nhà!). |
| *"getting out of **hands**"* *(thêm `s`)* | *"getting out of **hand**"* | Thành ngữ cố định dùng số ít **`hand`** (`out of hand`). |

---

## 🎯 5. Lesson Integration Blueprint (For `/generate-weekly-ai-practice`)

### A. Grammar / Template Slot Formula
* `[Our cloud bills / Storage costs] / have been [soaring out of control / going through the roof / spiking] / over the last few months.`
* `If we don't [optimize X], / these costs will / get out of hand.`

### B. Practice Drill
* **Drill Prompt (VN ➔ EN)**: *"Chi phí BigQuery của tụi mình dạo này tăng kịch trần luôn rồi—nếu mình không tối ưu mấy câu query, chi phí sẽ vượt tầm kiểm soát mất."*
* **Suggested Answer**: *"Our BigQuery costs / have been going through the roof lately—/ if we don't optimize our queries, / these costs will get out of hand."*

### C. AI Speaking Simulation Prompt
* *"In ChatGPT Voice Mode, raise an urgent FinOps alert about rising cloud bills using `soaring out of control`, `going through the roof`, `spiking`, and `get out of hand`."*
