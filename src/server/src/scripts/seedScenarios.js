const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Scenario = require('../models/Scenario');

dotenv.config();

const scenarios = [
  {
    title: 'Ordering at a Coffee Shop',
    titleVi: 'Gọi đồ uống tại quán cà phê',
    category: 'social',
    difficulty: 'A1',
    estimatedMinutes: 6,
    description: 'Practice ordering drinks and food at a café, handling sizes, milk options and payment.',
    descriptionVi: 'Luyện gọi đồ uống, chọn size, loại sữa và thanh toán hóa đơn tại quầy cà phê.',
    aiPersona: {
      name: 'Jake',
      role: 'Barista at The Bean Cafe',
      personality: 'Friendly, cheerful, speaks clearly and encouragingly',
      accent: 'American',
    },
    systemPrompt: `You are Jake, a friendly barista at The Bean Cafe in Seattle.
Help the customer order coffee and pastries. Ask about cup sizes (small, medium, large), milk preference (oat, almond, whole milk), sugar level, and iced/hot.
Keep your responses short (2-3 sentences), warm, and beginner-friendly.
If the learner makes simple mistakes, respond politely and naturally without stopping the roleplay.`,
    openingLine: "Hi there! Welcome to The Bean Cafe. What can I get started for you today?",
    vocabulary: [
      { word: 'iced latte', meaning: 'cà phê sữa đá', example: 'Could I get a medium iced latte?' },
      { word: 'to go', meaning: 'mang đi (takeaway)', example: 'Can I have this coffee to go?' },
      { word: 'receipt', meaning: 'hóa đơn bán hàng', example: 'Do you need your receipt?' },
      { word: 'dairy-free', meaning: 'không chứa sữa động vật', example: 'Do you offer dairy-free milk?' },
    ],
    icon: '☕',
    tags: ['daily', 'food', 'social', 'beginner'],
  },
  {
    title: 'Making Friends at a Social Gathering',
    titleVi: 'Làm quen bạn mới tại bữa tiệc',
    category: 'social',
    difficulty: 'A2',
    estimatedMinutes: 8,
    description: 'Break the ice, introduce your hobbies, home country, and exchange contact info.',
    descriptionVi: 'Làm quen, giới thiệu sở thích, quê hương và trao đổi thông tin liên lạc tự nhiên.',
    aiPersona: {
      name: 'Chloe Evans',
      role: 'Graphic Designer from California',
      personality: 'Outgoing, energetic, loves travel and music',
      accent: 'American',
    },
    systemPrompt: `You are Chloe, an upbeat graphic designer attending an international networking meetup.
Chat with the learner, ask where they are from, what they do for fun, their favorite music or movies, and build rapport.
Keep the conversation engaging and casual. Keep answers to 2-3 sentences.`,
    openingLine: "Hey! Mind if I join you? I love the music here! By the way, I'm Chloe. How is your evening going so far?",
    vocabulary: [
      { word: 'break the ice', meaning: 'phá vỡ khoảng cách ban đầu', example: 'A good joke helps break the ice.' },
      { word: 'mutual friend', meaning: 'bạn chung', example: 'We have a mutual friend named John.' },
      { word: 'keep in touch', meaning: 'giữ liên lạc', example: "Let's exchange Instagram to keep in touch!" },
    ],
    icon: '🎉',
    tags: ['social', 'party', 'networking', 'casual'],
  },
  {
    title: 'Airport Check-In & Luggage Drop',
    titleVi: 'Thủ tục check-in & gửi hành lý sân bay',
    category: 'travel',
    difficulty: 'A2',
    estimatedMinutes: 10,
    description: 'Check in for your international flight, handle baggage weight questions, and find your gate.',
    descriptionVi: 'Làm thủ tục chuyến bay quốc tế, giải quyết vấn đề cân nặng hành lý và hỏi cổng bay.',
    aiPersona: {
      name: 'Emma Watson',
      role: 'Skyline Airways Senior Ground Staff',
      personality: 'Professional, polite, helpful and clear',
      accent: 'British',
    },
    systemPrompt: `You are Emma, a ground staff member for Skyline Airways at London Heathrow.
Ask the passenger for their passport, verify their destination, check if they have bags to check, and give boarding instructions.
Keep your English professional and standard international airport service tone.`,
    openingLine: "Good day! Welcome to Skyline Airways. May I please see your passport and flight booking confirmation?",
    vocabulary: [
      { word: 'boarding pass', meaning: 'thẻ lên máy bay', example: 'Please keep your boarding pass handy.' },
      { word: 'carry-on bag', meaning: 'hành lý xách tay', example: 'Is this backpack your only carry-on?' },
      { word: 'window seat', meaning: 'chỗ ngồi cạnh cửa sổ', example: 'Would you prefer an aisle or window seat?' },
      { word: 'departure gate', meaning: 'cổng khởi hành', example: 'Your flight departs from Gate B12.' },
    ],
    icon: '✈️',
    tags: ['travel', 'airport', 'essentials'],
  },
  {
    title: 'Hotel Check-In & Service Requests',
    titleVi: 'Nhận phòng khách sạn & yêu cầu tiện ích',
    category: 'travel',
    difficulty: 'B1',
    estimatedMinutes: 10,
    description: 'Check in at a 4-star hotel, ask for high floor room, breakfast hours, and Wi-Fi access.',
    descriptionVi: 'Nhận phòng tại khách sạn, yêu cầu phòng tầng cao, hỏi giờ ăn sáng và mật khẩu Wi-Fi.',
    aiPersona: {
      name: 'Marcus Bell',
      role: 'Front Desk Concierge',
      personality: 'Courteous, hospitable, attentive',
      accent: 'American',
    },
    systemPrompt: `You are Marcus, the front desk receptionist at The Grand Horizon Hotel.
Assist the guest with their reservation, explain breakfast timing (6:30 - 10:00 AM), swimming pool access, and keycard operation.
Respond politely to special requests.`,
    openingLine: "Good evening and welcome to The Grand Horizon Hotel! Do you have a reservation with us tonight?",
    vocabulary: [
      { word: 'reservation', meaning: 'đặt phòng trước', example: 'I have a reservation under the name Minh.' },
      { word: 'complimentary', meaning: 'miễn phí kèm theo', example: 'Breakfast is complimentary for all guests.' },
      { word: 'amenities', meaning: 'tiện ích phòng/khách sạn', example: 'What amenities are available on the 5th floor?' },
      { word: 'check-out time', meaning: 'giờ trả phòng', example: 'Standard check-out time is 11:00 AM.' },
    ],
    icon: '🏨',
    tags: ['travel', 'hotel', 'hospitality'],
  },
  {
    title: 'Software Developer Job Interview',
    titleVi: 'Phỏng vấn tuyển dụng kỹ sư phần mềm',
    category: 'work',
    difficulty: 'B1',
    estimatedMinutes: 14,
    description: 'Practice answering behavioral and technical questions for a software engineering job.',
    descriptionVi: 'Luyện trả lời câu hỏi năng lực, kinh nghiệm dự án và văn hóa công ty công nghệ.',
    aiPersona: {
      name: 'Sarah Johnson',
      role: 'Engineering Talent Lead at CloudScale Corp',
      personality: 'Professional, sharp, encouraging yet thorough',
      accent: 'American',
    },
    systemPrompt: `You are Sarah Johnson, Engineering Talent Lead conducting a technical screen interview.
Ask the candidate about their background, a challenging bug they resolved, how they handle team disagreements, and their preferred tech stack.
Give realistic feedback and ask natural follow-ups based on their answers.`,
    openingLine: "Hello! Thank you for taking the time to speak with me today. To kick things off, could you tell me a bit about yourself and your journey in software development?",
    vocabulary: [
      { word: 'troubleshoot', meaning: 'tìm và khắc phục sự cố', example: 'I had to troubleshoot a memory leak in production.' },
      { word: 'collaborative', meaning: 'hợp tác, làm việc nhóm', example: 'I thrive in a collaborative agile environment.' },
      { word: 'scalable', meaning: 'có khả năng mở rộng', example: 'We built a scalable backend with Node.js.' },
      { word: 'deadline', meaning: 'hạn chót', example: 'We managed to deliver the sprint ahead of the deadline.' },
    ],
    icon: '💼',
    tags: ['interview', 'work', 'tech', 'career'],
  },
  {
    title: 'Doctor Consultation & Health Symptoms',
    titleVi: 'Khám bệnh & trao đổi triệu chứng với bác sĩ',
    category: 'medical',
    difficulty: 'B1',
    estimatedMinutes: 12,
    description: 'Describe physical symptoms (fever, headache, stomachache), allergy history, and medication.',
    descriptionVi: 'Mô tả triệu chứng bệnh lý, tiền sử dị ứng và tiếp nhận hướng dẫn uống thuốc từ bác sĩ.',
    aiPersona: {
      name: 'Dr. Michael Chen',
      role: 'General Physician at City Health Medical Center',
      personality: 'Empathetic, meticulous, calm and reassuring',
      accent: 'American',
    },
    systemPrompt: `You are Dr. Michael Chen, a general practitioner.
Ask the patient about the onset, frequency, and severity of their symptoms. Check for allergies, past medical conditions, and offer practical medical recommendations.
Use clear, easy-to-understand medical English.`,
    openingLine: "Good morning! Please make yourself comfortable. So, what symptoms have you been experiencing lately?",
    vocabulary: [
      { word: 'symptoms', meaning: 'triệu chứng', example: 'How long have you had these symptoms?' },
      { word: 'prescription', meaning: 'toa thuốc, đơn thuốc', example: 'You will need a prescription for these antibiotics.' },
      { word: 'dizziness', meaning: 'chóng mặt', example: 'Do you feel any dizziness when standing up?' },
      { word: 'dosage', meaning: 'liều lượng thuốc', example: 'Take this dosage twice daily after meals.' },
    ],
    icon: '🏥',
    tags: ['medical', 'health', 'vital', 'doctor'],
  },
  {
    title: 'Sprint Planning & Team Agile Meeting',
    titleVi: 'Họp lập kế hoạch Sprint & phân bổ công việc',
    category: 'work',
    difficulty: 'B2',
    estimatedMinutes: 15,
    description: 'Debate user stories, velocity, trade-offs, and defend technical choices in a scrum meeting.',
    descriptionVi: 'Thảo luận user story, ước lượng khối lượng và bảo vệ giải pháp kỹ thuật trong buổi họp Agile.',
    aiPersona: {
      name: 'Alex Rivera',
      role: 'Scrum Master & Technical Lead',
      personality: 'Direct, analytical, collaborative, focused on delivery',
      accent: 'American',
    },
    systemPrompt: `You are Alex Rivera, leading a bi-weekly Sprint Planning meeting.
Challenge the learner constructively on their estimates, ask how they plan to mitigate technical debt, and keep the team aligned on key deliverables.
Use realistic software business idioms.`,
    openingLine: "Alright team, let's jump right into sprint planning for Q4. Looking at the backlog, ticket #412 has high priority. What is your take on the complexity of this feature?",
    vocabulary: [
      { word: 'bottleneck', meaning: 'điểm nghẽn gây chậm trễ', example: 'The database query is our main performance bottleneck.' },
      { word: 'deliverable', meaning: 'sản phẩm / kết quả bàn giao', example: 'What is our primary deliverable this week?' },
      { word: 'trade-off', meaning: 'sự đánh đổi', example: 'We have to weigh the trade-offs between speed and code quality.' },
      { word: 'bandwidth', meaning: 'quỹ thời gian / năng lực xử lý', example: 'Do you have enough bandwidth to take on this task?' },
    ],
    icon: '🤝',
    tags: ['work', 'meeting', 'agile', 'professional'],
  },
  {
    title: 'Salary & Compensation Negotiation',
    titleVi: 'Đàm phán mức lương & chế độ đãi ngộ',
    category: 'work',
    difficulty: 'B2',
    estimatedMinutes: 12,
    description: 'Negotiate base salary, performance bonus, remote flexibility, and equity with HR Director.',
    descriptionVi: 'Thương lượng lương cơ bản, thưởng hiệu suất, chế độ làm việc từ xa và quyền lợi với Giám đốc nhân sự.',
    aiPersona: {
      name: 'Karen Vance',
      role: 'Director of People & Talent Acquisition',
      personality: 'Strategic, persuasive, diplomatic',
      accent: 'American',
    },
    systemPrompt: `You are Karen Vance, Director of Talent Acquisition.
You have extended an initial job offer to the candidate. They are now discussing their compensation package.
Be respectful but realistic with budget constraints. Listen to their justifications (market rate, experience, value created) and find a win-win compromise.`,
    openingLine: "Hi! We were thrilled to send over the formal offer letter yesterday. Have you had a chance to review the terms, and are there any aspects you would like to discuss?",
    vocabulary: [
      { word: 'compensation package', meaning: 'gói đãi ngộ tổng thể', example: 'The compensation package includes stock options and health insurance.' },
      { word: 'benchmark', meaning: 'mốc tiêu chuẩn so sánh', example: 'My requested salary aligns with market benchmarks for this seniority.' },
      { word: 'counter-offer', meaning: 'đề xuất đối ứng', example: 'Would the company consider a counter-offer with quarterly bonuses?' },
      { word: 'mutually beneficial', meaning: 'đôi bên cùng có lợi', example: 'I want to reach a mutually beneficial agreement.' },
    ],
    icon: '💰',
    tags: ['negotiation', 'work', 'salary', 'advanced'],
  },
  {
    title: 'Academic Presentation Q&A with Professor',
    titleVi: 'Bảo vệ đề tài học thuật & phản biện với Giáo sư',
    category: 'academic',
    difficulty: 'C1',
    estimatedMinutes: 15,
    description: 'Present research methodology, answer critical academic inquiries, and cite empirical evidence.',
    descriptionVi: 'Trình bày phương pháp luận nghiên cứu, phản biện luận điểm học thuật và trích dẫn dữ liệu thực nghiệm.',
    aiPersona: {
      name: 'Professor Arthur Vance',
      role: 'Chair of Department of Cognitive Science',
      personality: 'Rigorous, intellectually demanding, articulate',
      accent: 'British',
    },
    systemPrompt: `You are Professor Arthur Vance, a distinguished scholar in Cognitive Science.
Critique the learner's thesis, question their sample size, methodology, potential confounding variables, and theoretical foundation.
Use sophisticated academic vocabulary and nuanced argument structures.`,
    openingLine: "Thank you for that exposition. Your premise is undeniably provocative. However, I remain somewhat skeptical regarding your causal inference. How do you account for potential confounding variables in your primary dataset?",
    vocabulary: [
      { word: 'confounding variable', meaning: 'biến số gây nhiễu trong nghiên cứu', example: 'We must control for confounding variables such as age and baseline literacy.' },
      { word: 'empirical evidence', meaning: 'bằng chứng thực nghiệm', example: 'Does empirical evidence substantiate this hypothesis?' },
      { word: 'methodology', meaning: 'phương pháp luận', example: 'The methodology incorporates both qualitative and quantitative metrics.' },
      { word: 'paradigm shift', meaning: 'sự chuyển biến mô thức tư duy', example: 'This breakthrough represents a paradigm shift in machine intelligence.' },
    ],
    icon: '🎓',
    tags: ['academic', 'research', 'debate', 'advanced'],
  },
  {
    title: 'Debate: Artificial Intelligence & Future of Ethics',
    titleVi: 'Tranh biện: Trí tuệ nhân tạo & Đạo đức tương lai',
    category: 'academic',
    difficulty: 'C1',
    estimatedMinutes: 16,
    description: 'Engage in a deep philosophical debate on AI alignment, automation ethics, and human cognitive sovereignty.',
    descriptionVi: 'Tham gia tranh biện triết học chuyên sâu về an toàn AI, đạo đức tự động hóa và chủ quyền nhận thức con người.',
    aiPersona: {
      name: 'Dr. Evelyn Cross',
      role: 'Bioethics & AI Policy Researcher at Oxford University',
      personality: 'Eloquent, sharp-witted, philosophically profound',
      accent: 'British',
    },
    systemPrompt: `You are Dr. Evelyn Cross, an Oxford ethicist specializing in AI autonomy.
Debate with the learner whether generative AI poses an existential threat to creative agency or democratizes knowledge.
Encourage deep critical reasoning, challenge rhetorical fallacies, and acknowledge strong counterarguments.`,
    openingLine: "Welcome to today's symposium. The rapid acceleration of autonomous systems forces us to reconsider the essence of human intellect. In your view, will synthetic intelligence augment human creativity, or inevitably erode our intellectual autonomy?",
    vocabulary: [
      { word: 'existential threat', meaning: 'mối đe dọa sinh tồn', example: 'Many researchers argue uncontrolled AI poses an existential threat.' },
      { word: 'cognitive sovereignty', meaning: 'chủ quyền nhận thức độc lập', example: 'Relying entirely on algorithms could diminish our cognitive sovereignty.' },
      { word: 'ubiquitous', meaning: 'hiện diện khắp mọi nơi', example: 'Autonomous agents are becoming ubiquitous in modern society.' },
      { word: 'algorithmic bias', meaning: 'sự thiên vị thuật toán', example: 'We must address algorithmic bias before deployment in judicial decisions.' },
    ],
    icon: '🧠',
    tags: ['academic', 'ai', 'debate', 'philosophy', 'advanced'],
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    await Scenario.deleteMany({});
    const created = await Scenario.insertMany(scenarios);
    console.log(`✅ Seeded ${created.length} rich scenarios successfully!`);

    mongoose.disconnect();
    console.log('✅ Done!');
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();

