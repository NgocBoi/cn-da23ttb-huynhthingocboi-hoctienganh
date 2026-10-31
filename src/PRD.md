# TÀI LIỆU ĐẶC TẢ YÊU CẦU SẢN PHẨM (PRD)
## Hệ Thống Hỗ Trợ Học Tiếng Anh Giao Tiếp Theo Ngữ Cảnh (SpeakingAI)

---

## 1. Thông Tin Chung Dự Án

| Hạng mục | Chi tiết |
| :--- | :--- |
| **Tên đề tài / Sản phẩm** | Hệ thống hỗ trợ học tiếng Anh giao tiếp theo ngữ cảnh (**SpeakingAI**) |
| **Sinh viên thực hiện** | Huỳnh Thị Ngọc Bội (MSSV: 110123071 – Lớp: DA23TTB) |
| **Giảng viên hướng dẫn** | ThS. Phạm Minh Đương |
| **Đơn vị** | Khoa Công nghệ Thông tin – Trường Kỹ thuật và Công nghệ |
| **Thời gian thực hiện** | Tháng 10/2026 – 12/2026 (Hoàn thành báo cáo: 31/12/2026) |
| **Công nghệ sử dụng** | ReactJS (Vite), TailwindCSS, Node.js, Express, RESTful API, MongoDB, Gemini API, Web Speech API / MediaRecorder, Docker |

---

## 2. Tổng Quan & Mục Tiêu Sản Phẩm (Product Overview & Objectives)

### 2.1. Bối cảnh và Vấn đề (Problem Statement)
Trong quá trình học tiếng Anh, phần lớn người học gặp phải sự chênh lệch lớn giữa **kiến thức ngôn ngữ tích lũy** (ngữ pháp, từ vựng rời rạc) và **khả năng phản xạ giao tiếp thực tế**. Người học có thể đọc hiểu hoặc nghe hiểu nội dung cơ bản nhưng khi bước vào hội thoại thực tế lại lúng túng trong việc:
- Lựa chọn từ vựng và cấu trúc câu phù hợp với ngữ cảnh.
- Phát âm và diễn đạt ý tưởng một cách tự nhiên.
- Thiếu môi trường thực hành tương tác an toàn, linh hoạt theo trình độ cá nhân và có phản hồi tức thì.

### 2.2. Giải pháp Đề xuất (Proposed Solution)
Xây dựng hệ thống web tương tác **SpeakingAI** ứng dụng Mô hình ngôn ngữ lớn (**LLM - Gemini API**) kết hợp công nghệ xử lý giọng nói (**Web Speech API & MediaRecorder**). Hệ thống mô phỏng các tình huống giao tiếp đời thực và công việc theo khung tham chiếu châu Âu (**CEFR**), cho phép người học đóng vai (role-play) hội thoại bằng văn bản hoặc giọng nói, nhận gợi ý theo thời gian thực, nhận đánh giá chi tiết sau mỗi phiên học, ôn tập từ vựng qua Flashcard và duy trì động lực nhờ cơ chế **Trò chơi hóa (Gamification)**.

### 2.3. Mục tiêu Sản phẩm (Product Goals)
1. **Quản lý tài khoản & cá nhân hóa trình độ:** Xác thực người dùng và phân loại trình độ theo chuẩn CEFR (thông qua bài kiểm tra đầu vào Placement Test hoặc tự chọn trình độ sẵn có).
2. **Hội thoại AI theo tình huống, vai trò và trình độ CEFR:** AI đóng vai nhân vật trong ngữ cảnh cụ thể, điều chỉnh độ khó từ vựng và cấu trúc câu tương ứng với cấp độ của người học.
3. **Đa phương thức nhập liệu & tương tác:** Hỗ trợ cả nhập văn bản (Text) và giọng nói (Voice - Speech-to-Text), đồng thời phát âm thanh phản hồi của AI (Text-to-Speech).
4. **Đánh giá, lưu trữ lịch sử & ôn tập:** Lưu trữ toàn bộ lịch sử hội thoại, phân tích lỗi sai, gợi ý cách diễn đạt tốt hơn, trích xuất từ vựng hữu ích và ôn tập qua Flashcard.
5. **Trò chơi hóa (Gamification):** Tích hợp điểm kinh nghiệm (XP), huy hiệu (Badges), chuỗi ngày học (Streak) và bảng theo dõi tiến độ (Dashboard) để duy trì động lực học tập.

---

## 3. Luồng Học Tập Cốt Lõi (Core Learning User Flow)

### 3.1. Luồng Tổng Thể 6 Bước (End-to-End User Flow)
Hệ thống được thiết kế xoay quanh luồng trải nghiệm xuyên suốt gồm 6 bước chính:

```mermaid
flowchart TD
    A["1. Truy cập & Đăng nhập<br/>(Đăng ký / Đăng nhập JWT)"] --> B{"2. Xác định trình độ CEFR"}
    B -- "Chưa rõ trình độ" --> B1["Làm bài kiểm tra đầu vào<br/>(Placement Test)"]
    B -- "Đã biết trình độ" --> B2["Chọn trực tiếp trình độ sẵn có<br/>(A1, A2, B1, B2, C1)"]
    B1 --> C["3. Chọn bài học theo ngữ cảnh<br/>(Quán cà phê, Sân bay, Phỏng vấn xin việc...)"]
    B2 --> C
    C --> D["4. Luyện nghe & Hội thoại với AI<br/>(Nghe tình huống, Xem gợi ý/Hint,<br/>Trả lời bằng Văn bản hoặc Giọng nói)"]
    D --> E["5. Nhận phản hồi sau buổi học<br/>(Điểm đánh giá, Điểm cần cải thiện,<br/>Câu gợi ý tự nhiên hơn, Từ vựng hữu ích)"]
    E --> F["6. Ôn tập & Theo dõi tiến độ<br/>(Lưu từ vựng, Luyện Flashcard,<br/>Xem lịch sử, Nhận XP/Badge & Tiếp tục bài học)"]
    F --> C
```

### 3.2. Luồng Hội Thoại Theo Lượt (Turn-based Conversation Flow)
Hội thoại giữa người học và AI diễn ra theo mô hình **Request – Response tuần tự (Ping-Pong Turn-based)**, chia thành từng lượt rõ ràng để người học không bị ngợp và luôn có quyền chủ động:

```mermaid
flowchart TD
    A["AI phát câu thoại mở đầu<br/>(Text hiển thị + TTS tự động phát âm)"] --> B{"Người học chọn cách phản hồi"}
    
    %% Nhánh hỗ trợ nếu bí ý tưởng
    B -- "Bí ý tưởng / Cần trợ giúp" --> Hint["Bấm [💡 Gợi ý (Hint)]<br/>(Hiển thị từ khóa + 2 câu mẫu phù hợp CEFR)"]
    Hint --> B
    
    %% Nhánh 1: Giọng nói (Voice)
    B -- "Chế độ Giọng nói (Mặc định)" --> V1["Nhấn nút 🎤 Thu âm<br/>(Waveform animation chạy)"]
    V1 --> V2{"Thao tác trong lúc nói"}
    V2 -- "Hủy bỏ" --> V_Cancel["Nhấn [✕ Hủy]<br/>(Xóa đoạn ghi âm, không gửi)"] --> B
    V2 -- "Tạm dừng" --> V_Pause["Nhấn [⏸️ Tạm dừng]<br/>(Tạm dừng sóng âm & ghi nhận)"] --> V2
    V2 -- "Hoàn thành câu nói" --> V3["Dừng thu âm<br/>(Web Speech STT chuyển giọng nói -> Text hiển thị trên ô nghe)"]
    V3 --> V4["Hệ thống tự động gửi (hoặc người học bấm gửi)"]
    
    %% Nhánh 2: Văn bản (Text)
    B -- "Chuyển Chế độ Văn bản" --> T1["Bấm [⌨️ Text mode]<br/>(Bật ô nhập văn bản)"]
    T1 --> T2["Gõ câu trả lời bằng tiếng Anh -> Bấm [Gửi]"]
    
    %% Xử lý tại Backend
    V4 --> Backend["Gửi POST /api/sessions/:id/message"]
    T2 --> Backend
    Backend --> AI["Backend ghép System Prompt động + Lịch sử Chat<br/>-> Gemini API sinh câu phản hồi tiếp theo"]
    AI --> Display["Hiển thị bong bóng chat của AI mới<br/>+ Tự động phát âm thanh (TTS)<br/>+ Kèm nút [🔊 Phát lại], [🐢 Tốc độ: 0.75x], [🌐 Dịch]"]
    Display --> B
```

**Quy tắc vận hành của từng lượt (Turn Rules):**
1. **Khóa gửi đồng thời (Anti-Spam / Concurrency Lock):** Trong lúc AI đang sinh câu trả lời (trạng thái *Typing indicator* đang bật) hoặc micro đang thu âm, nút gửi và nút micro sẽ bị vô hiệu hóa tạm thời để tránh việc người dùng bấm liên tục gây loạn mạch hội thoại.
2. **Quyền kiểm soát âm thanh của người học:** Lời thoại của AI mặc định tự phát qua TTS. Người học có thể bấm **`Tạm dừng`**, **`[🔊 Phát lại]`**, hoặc đổi tốc độ nói xuống **`[🐢 0.75x]`** ngay dưới bong bóng chat để nghe lại rõ từng âm tiết.
3. **Tra cứu & Highlight tức thì không ngắt mạch chat:** Bất kỳ lúc nào, người học có thể bôi đen từ/cụm từ trong lời thoại của AI để xem nghĩa nhanh, tô sáng (**Highlight**) và lưu vào Flashcard mà không làm mất lượt nói hiện tại.

### 3.3. Luồng Kết Thúc và Phản Hồi Sau Phiên (End-Session & Feedback Flow)
Luồng kết thúc đảm bảo tính linh hoạt: người học có thể dừng phiên bất cứ lúc nào hoặc kết thúc khi đã hoàn thành các mục tiêu tình huống:

```mermaid
flowchart TD
    A["Người học bấm nút [Kết thúc trò chuyện]<br/>(Hoặc AI xác nhận đã xong các mục tiêu tình huống)"] --> B{"Kiểm tra số lượt thoại trong phiên"}
    
    B -- "Dưới 3 lượt trao đổi" --> Short["Cảnh báo: Buổi học quá ngắn.<br/>(Chưa đủ dữ liệu để AI phân tích chi tiết)"]
    Short --> Choice{"Người học chọn"}
    Choice -- "Tiếp tục nói thêm" --> ReturnChat["Quay lại phòng chat"]
    Choice -- "Vẫn muốn thoát" --> ExitNoXP["Thoát về /scenarios<br/>(Không cộng XP, lưu trạng thái in_progress)"]
    
    B -- "Từ 3 lượt trao đổi trở lên" --> Loading["Hiển thị trạng thái phân tích:<br/>🤖 'SpeakingAI đang tổng hợp và đánh giá kết quả buổi học...'"]
    Loading --> CallAPI["Gửi POST /api/sessions/:id/complete<br/>Backend gọi Gemini phân tích Transcript"]
    
    CallAPI --> ReviewMode["1. Khung Chat chuyển sang Chế độ Xem lại (Review Mode)<br/>- Dưới mỗi câu của User hiện [▶️ Nghe lại ghi âm]<br/>- Nhãn [✨ Diễn đạt tự nhiên] hoặc [💡 Xem câu gợi ý ▾]<br/>- Bấm xem gợi ý theo dạng Accordion thu gọn"]
    
    ReviewMode --> Modal["2. Tự động bật Modal [📊 Đánh giá buổi học]<br/>- Điểm tổng quan (VD: 85/100) + Thưởng XP + Badge mới<br/>- Khối 1: Điểm cần cải thiện (Ngữ pháp, Độ tự nhiên)<br/>- Khối 3: 5-10 từ vựng hữu ích (+ Lưu Flashcard)"]
    
    Modal --> NextAction{"Hành động tiếp theo"}
    NextAction -- "Bấm [💬 Xem sửa lỗi từng câu]" --> CloseModal["Đóng Modal để xem lại toàn bộ khung chat có gắn gợi ý"]
    NextAction -- "Bấm [🔄 Luyện lại]" --> Restart["Tạo phiên mới cùng tình huống đó"]
    NextAction -- "Bấm [➡️ Bài học khác]" --> BackList["Chuyển về trang Chủ đề (/scenarios)"]
```

**Giá trị & Quy tắc sau phiên học:**
- **Tự động lưu từ vựng an toàn (Auto-Collect):** Nếu người học đóng Modal mà quên bấm lưu từ vựng, hệ thống vẫn tự động lưu 3–5 từ vựng hữu ích nhất của bài học vào trạng thái `Chưa ôn (new)` để không làm rỗng mục *"Nhiệm vụ hôm nay"*.
- **Tính toán Gamification tức thì:** Điểm thưởng (`+30 XP cơ bản`, `+20 XP điểm cao`, `+10 XP dùng giọng nói`...) và chuỗi ngày `Streak` được ghi nhận và hiển thị ngay trên banner đầu của Modal.

### 3.4. Các Trường Hợp Ngoại Lệ Trong Luồng Học Tập (Edge Cases & Fallbacks)
Hệ thống thiết kế sẵn cơ chế xử lý ngoại lệ cho 5 tình huống thực tế để đảm bảo tính ổn định và liên tục của trải nghiệm học tập:

| Tình huống ngoại lệ | Nguyên nhân | Cơ chế xử lý của hệ thống (Fallback Mechanism) |
| :--- | :--- | :--- |
| **1. Trình duyệt / Thiết bị không cấp quyền Micro** | Người dùng bấm *Block* quyền truy cập micro hoặc thiết bị không có micro. | - Hệ thống hiển thị Toast cảnh báo: *"Không thể truy cập micro. Hệ thống đã tự động chuyển sang chế độ gõ văn bản."*<br/>- Ẩn nút micro, tự động kích hoạt **Ô gõ văn bản (`Text mode`)** để người học vẫn hoàn thành trọn vẹn buổi học mà không bị chặn. |
| **2. Người học nói nhưng micro không bắt được âm thanh (Silent / Empty Voice)** | Micro bị rè, người học vô tình bấm thu âm nhưng không nói gì hoặc môi trường quá ồn. | - Nếu sau khi dừng thu âm mà văn bản nhận diện rỗng: Hệ thống hiển thị thông báo nhẹ: *"Chưa nghe rõ giọng của bạn. Bạn hãy thử nhấn nói lại hoặc chuyển sang gõ văn bản nhé!"*<br/>- Không gửi request rỗng lên Backend, giữ nguyên lượt thoại của AI. |
| **3. Mất kết nối mạng giữa chừng (Network Disconnection)** | Đứt mạng Wifi / 4G trong lúc đang nói hoặc đang chờ AI phản hồi. | - Lưu tạm tin nhắn người học vừa gửi vào `SessionStorage` phía trình duyệt.<br/>- Hiển thị nút **`[Thử gửi lại 🔄]`** cạnh tin nhắn bị lỗi thay vì làm mất nội dung người học vừa nói/gõ.<br/>- Phiên học vẫn giữ nguyên trạng thái `in_progress` trong MongoDB, không bị mất lịch sử. |
| **4. AI (Gemini API) bị nghẽn hoặc phản hồi quá lâu (> 10s)** | Mạng quốc tế chậm hoặc Gemini API tạm thời quá tải / Rate Limit. | - Sau 8 giây chưa có kết quả: Hiển thị thanh thông báo nhỏ: *"AI đang suy nghĩ thêm một chút..."*<br/>- Nếu quá 15 giây hoặc lỗi 500: Tự động kích hoạt cơ chế Retry (tối đa 2 lần). Nếu vẫn lỗi, hiển thị câu phản hồi dự phòng đóng vai tự nhiên: *"I'm sorry, I couldn't hear that clearly. Could you please say that again?"* để cuộc trò chuyện không bị đứt đoạn. |
| **5. Người học cố tình nói lạc đề hoặc nhập ngôn ngữ không phải tiếng Anh** | Người học gõ tiếng Việt, nói tiếng khác hoặc nói câu hoàn toàn không liên quan đến ngữ cảnh (ví dụ: đang ở quán cà phê lại nói chuyện đá bóng). | - **Trong prompt của AI đã quy định:** AI vẫn giữ đúng vai trò của mình, lịch sự kéo người học quay lại ngữ cảnh bằng tiếng Anh đơn giản (VD: *"Haha, that sounds interesting! But back to our coffee, which drink would you prefer today?"*).<br/>- Khi kết thúc phiên, phần phản hồi sau buổi học sẽ nhắc nhở nhẹ người học về tính phù hợp với ngữ cảnh (*Relevance to Context*). |

---

## 4. Phân Tích Đối Tượng Người Dùng & Thích Ứng Trình Độ CEFR

Hệ thống tập trung hỗ trợ người học theo 5 cấp độ từ **A1 đến C1** (phạm vi nghiên cứu và ứng dụng thực tế của đồ án):

