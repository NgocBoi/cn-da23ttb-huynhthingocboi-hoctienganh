# BÁO CÁO TIẾN ĐỘ THỰC HIỆN ĐỒ ÁN CHUYÊN NGÀNH
## TUẦN 1 (19/10/2026 – 25/10/2026)

---

### I. THÔNG TIN CHUNG

* **Cơ sở đào tạo:** Trường Kỹ thuật và Công nghệ – Khoa Công nghệ Thông tin
* **Tên đề tài:** Xây dựng hệ thống hỗ trợ học tiếng Anh giao tiếp theo ngữ cảnh
* **Sinh viên thực hiện:** Huỳnh Thị Ngọc Bội
* **Mã số sinh viên (MSSV):** 110123071
* **Lớp:** DA23TTB
* **Email:** huynhthingocboivn@gmail.com
* **Số điện thoại:** 0965170820
* **Giảng viên hướng dẫn:** ThS. Phạm Minh Đương
* **Thời gian thực hiện Tuần 1:** Từ ngày 19/10/2026 đến ngày 25/10/2026

---

### II. MỤC TIÊU CÔNG VIỆC TRONG TUẦN 1

Theo đề cương chi tiết và kế hoạch nghiên cứu, các nhiệm vụ trọng tâm được triển khai trong Tuần 1 bao gồm:
1. **Phân tích yêu cầu và xác định phạm vi hệ thống**
2. **Thiết kế cơ sở dữ liệu**
3. **Khởi tạo dự án (Frontend & Backend)**
4. **Viết báo cáo và hoàn thiện tài liệu đề cương**

---

### III. NỘI DUNG VÀ KẾT QUẢ THỰC HIỆN CHI TIẾT

#### 1. Phân tích yêu cầu và xác định phạm vi hệ thống

* **Xác định tính cấp thiết & bài toán thực tế:**
  * Giải quyết khoảng cách giữa kiến thức tiếng Anh thụ động (nghe/đọc) và khả năng phản xạ trong giao tiếp thực tế của người học.
  * Nghiên cứu phương pháp học qua ngữ cảnh (Context Learning), gắn việc luyện tập ngôn ngữ vào các kịch bản tình huống đời sống cụ thể.
* **Xác định các nhóm yêu cầu chức năng (Functional Requirements):**
  * *Quản lý người dùng & phân cấp trình độ:* Đăng ký, đăng nhập, quản lý thông tin cá nhân, phân loại trình độ theo Khung tham chiếu Châu Âu (CEFR: A1, A2, B1, B2, C1), kiểm tra đầu vào (Placement Test).
  * *Hệ thống tình huống giao tiếp (Scenarios):* Tổ chức theo các danh mục thực tế như Công sở (Work), Du lịch (Travel), Y tế (Medical), Học thuật (Academic), Xã hội (Social).
  * *Luyện tập hội thoại đa phương thức:* Hỗ trợ nhập liệu bằng văn bản và giọng nói thông qua Web Speech API; mô phỏng hội thoại phản xạ thông qua mô hình ngôn ngữ lớn (Gemini API) với các AI Persona được chỉ định vai trò, tính cách, giọng điệu.
  * *Đánh giá và phản hồi (Feedback & Assessment):* Lưu trữ lịch sử phiên học, phân tích điểm số (phát âm, độ trôi chảy, ngữ pháp, từ vựng), trích xuất từ mới và đưa ra nhận xét cải thiện.
  * *Cơ chế duy trì động lực (Gamification):* Tích điểm kinh nghiệm (XP), duy trì chuỗi ngày học liên tục (Streak), trao huy hiệu (Badges), lộ trình học tập cá nhân hóa.
* **Xác định yêu cầu phi chức năng (Non-functional Requirements):**
  * Giao diện người dùng hiện đại, trực quan, phản hồi nhanh (Responsive trên nhiều thiết bị).
  * Tốc độ phản hồi của AI hội thoại đạt độ trễ thấp (< 2 giây đối với câu trả lời dạng văn bản).
  * Bảo mật thông tin: Mã hóa mật khẩu người dùng (Bcrypt), xác thực phiên làm việc an toàn qua JSON Web Token (JWT).
* **Phạm vi hệ thống:**
  * Nền tảng: Web Application (Single Page Application).
  * Thời gian nghiên cứu & phát triển: Từ tháng 10/2026 đến tháng 12/2026.

---

#### 2. Thiết kế cơ sở dữ liệu (Database Design)

Lựa chọn hệ quản trị cơ sở dữ liệu **MongoDB** (NoSQL) nhờ tính linh hoạt trong việc lưu trữ dữ liệu hội thoại lồng nhau (nested documents) và thông tin kịch bản đa dạng. Các collection chính được thiết kế bao gồm:

* **Collection `User` (Người học):**
  * Quản lý thông tin định danh: `name`, `email`, `password` (băm bằng Bcrypt), `avatar`.
  * Trình độ và mục tiêu: `level` (A1 – C1), `goal` (interview, travel, business, daily), `language`.
  * Chỉ số Gamification: `xp`, `streak`, `lastStudyDate`, `totalSessions`, `totalMinutes`, danh sách `badges`.
  * Danh sách kịch bản đã hoàn thành `completedScenarios` (liên kết với `Scenario`).
  * Lộ trình học: `roadmap` (`currentWeek`, `targetDate`).
