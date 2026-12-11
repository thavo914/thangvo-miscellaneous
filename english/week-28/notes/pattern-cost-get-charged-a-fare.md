# 📘 Week 28 Curriculum Note: `get charged a fare` (`Show [X] your ticket, so you won't get charged...`)

> **Target Week**: Week 28  
> **Type**: Practical Instruction & Fee Avoidance (`Show [someone] [X], so you won't get charged a fare.`)  
> **Core Concept**: Giving a quick instruction to prevent someone from being billed unnecessarily (`get charged a fare` / `get charged for...`), and distinguishing `fare` (transport ticket cost) from `fee` (service charge). *(Vietnamese: Dặn dò cách tránh bị thu phí oan (`so you won't get charged a fare`) và phân biệt `fare` (tiền vé tàu/xe) với `fee` (lệ phí dịch vụ).)*

---

## 🧠 1. Linearthinking Dissection & Sound-Block Chunking

### A. Linearthinking Breakdown
* **Full Sentence**: `Show the driver your train ticket, so you won't get charged a fare.`
* **Core Skeleton (`Instruction ➔ Prevent Cost`)**:
  `Show the driver your ticket` ➔ `so you won't get charged a fare.`
* **Ngữ pháp hay**:
  * `Show + [Person] + [Thing]` (`Show the driver your train ticket` — không dùng `to`).
  * `get + V3` (`get charged`) = bị động mang sắc thái **"bị tính tiền"** ngoài ý muốn.

### B. Sound-Block Chunking (`/`)
```text
[Show the driver] / [your train ticket,] / [so you won't] / [get charged a fare.]
        └─                  └─                  └─                  └─
  Action Starter       Proof Chunk        Prevention Link      Billing Passive
```

---

## 🌟 2. Core Vocabulary & Mechanics

* **`get charged [a fare / a fee / extra]`** *(hoặc `get charged for [something]`)*:
  * Bị tính tiền / bị thu phí.
  * *Ví dụ hay gặp*: **`get double-charged`** (bị trừ tiền 2 lần), **`get charged a cancellation fee`** (bị phạt phí hủy), **`get charged for a full-table scan`** (bị tính tiền quét toàn bảng trên BigQuery/Snowflake).
* **`fare` vs. `fee`** *(Cặp rất dễ nhầm)*:
  * **`fare`**: Tiền **vé đi lại / vận chuyển** (`bus fare`, `train fare`, `taxi fare`, `airfare`).
  * **`fee`**: **Lệ phí dịch vụ / phạt / học phí** (`shipping fee`, `late fee`, `service fee`, `tuition fee`).

---

## 📚 3. Categorized Usages & Real-Life Examples

### Domain A: Travel, Transit & Everyday Billing
* **Bus / Train Transfer**:
  * *"Show the driver your train ticket, so you won't get charged a fare."*
* **Subscriptions / Hotels**:
  * *"Cancel the free trial before Sunday, so you won't get charged for next month."*

### Domain B: Data Engineering & Cloud Billing (`get charged for...`)
* **Preventing Cloud Cost Spikes**:
  * *"Always add a partition date filter in BigQuery, so you won't get charged for scanning the entire table."*
  * *"Remember to shut down idle dev clusters on Friday, so we don't get charged over the weekend."*

---

## 💡 4. Proactive Native Alternatives & Sibling Collocations

| Style / Register | Expression / Sentence | Practical Nuance / When to Use |
| :--- | :--- | :--- |
| **User's Sentence (10/10 Native)** | *"Show the driver your train ticket, **so you won't get charged a fare**."* | Chuẩn bản xứ 100%, tự nhiên và thực tế. |
| **Present Simple Prevention (⚡)** | *"Show the driver your train ticket **so you don't get charged**."* | Trong văn nói Mỹ, `so you don't get charged` (hiện tại đơn) còn phổ biến ngang với `so you won't get charged` khi nói về quy tắc chung. |
| **Alternative Verb (`have to pay`)** | *"...so **you don't have to pay** for the bus."* | Đơn giản tuyệt đối (Plain English) khi nói nhanh. |

---

## ⚠️ 5. Common Pitfalls & Vietlish Traps

| ❌ Common Mistake / Vietlish | ✅ Natural Native English | Why / Linguistic Reason |
| :--- | :--- | :--- |
| *"Show **to** the driver your ticket."* | *"Show **the driver** your ticket."* | Cấu trúc **`Show + [Person] + [Object]`** đi thẳng với người, không thêm `to`. |
| *"get charged a bus **fee**"* | *"get charged a **fare**"* | Tiền vé tàu xe luôn dùng **`fare`**, không dùng `fee`. |
| *"so you won't **charge** a fare."* *(thiếu bị động)* | *"so you won't **get charged** a fare."* | Bạn là người *bị thu tiền* $\rightarrow$ bắt buộc dùng bị động **`get charged`** (hoặc `be charged`). |

---

## 🎯 6. Lesson Integration Blueprint (For `/generate-english-lesson`)

### A. Grammar / Template Slot Formula
* `[Show the driver X / Add a filter], / so you [won't / don't] get charged / [a fare / for a full scan].`

### B. Practice Drill
* **Drill Prompt (VN ➔ EN)**: *"Hãy đưa cho tài xế xem vé tàu của bạn để bạn không bị tính thêm tiền vé xe buýt nhé."* / *"Nhớ thêm bộ lọc ngày vào câu SQL để không bị tính phí quét toàn bộ bảng."*
* **Suggested Answer**: *"Show the driver / your train ticket, / so you won't / get charged a fare."* / *"Remember to add a date filter / to the SQL query, / so you don't get charged / for scanning the whole table."*

### C. AI Speaking Simulation Prompt
* *"In ChatGPT Voice Mode, finish the Lake District announcement by telling passengers what to show the bus driver so they don't pay twice, using `Show the driver...` and `get charged a fare`."*