| Cấp độ CEFR | Đặc điểm người học | Cách AI điều chỉnh hội thoại & Gợi ý (Hint) |
| :--- | :--- | :--- |
| **A1 – A2 (Sơ cấp)** | Vốn từ hạn chế, phản xạ chậm, thường ghép từ đơn lẻ. | AI dùng câu ngắn, từ vựng thông dụng, tốc độ đọc chậm; Hint cung cấp mẫu câu hoàn chỉnh kèm dịch nghĩa và từ khóa. |
| **B1 – B2 (Trung cấp)** | Giao tiếp được trong các tình huống quen thuộc nhưng còn lỗi ngữ pháp và diễn đạt chưa tự nhiên. | AI dùng câu phức vừa phải, thành ngữ thông dụng, tình huống có thêm yếu tố bất ngờ nhỏ (hết món, đổi giờ bay); Hint gợi ý cụm từ (collocations) và ý tưởng trả lời. |
| **C1 (Cao cấp)** | Giao tiếp trôi chảy, muốn rèn luyện ngữ cảnh chuyên sâu (phỏng vấn, đàm phán, thuyết trình công việc). | AI phản hồi tự nhiên như người bản xứ, câu hỏi đào sâu; đánh giá khắt khe hơn về sắc thái từ vựng (nuance) và tính chuyên nghiệp. |

---

## 5. Đặc Tả Yêu Cầu Chức Năng (Functional Requirements)

### 5.1. Module 1: Quản lý Tài khoản & Xác thực (Authentication & User Profile)
- **FR-1.1 – Đăng ký:** Người học tạo tài khoản bằng họ tên, email và mật khẩu. Mật khẩu phải được băm trước khi lưu (`bcrypt`).
- **FR-1.2 – Đăng nhập/Đăng xuất:** Xác thực bằng JWT hoặc cơ chế phiên phù hợp; API yêu cầu xác thực phải kiểm tra token. Duy trì phiên đăng nhập an toàn.
- **FR-1.3 – Hồ sơ học tập:** Quản lý thông tin cá nhân, trình độ CEFR hiện tại, tổng điểm XP, chuỗi ngày học (Streak), danh sách Huy hiệu đạt được và tùy chọn giao diện/ngôn ngữ.
- **FR-1.4 – Phân quyền dữ liệu:** Người học chỉ được truy cập, sửa hoặc xóa phiên hội thoại và từ vựng thuộc tài khoản của mình. Middleware ở Backend kiểm tra quyền sở hữu (`userId`) đối với mọi tài nguyên trước khi thực hiện thao tác.

### 5.2. Module 2: Đánh giá Năng lực Ban đầu & Thiết lập Mục tiêu (Onboarding & Placement Assessment)
- **FR-2.1 – Khai báo mục tiêu:** Cho phép người học khai báo mục tiêu học tập chính (VD: Giao tiếp đời sống, Du lịch, Phỏng vấn & Công việc).
- **FR-2.2 – Tự chọn trình độ:** Cho phép chọn A1, A2, B1, B2 hoặc C1 nếu người học đã tự ước lượng được năng lực.
- **FR-2.3 – Placement Test:** Cung cấp bài đánh giá ngắn gồm từ vựng/ngữ pháp (4 câu), nghe (4 câu) và nói (2–3 câu). Kết quả được sử dụng để đề xuất mức độ học và tình huống ban đầu.
  > Do số lượng câu hỏi trong bài đánh giá ban đầu có giới hạn (~10–11 câu), hệ thống **không** sử dụng kết quả này để xác định chính xác tuyệt đối trình độ theo khung CEFR, mà nhằm **ước lượng năng lực hiện tại**, làm cơ sở đề xuất nội dung học tập và mức độ hỗ trợ phù hợp. Kết quả chỉ mang tính tham khảo và có thể điều chỉnh linh hoạt trong quá trình luyện tập.
- **FR-2.4 – Kết quả đánh giá:** Hiển thị kết quả theo từng phần (Từ vựng/ngữ pháp, Nghe hiểu, Kỹ năng nói), điểm mạnh, nội dung nên cải thiện và tình huống gợi ý. Ghi rõ kết quả chỉ mang tính tham khảo.
- **FR-2.5 – Cập nhật trình độ:** Người học có thể điều chỉnh trình độ trong hồ sơ; hệ thống sử dụng trình độ hiện tại khi tạo hội thoại mới.

### 5.3. Module 3 – Danh mục ngữ cảnh và tình huống giao tiếp (Scenario Catalog)
- **FR-3.1 – Danh sách tình huống:** Hiển thị tình huống như quán cà phê/nhà hàng, sân bay, khách sạn, bệnh viện, mua sắm, phỏng vấn xin việc.
- **FR-3.2 – Lọc và tìm kiếm:** Lọc theo danh mục, cấp độ CEFR, trạng thái học hoặc từ khóa.
- **FR-3.3 – Chi tiết tình huống:** Hiển thị mô tả bối cảnh, vai trò AI, vai trò người học, mục tiêu hội thoại và từ vựng/mẫu câu trọng tâm.
- **FR-3.4 – Tạo tình huống tùy chỉnh (P2):** Nếu triển khai, người học nhập mô tả và trình độ; Backend yêu cầu AI tạo cấu trúc tình huống, kiểm tra dữ liệu trả về và lưu tình huống trước khi cho phép bắt đầu. Cần giới hạn độ dài, lọc nội dung không phù hợp và xử lý trường hợp AI sinh dữ liệu lỗi.

### 5.4. Module 4 – Luyện nghe và hội thoại theo lượt với AI (Turn-based AI Conversation)
- **FR-4.1 – Khởi tạo phiên:** Khi người học bắt đầu tình huống, hệ thống tạo phiên mới với `status = in_progress`, gắn người học, tình huống và trình độ sử dụng trong phiên.
- **FR-4.2 – Lời thoại mở đầu:** AI đưa ra câu mở đầu phù hợp với vai trò, bối cảnh và trình độ. Lời thoại được hiển thị trong khung chat.
- **FR-4.3 – Phát giọng nói AI (TTS):** Hệ thống hỗ trợ phát lời thoại AI bằng giọng nói, nghe lại và điều chỉnh tốc độ nếu trình duyệt hỗ trợ.
- **FR-4.4 – Nhập văn bản:** Người học có thể gõ câu trả lời và gửi trực tiếp.
- **FR-4.5 – Nhập giọng nói (Voice Input):** Người học nhấn nút ghi âm/nói. Hệ thống sử dụng giải pháp STT được lựa chọn để chuyển giọng nói thành văn bản. Nếu có hỗ trợ, người học được xem và chỉnh sửa transcript trước khi gửi.
- **FR-4.6 – Phản hồi hội thoại:** Backend gửi câu trả lời, lịch sử hội thoại, tình huống, vai trò và CEFR đến Gemini. AI phải phản hồi trong vai trò, giữ mạch hội thoại và đặt câu hỏi/đưa tình huống tiếp theo phù hợp.
- **FR-4.7 – Không hiển thị sửa lỗi tự động sau mỗi lượt:** Mặc định, hệ thống chỉ hiển thị phản hồi hội thoại của AI. Không hiển thị điểm số, lỗi ngữ pháp hoặc câu sửa chi tiết sau từng câu trả lời để tránh làm đứt gãy phản xạ giao tiếp tự nhiên của người học.
- **FR-4.8 – Hint chủ động:** Khi người học nhấn Hint, hệ thống tạo từ khóa, ý tưởng và 1–2 câu mẫu phù hợp với câu hỏi hiện tại. Hint không tự bật nếu người học không yêu cầu.
- **FR-4.9 – Mục tiêu tình huống:** Hệ thống có thể theo dõi các mục tiêu nhỏ của tình huống để xác định mức độ hoàn thành. Việc hiển thị tiến độ phải gọn, không làm người học mất tập trung.
- **FR-4.10 – Kết thúc phiên:** Người học có thể chủ động kết thúc. Hệ thống lưu thời điểm kết thúc và chuyển phiên sang trạng thái phù hợp (`completed`).
- **FR-4.11 – Tiếp tục phiên:** Nếu người học rời trang khi phiên đang diễn ra, hệ thống cho phép tiếp tục phiên còn hiệu lực (`status = in_progress`); dữ liệu phải được lưu trước khi điều hướng hoặc đóng trang trong khả năng kỹ thuật cho phép.

> **Quy ước công nghệ giọng nói:**
> - `SpeechRecognition` (nếu được trình duyệt hỗ trợ) có thể cung cấp transcript trực tiếp từ giọng nói sang văn bản ở Client.
> - `MediaRecorder` dùng để ghi/thu âm và tạo dữ liệu âm thanh (Audio Blob/Stream); bản thân `MediaRecorder` không tự chuyển âm thanh thành văn bản.
> - Nếu gửi tệp âm thanh lên Backend để STT, hệ thống phải tích hợp một dịch vụ/mô hình STT phù hợp (VD: Whisper / Cloud Speech-to-Text / Gemini Multimodal). Không mô tả `MediaRecorder` như một công cụ STT.
> - TTS dùng `speechSynthesis` của Web Speech API hoặc dịch vụ TTS tương ứng. Cần có `Text mode` dự phòng khi trình duyệt/thiết bị không hỗ trợ giọng nói.

### 5.5. Module 5 – Đánh giá và phản hồi sau phiên (Post-session Feedback & Evaluation)
- **FR-5.1 – Kích hoạt đánh giá:** Khi người học kết thúc phiên, Backend lấy toàn bộ transcript và thông tin tình huống để yêu cầu AI đánh giá.
- **FR-5.2 – Phân tích nội dung:** AI đánh giá câu trả lời của người học theo:
  - Ngữ pháp (Grammar).
  - Từ vựng và cách dùng từ (Vocabulary).
  - Mức độ phù hợp với ngữ cảnh và mục tiêu (Contextual Relevance).
  - Độ tự nhiên và tính rõ ràng của cách diễn đạt (Naturalness/Clarity).
- **FR-5.3 – Điểm tổng quan:** Cung cấp điểm tổng quan 0–100 kèm nhận xét. Điểm này là chỉ số hỗ trợ học tập do hệ thống ước lượng, không phải chứng chỉ năng lực.
- **FR-5.4 – Điểm cần cải thiện:** Nêu lỗi hoặc điểm chưa tự nhiên cụ thể, tránh nhận xét chung chung.
- **FR-5.5 – Câu gợi ý thay thế:** Hiển thị câu gốc, câu đề xuất và giải thích ngắn vì sao cách diễn đạt mới phù hợp hơn.
- **FR-5.6 – Từ vựng hữu ích:** Đề xuất từ/cụm từ theo ngữ cảnh, phiên âm nếu có nguồn đáng tin cậy, nghĩa và câu ví dụ.
- **FR-5.7 – Review Mode:** Sau khi kết thúc phiên, người học có thể xem đánh giá tổng quan và mở rộng phần sửa lỗi tương ứng với từng tin nhắn. Các nội dung chi tiết chỉ xuất hiện trong chế độ xem lại.
- **FR-5.8 – Lỗi dịch vụ AI:** Nếu AI đánh giá thất bại, phiên vẫn được lưu với trạng thái hoàn thành; hệ thống thông báo chưa tạo được báo cáo và cho phép thử tạo lại. Không cộng thưởng đánh giá chất lượng khi chưa có kết quả hợp lệ.
- **FR-5.9 – Giới hạn đánh giá phát âm:** Không chấm điểm phát âm, trọng âm hoặc ngữ điệu nếu hệ thống chưa triển khai mô-đun phân tích âm thanh. Transcript STT không đủ để kết luận chính xác các yếu tố này.

### 5.6. Module 6 – Từ vựng và Flashcard (Vocabulary & Flashcard Review)
- **FR-6.1 – Lưu từ vựng:** Cho phép lưu từ/cụm từ từ tin nhắn hội thoại hoặc báo cáo sau phiên.
- **FR-6.2 – Thông tin từ vựng:** Lưu từ/cụm từ, phiên âm (nếu có), nghĩa, ví dụ, tình huống nguồn, phiên hội thoại nguồn và trạng thái ghi nhớ.
- **FR-6.3 – Bộ sưu tập:** Tự động gắn từ vựng với tình huống hoặc cho phép người học tổ chức theo bộ sưu tập cá nhân.
- **FR-6.4 – Tìm kiếm và lọc:** Tìm theo từ tiếng Anh/nghĩa tiếng Việt và lọc theo bộ sưu tập hoặc trạng thái ghi nhớ.
- **FR-6.5 – Ôn tập:** Cung cấp phiên ôn tập ngắn bằng Flashcard. Hệ thống cập nhật trạng thái ghi nhớ và thời điểm ôn tiếp theo.
- **FR-6.6 – Chống cộng thưởng lặp:** Một từ đã được lưu không được tính XP lưu từ vựng thêm lần nữa chỉ vì người học lưu lại hoặc thay đổi bộ sưu tập.

### 5.7. Module 7 – Gamification và Dashboard
- **FR-7.1 – XP:** Cộng điểm cho hoạt động học tập hợp lệ theo quy tắc tại mục 5.8.
- **FR-7.2 – Streak:** Ghi nhận chuỗi ngày học dựa trên hoạt động đủ điều kiện trong ngày.
- **FR-7.3 – Badge:** Tự động kiểm tra điều kiện và trao huy hiệu khi người học đạt cột mốc.
- **FR-7.4 – Dashboard:** Hiển thị phiên đang học dở, hoạt động gần đây, thời gian học, từ vựng, XP, Streak và tình huống gợi ý.
- **FR-7.5 – Lịch sử:** Cho phép xem lại danh sách phiên, transcript, báo cáo sau phiên và xóa từng phiên/toàn bộ lịch sử.
- **FR-7.6 – Tính nhất quán:** Dữ liệu XP, Streak và Badge phải được tính ở Backend; Frontend chỉ hiển thị kết quả trả về.

### 5.8. Quy ước cơ chế trò chơi hóa (XP, Streak & Badges Rules)

#### A. Quy tắc cộng XP

| Hoạt động | Điều kiện ghi nhận | XP | Giới hạn |
| :--- | :--- | :---: | :--- |
| **Hoàn thành Placement Test** | Nộp bài hợp lệ lần đầu | **+30** | Chỉ một lần cho mỗi tài khoản |
| **Hoàn thành phiên hội thoại** | Phiên chuyển sang `completed`, có ít nhất 3 lượt trả lời của người học | **+30** | Mỗi phiên chỉ nhận một lần |
| **Thưởng chất lượng hội thoại** | Điểm `overallScore` từ 80–100 | **+20** | Chỉ khi có báo cáo hợp lệ |
| **Thưởng chất lượng hội thoại** | Điểm `overallScore` từ 60–79 | **+10** | Chỉ khi có báo cáo hợp lệ |
| **Thưởng chất lượng hội thoại** | Điểm dưới 60 | **+0** | Không trừ XP |
| **Hoàn thành mục tiêu tình huống** | Đạt 100% objectives | **+10** | Mỗi phiên chỉ nhận một lần |
| **Thưởng luyện giọng nói** | Có ít nhất 3 lượt trả lời bằng voice trong phiên | **+10** | Mỗi phiên chỉ nhận một lần |
| **Lưu từ vựng mới** | Lưu thành công từ/cụm từ chưa có trong sổ | **+2/từ** | Tối đa 10 XP/phiên |
| **Thuộc từ vựng** | Từ chuyển sang `mastered` lần đầu | **+5/từ** | Mỗi từ chỉ nhận một lần |

*Ví dụ:* Một phiên đạt 85 điểm, hoàn thành đủ mục tiêu, có ít nhất 3 lượt voice và đủ điều kiện hoàn thành nhận `30 + 20 + 10 + 10 = 70 XP` (chưa tính XP lưu từ vựng nếu có).

**Quy tắc kỹ thuật bắt buộc:**
- Backend phải ghi nhận từng lần cộng/trừ XP vào collection `xp_transactions`.
- Mỗi sự kiện thưởng có khóa định danh duy nhất, ví dụ `session_completed:<sessionId>` hoặc `vocab_mastered:<vocabularyId>`, để tránh cộng trùng khi người dùng gửi request nhiều lần.
- Việc lưu lại một từ đã tồn tại, tải lại trang hoặc gọi lại API hoàn tất không được tạo thêm XP.

#### B. Danh hiệu theo tổng XP

| Tổng XP | Danh hiệu |
| :--- | :--- |
| **0–99** | 🌱 Tân binh (Newcomer) |
| **100–299** | 🗣️ Người tập sự (Apprentice Speaker) |
| **300–599** | 🌟 Giao tiếp tự tin (Confident Communicator) |
| **600–999** | 🏆 Chuyên gia tình huống (Context Master) |
| **Từ 1000 trở lên** | 👑 Bậc thầy hội thoại (Fluent Legend) |

#### C. Quy tắc Streak
Streak được cập nhật khi người học hoàn thành ít nhất một phiên hội thoại đủ điều kiện hoặc ôn tập ít nhất 5 thẻ trong ngày. Ngày được tính theo múi giờ cấu hình của ứng dụng (mặc định `Asia/Ho_Chi_Minh`), không dùng trực tiếp ngày UTC để so sánh ngày học.
1. Nếu `lastActiveDate` là hôm nay: giữ nguyên Streak.
2. Nếu `lastActiveDate` là hôm qua: tăng Streak thêm 1.
3. Nếu không có ngày hoạt động trước đó hoặc đã bỏ lỡ ít nhất một ngày: đặt Streak về 1.
4. Một ngày chỉ được tính một lần dù người học thực hiện nhiều hoạt động.

