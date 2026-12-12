# TÀI LIỆU THIẾT KẾ HỆ THỐNG (SYSTEM DESIGN DOCUMENT)
## Dự án: Hệ Thống Hỗ Trợ Học Tiếng Anh Giao Tiếp Theo Ngữ Cảnh (SpeakingAI)

> **Phiên bản:** 2.0 (Cập nhật Kiến trúc Luồng học AI-Powered Speaking Journey, Dashboard Đa Chu kỳ & Mini-game Ghép Cầu)  
> **Tác giả:** Huỳnh Thị Ngọc Bội (MSSV: 110123071 – Lớp: DA23TTB)  
> **Giảng viên hướng dẫn:** ThS. Phạm Minh Đương  
> **Đơn vị:** Khoa Công nghệ Thông tin – Trường Kỹ thuật và Công nghệ  

---

## 1. Tổng Quan Kiến Trúc Hệ Thống (System Architecture)

Hệ thống được thiết kế theo mô hình **Client - Server Decoupled Architecture** tách biệt hoàn toàn giữa tầng hiển thị và tầng dịch vụ nghiệp vụ.

```mermaid
flowchart TD
    subgraph Client["Frontend Client (React + Vite + TailwindCSS)"]
        UI["UI Components & Pages (Dashboard, Scenarios, Chat, Games)"]
        SpeechEngine["Speech Engine (Web Speech API / MediaRecorder)"]
        StateContext["Auth & State Management Contexts"]
    end

    subgraph Server["Backend Server (Node.js + Express REST API)"]
        Routes["API Gateway / Routers"]
        Controllers["Controllers (Auth, Dashboard, Session, Gemini, Game)"]
        Services["Business Services (GeminiService, SpeakingStatsService)"]
        Middlewares["Auth Middleware (JWT), Error Handler"]
    end

    subgraph DataAI["Data & AI Infrastructure"]
        MongoDB[(MongoDB Database)]
        GeminiAPI["Google Gemini LLM API (gemini-2.5-flash)"]
    end

    UI <--> Routes
    SpeechEngine <--> Controllers
    Controllers <--> Services
    Services <--> MongoDB
    Services <--> GeminiAPI
```

### 1.1. Công nghệ Sử dụng (Tech Stack)
- **Frontend:** React 19, Vite, TailwindCSS (v4 Theme Tokens), Lucide Icons, Web Speech API (SpeechRecognition & SpeechSynthesis).
- **Backend:** Node.js, Express.js, Mongoose ODM, JSON Web Token (JWT), bcryptjs, cors, dotenv.
- **AI & Processing:** Google Gen AI SDK (`@google/genai` / Gemini 2.5 Flash), Roleplay Dynamic Prompts, Audio Blob Recording.
- **Database:** MongoDB Atlas / Local MongoDB.

---

## 2. Hệ Thống Thiết Kế Giao Diện (Design System & UI Guidelines)

### 2.1. Triết Lý Thiết Kế (Design Philosophy)
- **Minimalist & Modern:** Giao diện thoáng đãng, tập trung tối đa vào nội dung học, loại bỏ yếu tố gây xao nhãng.
- **Voice-First Interaction:** Thao tác nói và ghi âm tinh gọn, phản hồi âm thanh trực quan.
- **Nguyên tắc cốt lõi:** *"Không thêm câu dài, không thêm biểu tượng dư thừa"*, ưu tiên các thành phần viền mảnh, bo góc mềm mại, hiển thị trực quan thông tin bài học.

### 2.2. Design Tokens
- **Bảng màu (Color Tokens):**
  - Canvas / Background: `#ebf5ff` (Sky Tint - Light mode) / `#0d1117` (Dark mode).
  - Surfaces / Card: `#ffffff` / `#161b22` (Dark card).
  - Text chính: `#0a0d12` (Ink - Light) / `#f0f6fc` (Dark).
  - Muted Text: `#535862` (Graphite) / `#8b949e`.
  - Brand Accent: `#0069e0` (Iris Blue), `#10b981` (Emerald Green - Trạng thái thành công).
  - CTA Button: `#181d27` (Charcoal) với chữ trắng.
- **Kiểu chữ (Typography):**
  - Tiêu đề & Headline: Aeonik / Sans-serif hình học, font-weight: 500, tracking: -0.02em.
  - Văn bản nội dung (Body): Geist / Inter, font-weight: 400-500, tracking: -0.01em.
