# 📘 Week 28 Curriculum Note: `exchanges within 30 days of purchase` & `in its original state`

> **Target Week**: Week 28  
> **Type**: Policy & Conditional Rule Pattern (`We offer exchanges within 30 days of purchase, as long as [X] is in its original state.`)  
> **Core Concept**: Stating a clear policy with a time window (`within 30 days of purchase`) and a strict condition (`as long as ... is in its original state / condition`). *(Vietnamese: Nêu chính sách kèm khung thời gian (`within 30 days of purchase`) và điều kiện đi kèm (`as long as ... is in its original state`).)*

---

## 🧠 1. Linearthinking Dissection & Sound-Block Chunking

### A. Linearthinking Breakdown
* **Clause 1 (Policy + Time Window)**: `We offer exchanges within 30 days of purchase,`
  * **Core Skeleton (`S - V - O`)**: `We offer exchanges within 30 days.`
* **Clause 2 (Condition — `as long as`)**: `as long as the book is in its original state.`
  * **Core Skeleton**: `the book is in its original state.`
* **Logical Chain (`Policy ➔ Time Limit ➔ Condition`)**:
  `Offer (We offer exchanges)` ➔ `Time Window (within 30 days of purchase)` ➔ `Condition (as long as the book is in its original state)`

### B. Sound-Block Chunking (`/`)
```text
[We offer exchanges] / [within 30 days of purchase,] / [as long as] / [the book is] / [in its original state.]
        └─                         └─                      └─             └─                  └─
   Policy Chunk              Time-Limit Chunk         Condition Link   Subject+Verb      Condition Chunk
```

---

## 🌟 2. Core Vocabulary & Mechanics

* **`within 30 days of purchase`**:
  * Trong vòng 30 ngày kể từ ngày mua hàng.
  * **Giới từ chuẩn**: Sau `within [duration]` dùng **`of purchase`** (không dùng `from buy` hay `after buying`). Không cần `the` trước `purchase`.
* **`as long as + [Clause]`**:
  * *"Miễn là / Với điều kiện là..."* — liên từ điều kiện cực kỳ thông dụng trong cả giao tiếp hàng ngày lẫn thỏa thuận công việc.
* **`in its original state`** *(hoặc **`in its original condition`**)*:
  * Ở trạng thái nguyên vẹn ban đầu (không rách, không viết vẽ, chưa bị hỏng do người dùng).
  * *Phân biệt sắc thái nhẹ*:
    * Bán lẻ / đồ vật: **`in its original condition`** rất phổ biến.
    * Kỹ thuật / hệ thống: **`in its original state`** (*"rollback the table to its original state"*).

---

## 📚 3. Categorized Usages & Real-Life Examples

### Domain A: Retail, Store Policies & Services
* **Store Return / Exchange**:
  * *"We offer exchanges within 30 days of purchase, as long as the book is in its original state."*
* **Subscription / Refund**:
  * *"We offer full refunds within 14 days of purchase, as long as you haven't used the license key."*

### Domain B: Data Engineering & SLA / Rollback Agreements (`within [X] of...` & `as long as`)
* **Data Retention / Restore Window**:
  * *"We can restore any deleted table within 7 days of deletion, as long as snapshots are enabled."*
* **Schema / API Flexibility**:
  * *"You can rename the staging columns anytime, as long as the final output schema stays the same."*

---

## 💡 4. Proactive Native Alternatives & Sibling Collocations

| Style / Register | Expression / Sentence | Practical Nuance / When to Use |
| :--- | :--- | :--- |
| **User's Sentence (10/10 Policy)** | *"We offer **exchanges within 30 days of purchase**, **as long as** the book is **in its original state**."* | Rất chuẩn, lịch sự, rõ ràng như chính sách cửa hàng chuyên nghiệp. |
| **Retail Natural Alternative (⚡)** | *"We offer exchanges within 30 days of purchase, **as long as it's in its original condition**."* | **`in its original condition`** là cụm cực phổ biến ở các cửa hàng bán lẻ (có thể dùng `it's` thay cho lặp lại `the book`). |
| **Workplace / Tech Conditional** | *"**Provided that**..."* (trang trọng) / *"**As long as**..."* (tự nhiên hàng ngày) | Trong hội thoại và Slack, luôn ưu tiên **`as long as`**. |

---

## ⚠️ 5. Common Pitfalls & Vietlish Traps

| ❌ Common Mistake / Vietlish | ✅ Natural Native English | Why / Linguistic Reason |
| :--- | :--- | :--- |
| *"within 30 days **from buying**"* | *"within 30 days **of purchase**"* | Cụm chuẩn bản xứ tính mốc thời gian từ khi mua là **`within [X] days of purchase`**. |
| *"as long as the book is **on** its original state"* | *"...is **in** its original state"* | Trạng thái / tình trạng luôn đi với giới từ **`in`** (`in good condition`, `in its original state`). |
| *"**if only** the book is in its original state"* *(nhầm nghĩa)* | *"**as long as** the book is..."* | *"Miễn là..."* dùng **`as long as`** (`if only` mang nghĩa *"giá mà..."* dùng cho ước muốn). |

---

## 🎯 6. Lesson Integration Blueprint (For `/generate-english-lesson`)

### A. Grammar / Template Slot Formula
* `We offer [exchanges/refunds/restores] / within [30 days] of [purchase/event], / as long as / [Subject] is in [its original state / good condition].`
* *Engineering Example*: `We support point-in-time recovery / within 7 days of an incident, / as long as / the transaction logs are intact.`

### B. Practice Drill
* **Drill Prompt (VN ➔ EN)**: *"Bên mình hỗ trợ đổi trả trong vòng 30 ngày kể từ ngày mua, miễn là cuốn sách vẫn còn nguyên trạng như ban đầu."*
* **Suggested Answer**: *"We offer exchanges / within 30 days of purchase, / as long as / the book is / in its original state."*

### C. AI Speaking Simulation Prompt
* *"In ChatGPT Voice Mode, roleplay as a bookstore clerk explaining the 30-day exchange policy and its condition to a customer using `within 30 days of purchase`, `as long as`, and `in its original state`."*