#### D. Danh mục Badge

| Mã | Tên huy hiệu | Điều kiện |
| :--- | :--- | :--- |
| `FIRST_STEP` | 🐣 **Bước Đầu Tiên** | Hoàn thành phiên hội thoại đầu tiên |
| `VOICE_BRAVE` | 🎙️ **Tự Tin Cất Tiếng** | Có ít nhất 3 lượt voice trong một phiên |
| `HIGH_SCORER` | 🎯 **Phản Xạ Xuất Sắc** | Đạt điểm đánh giá từ 85/100 trong một phiên |
| `CHATTERBOX` | 💬 **Chăm Chỉ Hội Thoại** | Hoàn thành 5 phiên |
| `VOCAB_COLLECTOR` | 📚 **Nhà Sưu Tầm Từ Vựng** | Lưu 20 từ/cụm từ duy nhất |
| `FLASHCARD_MASTER` | 🧠 **Bậc Thầy Trí Nhớ** | Đánh dấu mastered 15 từ duy nhất |
| `STREAK_3` | 🔥 **Khởi Đầu Bền Bỉ** | Duy trì Streak 3 ngày |
| `STREAK_7` | ⚡ **Chiến Binh Tuần Lễ** | Duy trì Streak 7 ngày |

---

## 6. Thiết Kế Giao Diện Hệ Thống (UI/UX & Screen Specifications)

Giao diện Frontend được xây dựng bằng **ReactJS + TailwindCSS**, lấy cảm hứng từ phong cách hiện đại, thân thiện của Duolingo, Parroto và Senglish.

### 6.1. Sơ đồ Điều hướng Màn hình (Screen Navigation Map)

```mermaid
flowchart TD
    Landing["1. Landing Page<br/>(Giới thiệu & CTA)"] --> Auth["2. Đăng nhập / Đăng ký<br/>(/login, /register)"]
    Auth --> CheckLevel{"Đã có trình độ CEFR?"}
    CheckLevel -- "Chưa" --> Onboarding["3. Màn hình Xác định Trình độ<br/>(/onboarding & /placement-test)"]
    CheckLevel -- "Rồi" --> Dashboard["4. Dashboard Tổng quan<br/>(/dashboard)"]
    Onboarding --> Scenarios["5. Danh mục Chủ đề & Lịch sử<br/>(/scenarios)"]
    Dashboard --> Scenarios
    Dashboard --> Flashcards["6. Sổ Từ vựng & Flashcard<br/>(/vocabularies, /flashcards)"]
    Scenarios --> ScenarioModal["Modal Chi tiết Chủ đề & Lịch sử<br/>(Vai trò, Từ vựng mẫu, Lịch sử đã luyện)"]
    ScenarioModal --> ChatRoom["7. Phòng Hội thoại AI Đa phương thức<br/>(/sessions/:id/chat)"]
    ChatRoom -- "Kết thúc trò chuyện" --> ReviewMode["8. Khung Chat Review & Modal Đánh giá<br/>(/sessions/:id/feedback)"]
    ReviewMode -- "Lưu từ vựng & Ôn tập" --> Flashcards
    ReviewMode -- "Bài học khác / Luyện lại" --> Scenarios
```

### 6.2. Đặc tả Chi tiết Từng Màn hình & Bố cục (Layout Wireframes)

#### (1) Layout Chung của Ứng dụng (App Shell Layout)
- **Thanh điều hướng bên trái (Sidebar - Desktop) / Thanh dưới cùng (Bottom Nav - Mobile):**
  - Logo **SpeakingAI**
  - `Tổng quan (Dashboard)`
  - `Chủ đề (Scenarios)` *(Hiển thị "Chủ đề" ở `vi mode` / "Scenarios" ở `en mode`; tích hợp cả danh mục tình huống và Lịch sử luyện tập)*
  - `Từ vựng & Flashcard (Vocabulary)`
- **Thanh trạng thái phía trên (Top Header Bar):**
  - *(Không hiển thị trình độ CEFR hiện tại trên thanh Header)*
  - Chuỗi ngày học (`🔥 5 ngày Streak`).
  - Tổng điểm kinh nghiệm (`⚡ 450 XP`).
  - **Avatar người dùng (Menu thả xuống):** Tích hợp mục `Hồ sơ (Profile)`, chuyển đổi chế độ giao diện `Dark mode / Light mode`, tùy chọn ngôn ngữ `Tiếng Anh / Tiếng Việt` và nút `Đăng xuất (Logout)`.

#### (2) Màn hình Xác định Trình độ (`/onboarding` & `/placement-test`)

- **Định hướng Đánh giá Ban đầu:**
  Do số lượng câu hỏi trong bài đánh giá ban đầu có giới hạn, hệ thống **không** sử dụng kết quả này để xác định chính xác trình độ tiếng Anh của người học theo khung CEFR. Thay vào đó, bài đánh giá nhằm **ước lượng năng lực hiện tại**, làm cơ sở đề xuất nội dung học tập và mức độ hỗ trợ phù hợp. Kết quả đánh giá chỉ mang tính tham khảo và có thể được điều chỉnh trong quá trình người học tham gia các buổi luyện tập giao tiếp.

- **Quy tắc Thiết kế (UI/UX Design Rules):**
  - Sử dụng **Step Indicator** để thể hiện tiến trình thiết lập và vị trí hiện tại của người học.
  - Các lựa chọn được trình bày dưới dạng **card xếp dọc**, có vùng nhấn lớn, dễ nhận biết và thao tác.
  - Cho phép **quay lại bước hoặc câu hỏi trước đó** mà không làm mất dữ liệu đã chọn.
  - Sử dụng câu chữ ngắn gọn, dễ hiểu trên các nút chức năng.
  - Hiển thị **trạng thái đã chọn rõ ràng** bằng màu sắc, đường viền hoặc biểu tượng.
  - Bố cục tối giản, hạn chế hiển thị quá nhiều thông tin trong cùng một màn hình.
  - Cho phép người học **bỏ qua bài đánh giá** và tiếp tục với thiết lập tự chọn.

- **Quy trình Đánh giá Gồm 3 Phần:**
  1. **Phần 1 – Kiểm tra từ vựng và ngữ pháp (Vocabulary & Grammar):** Người học trả lời các câu hỏi trắc nghiệm liên quan đến từ vựng và cấu trúc ngữ pháp cơ bản trong những ngữ cảnh giao tiếp quen thuộc. Dự kiến gồm **4 câu hỏi**.
  2. **Phần 2 – Kiểm tra kỹ năng nghe (Listening):** Người học nghe một hoặc một số đoạn hội thoại ngắn và trả lời các câu hỏi nhằm đánh giá khả năng nhận biết thông tin chính và thông tin cụ thể. Dự kiến gồm **4 câu hỏi**.
  3. **Phần 3 – Kiểm tra kỹ năng nói (Speaking):** Người học trả lời từ **2 đến 3 câu hỏi** hoặc tình huống giao tiếp bằng giọng nói. Hệ thống ghi nhận câu trả lời và phân tích sơ bộ khả năng phát âm, độ lưu loát, cách sử dụng từ vựng, ngữ pháp và mức độ phù hợp với ngữ cảnh.

---

- **Chi tiết Từng Màn hình & Wireframes:**

  ##### **Màn hình 2A – `/onboarding` (Khai báo mục tiêu học tập & Chọn cách xác định năng lực)**
  - **Thành phần giao diện:**
    1. **Step Indicator:** Hiển thị vị trí hiện tại trong quy trình Onboarding (VD: `Bước 1: Mục tiêu học tập` $\rightarrow$ `Bước 2: Xác định trình độ`).
    2. **Thiết lập mục tiêu học tập (Learning Goals):**
       - Câu hỏi: *"Bạn muốn học tiếng Anh để làm gì?"*
       - Người học có thể chọn một hoặc nhiều mục tiêu (trình bày dạng card xếp dọc): **Giao tiếp hàng ngày**, **Du lịch**, **Học tập**, **Phỏng vấn/Công việc**.
    3. **Chọn phương thức xác định trình độ:**
       - Câu hỏi: *"Bạn muốn xác định trình độ bằng cách nào?"*
       - Hai lựa chọn được trình bày dưới dạng **card xếp dọc**:
         - **Nhánh 1 – Tự chọn trình độ:** Dành cho người học đã biết tương đối rõ năng lực tiếng Anh của bản thân. Cho phép tự chọn mức độ hiện tại và mức độ hỗ trợ mong muốn.
         - **Nhánh 2 – Làm bài đánh giá:** Dành cho người học chưa xác định được trình độ hoặc muốn hệ thống đánh giá sơ bộ trước khi đề xuất nội dung học.
  - **Luồng điều hướng:**
    - *Nếu chọn Nhánh 1:* Chuyển đến màn hình **Tự thiết lập trình độ** (chọn mức độ hiện tại & mức hỗ trợ mong muốn).
    - *Nếu chọn Nhánh 2:* Chuyển đến màn hình **2B – Bài đánh giá năng lực (`/placement-test`)**.

```text
+-----------------------------------------------------------------------------------+
|  Tiến trình:  (1) Mục tiêu học tập ✓   ----->   (2) Xác định trình độ ●           |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  1. Bạn muốn học tiếng Anh để làm gì? (Có thể chọn nhiều mục tiêu)                |
|  +-----------------------------------------------------------------------------+  |
|  | [✓] ☕ Giao tiếp hàng ngày                                                  |  |
|  +-----------------------------------------------------------------------------+  |
|  | [ ] ✈️ Du lịch                                                              |  |
|  +-----------------------------------------------------------------------------+  |
|  | [ ] 🎓 Học tập                                                              |  |
|  +-----------------------------------------------------------------------------+  |
|  | [✓] 💼 Phỏng vấn / Công việc                                                |  |
|  +-----------------------------------------------------------------------------+  |
|                                                                                   |
|  2. Bạn muốn xác định trình độ bằng cách nào?                                     |
|  +-----------------------------------------------------------------------------+  |
|  | (o) 🎯 Nhánh 1 – Tự chọn trình độ                                           |  |
|  |     Dành cho bạn đã biết tương đối rõ năng lực của bản thân. Tự chọn mức độ |  |
|  |     hiện tại và mức độ hỗ trợ mong muốn.                                    |  |
|  +-----------------------------------------------------------------------------+  |
|  | ( ) 📝 Nhánh 2 – Làm bài đánh giá (~5 phút | +30 XP)                        |  |
|  |     Đánh giá sơ bộ Từ vựng, Nghe và Nói để hệ thống đề xuất nội dung học.   |  |
|  +-----------------------------------------------------------------------------+  |
|                                                                                   |
|  [ <- Quay lại ]                                                  [ Tiếp tục -> ] |
+-----------------------------------------------------------------------------------+
```

  ##### **Màn hình 2B – `/placement-test` (Giao diện 3 Phần: Vocabulary & Grammar | Listening | Speaking)**

```text
+-----------------------------------------------------------------------------------+
| [<- Thoát / Bỏ qua]                 BÀI KIỂM TRA                                  |
| Tiến trình: [1. Từ vựng & Ngữ pháp ✓] ---> [2. Nghe hiểu ✓] ---> [3. Kỹ năng Nói ●]|
| Câu hỏi: 9 / 10 (Phần 3: Speaking - Câu 1/2)                                      |
+-----------------------------------------------------------------------------------+
|                          (Nhân vật hoạt hình AI minh họa)                         |
|                                       🤖💬                                        |
|  🔊 "Good afternoon! Welcome to Grand Hotel. How can I help you today?"           |
|                                                                                   |
|                                                                                   |
|  +-----------------------------------------------------------------------------+  |
|  |         ((( 🎤 Đang thu âm... 00:06 )))   [⏹️ Dừng thu âm]                  |  |
|  |  Văn bản ghi nhận: "Hi, I have a reservation under the name Ngoc Boi..."    |  |
|  +-----------------------------------------------------------------------------+  |
|  [ <- Câu trước ]   [ 🔄 Thu âm lại ]                     [ Gửi & Câu tiếp theo ->]|
+-----------------------------------------------------------------------------------+
```

  ##### **Màn hình 2C – Tổng hợp Kết quả Đánh giá & Đề xuất Lộ trình Ban đầu**

```text
+-----------------------------------------------------------------------------------+
|                     📊 KẾT QUẢ ƯỚC LƯỢNG NĂNG LỰC BAN ĐẦU (+30 XP ⚡)             |
|   *Lưu ý: Kết quả mang tính tham khảo nhằm đề xuất bài học & mức hỗ trợ phù hợp,  |
|           có thể tự động điều chỉnh trong quá trình bạn luyện tập giao tiếp.      |
+-----------------------------------------------------------------------------------+
| 1. ĐÁNH GIÁ THEO TỪNG KHÍA CẠNH NĂNG LỰC:                                         |
|  • 📘 Từ vựng & Ngữ pháp : 3/4 câu                                                |
|  • 🎧 Kỹ năng Nghe hiểu  : 3/4 câu                                                |
|  • 🎙️ Kỹ năng Nói (AI)   : Khá                                                    |
|                                                                                   |
| 🎯 ĐỀ XUẤT DỰA TRÊN KẾT QUẢ & MỤC TIÊU HỌC TẬP CỦA BẠN:                           |
|  • Mức độ khó đề xuất ban đầu : Trung cấp sơ khởi (Tham khảo mức A2 - B1)         |
|  • Mức độ hỗ trợ (Support)    : Hiển thị gợi ý từ khóa (Keywords) & tốc độ đọc chuẩn|
|  • Tình huống gợi ý bắt đầu   : ☕ Gọi đồ tại Quán Cà phê | ✈️ Thủ tục Sân bay    |
|                                                                                   |
|           [ 🎙️ Bắt đầu với Tình huống được đề xuất ]   [ Tùy chỉnh lại mức độ ]   |
+-----------------------------------------------------------------------------------+
```

#### (3) Màn hình Chọn Bài học theo Ngữ cảnh & Lịch sử Luyện tập (`/scenarios`)

- **Tên hiển thị theo chế độ ngôn ngữ:**
  - Chế độ Tiếng Việt (`vi mode`): **Chủ đề**
  - Chế độ Tiếng Anh (`en mode`): **Scenarios**
- **Quan điểm thiết kế:** **Ít thao tác – Dễ lựa chọn – Nhanh bắt đầu luyện nói.** Toàn bộ nhãn giao diện và nội dung mô tả hiển thị linh hoạt dựa theo lựa chọn `vi mode` hoặc `en mode`.

- **Chuyển đổi chế độ xem hoặc tích hợp trực tiếp:**
  1. **Phần Khám phá Tình huống:**
     - **Thanh công cụ & Bộ lọc nhanh:**
       - Gồm các nút lọc trạng thái/chế độ: `Đang học`, `Lịch sử`
       - Bộ lọc chủ đề: `☕ Đời sống`, `✈️ Du lịch`, `💼 Công việc`
       - Bộ lọc cấp độ CEFR: `A1`, `A2`, `B1`, `B2`, `C1`
       - *Thao tác xem tất cả:* Không sử dụng nút "Tất cả" dư thừa — người dùng chỉ cần **bỏ click vào lựa chọn đang kích hoạt** hoặc nhấn **biểu tượng Return/Reset (`↺`)** để trở về danh sách đầy đủ.
     - **Button `Thêm tình huống` (`+ Tạo tình huống`):**
       - Khi click vào sẽ hiển thị **Modal "Tạo tình huống"**, cho phép người học tự nhập **Mô tả tình huống** muốn luyện tập và chọn **Trình độ CEFR** (`A1`, `A2`, `B1`, `B2`, `C1`).
     - **Lưới thẻ tình huống (Scenario Grid – 3 cột trên Desktop):**
       - Mỗi thẻ tình huống hiển thị: **Hình minh họa**, **Tiêu đề** (VD: *Ordering at a Coffee Shop*), **Nhãn cấp độ** (`A2`), **Mô tả**, **Trạng thái** (`Đã hoàn thành` / `Đang học` / `Chưa học`), cùng thẻ/nút **`"Tạo tình huống"`**.

  2. **Khi người dùng click vào `"Lịch sử"`:**
     - Có nút **`Xóa hết`** ở góc trên để xóa toàn bộ lịch sử phiên hội thoại.
     - Hiển thị danh sách các phiên hội thoại đã thực hiện (hoặc lịch sử các lần luyện tập của từng tình huống). Mỗi mục hiển thị rõ:
       - **Tiêu đề kèm mô tả**
       - **Số tin nhắn** (số lượt trao đổi trong phiên)
       - **Thời gian thực hiện**
       - **Điểm đánh giá**
       - Nút **`Xóa hội thoại`** (xóa từng phiên hội thoại riêng lẻ)

  3. **Modal Xem trước Tình huống (`Scenario Preview Modal`):**
     - **Mô tả ngữ cảnh**
     - **Vai trò AI** trong đoạn hội thoại
     - **5 từ vựng/mẫu câu gợi ý** trước khi vào phòng chat và **lịch sử các lần đã luyện tình huống này** (nếu có)
     - Nút CTA chính: **`"Bắt đầu"`** (chuyển thẳng vào phòng hội thoại để luyện nói ngay).