- **Bo góc (Border Radius):**
  - Thẻ thông tin (Cards): `20px` - `24px`.
  - Nút bấm & Pills: `9999px` (Full pill).
  - Input field: `12px` - `16px`.

---

## 3. Luồng Học Tập Cốt Lõi: AI-Powered Speaking Journey

Hệ thống triển khai mô hình học tập toàn diện qua **5 giai đoạn tương tác** (kết hợp với giai đoạn ôn tập Spaced Repetition):

```mermaid
flowchart LR
    S1["01. Chuẩn bị<br/>(Preparation)"] --> S2["02. Khởi động<br/>(Warm-up)"]
    S2 --> S3["03. Hội thoại<br/>(Guided Chat)"]
    S3 --> S4["04. Thử thách<br/>(Surprise Challenge)"]
    S4 --> S5["05. Đánh giá<br/>(Report & Review)"]
```

### 3.1. Giai đoạn 01: Chuẩn bị kiến thức (Preparation)
- **Mục tiêu:** Cung cấp lượng kiến thức vừa đủ (Just-in-time learning) cho tình huống thực tế sắp diễn ra.
- **Thành phần:**
  - **Từ vựng cốt lõi:** Dạng lưới thẻ (Card Grid), gồm: nút nghe phát âm bản ngữ, nút `+ Lưu`, từ vựng in đậm, phiên âm quốc tế IPA, nghĩa tiếng Việt, và ví dụ trong ngữ cảnh.
  - **Cấu trúc câu:** Mẫu câu giao tiếp cần thiết gắn liền với mục đích (ví dụ: *Gọi thức uống*, *Yêu cầu mang đi*).

### 3.2. Giai đoạn 02: Khởi động luyện nói (Speaking Warm-up)
- **Mục tiêu:** Chuyển hóa từ nhận biết sang phản xạ cơ miệng.
- **Cơ chế:**
  - **Listen & Repeat:** Nghe giọng đọc mẫu của AI, sau đó người học bấm ghi âm để lặp lại.
  - **Speak from Memory:** Ẩn câu mẫu, chỉ để lại gợi ý ngữ nghĩa hoặc từ khóa để người học tự nói lại theo trí nhớ.
  - **Giao diện:** Loại bỏ icon mic cồng kềnh, sử dụng nút mic tròn tối giản với phản hồi sóng âm trực tiếp.

### 3.3. Giai đoạn 03: Hội thoại có hướng dẫn (Guided Conversation)
- **Mục tiêu:** Thực hành giao tiếp có bối cảnh với AI.
- **Quy tắc AI:**
  - Hỏi từng câu đơn lẻ, tốc độ chuẩn hoặc chậm (0.75x).
  - Chỉ sử dụng từ vựng và cấu trúc đã chuẩn bị trong bài.
- **Cơ chế gợi ý bậc thang (Graded Hinting):**
  1. *Cấp 1:* Gợi ý hình ảnh / ngữ cảnh.
  2. *Cấp 2:* Gợi ý từ khóa cốt lõi (Keywords).
  3. *Cấp 3:* Gợi ý khung cấu trúc câu (`I'd like ...`).
  4. *Cấp 4:* Câu mẫu hoàn chỉnh (chỉ mở khi người học không phản hồi được).

### 3.4. Giai đoạn 04: Thử thách bất ngờ (Surprise Challenge)
- **Mục tiêu:** Kiểm tra khả năng ứng biến thực tế, chống học vẹt kịch bản cũ.
- **3 Dạng biến thể tình huống:**
  1. *Thay đổi lựa chọn:* Món yêu cầu hết hàng, gợi ý lựa chọn thay thế.
  2. *Yêu cầu chi tiết:* Hỏi thêm tùy chọn (nóng/đá, size lớn/nhỏ).
  3. *Phát sinh sự cố:* Nhầm hóa đơn, đổi địa điểm.
- **Cơ chế:** Tình huống mới nhưng nằm trong giới hạn vốn từ đã học, không áp đặt độ khó quá mức người học Beginner.

### 3.5. Giai đoạn 05: Báo cáo & Ôn tập (Learning Report & Review)
- **Learning Report:** Tổng kết điểm mạnh, điểm cần cải thiện, phân tích phát âm và ngữ pháp.
- **Review Mode:** Tự động đưa từ vựng chưa vững vào danh sách Flashcards theo thuật toán lặp lại ngắt quãng (Spaced Repetition).

---

## 4. Hệ Thống Phân Tích Thống Kê Học Tập (Dashboard Analytics)