* **Collection `Scenario` (Tình huống giao tiếp):**
  * Thông tin ngữ cảnh: `title`, `titleVi`, `category` (work, travel, medical, academic, social), `difficulty` (A1 – C1), `estimatedMinutes`, `description`, `descriptionVi`.
  * Thiết lập AI Persona: `aiPersona` (`name`, `role`, `personality`, `accent`).
  * Cấu hình tương tác AI: `systemPrompt`, `openingLine`.
  * Dữ liệu hỗ trợ người học: danh mục `vocabulary` (`word`, `meaning`, `example`), `icon`, `tags`, `isActive`, `totalCompletions`.
* **Collection `Session` (Phiên luyện tập & Đánh giá):**
  * Tham chiếu: `user` (User ID), `scenario` (Scenario ID), `durationMinutes`, `isCompleted`.
  * Chuỗi tin nhắn tương tác (`messages`): mảng các tin nhắn gồm `role` (user/assistant), `content`, `timestamp`, `pronunciationScore`, `grammarIssues` (lỗi và gợi ý sửa), `vocabularyHighlights`.
  * Đánh giá chi tiết (`scores`): điểm số các tiêu chí `pronunciation`, `fluency`, `grammar`, `vocabulary`, `overall`.
  * Nhận xét tổng kết (`feedback`): mảng `strengths` (điểm mạnh), `improvements` (điểm cần cải thiện), `tips` (mẹo luyện tập), `summary`.
  * Thống kê học tập: mảng `newWordsLearned` và `xpEarned`.

---

#### 3. Khởi tạo dự án (Project Initialization)

Đã thiết lập cấu trúc mã nguồn toàn diện theo kiến trúc Client - Server tách biệt:

* **Backend (`src/server`):**
  * Môi trường: Node.js, Express.js.
  * Cài đặt và cấu hình các gói phụ thuộc: `mongoose`, `cors`, `dotenv`, `bcryptjs`, `jsonwebtoken`.
  * Thiết lập cấu trúc thư mục chuẩn:
    * `/models`: `User.js`, `Scenario.js`, `Session.js`.
    * `/routes`: Phân tách các tuyến API gồm `auth`, `user`, `scenarios`, `sessions`, `ai`.
    * `/middleware`: Middleware xác thực và phân quyền.
    * `index.js`: Cấu hình CORS, parser JSON, kết nối cơ sở dữ liệu MongoDB và khởi chạy máy chủ Express trên cổng 5000.
  * Kiểm tra kết nối MongoDB thành công.
* **Frontend (`src/client`):**
  * Công nghệ: React 19, Vite, TailwindCSS.
  * Cài đặt các thư viện hỗ trợ giao diện & trải nghiệm: `react-router-dom` (điều hướng SPA), `framer-motion` (hiệu ứng chuyển động mượt mà), `react-icons`, `react-hot-toast` (thông báo), `recharts` (biểu đồ thống kê), `axios` (kết nối API).
  * Xây dựng cấu trúc thư mục: `/components`, `/pages`, `/context`, `/api`.
  * Thiết lập hệ thống Layout chung, định tuyến cơ bản và xây dựng giao diện Landing Page ban đầu.
* **Môi trường & Docker:**
  * Chuẩn bị file cấu hình môi trường `.env` cho cả Client và Server.
  * Cấu hình Docker để phục vụ đóng gói và triển khai hệ thống sau này.

---

#### 4. Viết báo cáo và tài liệu hóa

* Hoàn thiện đề cương chi tiết đồ án chuyên ngành theo quy chuẩn hướng dẫn của Khoa CNTT (`HuynhThiNgocBoi_decuongchitiet_4.doc`).
* Lập kế hoạch phân bổ công việc chi tiết theo từng tuần từ ngày 19/10/2026 đến ngày 31/12/2026.
* Tổng hợp tài liệu phân tích kỹ thuật, sơ đồ lược đồ cơ sở dữ liệu và báo cáo tiến độ Tuần 1.

---

### IV. BẢNG ĐÁNH GIÁ MỨC ĐỘ HOÀN THÀNH CÔNG VIỆC

| STT | Nhiệm vụ | Kết quả dự kiến | Mức độ hoàn thành | Ghi chú |
| :---: | :--- | :--- | :---: | :--- |
| 1 | Phân tích yêu cầu & phạm vi | Xác định đầy đủ chức năng, phi chức năng, phạm vi và công nghệ | **100%** | Đã thống nhất theo đề cương |
| 2 | Thiết kế cơ sở dữ liệu | Hoàn thành Schema Mongoose cho User, Scenario, Session | **100%** | Lưu trữ đầy đủ thông tin hội thoại và gamification |
| 3 | Khởi tạo dự án Frontend & Backend | Cấu trúc source code rõ ràng, kết nối thành công MongoDB | **100%** | Setup Express + Vite React, cài đặt đầy đủ thư viện cần thiết |
| 4 | Viết báo cáo & tài liệu hóa | Hoàn thiện đề cương chi tiết và tài liệu báo cáo tuần 1 | **100%** | Đã hoàn thành |

---

### V. KẾ HOẠCH THỰC HIỆN CHO TUẦN 2

1. Xây dựng chức năng quản lý và hiển thị danh sách các tình huống giao tiếp (Scenarios).
2. Seed dữ liệu mẫu cho các tình huống ban đầu (chủ đề công sở, du lịch, giao tiếp hàng ngày).
3. Thiết lập kết nối và tích hợp Gemini API phục vụ tạo nội dung hội thoại thông minh.
4. Xây dựng System Prompt tối ưu theo từng vai trò AI và ngữ cảnh giao tiếp.
5. Thiết kế giao diện Chat và luồng hội thoại tương tác thời gian thực giữa người học và AI.