- **Wireframe Màn hình Chủ đề / Scenarios (`/scenarios`) & Các Modal:**

```text
+-----------------------------------------------------------------------------------+
|  CHỦ ĐỀ / SCENARIOS                                         [+ Tạo tình huống]    |
|  [Đang học] [Lịch sử] | [☕ Đời sống] [✈️ Du lịch] [💼 Công việc] | [A1][A2][B1][B2][C1] [↺] |
+-----------------------------------------------------------------------------------+
|  +-------------------------+ +-------------------------+ +----------------------+ |
|  | [🖼️ Hình minh họa]      | | [🖼️ Hình minh họa]      | |                      | |
|  | Ordering at Coffee Shop | | Airport Check-in        | |         ➕           | |
|  | [A2] • Đang học         | | [B1] • Chưa học         | |   [Tạo tình huống]   | |
|  | Gọi đồ uống và yêu cầu  | | Làm thủ tục ký gửi hành | |  Tự tạo ngữ cảnh     | |
|  | tùy chỉnh lượng đá/đường| | lý và chọn chỗ ngồi...  | |  giao tiếp của bạn   | |
|  +-------------------------+ +-------------------------+ +----------------------+ |
+-----------------------------------------------------------------------------------+

  * Khi click vào [Lịch sử]:
+-----------------------------------------------------------------------------------+
|  LỊCH SỬ LUYỆN TẬP                                                  [🗑️ Xóa hết] |
+-----------------------------------------------------------------------------------+
|  ☕ Ordering at a Coffee Shop — Gọi đồ uống tại quán cà phê                       |
|     💬 12 tin nhắn   |   🕒 30/10/2026 - 14:20   |   ⭐ Điểm: 85/100   [Xóa hội thoại]|
|  -------------------------------------------------------------------------------  |
|  ✈️ Airport Check-in — Làm thủ tục chuyến bay quốc tế                             |
|     💬 8 tin nhắn    |   🕒 29/10/2026 - 20:15   |   ⭐ Điểm: 78/100   [Xóa hội thoại]|
+-----------------------------------------------------------------------------------+

  * Modal "Tạo tình huống" & Modal "Xem trước Tình huống":
+---------------------------------------+   +---------------------------------------+
|           TẠO TÌNH HUỐNG           [X]|   | ☕ Ordering at a Coffee Shop [A2]  [X]|
+---------------------------------------+   +---------------------------------------+
| Mô tả tình huống:                     |   | • Mô tả ngữ cảnh: Bạn đang ở quán cà  |
| [Nhập bối cảnh bạn muốn luyện nói...] |   |   phê buổi sáng và muốn gọi đồ uống.  |
|                                       |   | • Vai trò AI: Nhân viên pha chế       |
| Chọn trình độ:                        |   | • 5 Từ vựng / Mẫu câu gợi ý:          |
| ( ) A1  (o) A2  ( ) B1  ( ) B2  ( ) C1|   |   1. iced latte  2. oat milk ...      |
|                                       |   | • Lịch sử đã luyện: 2 lần (Cao nhất:85)|
|                        [Tạo & Bắt đầu]|   |                        [ 🎙️ Bắt đầu ] |
+---------------------------------------+   +---------------------------------------+
```

#### (4) Màn hình Luyện Nghe & Hội thoại với AI (`/sessions/:id/chat`) — *Màn hình Trọng tâm*

- **Thanh Header Tình huống (Phía trên cùng):**
  - Hiển thị **Tiêu đề tình huống**, **Trình độ (CEFR)**, **Mô tả ngắn**, **Vai trò** (AI & Người học) và nút **`Kết thúc trò chuyện`**.
- **Khu vực Trên (Khung hội thoại chính – Main Chat Area):**
  - Hiển thị dạng **bong bóng chat (Chat bubbles)**: Câu thoại của AI xuất hiện trước và người dùng trả lời tiếp nối ở phía dưới.
  - **Thanh thao tác ngay dưới mỗi bong bóng chat của AI:**
    - Nút **🔊 Phát lại âm thanh (TTS)** kèm nút **Chỉnh tốc độ phát (`1.0x` / `🐢 0.75x Chậm`)** gắn trực tiếp tại từng tin nhắn, giúp người học nghe chậm lại ngay câu vừa chưa nghe kịp mà không cần dời mắt xuống đáy màn hình.
    - Nút **🌐 Dịch nhanh** toàn bộ câu thoại.
  - **Tính năng Bôi đen, Highlight & Lưu từ vựng trực tiếp trên bong bóng chat:**
    - Khi người học bôi đen một từ/cụm từ bất kỳ trong tin nhắn, một menu nổi nhỏ (**Floating Popover**) hiện ngay trên từ đó hiển thị nghĩa nhanh kèm nút **`[🖍️ Highlight & + Lưu từ vựng]`**.
    - Từ/cụm từ sau khi chọn sẽ được **tô sáng (Highlight màu vàng/xanh nổi bật)** ngay trong bong bóng chat và tự động thêm vào sổ từ vựng Flashcard.
- **Khu vực Dưới (Thanh công cụ hỗ trợ & Khu vực Nhập liệu):**
  - **Thanh công cụ hỗ trợ tối giản:**
    - **Nút xem gợi ý (`💡 Hint`):** Bấm vào để bật/tắt khung gợi ý câu mẫu và từ khóa nếu bí ý tưởng.
  - **Chế độ Giọng nói (`Voice mode` – Mặc định) & Chuyển đổi Văn bản (`Text mode`):**
    - **Chế độ Giọng nói (Voice):** Nút **🎤 Thu âm** nổi bật kèm hiệu ứng sóng âm (**Waveform animation**) khi đang nói; tích hợp nút **Hủy bỏ (`✕ Cancel`)**, nút **Tạm dừng (`⏸️ Pause`)** và nút chuyển sang **Chế độ nhắn tin văn bản (`⌨️ Text mode`)**.
    - **Chế độ Văn bản (Text mode):** Khi nhấn chuyển sang `Text mode`, hiển thị **Ô input gõ câu trả lời + nút `Gửi`** (kèm nút `🎤` để quay lại chế độ nói bất cứ lúc nào).

```text
+-----------------------------------------------------------------------------------+
| [<-] ☕ Tại Quán Cà Phê [A2]                              [Kết thúc trò chuyện]   |
|      Mô tả: Gọi đồ uống buổi sáng  |  Vai trò: AI (Barista) - Bạn (Khách hàng)    |
+-----------------------------------------------------------------------------------+
| KHUNG HỘI THOẠI CHÍNH (KHU VỰC TRÊN)                                              |
|                                                                                   |
|  🤖 [AI - Barista]                                                                |
|  +-------------------------------------------------------------------+            |
|  | "Hi there! Welcome to Sunrise Café. What can I get started for    |            |
|  |  you today?"                                                      |            |
|  +-------------------------------------------------------------------+            |
|    [🔊 Phát lại]  [🐢 Tốc độ: 1.0x | 0.75x]  [🌐 Dịch nhanh]                      |
|                                                                                   |
|                                                         [Bạn - Khách hàng] 🧑     |
|                    +---------------------------------------------------------+    |
|                    | "Hello, I would like a medium iced latte, please."      |    |
|                    +---------------------------------------------------------+    |
|                                                                                   |
|  🤖 [AI - Barista]                                    [🖍️ Highlight & + Lưu từ]   |
|  +--------------------------------------------------------▼----------+            |
|  | "Sure! A medium iced latte. Would you like any ==sweetener== or   |            |
|  |  an ==extra shot== of espresso?"                                  |            |
|  +-------------------------------------------------------------------+            |
|    [🔊 Phát lại]  [🐢 Tốc độ: 1.0x | 0.75x]  [🌐 Dịch nhanh]                      |
|                                                                                   |
+-----------------------------------------------------------------------------------+
| KHU VỰC DƯỚI (THANH CÔNG CỤ HỖ TRỢ & NHẬP LIỆU)                                   |
|                                                                                   |
|  (Khung Hint bật lên khi bấm nút Gợi ý):                                          |
|  💡 Gợi ý: • Từ khóa: less ice (ít đá), oat milk (sữa yến mạch)                   |
|            • Câu mẫu: "Just a little sugar and less ice, please." [🔊 Nghe mẫu]   |
|  -------------------------------------------------------------------------------  |
|  Thanh công cụ:   [💡 Xem gợi ý (Hint)]                                           |
|  -------------------------------------------------------------------------------  |
|  * Khi ở Chế độ Giọng nói (Voice mode):                                           |
|       [✕ Hủy bỏ]    ((( 🎤 Đang nói... ılılılılı )))    [⏸️ Tạm dừng]   [⌨️ Text] |
|                                                                                   |
|  * Khi chuyển sang Chế độ Văn bản (Text mode):                                    |
|       [🎤 Voice]    [ Nhập câu trả lời của bạn tại đây...            ]  [Gửi ->]  |
+-----------------------------------------------------------------------------------+
```

#### (5) Màn hình & Modal Nhận Phản hồi Sau Buổi Học (`/sessions/:id/feedback`)

- **Cơ chế hiển thị kết hợp (Modal Đánh giá Tổng quan + Phản hồi Trực tiếp dưới Tin nhắn):**
  Sau khi kết thúc hội thoại, khung chat chuyển sang **Chế độ Xem lại (Review Mode)** và người dùng có thể bấm nút **`"📊 Xem đánh giá"`** để mở **Modal Đánh giá Tổng quan**:

  1. **Trong Modal Đánh giá Tổng quan:**
     - **Khối Tổng kết:** Nhân vật hoạt hình minh họa kèm theo **Điểm tổng quan** (VD: `85/100`), điểm thưởng `+XP` và thông báo Huy hiệu mới (nếu có).
     - **Khối 1 – Điểm cần cải thiện (Areas for Improvement):** Các thẻ nhận xét ngắn gọn bằng tiếng Việt (hoặc tiếng Anh khi ở `en mode`) về lỗi ngữ pháp hoặc độ tự nhiên trong giao tiếp.
     - **Khối 3 – Từ vựng & Cụm từ hữu ích theo ngữ cảnh (Useful Vocabulary):**
       - Danh sách từ/cụm từ kèm phiên âm IPA, nghĩa tiếng Việt, câu ví dụ.
       - Nút **`[+ Lưu vào Flashcard]`** cho từng từ hoặc nút **`[Lưu tất cả]`**.
     - **Thanh hành động dưới cùng:** Nút **`🔄 Luyện lại`**, nút **`💬 Xem sửa lỗi từng câu`** (đóng Modal để xem trên đoạn chat) và nút **`➡️ Bài học khác`**.

  2. **Khối 2 – So sánh & Câu gợi ý tốt hơn (Sentence-by-Sentence Review ngay dưới mỗi tin nhắn của người dùng):**
     - Phần so sánh từng câu **không nhồi vào Modal** mà hiển thị trực tiếp ngay bên dưới mỗi bong bóng chat của người dùng trong khung hội thoại, giúp giữ nguyên ngữ cảnh câu hỏi của AI.
     - **Giải pháp tối ưu chống rối mắt & hạn chế phải scroll nhiều (Cơ chế Thu gọn / Mở rộng – Collapsible Accordion):**
       - **Mặc định thu gọn (1 dòng gọn nhẹ):** Dưới mỗi tin nhắn của người dùng chỉ hiện nút **`[▶️ Nghe lại ghi âm]`** và một nhãn trạng thái nhỏ:
         - Nếu câu đã tự nhiên: Hiện nhãn xanh **`[✨ Diễn đạt tốt]`** (không chiếm thêm diện tích).
         - Nếu câu có thể cải thiện: Hiện nút bấm **`[💡 Xem câu gợi ý (1) ▾]`**.
       - **Chỉ bung chi tiết khi người dùng bấm vào (One-at-a-time Accordion):** Khi bấm vào `[💡 Xem câu gợi ý ▾]`, khung gợi ý mới trượt nhẹ ra hiển thị: **Câu gợi ý tốt hơn** (`"Could I get a large coffee, please?"`) + nút **`🔊 Nghe phát âm mẫu`** + **1 dòng giải thích ngắn gọn**. Khi bấm mở ở tin nhắn khác thì khung đang mở tự động thu gọn lại, giữ cho màn hình luôn thoáng và không phải cuộn trang dài.

```text
  * A. Giao diện trên Khung Chat sau khi kết thúc (Tối ưu thu gọn / bấm để mở):
+-----------------------------------------------------------------------------------+
| [<- Chủ đề]  ☕ Tại Quán Cà Phê [Đã hoàn thành]              [📊 Xem đánh giá]     |
+-----------------------------------------------------------------------------------+
|                                                         [Bạn - Khách hàng] 🧑     |
|                    +---------------------------------------------------------+    |
|                    | "Hello, I would like a medium iced latte, please."      |    |
|                    +---------------------------------------------------------+    |
|                      [▶️ Nghe lại ghi âm]   [✨ Diễn đạt tự nhiên]                |
|                                                                                   |
|                                                         [Bạn - Khách hàng] 🧑     |
|                    +---------------------------------------------------------+    |
|                    | "I want coffee big size and less ice."                  |    |
|                    +---------------------------------------------------------+    |
|                      [▶️ Nghe lại ghi âm]   [💡 Xem câu gợi ý ▴] (Đang mở)        |
|                      +-------------------------------------------------------+    |
|                      | 🟢 Câu gợi ý: "Could I get a large coffee with less   |    |
|                      |               ice, please?"                [🔊 Nghe]  |    |
|                      | 💬 Lý do: Dùng "Could I get..." và "large" tự nhiên,  |    |
|                      |          lịch sự hơn khi gọi đồ tại quán.             |    |
|                      +-------------------------------------------------------+    |
+-----------------------------------------------------------------------------------+

  * B. Modal "Xem đánh giá" (Khi bấm nút [📊 Xem đánh giá]):
+-----------------------------------------------------------------------------------+
|                           📊 ĐÁNH GIÁ BUỔI HỌC                              [Đóng]|
+-----------------------------------------------------------------------------------+
|        🤖🎉  Điểm tổng quan: 85 / 100  (+60 XP ⚡) — "Phản xạ rất tốt!"            |
+-----------------------------------------------------------------------------------+
| 🔧 KHỐI 1 – ĐIỂM CẦN CẢI THIỆN:                                                   |
|  • Sử dụng cấu trúc yêu cầu lịch sự ("Could I get...", "I'd like...") thay vì     |
|    dùng "I want..." trực tiếp.                                                    |
|  • Chú ý thứ tự tính từ chỉ kích cỡ trước danh từ ("a large coffee").             |
+-----------------------------------------------------------------------------------+
| 📚 KHỐI 3 – TỪ VỰNG & CỤM TỪ HỮU ÍCH:                            [+ Lưu tất cả]  |
|  1. sweetener /ˈswiːtnər/ (n): chất tạo ngọt / đường ăn kiêng                     |
|     VD: "Would you like any sweetener in your latte?"        [+ Lưu vào Flashcard]|
|  2. extra shot /ˈekstrə ʃɒt/ (phr): thêm một phần cà phê đậm đặc                  |
|     VD: "Can I get an extra shot of espresso?"               [+ Lưu vào Flashcard]|
+-----------------------------------------------------------------------------------+
|  [ 💬 Xem sửa lỗi từng câu ]          [ 🔄 Luyện lại ]          [ ➡️ Bài học khác ]|
+-----------------------------------------------------------------------------------+
```

#### (6) Màn hình Ôn tập Từ vựng & Flashcard (`/vocabularies` & `/flashcards`)

