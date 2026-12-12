import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { PlacementQuestion } from '../models/PlacementQuestion.js';

export const questionsData = [
  // ==========================================
  // PHẦN 1: TỪ VỰNG & NGỮ PHÁP (4 CÂU: A1, A2, B1, B2)
  // ==========================================
  {
    part: 1,
    order: 1,
    cefrLevel: 'A1',
    questionText: 'Can I have _____ cup of tea, please?',
    options: [
      { id: 'A', text: 'a' },
      { id: 'B', text: 'an' },
      { id: 'C', text: 'any' },
      { id: 'D', text: 'some' },
    ],
    correctOptionId: 'A',
  },
  {
    part: 1,
    order: 2,
    cefrLevel: 'A2',
    questionText: 'Yesterday, we _____ to a cozy coffee shop near the central station.',
    options: [
      { id: 'A', text: 'go' },
      { id: 'B', text: 'went' },
      { id: 'C', text: 'gone' },
      { id: 'D', text: 'was going' },
    ],
    correctOptionId: 'B',
  },
  {
    part: 1,
    order: 3,
    cefrLevel: 'B1',
    questionText: 'If the flight is delayed, the airline _____ passengers with free meal vouchers.',
    options: [
      { id: 'A', text: 'provided' },
      { id: 'B', text: 'provides' },
      { id: 'C', text: 'will provide' },
      { id: 'D', text: 'has provided' },
    ],
    correctOptionId: 'C',
  },
  {
    part: 1,
    order: 4,
    cefrLevel: 'B2',
    questionText: 'Despite _____ under intense pressure during the interview, she answered all questions with remarkable poise.',
    options: [
      { id: 'A', text: 'she was' },
      { id: 'B', text: 'being' },
      { id: 'C', text: 'to be' },
      { id: 'D', text: 'having been' },
    ],
    correctOptionId: 'B',
  },

  // ==========================================
  // PHẦN 2: KỸ NĂNG NGHE HIỂU (4 CÂU: A1, A2, B1, B2)
  // ==========================================
  {
    part: 2,
    order: 5,
    cefrLevel: 'A1',
    questionText: 'Người phục vụ thông báo giá của chiếc bánh sừng bò là bao nhiêu?',
    audioText: "Hi! That will be three dollars and fifty cents for the croissant, please.",
    options: [
      { id: 'A', text: '$2.50' },
      { id: 'B', text: '$3.15' },
      { id: 'C', text: '$3.50' },
      { id: 'D', text: '$4.00' },
    ],
    correctOptionId: 'C',
  },
  {
    part: 2,
    order: 6,
    cefrLevel: 'A2',
    questionText: 'Khách hàng muốn loại ghế ngồi nào trên chuyến bay?',
    audioText: "Excuse me, could I get a window seat near the front of the plane, please?",
    options: [
      { id: 'A', text: 'Ghế cạnh lối đi (Aisle seat)' },
      { id: 'B', text: 'Ghế cạnh cửa sổ (Window seat)' },
      { id: 'C', text: 'Ghế ở hàng cuối máy bay' },
      { id: 'D', text: 'Ghế hạng thương gia' },
    ],
    correctOptionId: 'B',
  },
  {
    part: 2,
    order: 7,
    cefrLevel: 'B1',
    questionText: 'Khách sạn có cung cấp dịch vụ đưa đón sân bay miễn phí không?',
    audioText: "Our hotel provides a complimentary shuttle service to the international airport every thirty minutes starting at 6 AM.",
    options: [
      { id: 'A', text: 'Có, hoàn toàn miễn phí và chạy 30 phút một chuyến' },
      { id: 'B', text: 'Có, nhưng khách hàng phải trả thêm phụ phí' },
      { id: 'C', text: 'Không, khách phải tự gọi xe taxi' },
      { id: 'D', text: 'Chỉ phục vụ sau 12 giờ trưa' },
    ],
    correctOptionId: 'A',
  },
  {
    part: 2,
    order: 8,
    cefrLevel: 'B2',
    questionText: 'Người quản lý muốn ứng viên làm gì tiếp theo trong quy trình tuyển dụng?',
    audioText: "We were very impressed with your background. We would like to schedule a technical round with our engineering director sometime next Tuesday afternoon.",
    options: [
      { id: 'A', text: 'Gửi lại sơ yếu lý lịch mới' },
      { id: 'B', text: 'Tham gia vòng phỏng vấn kỹ thuật vào chiều thứ Ba tuần tới' },
      { id: 'C', text: 'Bắt đầu đi làm ngay vào sáng thứ Ba' },
      { id: 'D', text: 'Chờ email kết quả cuối cùng sau hai tuần' },
    ],
    correctOptionId: 'B',
  },

  // ==========================================
  // PHẦN 3: KỸ NĂNG NÓI (2 CÂU ĐÓNG VAI NGẮN)
  // ==========================================
  {
    part: 3,
    order: 9,
    cefrLevel: 'A2',
    questionText: 'Tình huống tại Quán Cà Phê: Nhân viên hỏi bạn muốn dùng đồ uống gì. Hãy trả lời và yêu cầu một cốc cà phê sữa đá ít đường.',
    audioText: "Good morning! Welcome to Sunrise Café. What drink can I get started for you today?",
    contextPrompt: 'Gợi ý: "Hello, I would like an iced milk coffee with less sugar, please."',
    options: [],
    correctOptionId: '',
  },
  {
    part: 3,
    order: 10,
    cefrLevel: 'B1',
    questionText: 'Tình huống tại Khách Sạn: Lễ tân chào và hỏi bạn cần trợ giúp gì. Hãy nói bạn đã đặt phòng trước dưới tên của mình và muốn làm thủ tục nhận phòng.',
    audioText: "Good afternoon, sir! How can I assist you today at Grand Hotel?",
    contextPrompt: 'Gợi ý: "Hi, I have a reservation under the name John, and I would like to check in, please."',
    options: [],
    correctOptionId: '',
  },
];

export async function seedQuestions() {
  try {
    await connectDB();
    const existingCount = await PlacementQuestion.countDocuments({});
    if (existingCount === 0) {
      const inserted = await PlacementQuestion.insertMany(questionsData);
      console.log(`[Seed] Đã nạp thành công ${inserted.length} câu hỏi Placement Test vào MongoDB.`);
    } else {
      console.log(`[Seed] Giữ nguyên ${existingCount} câu hỏi Placement Test hiện có trong MongoDB.`);
    }
  } catch (err) {
    console.error('[Seed] Lỗi nạp câu hỏi:', err.message);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

// Nếu chạy trực tiếp file này qua node: node src/seeds/seedQuestions.js
if (process.argv[1]?.endsWith('seedQuestions.js')) {
  seedQuestions();
}
