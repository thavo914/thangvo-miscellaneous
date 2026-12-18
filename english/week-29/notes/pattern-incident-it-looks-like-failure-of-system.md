# Note: Incident Explanation (`It looks like...`, `due to the failure of...`)

- **Target Week**: Week 29 (Staging)
- **Category**: Pattern & Tech Incident Communication
- **Level**: B1–B2 (Daily Spoken & Workplace)
- **Status**: 🟢 Ready

---

## 1. Original Snippet & Sound-Block Chunking

> **"It looks like / some of the online transactions that day / were repeated / due to the failure of / our electronic payment system."**

### Linearthinking Breakdown
- `[Soft Observation]` **It looks like**
- `[What Happened]` **some of the online transactions that day were repeated**
- `[Root Cause]` **due to the failure of our electronic payment system.**

---

## 2. Core Phrases & Grammar Mechanics

### A. `It looks like + [S + V]`
- **Meaning**: Có vẻ như là... (cách mở đầu cực tự nhiên khi giải thích nguyên nhân ban đầu dựa trên log/dữ liệu vừa xem).
- **Grammar**: Đứng sau `It looks like` là một mệnh đề bình thường (`some transactions were repeated`), không đảo ngữ.

### B. `due to the failure of our electronic payment system`
- **Meaning**: Do sự cố / lỗi sập của hệ thống thanh toán điện tử bên chúng tôi.
- **Simpler & Punchier Tech/Spoken Alternatives**:
  - **`due to a failure in our payment system`** (dùng `in` nghe nhẹ hơn `the ... of` một chút)
  - **`due to a glitch in our payment system`** (`glitch` = lỗi kỹ thuật nhỏ — nghe dịu hơn với khách hàng)
  - **`because our payment system went down / failed`** (ngắn và tự nhiên nhất khi nói trong standup với team)

### C. `some of the [Plural Noun]` & `that day`
- **`some of the online transactions`**: Có `the` vì chỉ nhóm giao dịch cụ thể của ngày hôm đó (`that day`).
- **`that day`**: Không thêm `on` trước `that day` (*❌ on that day* trong văn nói thường lược luôn thành **`that day`**).

---

## 3. Categorized Usages (Chunked for Speaking)

### 1. Daily Spoken / Support
- *"It looks like / your order went through twice / because our payment system had a glitch."*
- *"Some of the receipts that day / didn't print / due to a printer failure."*

### 2. Workplace / Data Engineering
- *"It looks like / some of the batch jobs that night / were duplicated / due to a scheduler failure."*
- *"The dashboard numbers were delayed / because our ingestion pipeline went down."*
- *"It looks like / a few events were dropped / due to a network issue."*

---

## 4. Proactive Native Alternatives

| Ngữ cảnh | Câu gốc | Cách nói gọn & tự nhiên hơn (`/`) |
| :--- | :--- | :--- |
| **Chat / Standup với team Tech** | *due to the failure of our electronic payment system* | **"because our payment system went down"** / **"due to a payment system failure"** |
| **Trấn an khách hàng (CS)** | *due to the failure of our electronic payment system* | **"due to a glitch in our payment system"** |

---

## 5. Common Pitfalls (Lỗi hay gặp)

- ❌ *"It looks like **that** some transactions..."* → ✅ Không dùng `that` sau `It looks like`: **`It looks like some transactions...`**.
- ❌ *"due to **our payment system failed**"* → ✅ Sau `due to` là **cụm danh từ** (`the failure of...`), còn muốn dùng `S + V` phải dùng **`because`**: **`because our payment system failed`**.

---

## 6. Lesson Integration Blueprint (For `/generate-weekly-ai-practice`)

- **Grammar Contrast (`due to + Noun` vs. `because + S + V`) & Incident Roleplay**:
  - Pair with Notes #49–#50 (`questionable charge`, `double-charged me`) so the learner plays both the customer calling in and the support/data engineer explaining the root cause cleanly!