##### **A. Phần Ôn tập từ vựng (`/vocabularies`)**
Điểm khác biệt của màn hình là khi truy cập, người dùng biết ngay **hôm nay mình cần ôn tập những gì**, thay vì phải đối diện với một danh sách từ vựng dài gây ngợp.
- **Nhiệm vụ hôm nay (Today's Review Task):**
  - Hiển thị số lượng từ cần ôn, ghi chú chi tiết về các nhóm từ, thời gian dự kiến, tiến độ hoàn thành và nút **`“Bắt đầu ôn”`**.
  - *Ví dụ:* *"Hôm nay có 8 từ cần ôn, bao gồm 5 từ đến hạn ôn lại và 3 từ mới chưa được ôn tập (~3 phút)."*
- **Tổng quan từ vựng (Vocabulary Overview):**
  - Thống kê trực quan số lượng: **Từ chưa ôn (`new`)**, **Từ cần ôn (`learning` / đến hạn)** và **Từ đã ghi nhớ tốt (`mastered`)**.
- **Bộ sưu tập từ vựng (Vocabulary Collections):**
  - Phân loại từ tự động theo tình huống học tập (*Coffee Shop*, *Airport*, *Work*...) hoặc cho phép người dùng **tự tạo bộ sưu tập** để quản lý từ vựng theo nhu cầu cá nhân.
- **Tra cứu từ đã lưu (Search & Filter):**
  - Cho phép tìm kiếm từ vựng theo từ tiếng Anh hoặc nghĩa tiếng Việt, kết hợp bộ lọc theo trạng thái ghi nhớ và bộ sưu tập tình huống.

##### **B. Phần Luyện tập Flashcard (`/flashcards`)**
Cung cấp môi trường luyện tập tương tác, kết hợp nhiều dạng bài tập (**Active Recall**) nhằm giúp người học ghi nhớ sâu từ vựng trong ngữ cảnh thay vì chỉ đọc lại nghĩa:
- **Flashcard lật thẻ (Flip Card):**
  - Hiển thị một thẻ ở giữa màn hình; người dùng nhấn chuột hoặc phím `Space` để lật thẻ:
    - *Mặt trước:* Từ tiếng Anh, phiên âm IPA và nút `🔊` nghe phát âm.
    - *Mặt sau:* Nghĩa tiếng Việt (hoặc định nghĩa tiếng Anh khi ở `en mode`) và câu ví dụ lấy từ chính ngữ cảnh bài học.
- **Các dạng bài tập kết hợp (Interactive Mini-quizzes):**
  1. **Chọn nghĩa đúng (Multiple Choice):** Hiển thị từ vựng tiếng Anh kèm 3–4 đáp án nghĩa để người học lựa chọn.
  2. **Điền từ vào chỗ trống (Cloze Context Test):** Hiển thị câu ví dụ ngữ cảnh có một vị trí bị khuyết (`"Would you like any _______ in your latte?"`), yêu cầu người học nhớ và điền/chọn từ thích hợp.
  3. **Nghe và chọn từ (Listen & Select):** Phát âm thanh (`TTS`) của một từ tiếng Anh, người học nghe và chọn từ vựng tương ứng.

##### **C. Nguyên tắc Tổ chức Phiên Ôn Tập (Review Session Rules)**
- **Quy mô phiên:** Mỗi phiên gồm khoảng **5–10 từ** (cho phép người dùng tùy chọn phiên ngắn 5 từ hoặc tiêu chuẩn 10 từ).
- **Thuật toán chọn từ ưu tiên:** Ưu tiên các từ **đã đến hạn ôn (`nextReviewAt <= now`)** và những từ **người học từng trả lời sai**, kết hợp thêm một số **từ mới chưa được ôn** để mở rộng vốn từ.
- **Theo dõi tiến độ & Chủ động dừng/tiếp tục:** Hiển thị thanh tiến độ trong phiên và bảng kết quả sau khi hoàn thành. Khi kết thúc phiên, người học có thể dừng hoặc chủ động nhấn bắt đầu phiên tiếp theo (hệ thống **không** tự động ép chuyển sang phiên mới).
- **Lặp lại ngắt quãng không gây mệt mỏi (Anti-burnout Spaced Repetition):** Những từ chưa ghi nhớ được sẽ được ưu tiên đưa vào các lượt ôn tiếp theo theo lịch phù hợp (`nextReviewAt`), không bắt người học lặp đi lặp lại liên tục trong cùng một phiên cho đến khi trả lời đúng.

```text
  * A. Màn hình Ôn tập Từ vựng (/vocabularies):
+-----------------------------------------------------------------------------------+
|  📚 TỪ VỰNG & FLASHCARD                                    [+ Tạo bộ sưu tập mới] |
+-----------------------------------------------------------------------------------+
|  🎯 NHIỆM VỤ HÔM NAY                                          ⏱️ Dự kiến: ~3 phút |
|  "Hôm nay có 8 từ cần ôn, bao gồm 5 từ đến hạn ôn lại và 3 từ mới chưa ôn tập."   |
|  Tiến độ hôm nay: [████████░░░░░░░░] 1/2 phiên      [ 🚀 Bắt đầu ôn (8 từ) -> ]   |
+-----------------------------------------------------------------------------------+
|  📊 TỔNG QUAN:   [🆕 Chưa ôn: 12 từ]   [🔄 Cần ôn: 5 từ]   [✅ Đã nhớ tốt: 28 từ] |
+-----------------------------------------------------------------------------------+
|  🗂️ BỘ SƯU TẬP THEO TÌNH HUỐNG:                                                   |
|  [☕ Coffee Shop (14 từ)]   [✈️ Airport (10 từ)]   [💼 Job Interview (12 từ)]     |
+-----------------------------------------------------------------------------------+
|  🔍 [Tìm từ tiếng Anh hoặc nghĩa tiếng Việt...]  | Lọc: [Trạng thái ▾] [Chủ đề ▾] |
|  • sweetener /ˈswiːtnər/ — chất tạo ngọt (Coffee Shop)      [🔊] [Đang học]       |
|  • boarding pass /ˈbɔːrdɪŋ pæs/ — thẻ lên tàu bay (Airport) [🔊] [Đã nhớ tốt]     |
+-----------------------------------------------------------------------------------+

  * B. Màn hình Phiên Luyện tập Tương tác (/flashcards):
+-----------------------------------------------------------------------------------+
| [<- Dừng phiên]   Tiến độ phiên: [███████░░░░░░░] 4 / 8 từ      Loại: Điền từ     |
+-----------------------------------------------------------------------------------+
|  Điền từ thích hợp vào câu ngữ cảnh tại Quán cà phê:                              |
|                                                                                   |
|      "Sure! A medium iced latte. Would you like any _________ or an               |
|       extra shot of espresso?"                                                    |
|      (Gợi ý nghĩa: chất tạo ngọt / đường ăn kiêng)                                |
|                                                                                   |
|      Nhập hoặc chọn từ:  [ sweetener          ]                        [Kiểm tra] |
|      Gợi ý nhanh:        ( sweetener )   ( receipt )   ( aisle seat )             |
+-----------------------------------------------------------------------------------+
```

#### (7) Màn hình Tổng quan (`/dashboard`)

Màn hình Dashboard tập trung vào việc giúp người dùng nhanh chóng quay lại quá trình học tập, theo dõi hoạt động cá nhân và khám phá các tình huống giao tiếp phù hợp (toàn bộ lịch sử chi tiết đã được quản lý tập trung tại mục **Chủ đề / Scenarios**):

1. **Khu vực Chào mừng & Tiếp tục học (Hero / Continue Learning):**
   - Đặt ở vị trí nổi bật nhất trên Dashboard.
   - **Nếu có phiên học đang dang dở:** Hiển thị tên tình huống, cấp độ (CEFR), mô tả ngắn, thanh tiến trình (Progress Bar) thể hiện mức độ hoàn thành và nút **`“Tiếp tục học”`**.
   - **Nếu không có phiên học dang dở:** Hiển thị lời chào cá nhân hóa (kèm avatar) và thẻ gợi ý bắt đầu một tình huống giao tiếp phù hợp với mục tiêu và trình độ.

2. **Khu vực Thống kê hoạt động học tập (Learning Statistics):**
   - **Tổng thời gian học:** Thống kê thời gian luyện tập trong tuần hoặc trong tháng.
   - **Chuỗi ngày học liên tiếp (Streak):** Biểu tượng chuỗi ngày học (`🔥 X ngày liên tiếp`) tạo thói quen.
   - **Tổng số từ vựng đã học:** Thống kê số lượng từ vựng người học đã tích lũy và ghi nhớ qua các buổi hội thoại & Flashcard.

3. **Khu vực Gợi ý chủ đề (Recommended Scenarios):**
   - Đề xuất các tình huống giao tiếp dựa trên **mục tiêu học tập từ Onboarding**, **trình độ ước lượng từ bài kiểm tra đầu vào** và **lịch sử học tập**.
   - Mỗi thẻ gợi ý hiển thị: Hình ảnh minh họa, Tên tình huống, Mô tả ngắn và Nhãn cấp độ phù hợp (`A1`–`C1`).
   - Cung cấp liên kết trực tiếp vào chi tiết tình huống hoặc nút **`“Xem toàn bộ chủ đề”`** dẫn sang `/scenarios`.

```text
+-----------------------------------------------------------------------------------+
|  TỔNG QUAN / DASHBOARD                                                            |
+-----------------------------------------------------------------------------------+
|  🌟 KHU VỰC CHÀO MỪNG & TIẾP TỤC HỌC (HERO)                                       |
|  +-----------------------------------------------------------------------------+  |
|  |  ☕ Tiếp tục bài học: Ordering at a Coffee Shop [A2]                        |  |
|  |  Mô tả: Bạn đang gọi đồ uống và cần yêu cầu đổi loại sữa yến mạch...        |  |
|  |  Tiến độ: [████████████░░░░░░░░] 60% (Đang ở lượt 3/5)                      |  |
|  |                                                        [ 🎙️ Tiếp tục học -> ]|  |
|  +-----------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------+
|  📊 THỐNG KÊ HOẠT ĐỘNG HỌC TẬP:                                                   |
|  [ ⏱️ Thời gian học tuần này: 45 phút ]   [ 🔥 Chuỗi ngày: 5 ngày ]   [ 📚 Từ vựng đã học: 32 từ ] |
+-----------------------------------------------------------------------------------+
|  💡 GỢI Ý CHỦ ĐỀ PHÙ HỢP VỚI BẠN                           [Xem tất cả chủ đề ->] |
|  +-------------------------+ +-------------------------+ +----------------------+ |
|  | [🖼️] Airport Check-in    | | [🖼️] Job Interview Intro| | [🖼️] Hotel Check-in  | |
|  | [B1] • Du lịch          | | [B1] • Công việc        | | [A2] • Đời sống      | |
|  | Làm thủ tục tại sân bay | | Giới thiệu bản thân và  | | Nhận phòng khách sạn | |
|  | và chọn vị trí ghế ngồi | | kinh nghiệm làm việc... | | và hỏi giờ ăn sáng...| |
|  |         [Bắt đầu ngay ->] |         [Bắt đầu ngay ->] |        [Bắt đầu ngay ->]| |
|  +-------------------------+ +-------------------------+ +----------------------+ |
+-----------------------------------------------------------------------------------+
```

### 6.3. Cơ chế Đa ngôn ngữ (`Tiếng Việt / Tiếng Anh`) & Giao diện (`Light / Dark Mode`)

Khi người dùng chuyển đổi ngôn ngữ hoặc giao diện trên menu thả xuống của **Avatar**, hệ thống áp dụng đồng bộ cho cả **Giao diện tĩnh (UI)** lẫn **Ngôn ngữ lời giải thích của AI (Hint & Feedback)**:

| Thành phần trong hệ thống | Chế độ **Tiếng Việt (`vi`)** *(Mặc định)* | Chế độ **Tiếng Anh (`en`)** *(Immersion Mode)* |
| :--- | :--- | :--- |
| **1. Giao diện tĩnh (Menu, Nút bấm, Nhãn, Thông báo)** | Hiển thị tiếng Việt (`Tổng quan`, `Tình huống giao tiếp`, `Từ vựng & Flashcard`, `Gợi ý`, `Kết thúc buổi học`...). | Hiển thị tiếng Anh (`Dashboard`, `Scenarios`, `Vocabulary & Flashcards`, `Hint`, `End Session`...). |
| **2. Hướng dẫn Tình huống (`Scenarios`) & Huy hiệu (`Badges`)** | Mô tả bối cảnh, mục tiêu cần đạt (`Objectives`) và tên/điều kiện Badge hiển thị bằng **Tiếng Việt**. | Mô tả bối cảnh, `Objectives` và tên/điều kiện Badge hiển thị hoàn toàn bằng **Tiếng Anh**. |
| **3. Lời thoại AI trong phòng Chat & Câu hỏi Placement Test** | **Luôn giữ bằng Tiếng Anh** (đảm bảo mục tiêu rèn phản xạ nghe – nói). | **Luôn giữ bằng Tiếng Anh**. |
| **4. Nội dung Gợi ý (`Hint`) trong phiên hội thoại** | - Câu mẫu (`sampleResponses`): **Tiếng Anh**<br/>- Giải nghĩa từ khóa & mẹo trả lời (`explanation`): **Tiếng Việt** | - Câu mẫu (`sampleResponses`): **Tiếng Anh**<br/>- Giải nghĩa từ khóa & mẹo trả lời (`explanation`): **Tiếng Anh đơn giản** |
| **5. Phản hồi sau buổi học (`Feedback`) & Nghĩa từ vựng (`Flashcard`)** | Nhận xét tổng quan (`summary`), điểm cần cải thiện (`areasForImprovement`), lý do sửa câu và nghĩa từ vựng bằng **Tiếng Việt**. | Toàn bộ nhận xét, phân tích lỗi ngữ pháp, lý do sửa câu và định nghĩa từ vựng bằng **Tiếng Anh (English-to-English)**. |

- **Xử lý kỹ thuật:**
  - **Frontend (`ReactJS + TailwindCSS`):** Sử dụng `ThemeContext` (bật/tắt class `dark` của TailwindCSS trên thẻ `<html>`) và `LanguageContext` / `i18n` (`locales/vi.json`, `locales/en.json`), lưu trạng thái vào `localStorage` và đồng bộ lên hồ sơ người dùng qua API `PUT /api/users/preferences`.
  - **Backend & Gemini API:** Đọc `user.preferences.language` (`"vi"` hoặc `"en"`) để truyền biến `{explainLanguage}` (`"Vietnamese"` hoặc `"simple, clear English"`) vào System Prompt khi sinh Hint và chấm điểm Feedback.

---

## 7. Kiến Trúc Hệ Thống và Luồng Xử Lý Backend

### 7.1. Kiến Trúc Tổng Thể

SpeakingAI sử dụng kiến trúc web 3 lớp (3-tier Architecture) với phong cách thiết kế hiện đại, tinh gọn:

```mermaid
flowchart LR
    subgraph FE["Lớp 1 - Frontend"]
      UI["ReactJS + TailwindCSS"]
      VOICE["Voice Input / STT / TTS<br/>(Web Speech API & MediaRecorder)"]
      UI --- VOICE
    end

    subgraph BE["Lớp 2 - Backend"]
      API["Express REST API Router"]
      AUTH["Authentication & Validation"]
      SESSION["Session Service"]
      AI["AI Service / Prompt Builder"]
      FEEDBACK["Feedback Service"]
      GAME["Gamification Service"]
      VOCAB["Vocabulary Service"]
      API --> AUTH --> SESSION
      SESSION --> AI
      SESSION --> FEEDBACK
      SESSION --> GAME
      SESSION --> VOCAB
    end

    subgraph DATA["Lớp 3 - Dữ liệu và Dịch vụ ngoài"]
      DB[("MongoDB<br/>(Mongoose Models)")]
      GEMINI["Google Gemini API<br/>(gemini-1.5-flash / JSON Mode)"]
      STT["STT Provider<br/>(Dự phòng Backend STT nếu chọn)"]
    end

    UI <== "RESTful API (JSON)" ==> API
    SESSION <== "Mongoose ODM" ==> DB
    AI <== "Gemini SDK" ==> GEMINI
    VOICE -. "Audio upload (nếu chọn STT Backend)" .-> STT
```

---

### 7.2. Nguyên Tắc Tổ Chức Backend

Backend **Node.js + Express** được tổ chức theo kiến trúc phân lớp (Layered Architecture), triển khai dạng **Modular Monolith** nhằm tối ưu hóa cho quy mô đồ án tốt nghiệp: dễ phát triển, kiểm thử tập trung, dễ bảo trì mà không gây phức tạp hóa hạ tầng như Microservices.

1. **Routes Layer (`routes/`):** Khai báo các endpoint RESTful API theo nhóm tài nguyên: `authRoutes`, `userRoutes`, `placementRoutes`, `scenarioRoutes`, `sessionRoutes`, `vocabularyRoutes`, `dashboardRoutes`.
2. **Middlewares Layer (`middlewares/`):**
   - `authMiddleware`: Xác thực JWT, giải mã payload và gắn `req.user`.
   - `ownershipMiddleware`: Kiểm tra quyền sở hữu dữ liệu (`userId`), ngăn chặn người dùng truy cập hoặc sửa đổi tài nguyên của người khác.
   - `validateMiddleware`: Kiểm tra tính hợp lệ của dữ liệu đầu vào (không rỗng, đúng enum CEFR, đúng định dạng ObjectID).
   - `rateLimitMiddleware`: Giới hạn tần suất gọi API (đặc biệt là các API gọi AI) để chống spam và kiểm soát quota.
   - `errorMiddleware`: Xử lý lỗi tập trung, chuẩn hóa mã lỗi HTTP và JSON phản hồi.
3. **Controllers Layer (`controllers/`):** Nhận request từ router, xác thực dữ liệu, gọi tầng Service xử lý nghiệp vụ và định dạng HTTP Response.
4. **Services Layer (`services/`):** Đóng gói toàn bộ logic nghiệp vụ độc lập:
   - `authService`: Đăng ký, đăng nhập (bcrypt + JWT), quản lý hồ sơ và preferences.
   - `scenarioService`: Truy vấn danh mục, lọc theo CEFR/chủ đề và tạo tình huống tùy chỉnh.
   - `sessionService`: Quản lý vòng đời phiên học (`in_progress`, `completed`), lưu tin nhắn, kiểm tra hoàn thành mục tiêu.
   - `aiConversationService`: Xây dựng prompt động, gọi Gemini API sinh câu thoại mở đầu và phản hồi trong vai AI.
   - `feedbackService`: Tổng hợp toàn bộ transcript, gọi Gemini API sinh đánh giá toàn diện sau buổi học.
   - `speechService`: Điều phối chuyển đổi giọng nói thành văn bản nếu âm thanh được gửi lên Backend.
   - `vocabularyService`: Lưu từ vựng, quản lý bộ sưu tập và điều phối thuật toán ôn tập Flashcard (Spaced Repetition).
   - `gamificationService`: Tính toán XP, ghi nhận giao dịch `xp_transactions`, cập nhật Streak theo múi giờ `Asia/Ho_Chi_Minh` và trao huy hiệu (`Badges`).
5. **Models Layer (`models/`):** Định nghĩa Mongoose Schema, các ràng buộc toàn vẹn dữ liệu và chỉ mục (Indexes) trên MongoDB.

---

### 7.3. Luồng 1 – Đăng Nhập & Thiết Lập Trình Độ Ban Đầu

```mermaid
sequenceDiagram
    autonumber
    actor User as Người học
    participant FE as ReactJS
    participant API as Express API
    participant Gemini as Dịch vụ AI (Gemini)
    participant DB as MongoDB

    User->>FE: Nhập email và mật khẩu
    FE->>API: POST /api/auth/login
    API->>DB: Tìm tài khoản theo email
    API->>API: Kiểm tra mật khẩu băm bằng bcrypt.compare()
    API-->>FE: JWT Token + Hồ sơ người học (cefrLevel, preferences)

    alt Trường hợp 1: Người học làm bài đánh giá Placement Test
        FE->>API: GET /api/placement/questions (Header: Bearer JWT)
        API->>DB: Lấy ngân hàng câu hỏi 3 phần (Từ vựng/Ngữ pháp, Nghe, Nói)
        API-->>FE: 200 OK { vocabGrammar, listening, speakingPrompts }
        User->>FE: Hoàn thành và nộp bài
        FE->>API: POST /api/placement/submit { answers }
        API->>API: Chấm tự động trắc nghiệm & gọi Gemini phân tích sơ bộ phần nói
        API->>DB: Lưu kết quả, cập nhật cefrLevel tham khảo & ghi nhận +30 XP
        API-->>FE: 200 OK { estimatedLevel, strengths, improvements, recommendedScenarios }
    else Trường hợp 2: Người học tự chọn trình độ tại /onboarding
        User->>FE: Chọn trực tiếp trình độ (A1–C1) & mục tiêu học tập
        FE->>API: PUT /api/users/cefr-level { cefrLevel: "B1", learningGoal: "Travel" }
        API->>DB: Cập nhật trình độ tham khảo vào hồ sơ
        API-->>FE: 200 OK { cefrLevel: "B1", learningGoal: "Travel" }
    end
```

---

### 7.4. Luồng 2 – Bắt Đầu Phiên Hội Thoại Theo Tình Huống

1. Frontend gửi `scenarioId` đến endpoint `POST /api/sessions/start`.
2. Backend xác thực người dùng qua JWT, kiểm tra tình huống đang tồn tại và hoạt động (`isActive = true`), trích xuất thông tin vai trò (AI role, User role), bối cảnh, cấp độ CEFR và danh sách mục tiêu (`objectives`).
3. Backend tạo bản ghi `conversation_sessions` mới trong MongoDB với trạng thái `in_progress`, gán `userId`, `scenarioId`, `cefrLevel` tại thời điểm bắt đầu và `startedAt = now`.
4. Backend gọi `aiConversationService` để tạo lời thoại mở đầu tự nhiên phù hợp với bối cảnh và vai trò AI, lưu tin nhắn đầu tiên này vào mảng `messages[]`.
5. Frontend nhận phản hồi, hiển thị bong bóng chat mở đầu và phát âm thanh câu thoại thông qua Web Speech TTS.
6. **Xử lý ngoại lệ:** Nếu không tạo được lời mở đầu (do AI quá tải hoặc lỗi mạng), Backend trả về mã lỗi rõ ràng (`AI_INIT_FAILED`), không lưu session ở trạng thái rác/lỗi và cho phép người học bấm nút thử lại an toàn.

---

### 7.5. Luồng 3 – Gửi Lượt Trả Lời & Nhận Phản Hồi Hội Thoại

```mermaid
sequenceDiagram
    autonumber
    actor User as Người học
    participant FE as ReactJS + Web Speech
    participant API as Express Backend
    participant DB as MongoDB
    participant Gemini as Gemini API

    User->>FE: Nói (Voice) hoặc Nhập tin nhắn (Text)
    alt Chế độ Giọng nói (Voice Mode)
        FE->>FE: SpeechRecognition chuyển giọng nói thành văn bản
        FE-->>User: Hiển thị transcript để kiểm tra / chỉnh sửa nếu muốn
    else Chế độ Văn bản (Text Mode)
        FE->>FE: Lấy chuỗi ký tự người học vừa nhập
    end

    FE->>API: POST /api/sessions/:id/messages { clientMessageId, text, inputMode }
    API->>DB: Kiểm tra session: tồn tại, quyền sở hữu (userId) và status == "in_progress"
    API->>DB: Lưu tin nhắn người học vào session.messages[]
    API->>DB: Truy vấn lịch sử hội thoại gần nhất + ngữ cảnh Scenario + CEFR
    API->>Gemini: Gửi System Prompt vai trò + Lịch sử hội thoại (JSON Mode)
    Gemini-->>API: Phản hồi JSON: { reply, completedObjectives, conversationStatus }
    API->>DB: Lưu câu thoại của AI & cập nhật tiến độ objectives vào session
    API-->>FE: 200 OK { userMessage, aiReply, completedObjectives, conversationStatus }
    FE->>User: Hiển thị bong bóng chat AI & phát âm thanh TTS (1.0x / 0.75x)

    Note over FE,Gemini: Mặc định KHÔNG trả về bảng sửa lỗi chi tiết trong lượt chat để giữ mạch hội thoại
```

**Quy tắc kỹ thuật bắt buộc:**
- **Kiểm tra hợp lệ trước khi lưu:** Chỉ lưu tin nhắn người học sau khi request đã vượt qua các bước kiểm tra xác thực và trạng thái session.
- **Xử lý lỗi AI sau khi lưu:** Nếu Gemini gặp lỗi hoặc timeout sau khi câu của người học đã được lưu, Backend ghi nhận trạng thái xử lý để giao diện hiển thị nút **`[Thử gửi lại 🔄]`**, cho phép người học gửi lại yêu cầu sinh phản hồi mà không bị lưu trùng câu nói.
- **Chống gửi trùng (Idempotency):** Frontend sinh mã duy nhất `clientMessageId` (UUID) cho mỗi lượt gửi để Backend phát hiện và ngăn chặn trường hợp người học nhấn nút "Gửi" liên tiếp nhiều lần.
- **Phân tách trách nhiệm:** Tuyệt đối không yêu cầu AI chấm điểm ngữ pháp hay phân tích chi tiết trong lượt hội thoại thông thường. Việc đánh giá chuyên sâu được dồn toàn bộ vào bước kết thúc phiên.

---

### 7.6. Luồng 4 – Xin Gợi Ý Chủ Động (Hint Generation)

1. Khi người học gặp khó khăn trong việc diễn đạt hoặc bí ý tưởng, nhấn nút **`💡 Xem gợi ý (Hint)`**.
2. Frontend gọi API `POST /api/sessions/:id/hint`.
3. Backend kiểm tra quyền sở hữu phiên, trích xuất câu thoại gần nhất của AI, vai trò người học, cấp độ CEFR và ngôn ngữ giải thích `{explainLanguage}` từ tùy chọn của người dùng.
4. Backend gọi Gemini với System Prompt sinh Hint, yêu cầu trả về các từ khóa/cụm từ hữu ích (`keywords`), 1–2 câu trả lời mẫu (`sampleResponses`) và lời giải thích/mẹo ngắn gọn (`explanation`).
5. Backend chuẩn hóa JSON và trả về cho Frontend hiển thị trong khung Hint nổi.
6. **Nguyên tắc an toàn:** Yêu cầu Hint hoàn toàn độc lập, không làm thay đổi mảng `messages[]` và không tự ý gửi câu trả lời thay người học.

---

### 7.7. Luồng 5 – Kết Thúc Phiên, Đánh Giá Toàn Diện & Cộng Thưởng

```mermaid
sequenceDiagram
    autonumber
    actor User as Người học
    participant FE as ReactJS
    participant API as Express Backend
    participant DB as MongoDB
    participant Gemini as Gemini API
    participant Game as Gamification Service

    User->>FE: Nhấn "Kết thúc trò chuyện"
    FE->>API: POST /api/sessions/:id/complete
    API->>DB: Kiểm tra quyền sở hữu và trạng thái phiên (phải là in_progress)
    API->>DB: Cập nhật trạng thái session sang "completed" (chỉ thực hiện 1 lần)
    API->>DB: Lấy toàn bộ transcript hội thoại và thông tin tình huống
    API->>Gemini: Gửi System Prompt đánh giá (Ngữ pháp, Từ vựng, Ngữ cảnh, Tự nhiên)
    Gemini-->>API: JSON Feedback: { overallScore, summary, strengths, areasForImprovement, sentenceCorrections, usefulVocabularies }
    API->>DB: Lưu object feedback vào ConversationSession

    API->>Game: Kích hoạt tính toán phần thưởng (Session, overallScore, voiceCount)
    Game->>DB: Ghi nhận nhật ký cộng điểm vào xp_transactions (với unique eventKey)
    Game->>DB: Cập nhật Streak theo múi giờ Asia/Ho_Chi_Minh & mở khóa UserBadges (nếu đạt mốc)
    API-->>FE: 200 OK { session, feedback, xpEarned, currentStreak, newBadges }
    FE->>User: Hiển thị Modal Đánh giá Tổng quan & chuyển khung Chat sang Review Mode
```

**Quy tắc xử lý ngoại lệ và Idempotency:**
- Nếu AI đánh giá thất bại (timeout/limit), phiên vẫn được chốt trạng thái `completed`. Hệ thống thông báo *"Chưa tạo được báo cáo chi tiết"* và cung cấp nút **`[Tạo lại báo cáo]`**.
- API `complete` phải đảm bảo tính **Idempotent**: việc gọi lại API này khi session đã `completed` chỉ thực hiện tạo lại báo cáo đánh giá (nếu trước đó bị lỗi), tuyệt đối không được cộng thưởng XP hoàn thành phiên lần thứ hai.

---

### 7.8. Vòng Đời Trạng Thái Phiên Hội Thoại (Session Lifecycle)

Hệ thống quản lý trạng thái của một phiên học qua máy trạng thái (State Machine) với 4 trạng thái rõ ràng:

| Trạng thái | Ý nghĩa kỹ thuật | Quyền thao tác & Quy tắc áp dụng |
| :--- | :--- | :--- |
| **`in_progress`** | Phiên đang diễn ra bình thường. | Người học có thể gửi tin nhắn, nhận phản hồi từ AI và xin Hint. |
| **`completed`** | Người học đã chủ động nhấn kết thúc phiên thành công. | Khóa tính năng gửi tin nhắn mới; chuyển giao diện sang **Review Mode**; đủ điều kiện xét duyệt nhận thưởng XP và Badge. |
| **`abandoned`** | Phiên bị bỏ dở (người học rời ứng dụng quá thời hạn quy định, ví dụ: sau 24h không có tương tác mới). | Hệ thống tự động đóng phiên; không cấp XP hoàn thành phiên; cho phép người học xem lại lịch sử các câu đã trao đổi. |
| **`failed`** | Phiên không thể tiếp tục do sự cố kỹ thuật nghiêm trọng ngay từ bước khởi tạo. | Không tính vào lịch sử học tập; không ảnh hưởng đến Streak hay điểm XP. |

---

## 8. Thiết Kế Cơ Sở Dữ Liệu (MongoDB Schema Design)

### 8.1. Sơ Đồ Quan Hệ Thực Thể (ERD)

```mermaid
erDiagram
    USERS ||--o{ CONVERSATION_SESSIONS : "owns"
    USERS ||--o{ VOCABULARIES : "saves"
    USERS ||--o{ USER_BADGES : "earns"
    USERS ||--o{ XP_TRANSACTIONS : "receives"
    SCENARIOS ||--o{ CONVERSATION_SESSIONS : "used_in"
    CONVERSATION_SESSIONS ||--o{ VOCABULARIES : "source_of"
    BADGES ||--o{ USER_BADGES : "defines"

    USERS {
        ObjectId _id PK
        string fullName
        string email UK
        string passwordHash
        string cefrLevel "A1 | A2 | B1 | B2 | C1"
        string learningGoal "Daily Life | Travel | Work"
        number xp
        number streakDays
        date lastActiveDate
        object preferences "theme: light|dark, language: vi|en"
        date createdAt
    }

    SCENARIOS {
        ObjectId _id PK
        string title
        string slug UK
        string category "Daily Life | Travel | Work"
        string cefrLevel "A1 | A2 | B1 | B2 | C1"
        string contextDescription
        string aiRole
        string userRole
        array objectives
        string openingMessage
        array sampleVocabularies
        boolean isCustom
        boolean isActive
        date createdAt
    }

    CONVERSATION_SESSIONS {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId scenarioId FK
        string cefrLevel
        string status "in_progress | completed | abandoned | failed"
        array messages
        object feedback
        number xpEarned
        date startedAt
        date completedAt
    }

    VOCABULARIES {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId sessionId FK
        string collectionName
        string wordOrPhrase
        string phonetic
        string meaning
        string exampleSentence
        string masteryStatus "new | learning | mastered"
        number wrongCount
        date nextReviewAt
        date createdAt
    }

    BADGES {
        ObjectId _id PK
        string code UK
        string name
        string description
        string iconUrl
        string conditionType "sessions_count | voice_turns_in_session | session_score | vocab_saved | vocab_mastered | streak_days"
        number threshold
    }

    USER_BADGES {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId badgeId FK
        date earnedAt
    }

    XP_TRANSACTIONS {
        ObjectId _id PK
        ObjectId userId FK
        string eventKey UK
        string transactionType
        number amount
        string reason
        date createdAt
    }
```

---

### 8.2. Danh Mục Các Collection Chính

1. **`users`:** Quản lý tài khoản, thông tin xác thực, trình độ CEFR tham khảo, mục tiêu học tập, tổng điểm XP, chuỗi ngày Streak và tùy chọn cá nhân hóa.
2. **`placement_questions`:** Ngân hàng đề đánh giá năng lực ban đầu gồm 3 phần (Từ vựng & Ngữ pháp, Nghe hiểu, Kỹ năng nói), kèm đáp án đúng và trọng số điểm.
3. **`scenarios`:** Danh mục tình huống giao tiếp chuẩn hóa và các tình huống do người học tự tạo (`isCustom = true`), chứa đầy đủ vai trò, bối cảnh, nhiệm vụ và câu mở đầu.
4. **`conversation_sessions`:** Nhật ký từng phiên luyện tập, lưu toàn bộ chuỗi tin nhắn hội thoại (`messages[]`), kết quả đánh giá chi tiết (`feedback`), trạng thái vòng đời và thời gian thực hiện.
5. **`vocabularies`:** Sổ tay từ vựng cá nhân của người học, lưu từ vựng kèm ngữ cảnh trích xuất, trạng thái ghi nhớ theo Spaced Repetition và thời điểm ôn tập tiếp theo.
6. **`badges`:** Danh mục huy hiệu cố định của hệ thống kèm điều kiện mở khóa.
7. **`user_badges`:** Bảng quan hệ lưu các huy hiệu mà người học đã đạt được kèm thời điểm nhận; có ràng buộc duy nhất trên cặp `(userId, badgeId)`.
8. **`xp_transactions`:** Bảng sổ cái ghi nhận từng sự kiện cộng điểm XP; mỗi giao dịch có khóa định danh duy nhất (`eventKey`) để ngăn chặn tuyệt đối việc cộng trùng lặp điểm.

---

### 8.3. Cấu Trúc Dữ Liệu Chi Tiết Cho Messages và Feedback

#### A. Cấu trúc từng tin nhắn trong `conversation_sessions.messages[]`:
```javascript
{
  id: "msg_671fb8a1e4b0",          // Mã định danh tin nhắn
  clientMessageId: "uuid-v4-xxx",   // Khóa chống gửi trùng lặp từ Client
  sender: "user",                   // "user" | "ai" | "system"
  content: "I would like a medium iced latte, please.",
  inputMode: "voice",               // "voice" | "text" | "system"
  createdAt: ISODate("2026-10-30T15:30:00Z"),
  speechMetadata: {                 // Metadata giọng nói (tùy chọn)
    sttConfidence: 0.96,            // Độ tin cậy nhận diện của STT
    audioDurationSeconds: 3.2       // Thời lượng nói (không lưu file audio)
  }
}
```

#### B. Cấu trúc kết quả đánh giá trong `conversation_sessions.feedback`:
```javascript
{
  status: "completed",              // "pending" | "completed" | "failed"
  overallScore: 85,                 // Điểm tổng quan (thang 0-100)
  summary: "Bạn đã hoàn thành xuất sắc tình huống gọi cà phê với phản xạ tự nhiên.",
  strengths: [
    "Sử dụng đúng cấu trúc câu yêu cầu lịch sự ('I would like...').",
    "Phản hồi đúng trọng tâm câu hỏi về kích cỡ đồ uống."
  ],
  areasForImprovement: [
    "Cần chú ý trật tự từ khi miêu tả yêu cầu đặc biệt về đá và đường."
  ],
  sentenceCorrections: [
    {
      userSentence: "Give me one coffee no sugar.",
      betterSentence: "Could I have a coffee with no sugar, please?",
      explanation: "Trong văn hóa giao tiếp tiếng Anh, cách dùng 'Could I have...' thể hiện sự lịch sự và tự nhiên hơn."
    }
  ],
  usefulVocabularies: [
    {
      wordOrPhrase: "sweetener",
      phonetic: "/ˈswiːtnər/",
      meaning: "chất tạo ngọt / đường ăn kiêng",
      exampleSentence: "Would you like any sweetener in your latte?"
    }
  ],
  generatedAt: ISODate("2026-10-30T15:35:00Z")
}
```

---

### 8.4. Ràng Buộc Dữ Liệu & Chỉ Mục (Constraints & Indexes)

Để đảm bảo hiệu năng truy vấn nhanh dưới 500ms và toàn vẹn dữ liệu:
- **Chỉ mục duy nhất (Unique Indexes):**
  - `users.email`: Ngăn chặn đăng ký trùng email.
  - `scenarios.slug`: Đảm bảo đường dẫn tình huống duy nhất.
  - `badges.code`: Mã định danh huy hiệu duy nhất.
  - `user_badges`: Tạo compound unique index trên `{ userId: 1, badgeId: 1 }` để mỗi người học chỉ nhận một huy hiệu tối đa 1 lần.
  - `xp_transactions.eventKey`: Ngăn chặn cộng trùng điểm XP khi request gửi lặp.
- **Chỉ mục truy vấn (Query Indexes):**
  - `conversation_sessions`: Compound index trên `{ userId: 1, startedAt: -1 }` giúp tải trang Lịch sử luyện tập và Dashboard tức thì.
  - `vocabularies`: Compound index trên `{ userId: 1, nextReviewAt: 1, masteryStatus: 1 }` phục vụ việc truy vấn nhanh 5–10 từ cho "Nhiệm vụ hôm nay".
  - `scenarios`: Index trên `{ isActive: 1, category: 1, cefrLevel: 1 }` hỗ trợ bộ lọc nhanh.
- **Quy tắc chuẩn hóa từ vựng (Anti-duplicate Vocab):**
  - Khi lưu từ vựng mới, trường `wordOrPhrase` phải được chuẩn hóa: `trim()` và chuyển thành chữ thường (`toLowerCase()`). Nếu người học lưu từ đã có trong sổ tay của mình, hệ thống cập nhật lại ngữ cảnh ví dụ thay vì tạo bản ghi trùng lặp.
- **Chính sách bảo toàn dữ liệu khi xóa phiên (Data Retention on Delete):**
  - Khi người học thực hiện xóa một phiên hội thoại (`DELETE /api/sessions/:id`), các từ vựng thuộc phiên đó đã được lưu vào Flashcard **không bị xóa theo**. Trường `sessionId` trong bản ghi từ vựng sẽ được chuyển thành `null` để bảo vệ trọn vẹn vốn từ vựng mà người học đã tích lũy.

---

## 9. Đặc Tả Giao Diện Lập Trình Ứng Dụng (RESTful API Endpoints)

### 9.1. Bảng Tổng Hợp Endpoint Hệ Thống

| Nhóm chức năng | Phương thức | Endpoint | Mô tả chức năng |
| :--- | :---: | :--- | :--- |
| **Xác thực & Người dùng** | `POST` | `/api/auth/register` | Đăng ký tài khoản người học mới (băm mật khẩu `bcrypt`) |
| | `POST` | `/api/auth/login` | Đăng nhập và nhận JWT token |
| | `GET` | `/api/auth/me` | Lấy thông tin tài khoản người dùng đang đăng nhập |
| | `PUT` | `/api/users/profile` | Cập nhật họ tên, ảnh đại diện |
| | `PUT` | `/api/users/cefr-level` | Cập nhật trình độ CEFR tham khảo và mục tiêu học tập |
| | `PUT` | `/api/users/preferences` | Cập nhật cài đặt giao diện (`theme: light/dark`) và ngôn ngữ (`language: vi/en`) |
| **Đánh giá ban đầu** | `GET` | `/api/placement/questions` | Lấy đề bài kiểm tra Placement Test 3 phần |
| | `POST` | `/api/placement/submit` | Nộp bài kiểm tra, tính điểm ước lượng và đề xuất tình huống ban đầu |
| **Danh mục Chủ đề** | `GET` | `/api/scenarios` | Lấy danh sách tình huống (hỗ trợ lọc `category`, `cefrLevel`, `status`) |
| | `GET` | `/api/scenarios/:id` | Xem chi tiết tình huống (vai trò, mục tiêu, từ vựng mẫu, lịch sử đã luyện) |
| | `POST` | `/api/scenarios` | Tạo tình huống tùy chỉnh theo mô tả người học (P2) |
| **Hội thoại & Phiên học** | `POST` | `/api/sessions/start` | Khởi tạo phiên mới, sinh câu chào mở đầu của AI |
| | `POST` | `/api/sessions/:id/messages` | Gửi lượt nói/gõ của người học và nhận câu phản hồi tiếp theo từ AI |
| | `POST` | `/api/sessions/:id/hint` | Xin gợi ý câu mẫu, từ khóa và hướng dẫn trả lời cho lượt hiện tại |
| | `POST` | `/api/sessions/:id/complete` | Kết thúc phiên, kích hoạt AI chấm Feedback, cộng XP & mở khóa Badge |
| | `GET` | `/api/sessions` | Lấy danh sách lịch sử các phiên luyện tập của người dùng |
| | `GET` | `/api/sessions/:id` | Xem lại transcript và báo cáo đánh giá chi tiết của một phiên |
| | `DELETE` | `/api/sessions/:id` | Xóa một phiên khỏi lịch sử |
| | `DELETE` | `/api/sessions` | Xóa toàn bộ lịch sử luyện tập của người dùng |
| **Dịch vụ Giọng nói** | `POST` | `/api/speech/transcribe` | Nhận dữ liệu âm thanh và trả transcript (dự phòng STT phía Backend) |
| **Từ vựng & Flashcard** | `POST` | `/api/vocabularies` | Lưu từ vựng mới từ phiên học vào sổ tay cá nhân |
| | `GET` | `/api/vocabularies` | Danh sách từ vựng, thống kê trạng thái ghi nhớ và bộ sưu tập |
| | `GET` | `/api/vocabularies/daily-review`| Lấy bộ 5–10 từ ưu tiên cho "Nhiệm vụ hôm nay" |
| | `POST` | `/api/vocabularies/review-session`| Lưu kết quả sau phiên luyện tập Flashcard, tính lịch `nextReviewAt` |
| | `PATCH` | `/api/vocabularies/:id` | Cập nhật trạng thái ghi nhớ (`mastered`) hoặc đổi bộ sưu tập |
| | `DELETE` | `/api/vocabularies/:id` | Xóa từ vựng khỏi sổ tay |
| **Dashboard** | `GET` | `/api/dashboard/summary` | Lấy thống kê tổng quan: phiên dở dang, thời gian học, Streak, XP, Badges |

---

### 9.2. Quy Ước Request / Response Cho Lượt Hội Thoại

**Request gửi tin nhắn (`POST /api/sessions/:id/messages`):**
```json
{
  "clientMessageId": "c8d2a6a0-9c2b-4d5e-bf33-3f338d7a1234",
  "text": "Hello, I would like a medium iced latte, please.",
  "inputMode": "voice"
}
```

**Response thành công (`200 OK`):**
```json
{
  "userMessage": {
    "id": "msg_user_01",
    "content": "Hello, I would like a medium iced latte, please.",
    "inputMode": "voice",
    "createdAt": "2026-10-30T15:30:05.120Z"
  },
  "aiReply": {
    "id": "msg_ai_02",
    "content": "Sure! A medium iced latte. Would you like any sweetener or an extra shot of espresso?",
    "completedObjectives": [0],
    "conversationStatus": "continue",
    "createdAt": "2026-10-30T15:30:07.450Z"
  },
  "sessionStatus": "in_progress"
}
```
*(Ghi chú: Phản hồi này cố định không chứa bảng sửa lỗi ngữ pháp hay điểm số để đảm bảo không làm đứt mạch giao tiếp tự nhiên của người học).*

---

### 9.3. Quy Chuẩn Xử Lý Mã Lỗi Hệ Thống (Unified Error Format)

Toàn bộ các lỗi trả về từ Backend tuân thủ cấu trúc JSON thống nhất:
```json
{
  "error": {
    "code": "AI_RESPONSE_TIMEOUT",
    "message": "Dịch vụ AI đang phản hồi chậm hơn thường lệ. Bạn hãy thử gửi lại câu trả lời nhé!",
    "retryable": true,
    "timestamp": "2026-10-30T15:30:15.000Z"
  }
}
```

**Bảng mã lỗi chuẩn hóa:**
- `AUTH_TOKEN_EXPIRED` (401): Phiên đăng nhập hết hạn.
- `FORBIDDEN_RESOURCE` (403): Không có quyền truy cập hoặc chỉnh sửa tài nguyên của người khác.
- `SESSION_NOT_FOUND` (404): Không tìm thấy phiên học tương ứng.
- `SESSION_ALREADY_COMPLETED` (400): Không thể gửi tin nhắn mới vào phiên đã kết thúc.
- `DUPLICATE_CLIENT_MESSAGE` (409): Tin nhắn với `clientMessageId` này đã được xử lý thành công.
- `EMPTY_TRANSCRIPT_ERROR` (422): Dữ liệu giọng nói nhận diện rỗng hoặc không có âm thanh.
- `AI_RESPONSE_TIMEOUT` (504): Quá thời gian chờ phản hồi từ Gemini API.
- `AI_RATE_LIMIT_EXCEEDED` (429): Vượt quá giới hạn quota gọi AI tạm thời.

---

## 10. Thiết Kế System Prompt Cho Dịch Vụ AI (Gemini API)

### 10.1. Prompt Hội Thoại Đóng Vai (Role-play Conversation Prompt)

```text
You are playing the role of "{aiRole}" in the scenario "{scenarioTitle}".
The learner is playing the role of "{userRole}".
Scenario Context: {contextDescription}
Learner's CEFR Level: {cefrLevel}
Learning Objectives: {objectives}
Conversation History:
{conversationHistory}

Instructions:
1. Stay strictly in character as {aiRole}.
2. Adapt your vocabulary, sentence length, and grammatical complexity to match CEFR level {cefrLevel}.
3. Respond naturally to the learner's latest message and maintain conversational context.
4. Keep each response concise (1-3 sentences) - ideal for spoken dialogue.
5. NEVER provide grammar corrections, scores, or pedagogical feedback during the ongoing conversation.
6. Guide the conversation gently toward completing the learning objectives without abruptly ending it.
7. Return a valid JSON object matching this exact schema:
{
  "reply": "<Your next in-character spoken response in English>",
  "completedObjectives": [<Array of integer indices of objectives achieved so far>],
  "conversationStatus": "continue" | "suggest_complete"
}
```

---

### 10.2. Prompt Sinh Gợi Ý (Hint Generation Prompt - Đa Ngôn Ngữ)

```text
You are an encouraging and supportive English conversation coach.
Scenario: "{scenarioTitle}"
AI Role: "{aiRole}" | Learner Role: "{userRole}"
Target CEFR Level: {cefrLevel}
Latest question or statement from AI: "{lastAiMessage}"
Explanation Language: {explainLanguage} (Write all keyword explanations and general tips strictly in {explainLanguage}).

Provide a practical, contextual hint to help the learner formulate their own answer without giving away the entire response.

Return a valid JSON object matching this exact schema:
{
  "keywords": [
    {
      "phrase": "<Useful English word or phrase>",
      "meaning": "<Short meaning translated or explained in {explainLanguage}>"
    }
  ],
  "sampleResponses": [
    "<Natural English example sentence appropriate for {cefrLevel}>",
    "<Alternative polite English sentence>"
  ],
  "explanation": "<Brief tip in {explainLanguage} on how to respond naturally to this specific situation>"
}
```

---

### 10.3. Prompt Đánh Giá Sau Phiên (Post-session Evaluation Prompt - Đa Ngôn Ngữ)

```text
You are an expert English language assessor and conversational coach.
Analyze the following complete transcript of a role-play conversation between a learner ({userRole}) and an AI ({aiRole}) in the scenario "{scenarioTitle}".
Target CEFR Level: {cefrLevel}
Explanation Language: {explainLanguage} (Write all summary remarks, strengths, improvement areas, grammar explanations, and vocabulary definitions strictly in {explainLanguage}).

Full Conversation Transcript:
{conversationTranscript}

Evaluation Guidelines:
1. Evaluate ONLY what can be reasonably inferred from the textual transcript:
   - Grammatical accuracy and structure.
   - Vocabulary choice and appropriateness for CEFR level {cefrLevel}.
   - Contextual relevance and completion of conversational goals.
   - Naturalness, politeness, and clarity of expression.
2. DO NOT claim to assess pronunciation, stress, intonation, or speaking pace, as audio signals are not present in the text transcript.
3. Be constructive, positive, and motivating. Do not penalize simple sentences if they are contextually accurate and fit the learner's level.

Return a valid JSON object matching this exact schema:
{
  "overallScore": <Integer between 0 and 100>,
  "summary": "<Encouraging overall evaluation written in {explainLanguage}>",
  "strengths": [
    "<Specific aspect the learner handled well, written in {explainLanguage}>"
  ],
  "areasForImprovement": [
    "<Specific constructive point for improvement written in {explainLanguage}>"
  ],
  "sentenceCorrections": [
    {
      "userSentence": "<Original English sentence spoken by the learner>",
      "betterSentence": "<More natural, idiomatic, or grammatically accurate English version>",
      "explanation": "<Clear, concise explanation of the improvement written in {explainLanguage}>"
    }
  ],
  "usefulVocabularies": [
    {
      "wordOrPhrase": "<Valuable contextual English word or collocation>",
      "phonetic": "<Accurate IPA phonetic transcription>",
      "meaning": "<Clear definition written in {explainLanguage}>",
      "exampleSentence": "<Natural English example sentence within this scenario context>"
    }
  ]
}
```

---

### 10.4. Quy Tắc Tích Hợp AI An Toàn & Tối Ưu (AI Integration Best Practices)

1. **Phân tách nhiệm vụ độc lập (Prompt Separation):** Tách biệt rạch ròi 3 nhóm prompt: Hội thoại vai diễn, Sinh gợi ý và Đánh giá sau phiên. Mỗi prompt có schema JSON đầu ra độc lập.
2. **Kiểm tra JSON Schema chặt chẽ:** Sử dụng Gemini SDK với cấu hình `responseMimeType: "application/json"`. Phía Backend phải bọc trong khối `try...catch` và dùng schema validation (như Zod hoặc Joi) trước khi lưu vào MongoDB, không tin tưởng tuyệt đối rằng LLM luôn trả JSON hoàn hảo.
3. **Quản lý Timeout & Giới hạn thử lại (Retry Policy):**
   - Timeout cho lượt hội thoại: `8 giây` (tối đa 2 lần retry).
   - Timeout cho báo cáo tổng kết sau buổi học: `15 giây` (tối đa 2 lần retry).
4. **Chiến lược rút gọn ngữ cảnh (Context Truncation / Sliding Window):** Nếu một buổi hội thoại kéo dài hơn 20 lượt trao đổi, khi gửi prompt sinh câu thoại tiếp theo, Backend chỉ gửi: Câu mở đầu + 8 lượt chat gần nhất + tóm tắt các mục tiêu đã đạt để tránh vượt quá giới hạn token và giảm thiểu độ trễ.
5. **Bảo mật tuyệt đối (Security & Prompt Injection Prevention):**
   - Gemini API Key chỉ lưu trong biến môi trường `.env` ở Backend, tuyệt đối không gửi xuống Client.
   - Dữ liệu người học nhập được bọc trong các thẻ định dạng rõ ràng trong prompt; câu trả lời của AI không bao giờ được dùng để trực tiếp thực thi truy vấn cơ sở dữ liệu.

---

## 11. Yêu Cầu Phi Chức Năng (Non-Functional Requirements)

### 11.1. Hiệu Năng & Tải (Performance & Scalability)
- **Thời gian phản hồi API thông thường:** Các endpoint Auth, Danh mục tình huống, Flashcard, Dashboard có thời gian phản hồi mục tiêu dưới `500ms` trong điều kiện tải kiểm thử thông thường.
- **Thời gian phản hồi của AI:** Lượt hội thoại phản hồi trong khoảng `1.5s – 3.5s`. Trong thời gian chờ, giao diện bắt buộc hiển thị hiệu ứng sóng âm hoặc chỉ báo gõ phím (*Typing indicator*) để giữ chân người học.
- **Phân trang dữ liệu (Pagination):** Danh sách lịch sử hội thoại và sổ từ vựng Flashcard được phân trang (mặc định 10–15 mục/trang), tránh tải toàn bộ dữ liệu gây nghẽn trình duyệt.

### 11.2. Khả Dụng & Tương Thích Giọng Nói (Usability & Speech Compatibility)
- **Tính đáp ứng (Responsive UI):** Giao diện tương thích mượt mà trên Desktop (màn hình rộng), Laptop, Tablet và Mobile.
- **Kiểm soát quyền truy cập Microphone:** Kiểm tra quyền `navigator.mediaDevices.getUserMedia` trước khi kích hoạt ghi âm; hiển thị thông báo hướng dẫn rõ ràng nếu người dùng chưa cấp quyền.
- **Cơ chế dự phòng Text Mode:** Luôn duy trì chế độ gõ văn bản dự phòng khi thiết bị không có micro hoặc trình duyệt không hỗ trợ Web Speech API.

### 11.3. Bảo Mật & Quyền Riêng Tư (Security & Privacy)
- **Mật khẩu an toàn:** Mật khẩu người dùng được băm bằng thuật toán `bcrypt` với muối (salt rounds) phù hợp trước khi lưu trữ.
- **Kiểm soát phân quyền dữ liệu (Data Ownership):** Middleware ở Backend kiểm tra nghiêm ngặt `userId` trong JWT token đối với mọi thao tác đọc/ghi/xóa tài nguyên.
- **Chính sách âm thanh:** Hệ thống ưu tiên xử lý Speech-to-Text trực tiếp trên trình duyệt Client và không lưu trữ tệp âm thanh thô lên máy chủ nếu không cần thiết, nhằm tối ưu dung lượng lưu trữ và tôn trọng quyền riêng tư của người học.

### 11.4. Độ Tin Cậy & Xử Lý Sự Cố (Reliability & Resilience)
- **Tính Idempotent:** Endpoint hoàn tất phiên (`/api/sessions/:id/complete`) và các sự kiện cấp thưởng XP bắt buộc phải có cơ chế chống thực thi trùng lặp.
- **Bảo toàn dữ liệu cục bộ:** Khi gặp sự cố rớt mạng, văn bản người học vừa nói/gõ được lưu tạm trong bộ nhớ Client (`SessionStorage`), cho phép người học bấm nút gửi lại ngay khi có mạng trở lại.

### 11.5. Khả Năng Bảo Trì & Triển Khai (Maintainability & DevOps)
- Tách biệt rõ ràng mã nguồn Frontend (`client/`) và Backend (`server/`).
- Cung cấp tệp mẫu `.env.example` với đầy đủ các biến môi trường cấu hình cần thiết, không commit API key lên Git repository.
- Hỗ trợ đóng gói dự án bằng **Docker** và `docker-compose.yml` (gồm 3 service: `frontend`, `backend`, `mongodb`) để phục vụ việc cài đặt và chấm điểm đồ án nhanh chóng.

---

### 11.6. Tiêu Chí Nghiệm Thu Chức Năng Cốt Lõi (Core Acceptance Criteria)

Bảng đối chiếu tiêu chí kiểm thử nghiệm thu kỹ thuật (Acceptance Tests) cho hệ thống SpeakingAI:

| Mã kiểm thử | Tên chức năng nghiệm thu | Điều kiện kiểm thử & Kịch bản thực hiện | Kết quả mong đợi (Expected Outcome) |
| :---: | :--- | :--- | :--- |
| **AT-01** | Đăng ký & Đăng nhập | Người học đăng ký tài khoản mới, sau đó đăng nhập bằng email và mật khẩu vừa tạo. | Tài khoản được tạo thành công, mật khẩu trong MongoDB được băm bcrypt, nhận về JWT token và hồ sơ người dùng. |
| **AT-02** | Chọn tình huống giao tiếp | Người học duyệt danh sách Chủ đề, áp dụng bộ lọc trình độ B1 và danh mục "Du lịch". | Hiển thị chính xác các tình huống phù hợp; thẻ tình huống hiển thị đủ tên, mô tả, vai trò AI/bạn và cấp độ. |
| **AT-03** | Khởi tạo phiên hội thoại | Nhấn nút "Bắt đầu luyện tập" tại một tình huống cụ thể. | Hệ thống tạo phiên mới với `status = in_progress`, AI gửi lời thoại mở đầu bằng tiếng Anh đúng vai trò và bối cảnh. |
| **AT-04** | Nghe giọng nói AI (TTS) | Nhấn nút phát loa `🔊` dưới câu thoại của AI hoặc bật tự động đọc. | Trình duyệt phát âm thanh câu thoại rõ ràng; người học có thể chuyển đổi tốc độ phát giữa `1.0x` và `0.75x`. |
| **AT-05** | Nhập câu trả lời bằng văn bản | Chuyển sang Text mode, gõ câu trả lời bằng tiếng Anh và nhấn "Gửi". | Tin nhắn của người học hiển thị trong bong bóng chat; AI suy nghĩ và phản hồi câu tiếp theo giữ đúng mạch hội thoại. |
| **AT-06** | Nhập bằng giọng nói (Voice Mode) | Nhấn nút micro `🎤`, nói một câu tiếng Anh, sau đó dừng ghi âm. | STT chuyển giọng nói thành văn bản chính xác; người học xem được transcript và gửi thành công tới AI. |
| **AT-07** | Không ngắt quãng sửa lỗi | Người học gửi 3 lượt trả lời liên tiếp (kể cả khi câu trả lời có lỗi ngữ pháp nhỏ). | AI tiếp tục đối đáp tự nhiên trong vai diễn; tuyệt đối không hiện bảng sửa lỗi hay điểm số sau từng lượt. |
| **AT-08** | Xin gợi ý (Hint) chủ động | Nhấn nút `💡 Hint` khi đang ở một lượt đối thoại của AI. | Khung Hint hiển thị từ khóa, 1–2 câu mẫu tiếng Anh kèm giải nghĩa bằng tiếng Việt (hoặc tiếng Anh theo `explainLanguage`). |
| **AT-09** | Kết thúc phiên hội thoại | Nhấn nút "Kết thúc trò chuyện" sau khi đã trao đổi tối thiểu 3 lượt. | Phiên chuyển trạng thái sang `completed`, khung chat chuyển sang Review Mode, toàn bộ transcript được bảo toàn. |
| **AT-10** | Báo cáo đánh giá chi tiết | Quan sát kết quả phân tích sau khi kết thúc phiên. | Modal hiển thị điểm tổng quan (0–100), điểm cần cải thiện, từ vựng hữu ích; dưới từng tin nhắn có accordion sửa câu chi tiết. |
| **AT-11** | Lưu & Ôn tập Flashcard | Bôi đen một cụm từ trong chat để lưu; sau đó vào trang Flashcard ôn tập. | Từ vựng xuất hiện trong sổ tay; bài tập Flashcard hiển thị câu ví dụ ngữ cảnh và cập nhật lịch ôn tiếp theo. |
| **AT-12** | Chống cộng trùng XP | Hoàn thành một phiên học nhận 70 XP; sau đó tải lại trang hoặc gọi lại API complete. | Điểm XP chỉ được cộng đúng 1 lần; bản ghi `xp_transactions` có `eventKey` duy nhất ngăn chặn cộng lặp. |
| **AT-13** | Phân quyền sở hữu dữ liệu | Dùng token của User A để truy vấn hoặc xóa phiên học thuộc sở hữu của User B. | Backend chặn thao tác và trả về lỗi `403 Forbidden` (`FORBIDDEN_RESOURCE`). |
| **AT-14** | Xử lý lỗi AI an toàn | Mô phỏng trường hợp mất kết nối tới Gemini API khi người học vừa gửi câu trả lời. | Hệ thống thông báo lỗi thân thiện, không làm mất nội dung người học đã nhập và cung cấp nút thử gửi lại an toàn. |

---

## 12. Kế Hoạch Thực Hiện & Lộ Trình Phát Triển (Implementation Roadmap)

Lộ trình phát triển được tinh chỉnh nhằm ưu tiên hoàn thiện luồng **Hội thoại bằng giọng nói** và **Báo cáo sau buổi học** sớm nhất có thể, làm nền tảng vững chắc trước khi mở rộng các tính năng Gamification:

| Giai đoạn | Mốc thời gian | Nội dung công việc trọng tâm | Kết quả đầu ra (Deliverables) |
| :---: | :--- | :--- | :--- |
| **Giai đoạn 1** | **19/10/2026 – 25/10/2026** | - Hoàn thiện phân tích yêu cầu (PRD).<br/>- Khởi tạo kiến trúc dự án (ReactJS, TailwindCSS, Node.js, Express, MongoDB).<br/>- Xây dựng Module Auth (bcrypt + JWT), Layout App Shell, Landing Page.<br/>- Xây dựng chức năng Onboarding & Placement Test xác định trình độ CEFR. | - Kết nối thông suốt Frontend – Backend – MongoDB.<br/>- Đăng ký/đăng nhập hoạt động ổn định.<br/>- Người học hoàn thành xác lập trình độ ban đầu. |
| **Giai đoạn 2** | **09/11/2026 – 15/11/2026** | - Xây dựng danh mục tình huống (Scenarios), seed dữ liệu mẫu các chủ đề.<br/>- Tích hợp Google Gemini API với System Prompt theo vai trò & CEFR.<br/>- Hoàn thiện giao diện Chat và luồng hội thoại văn bản (Text mode) theo lượt. | - Danh mục chủ đề hiển thị đầy đủ kèm bộ lọc.<br/>- Người học chat văn bản trực tiếp với AI theo vai trò ngữ cảnh. |
| **Giai đoạn 3** | **30/11/2026 – 06/12/2026** | - Lưu transcript hội thoại vào MongoDB.<br/>- Tích hợp Voice Input (STT) và phát giọng nói AI (TTS 1.0x / 0.75x).<br/>- Xây dựng chức năng Hint chủ động.<br/>- Hoàn thiện luồng kết thúc phiên và báo cáo Feedback sau buổi học.<br/>- Xây dựng giao diện Lịch sử luyện tập tại trang Chủ đề. | - Hội thoại bằng giọng nói hoàn chỉnh.<br/>- Báo cáo phân tích sau phiên và Review Mode hoạt động.<br/>- Xem và quản lý được lịch sử các phiên học. |
| **Giai đoạn 4** | **21/12/2026 – 27/12/2026** | - Hoàn thiện Module Sổ từ vựng & Flashcard ôn tập (Nhiệm vụ hôm nay, 4 dạng bài tập).<br/>- Hoàn thiện Dashboard tổng quan (Hero/Tiếp tục học, Thống kê hoạt động).<br/>- Hoàn thiện Gamification (XP, Streak theo múi giờ VN, Badges, ledger `xp_transactions`).<br/>- Kiểm thử tổng thể theo bộ tiêu chí AT-01 đến AT-14, sửa lỗi và đóng gói Docker. | - Tính năng hỗ trợ học tập (Flashcard, Gamification) hoạt động chuẩn mực.<br/>- Hệ thống đạt toàn bộ tiêu chí nghiệm thu.<br/>- Đóng gói Docker Compose sẵn sàng chạy demo. |
| **Nghiệm thu** | **31/12/2026** | - Hoàn thiện quyển báo cáo Thực tập Đồ án chuyên ngành.<br/>- Rà soát toàn bộ tài liệu thiết kế và mã nguồn; chuẩn bị slide và demo bảo vệ. | - Phần mềm máy tính hoàn chỉnh + Sơ đồ thiết kế + Quyển báo cáo đồ án nộp về Khoa. |

---

### 12.1. Nguyên Tắc Điều Chỉnh Phạm Vi Khi Thiếu Thời Gian (Scope Fallback Rules)

Trong trường hợp tiến độ bị chậm do các vấn đề phát sinh ngoài dự kiến, thứ tự ưu tiên cắt giảm phạm vi chức năng được quy định rõ:
1. **Ưu tiên cắt giảm mức 1 (Cắt đầu tiên):** Tạm hoãn tính năng "Tạo tình huống tùy chỉnh bằng AI" (FR-3.4 / P2); chỉ sử dụng danh mục tình huống mẫu do hệ thống cung cấp sẵn.
2. **Ưu tiên cắt giảm mức 2:** Giảm bớt các mini-game nâng cao trong Flashcard (giữ lại 2 dạng bài tập cốt lõi là Lật thẻ 2 mặt và Điền từ vào chỗ trống ngữ cảnh).
3. **Ưu tiên cắt giảm mức 3:** Giảm số lượng Badge xuống 4–5 huy hiệu cơ bản và tối giản biểu đồ thống kê chuyên sâu trên Dashboard.
4. **BẢO VỆ TUYỆT ĐỐI (Không được cắt bỏ):**
   - Luồng hội thoại theo ngữ cảnh theo lượt với AI (cả chế độ Voice và Text).
   - Tích hợp giọng nói TTS/STT và điều chỉnh tốc độ đọc.
   - Báo cáo đánh giá, sửa lỗi từng câu và từ vựng hữu ích sau buổi học.
   - Lưu trữ lịch sử học tập và cơ chế phân quyền bảo mật dữ liệu.

---

## 13. Các Quyết Định Cần Xác Nhận Qua Thực Nghiệm Triển Khai (Technical Decision Log)

Các nội dung dưới đây là các quyết định kỹ thuật cần chốt dựa trên kết quả chạy thử nghiệm thực tế trong mã nguồn:

1. **Phương án Speech-to-Text (STT):**
   - *Phương án A (Ưu tiên):* Sử dụng `webkitSpeechRecognition` trực tiếp trên trình duyệt Client (Google Chrome/Edge). Ưu điểm: Tốc độ phản hồi tức thì, không tốn băng thông upload file âm thanh, không tốn chi phí dịch vụ cloud.
   - *Phương án B (Dự phòng):* Ghi âm bằng `MediaRecorder`, gửi file âm thanh lên Backend qua endpoint `/api/speech/transcribe` để gọi Whisper hoặc Cloud STT. Chỉ kích hoạt phương án B nếu trình duyệt mục tiêu không hỗ trợ Web Speech API.
2. **Chính sách lưu trữ tệp âm thanh (Audio Storage Policy):**
   - Thử nghiệm xem hệ thống có thực sự cần lưu lại file audio của người học hay không. Quyết định khuyến nghị: **Chỉ lưu bản ghi văn bản (transcript) và metadata thời lượng**, không lưu file âm thanh thô lên máy chủ để tối ưu dung lượng và tuân thủ quyền riêng tư.
3. **Động cơ Text-to-Speech (TTS):**
   - Thử nghiệm chất lượng giọng đọc tiếng Anh mặc định của `window.speechSynthesis` trên Windows/Chrome (giọng Google US English / Microsoft Natural). Nếu đạt độ tự nhiên và hỗ trợ mượt mà tham số `playbackRate (1.0x, 0.75x)`, giữ nguyên phương án này để đạt tốc độ tối đa và không phụ thuộc API trả phí.
4. **Giới hạn phạm vi đánh giá phát âm:**
   - Hệ thống khẳng định rõ ràng: Chỉ phân tích lỗi phát âm nếu có mô-đun phân tích phổ âm thanh riêng biệt; tuyệt đối không dùng văn bản transcript STT để tự suy luận điểm phát âm của người học.
5. **Chính sách dữ liệu từ vựng khi xóa phiên học:**
   - Thống nhất cơ chế bảo toàn dữ liệu: Từ vựng là tài sản học tập tích lũy của người dùng; khi xóa một phiên hội thoại, các thẻ từ vựng đã lưu vẫn giữ nguyên trong sổ tay Flashcard (chỉ chuyển tham chiếu `sessionId = null`).
6. **Thời hạn duy trì phiên dở dang (Session Timeout):**
   - Chốt thời hạn giữ session ở trạng thái `in_progress` (mặc định 24 giờ kể từ lượt tương tác cuối). Quá thời hạn này, hệ thống tự động chuyển trạng thái sang `abandoned` khi người dùng mở lại Dashboard.

---

## 14. Kết Luận (Conclusion)

Hệ thống **SpeakingAI** tập trung giải quyết bài toán cốt lõi của người học ngoại ngữ: **vượt qua rào cản tâm lý ngại nói và thiếu môi trường thực hành phản xạ tiếng Anh theo ngữ cảnh thực tế.**

Bằng việc kết hợp kiến trúc 3 lớp hiện đại, công nghệ xử lý ngôn ngữ tự nhiên tiên tiến từ **Google Gemini API**, cùng các giải pháp giọng nói trực quan của **Web Speech API**, hệ thống mang đến một không gian luyện tập an toàn, tự nhiên và liên tục. Trọng tâm của SpeakingAI là giữ cho cuộc đối thoại luôn diễn ra trôi chảy mà không bị đứt đoạn bởi các ngắt lời sửa lỗi vụn vặt; đồng thời dồn toàn bộ sức mạnh phân tích để mang lại cho người học một bản báo cáo phản hồi sâu sắc, chỉ rõ điểm cần cải thiện ngay khi phiên học kết thúc.

Các tính năng bổ trợ như **Flashcard ôn tập ngắt quãng (Spaced Repetition)**, **Dashboard tiến độ** và cơ chế **Gamification minh bạch** đóng vai trò là những công cụ hỗ trợ đắc lực, tạo động lực bền bỉ để người học duy trì thói quen cất tiếng nói tiếng Anh mỗi ngày. Dự án không chỉ đáp ứng toàn diện các chuẩn mực kỹ thuật của một đồ án chuyên ngành CNTT mà còn mang tính ứng dụng thực tiễn cao cho cộng đồng học tiếng Anh.
