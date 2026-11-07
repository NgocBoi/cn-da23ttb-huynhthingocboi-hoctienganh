import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Scenario } from '../models/Scenario.js';

export const scenariosData = [
  // ==========================================
  // 1. ORDERING AT A COFFEE SHOP (DAILY LIFE - A1)
  // ==========================================
  {
    title: 'Ordering at a Coffee Shop',
    titleVi: 'Gọi đồ uống tại quán cà phê',
    slug: 'ordering-at-coffee-shop',
    category: 'Daily Life',
    cefrLevel: 'A1',
    icon: '☕',
    imageUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&auto=format&fit=crop&q=80',
    contextDescription: 'You are at a busy coffee shop in the morning. You want to order your morning drink, customize the sweetness or milk, and pay for it.',
    contextDescriptionVi: 'Bạn đang ở một quán cà phê vào buổi sáng. Bạn muốn gọi đồ uống yêu thích, yêu cầu tùy chỉnh lượng đường hoặc loại sữa, và thanh toán hóa đơn.',
    aiRole: 'Barista & Cashier',
    userRole: 'Customer',
    objectives: [
      'Greet the barista politely (Chào hỏi nhân viên lịch sự)',
      'Order a specific coffee with size and preferences (Gọi món, chọn size và yêu cầu thêm/bớt đá hoặc đường)',
      'Ask for the price and complete payment (Hỏi tổng tiền và thanh toán)'
    ],
    openingMessage: 'Good morning! Welcome to Central Brew. What can I get started for you today?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'iced latte',
        phonetic: '/ˌaɪst ˈlɑːteɪ/',
        meaning: 'Cà phê latte kèm đá lạnh',
        exampleSentence: 'Could I please get a medium iced latte?'
      },
      {
        wordOrPhrase: 'oat milk',
        phonetic: '/oʊt mɪlk/',
        meaning: 'Sữa yến mạch (thay thế sữa bò)',
        exampleSentence: 'Can I substitute whole milk with oat milk?'
      },
      {
        wordOrPhrase: 'to go',
        phonetic: '/tə ɡoʊ/',
        meaning: 'Mang đi / Mang về',
        exampleSentence: 'I would like to have that to go, please.'
      },
      {
        wordOrPhrase: 'receipt',
        phonetic: '/rɪˈsiːt/',
        meaning: 'Biên lai / Hóa đơn thanh toán',
        exampleSentence: 'Would you like your receipt printed or emailed?'
      },
      {
        wordOrPhrase: 'pastry',
        phonetic: '/ˈpeɪstri/',
        meaning: 'Bánh ngọt ăn kèm đồ uống',
        exampleSentence: 'We have fresh blueberry pastries on display.'
      }
    ],
    isCustom: false,
    isActive: true
  },

  // ==========================================
  // 2. HOTEL CHECK-IN & ROOM REQUEST (TRAVEL - A2)
  // ==========================================
  {
    title: 'Hotel Check-in & Room Request',
    titleVi: 'Nhận phòng khách sạn & yêu cầu tiện ích',
    slug: 'hotel-check-in',
    category: 'Travel',
    cefrLevel: 'A2',
    icon: '🏨',
    imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=80',
    contextDescription: 'You have just arrived at a hotel in London after a long flight. You need to check in with your booking name, ask about breakfast and WiFi, and request a quiet room.',
    contextDescriptionVi: 'Bạn vừa đến khách sạn tại London sau chuyến bay dài. Bạn cần làm thủ tục nhận phòng theo tên đã đặt trước, hỏi về bữa sáng, WiFi và xin đổi phòng yên tĩnh.',
    aiRole: 'Front Desk Receptionist',
    userRole: 'Hotel Guest',
    objectives: [
      'Provide your booking name and ID for check-in (Cung cấp tên đặt phòng và giấy tờ nhận phòng)',
      'Ask about hotel facilities like breakfast hours and WiFi (Hỏi về thời gian ăn sáng và mật khẩu WiFi)',
      'Request room preferences such as a high floor or quiet view (Đưa ra yêu cầu về vị trí phòng)'
    ],
    openingMessage: 'Good afternoon, and welcome to the Grand Palace Hotel! How may I assist you today?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'reservation',
        phonetic: '/ˌrezərˈveɪʃn/',
        meaning: 'Sự đặt chỗ / phòng trước',
        exampleSentence: 'I have a reservation under the name Tran for three nights.'
      },
      {
        wordOrPhrase: 'keycard',
        phonetic: '/ˈkiːkɑːrd/',
        meaning: 'Thẻ khóa từ mở cửa phòng',
        exampleSentence: 'Here is your keycard for room 402 on the fourth floor.'
      },
      {
        wordOrPhrase: 'complimentary',
        phonetic: '/ˌkɑːmplɪˈmentri/',
        meaning: 'Miễn phí đi kèm dịch vụ',
        exampleSentence: 'Buffet breakfast is complimentary from 6:30 to 10:00 AM.'
      },
      {
        wordOrPhrase: 'luggage storage',
        phonetic: '/ˈlʌɡɪdʒ ˈstɔːrɪdʒ/',
        meaning: 'Nơi giữ / gửi hành lý',
        exampleSentence: 'Can I leave my luggage in the storage until checkout?'
      },
      {
        wordOrPhrase: 'quiet room',
        phonetic: '/ˈkwaɪət ruːm/',
        meaning: 'Phòng yên tĩnh',
        exampleSentence: 'Could I please request a quiet room away from the elevator?'
      }
    ],
    isCustom: false,
    isActive: true
  },

  // ==========================================
  // 3. AIRPORT CHECK-IN & BAGGAGE DROP (TRAVEL - A2)
  // ==========================================
  {
    title: 'Airport Check-in & Baggage Drop',
    titleVi: 'Thủ tục sân bay & ký gửi hành lý',
    slug: 'airport-check-in',
    category: 'Travel',
    cefrLevel: 'A2',
    icon: '✈️',
    imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=600&auto=format&fit=crop&q=80',
    contextDescription: 'You are at the airline check-in counter at the airport. You need to present your passport, check your luggage, choose your seat preference, and verify your boarding gate.',
    contextDescriptionVi: 'Bạn đang ở quầy làm thủ tục hãng hàng không tại sân bay. Bạn cần xuất trình hộ chiếu, gửi hành lý, chọn chỗ ngồi ưa thích và kiểm tra cổng lên máy bay.',
    aiRole: 'Airline Check-in Agent',
    userRole: 'Passenger',
    objectives: [
      'Show passport and flight ticket confirmation (Xuất trình hộ chiếu và xác nhận vé máy bay)',
      'Place luggage on the scale and declare checked bags (Đặt hành lý lên cân và khai báo hành lý ký gửi)',
      'Select window or aisle seat preference and note the boarding gate (Chọn ghế ngồi cửa sổ hoặc lối đi và xác nhận cổng lên máy bay)'
    ],
    openingMessage: 'Hello and welcome to SkyWings Airlines. Where are you flying to today? May I see your passport, please?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'boarding pass',
        phonetic: '/ˈbɔːrdɪŋ pæs/',
        meaning: 'Thẻ lên máy bay',
        exampleSentence: 'Please present your boarding pass and passport at the gate.'
      },
      {
        wordOrPhrase: 'carry-on bag',
        phonetic: '/ˈkæri ɑːn bæɡ/',
        meaning: 'Hành lý xách tay',
        exampleSentence: 'Does this small backpack count as my carry-on bag?'
      },
      {
        wordOrPhrase: 'window seat',
        phonetic: '/ˈwɪndoʊ siːt/',
        meaning: 'Ghế ngồi cạnh cửa sổ',
        exampleSentence: 'I would prefer a window seat if one is available.'
      },
      {
        wordOrPhrase: 'departure gate',
        phonetic: '/dɪˈpɑːrtʃər ɡeɪt/',
        meaning: 'Cổng khởi hành / Cổng ra máy bay',
        exampleSentence: 'Your flight departs from Gate 24, boarding at 3:15 PM.'
      },
      {
        wordOrPhrase: 'overweight',
        phonetic: '/ˌoʊvərˈweɪt/',
        meaning: 'Quá trọng lượng quy định',
        exampleSentence: 'Your suitcase is slightly overweight by two kilograms.'
      }
    ],
    isCustom: false,
    isActive: true
  },

  // ==========================================
  // 4. SHOPPING FOR CLOTHES & SIZES (DAILY LIFE - A2)
  // ==========================================
  {
    title: 'Shopping for Clothes & Sizes',
    titleVi: 'Mua sắm quần áo & chọn kích cỡ',
    slug: 'shopping-for-clothes',
    category: 'Daily Life',
    cefrLevel: 'A2',
    icon: '🛍️',
    imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&auto=format&fit=crop&q=80',
    contextDescription: 'You are shopping for a new jacket or sweater at a clothing store. You need to ask for different sizes or colors, find the fitting room, and ask about current discounts.',
    contextDescriptionVi: 'Bạn đang mua sắm áo khoác hoặc áo len tại một cửa hàng thời trang. Bạn cần hỏi nhân viên tìm kích cỡ khác, vị trí phòng thử đồ và chính sách giảm giá.',
    aiRole: 'Sales Assistant',
    userRole: 'Shopper',
    objectives: [
      'Inquire about available colors and sizes for a garment (Hỏi xem sản phẩm còn size hoặc màu khác không)',
      'Ask for directions to the fitting room to try it on (Hỏi đường đến phòng thử đồ để mặc thử)',
      'Ask about discount promotions and exchange policy (Hỏi về chương trình khuyến mãi và chính sách đổi trả)'
    ],
    openingMessage: 'Hi there! Welcome to Urban Style. Let me know if you need any help finding sizes or trying anything on today.',
    sampleVocabularies: [
      {
        wordOrPhrase: 'fitting room',
        phonetic: '/ˈfɪtɪŋ ruːm/',
        meaning: 'Phòng thử đồ',
        exampleSentence: 'The fitting rooms are located right behind the cash register.'
      },
      {
        wordOrPhrase: 'try on',
        phonetic: '/traɪ ɑːn/',
        meaning: 'Mặc thử (quần áo, giày dép)',
        exampleSentence: 'Can I try on this beige trench coat in size medium?'
      },
      {
        wordOrPhrase: 'in stock',
        phonetic: '/ɪn stɑːk/',
        meaning: 'Còn hàng trong kho',
        exampleSentence: 'Do you have this design in stock in dark navy?'
      },
      {
        wordOrPhrase: 'discount',
        phonetic: '/ˈdɪskaʊnt/',
        meaning: 'Giảm giá / Chiết khấu',
        exampleSentence: 'Is there any student discount applied at the checkout?'
      },
      {
        wordOrPhrase: 'return policy',
        phonetic: '/rɪˈtɜːrn ˈpɑːləsi/',
        meaning: 'Chính sách hoàn trả hàng',
        exampleSentence: 'What is your return policy if the item does not fit?'
      }
    ],
    isCustom: false,
    isActive: true
  },

  // ==========================================
  // 5. DINING AT A CASUAL RESTAURANT (DAILY LIFE - B1)
  // ==========================================
  {
    title: 'Dining at a Casual Restaurant',
    titleVi: 'Dùng bữa tại nhà hàng & gọi món',
    slug: 'restaurant-dining',
    category: 'Daily Life',
    cefrLevel: 'B1',
    icon: '🍽️',
    imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80',
    contextDescription: 'You are having dinner at a cozy Italian bistro. You will ask the server for recommendations, specify dietary preferences, order courses, and request the check.',
    contextDescriptionVi: 'Bạn đang ăn tối tại một nhà hàng phong cách Ý ấm cúng. Bạn sẽ hỏi nhân viên phục vụ gợi ý món ăn, lưu ý về khẩu vị, gọi các món và yêu cầu thanh toán hóa đơn.',
    aiRole: 'Restaurant Server / Waiter',
    userRole: 'Diner',
    objectives: [
      'Ask for the chef special and recommendations (Hỏi món đặc sản và gợi ý của bếp trưởng)',
      'Specify dietary preferences or food allergies (Nêu yêu cầu món ăn hoặc lưu ý dị ứng thực phẩm)',
      'Request the bill and ask about payment options (Yêu cầu tính tiền và chọn hình thức thanh toán)'
    ],
    openingMessage: 'Good evening! Welcome to Bella Italia. Here are your menus. Would you like to start with some drinks or appetizers while you look over the mains?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'appetizer',
        phonetic: '/ˈæpɪtaɪzər/',
        meaning: 'Món khai vị',
        exampleSentence: 'We would love to start with the crispy calamari appetizer.'
      },
      {
        wordOrPhrase: "chef's special",
        phonetic: '/ʃefs ˈspeʃl/',
        meaning: 'Món đặc biệt trong ngày của bếp trưởng',
        exampleSentence: 'What is the chef special dish recommended for tonight?'
      },
      {
        wordOrPhrase: 'allergic to',
        phonetic: '/əˈlɜːrdʒɪk tuː/',
        meaning: 'Bị dị ứng với (thực phẩm)',
        exampleSentence: 'My friend is severely allergic to peanuts and seafood.'
      },
      {
        wordOrPhrase: 'split the bill',
        phonetic: '/splɪt ðə bɪl/',
        meaning: 'Chia đôi hóa đơn thanh toán',
        exampleSentence: 'Could we please split the bill between two credit cards?'
      },
      {
        wordOrPhrase: 'medium-rare',
        phonetic: '/ˌmiːdiəm ˈrer/',
        meaning: 'Chín tái vừa (độ chín của bít tết)',
        exampleSentence: 'I would like my ribeye steak cooked medium-rare, please.'
      }
    ],
    isCustom: false,
    isActive: true
  },

  // ==========================================
  // 6. VISITING THE DOCTOR AT A CLINIC (DAILY LIFE - B1)
  // ==========================================
  {
    title: 'Visiting the Doctor at a Clinic',
    titleVi: 'Khám bệnh & mô tả triệu chứng tại phòng khám',
    slug: 'doctor-consultation',
    category: 'Daily Life',
    cefrLevel: 'B1',
    icon: '🩺',
    imageUrl: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&auto=format&fit=crop&q=80',
    contextDescription: 'You have been feeling unwell with fever, sore throat, and fatigue for three days. You are visiting a general practitioner clinic to get checked and receive medical advice.',
    contextDescriptionVi: 'Bạn cảm thấy không khỏe với triệu chứng sốt, đau họng và mệt mỏi suốt ba ngày qua. Bạn đến phòng khám đa khoa để bác sĩ chẩn đoán và tư vấn thuốc uống.',
    aiRole: 'General Practitioner Doctor',
    userRole: 'Patient',
    objectives: [
      'Describe symptoms accurately including duration and severity (Mô tả triệu chứng bệnh chính xác kèm thời gian mắc phải)',
      'Answer questions about medical history or allergies (Trả lời câu hỏi về tiền sử bệnh lý và dị ứng)',
      'Ask for clarification regarding medication instructions and dosage (Hỏi rõ cách uống thuốc, liều lượng và thời gian tái khám)'
    ],
    openingMessage: 'Good morning. Please come in and take a seat. What brings you to see me today, and what symptoms have you been having?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'symptoms',
        phonetic: '/ˈsɪmptəmz/',
        meaning: 'Các triệu chứng bệnh lý',
        exampleSentence: 'I have had flu-like symptoms including a fever and cough.'
      },
      {
        wordOrPhrase: 'prescription',
        phonetic: '/prɪˈskrɪpʃn/',
        meaning: 'Toa thuốc / Đơn thuốc của bác sĩ',
        exampleSentence: 'You will need this prescription to collect your medicine.'
      },
      {
        wordOrPhrase: 'dosage',
        phonetic: '/ˈdoʊsɪdʒ/',
        meaning: 'Liều lượng thuốc dùng',
        exampleSentence: 'The recommended dosage is one capsule after meals twice daily.'
      },
      {
        wordOrPhrase: 'sore throat',
        phonetic: '/sɔːr θroʊt/',
        meaning: 'Đau rát cổ họng',
        exampleSentence: 'It hurts when I swallow because of my severe sore throat.'
      },
      {
        wordOrPhrase: 'side effects',
        phonetic: '/saɪd ɪˈfekts/',
        meaning: 'Tác dụng phụ của thuốc',
        exampleSentence: 'Does this medication cause any drowsiness or side effects?'
      }
    ],
    isCustom: false,
    isActive: true
  },

  // ==========================================
  // 7. JOB INTERVIEW: BACKGROUND & STRENGTHS (WORK - B2)
  // ==========================================
  {
    title: 'Job Interview: Background & Strengths',
    titleVi: 'Phỏng vấn xin việc: Giới thiệu bản thân & thế mạnh',
    slug: 'job-interview',
    category: 'Work',
    cefrLevel: 'B2',
    icon: '💼',
    imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format&fit=crop&q=80',
    contextDescription: 'You are interviewing for a professional position at a multinational company. You will introduce your career background, demonstrate your core strengths with examples, and ask insightful questions.',
    contextDescriptionVi: 'Bạn tham gia vòng phỏng vấn chuyên môn tại một công ty đa quốc gia. Bạn cần giới thiệu kinh nghiệm bản thân, làm nổi bật thế mạnh với ví dụ thực tế và đặt câu hỏi cho nhà tuyển dụng.',
    aiRole: 'Hiring Manager & Department Lead',
    userRole: 'Job Candidate',
    objectives: [
      'Introduce your background and professional achievements concisely (Giới thiệu bản thân và tóm tắt thành tích nghề nghiệp)',
      'Describe a challenging project and how you solved it (Mô tả một dự án thử thách và cách bạn giải quyết)',
      'Ask thoughtful questions about team dynamics and future growth (Đặt câu hỏi về môi trường làm việc và cơ hội phát triển)'
    ],
    openingMessage: 'Good morning! Thank you for joining us today. We have reviewed your resume and are excited to speak with you. To begin, could you walk us through your background and key achievements?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'career highlight',
        phonetic: '/kəˈrɪr ˈhaɪlaɪt/',
        meaning: 'Thành tựu nổi bật trong sự nghiệp',
        exampleSentence: 'A major career highlight was leading the mobile app launch on time.'
      },
      {
        wordOrPhrase: 'problem-solving',
        phonetic: '/ˈprɑːbləm sɑːlvɪŋ/',
        meaning: 'Kỹ năng phân tích và giải quyết vấn đề',
        exampleSentence: 'My problem-solving skills helped reduce customer churn by 15%.'
      },
      {
        wordOrPhrase: 'cross-functional team',
        phonetic: '/ˌkrɔːs ˈfʌŋkʃənl tiːm/',
        meaning: 'Đội ngũ đa chức năng / liên phòng ban',
        exampleSentence: 'I collaborated closely with a cross-functional team of engineers and designers.'
      },
      {
        wordOrPhrase: 'meet the deadline',
        phonetic: '/miːt ðə ˈdedlaɪn/',
        meaning: 'Kịp thời hạn hoàn thành công việc',
        exampleSentence: 'We worked efficiently under pressure to meet the tight deadline.'
      },
      {
        wordOrPhrase: 'company culture',
        phonetic: '/ˈkʌmpəni ˈkʌltʃər/',
        meaning: 'Văn hóa và giá trị cốt lõi của công ty',
        exampleSentence: 'Could you share how your company culture supports continuous learning?'
      }
    ],
    isCustom: false,
    isActive: true
  },

  // ==========================================
  // 8. WORKPLACE PROJECT SCOPE DISCUSSION (WORK - C1)
  // ==========================================
  {
    title: 'Workplace Project Scope Discussion',
    titleVi: 'Họp bàn điều chỉnh phạm vi dự án công việc',
    slug: 'workplace-project-discussion',
    category: 'Work',
    cefrLevel: 'C1',
    icon: '📊',
    imageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&auto=format&fit=crop&q=80',
    contextDescription: 'You are a team lead meeting with your senior project manager to resolve unexpected scope changes requested by an enterprise client without missing the quarterly release date.',
    contextDescriptionVi: 'Bạn là trưởng nhóm kỹ thuật họp cùng giám đốc dự án để xử lý các yêu cầu thay đổi tính năng phát sinh từ đối tác lớn mà vẫn đảm bảo kịp tiến độ bàn giao quý.',
    aiRole: 'Senior Project Manager',
    userRole: 'Technical Lead',
    objectives: [
      'Evaluate the impact of scope creep on engineering bandwidth and code quality (Đánh giá tác động của việc phình to phạm vi dự án lên nguồn lực và chất lượng code)',
      'Negotiate phased rollouts or trade-offs with realistic alternatives (Đề xuất kế hoạch chia giai đoạn bàn giao hợp lý)',
      'Align on stakeholder communication and actionable deliverables (Thống nhất thông điệp gửi đối tác và các bước triển khai cụ thể)'
    ],
    openingMessage: 'Thanks for coming in on short notice. Our enterprise client just sent an urgent change request with three major features before the quarterly launch. How do you propose we address this without jeopardizing our release timeline?',
    sampleVocabularies: [
      {
        wordOrPhrase: 'trade-off',
        phonetic: '/ˈtreɪd ɔːf/',
        meaning: 'Sự cân nhắc đánh đổi giữa các yếu tố (thời gian, phạm vi, chất lượng)',
        exampleSentence: 'We must evaluate the trade-offs between speed of delivery and code maintainability.'
      },
      {
        wordOrPhrase: 'deliverables',
        phonetic: '/dɪˈlɪvərəblz/',
        meaning: 'Các sản phẩm / tính năng bàn giao theo cam kết',
        exampleSentence: 'Let us prioritize the core deliverables for the initial release next month.'
      },
      {
        wordOrPhrase: 'phased rollout',
        phonetic: '/feɪzd ˈroʊlaʊt/',
        meaning: 'Kế hoạch triển khai theo từng giai đoạn cuốn chiếu',
        exampleSentence: 'A phased rollout will mitigate deployment risks while keeping stakeholders informed.'
      },
      {
        wordOrPhrase: 'bandwidth',
        phonetic: '/ˈbændwɪdθ/',
        meaning: 'Năng lực / quỹ thời gian khả dụng của nhân sự',
        exampleSentence: 'Our development team currently lacks the bandwidth to take on extra backlog items.'
      },
      {
        wordOrPhrase: 'stakeholders',
        phonetic: '/ˈsteɪkhoʊldərz/',
        meaning: 'Các bên liên quan (khách hàng, ban điều hành, người dùng)',
        exampleSentence: 'We need to align key stakeholders before committing to revised milestones.'
      }
    ],
    isCustom: false,
    isActive: true
  }
];

export async function seedScenarios() {
  try {
    await connectDB();
    await Scenario.deleteMany({ isCustom: false });
    const inserted = await Scenario.insertMany(scenariosData);
    console.log(`[Seed] Đã nạp thành công ${inserted.length} tình huống giao tiếp mẫu vào MongoDB.`);
    return inserted;
  } catch (err) {
    console.error('[Seed] Lỗi nạp dữ liệu tình huống:', err.message);
    throw err;
  } finally {
    if (mongoose.connection.readyState !== 0 && process.argv[1]?.endsWith('seedScenarios.js')) {
      await mongoose.disconnect();
    }
  }
}

// Chạy trực tiếp qua lệnh: node src/seeds/seedScenarios.js
if (process.argv[1]?.endsWith('seedScenarios.js')) {
  seedScenarios();
}