Bảng điều khiển hỗ trợ theo dõi tiến độ theo **4 chu kỳ thời gian linh hoạt**:

| Chu kỳ | Phân đoạn hiển thị | Chỉ số trực quan |
| :--- | :--- | :--- |
| **Ngày (Day)** | 4 khung giờ: Sáng, Chiều, Tối, Đêm | Thời gian luyện nói từng khung giờ, phát hiện thời điểm học tập tối ưu |
| **Tuần (Week)** | 7 ngày trong tuần (T2 $\rightarrow$ CN) | Biểu đồ cột thời lượng nói, so sánh ngày cao điểm và duy trì chuỗi Streak |
| **Tháng (Month)** | 4 tuần trong tháng (Tuần 1 $\rightarrow$ Tuần 4) | Tổng thời lượng tích lũy, số buổi học hoàn thành, từ vựng mới nạp |
| **Năm (Year)** | 12 tháng (Tháng 1 $\rightarrow$ Tháng 12) | Bức tranh tổng thể về sự tiến bộ dài hạn của người học |

---

## 5. Trò Chơi Hóa: Game Nối Từ / Ghép Cầu Vượt Dung Nham (Word Chain / Stepping Stones)

- **Nguyên tắc giao diện:** Tối giản và tập trung, **chỉ hiển thị 1 card trò chơi Nối từ duy nhất với kích thước nhỏ gọn căn bên trái** tại danh mục `/games`, tạo khoảng trống sẵn sàng để bổ sung các trò chơi mới sau này.
- **Ngữ cảnh trò chơi:** Nhân vật đứng bên bờ vực dung nham và cần băng qua bờ bên kia thông qua các khối đá nổi.
- **Cơ chế chơi (Gameplay):**
  - Mỗi khối đá ẩn chứa một câu khuyết từ hoặc định nghĩa tiếng Anh.
  - Người chơi đọc to từ còn thiếu bằng giọng nói qua micro.
  - Nhận diện đúng $\rightarrow$ Khối đá hiện rõ, hóa đá kiên cố, nhân vật bước lên và nhận điểm thưởng XP.
  - Nhận diện sai / Hết thời gian $\rightarrow$ Khối đá chìm xuống dung nham, người chơi mất 1 lượt thử.

---

## 6. Mô Hình Dữ Liệu Cốt Lõi (Database Schemas)

```mermaid
erDiagram
    USER ||--o{ CONVERSATION_SESSION : participates
    USER ||--o{ VOCABULARY : saves
    USER ||--o{ SPEAKING_TIME_LOG : records
    SCENARIO ||--o{ CONVERSATION_SESSION : instantiates

    USER {
        ObjectId _id PK
        string email
        string password
        string name
        string targetLevel
        int streak
        int xp
        date lastActiveDate
    }

    SCENARIO {
        ObjectId _id PK
        string title
        string description
        string level
        array preparationVocab
        array preparationSentences
        object surpriseScenario
    }

    CONVERSATION_SESSION {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId scenarioId FK
        string currentStage
        array messages
        object stageProgress
        object evaluationReport
        date completedAt
    }

    VOCABULARY {
        ObjectId _id PK
        ObjectId userId FK
        string word
        string phonetic
        string meaning
        string example
        int reviewLevel
        date nextReview
    }

    SPEAKING_TIME_LOG {
        ObjectId _id PK
        ObjectId userId FK
        int durationSeconds
        date recordedAt
    }
```

---

## 7. Danh Mục API Endpoints Chính

| Phương thức | Endpoint | Chức năng |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register`, `/api/auth/login` | Xác thực người dùng, cấp phát JWT |
| `GET` | `/api/dashboard/summary` | Thống kê tổng quan và dữ liệu đa chu kỳ (ngày, tuần, tháng, năm) |
| `GET` | `/api/scenarios` | Lấy danh sách tình huống học theo cấp độ |
| `POST` | `/api/sessions` | Khởi tạo phiên học mới theo tình huống |
| `POST` | `/api/sessions/:id/message` | Gửi câu thoại người học, nhận phản hồi AI theo từng giai đoạn |
| `POST` | `/api/sessions/:id/stage` | Chuyển đổi giai đoạn trong Speaking Journey |
| `POST` | `/api/speaking-time/log` | Ghi nhận thời gian luyện nói của người dùng |
| `GET` | `/api/vocabularies` | Truy vấn sổ từ vựng và flashcard cá nhân |
