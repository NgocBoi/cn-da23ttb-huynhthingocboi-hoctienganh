import { PlacementQuestion } from '../models/PlacementQuestion.js';
import { User } from '../models/User.js';
import { XPTransaction } from '../models/XPTransaction.js';
import { AppError } from '../middlewares/errorHandler.js';
import { getGeminiModel } from '../config/gemini.js';

export const getPlacementQuestions = async () => {
  // Lấy câu hỏi và ẩn đáp án đúng
  const questions = await PlacementQuestion.find({})
    .select('-correctOptionId')
    .sort({ part: 1, order: 1 })
    .lean();

  const vocabGrammar = questions.filter((q) => q.part === 1);
  const listening = questions.filter((q) => q.part === 2);
  const speaking = questions.filter((q) => q.part === 3);

  return {
    totalQuestions: questions.length,
    parts: {
      vocabGrammar,
      listening,
      speaking,
    },
  };
};

export const submitPlacementTest = async (userId, payload) => {
  const { learningGoal, part1Answers = {}, part2Answers = {}, part3SpeakingResponses = {} } = payload;

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('Không tìm thấy tài khoản người dùng', 404, 'USER_NOT_FOUND');
  }

  // Lấy toàn bộ câu hỏi gồm cả đáp án đúng để chấm điểm
  const allQuestions = await PlacementQuestion.find({}).lean();

  // 1. Chấm điểm Phần 1 (Từ vựng & Ngữ pháp)
  const part1Questions = allQuestions.filter((q) => q.part === 1);
  let part1Correct = 0;
  part1Questions.forEach((q) => {
    const selectedAnswer = part1Answers[q._id.toString()];
    if (selectedAnswer && selectedAnswer === q.correctOptionId) {
      part1Correct++;
    }
  });

  // 2. Chấm điểm Phần 2 (Nghe hiểu)
  const part2Questions = allQuestions.filter((q) => q.part === 2);
  let part2Correct = 0;
  part2Questions.forEach((q) => {
    const selectedAnswer = part2Answers[q._id.toString()];
    if (selectedAnswer && selectedAnswer === q.correctOptionId) {
      part2Correct++;
    }
  });

  // 3. Đánh giá sơ bộ Phần 3 (Speaking)
  const part3Questions = allQuestions.filter((q) => q.part === 3);
  let speakingScore = 'Khá';
  let speakingFeedback = 'Phản xạ tương đối rõ ràng, nắm được ý chính của tình huống.';

  // Kiểm tra câu trả lời nói có nội dung không
  const responseTexts = Object.values(part3SpeakingResponses).filter(
    (t) => typeof t === 'string' && t.trim().length > 0
  );

  if (responseTexts.length === 0) {
    speakingScore = 'Chưa hoàn thành';
    speakingFeedback = 'Chưa ghi nhận câu trả lời nói trong bài kiểm tra.';
  } else if (responseTexts.some((t) => t.length > 25)) {
    speakingScore = 'Tốt';
    speakingFeedback = 'Câu trả lời đầy đủ cấu trúc, tự nhiên và đúng với vai trò giao tiếp.';
  }

  // 4. Ước lượng trình độ CEFR tham khảo (A1 - C1)
  const totalObjectiveCorrect = part1Correct + part2Correct; // Max 8
  let estimatedLevel = 'A2';
  let supportLevel = 'Hiển thị gợi ý từ khóa (Keywords) & tốc độ đọc chuẩn (1.0x)';

  if (totalObjectiveCorrect <= 2) {
    estimatedLevel = 'A1';
    supportLevel = 'Tốc độ nói chậm (0.75x) & hỗ trợ câu mẫu hoàn chỉnh có dịch nghĩa';
  } else if (totalObjectiveCorrect <= 4) {
    estimatedLevel = 'A2';
    supportLevel = 'Tốc độ chuẩn & hiển thị gợi ý từ khóa, cấu trúc câu thông dụng';
  } else if (totalObjectiveCorrect <= 6) {
    estimatedLevel = 'B1';
    supportLevel = 'Gợi ý cụm từ (collocations), rèn phản xạ giao tiếp tự nhiên';
  } else {
    estimatedLevel = 'B2';
    supportLevel = 'Hội thoại phản xạ nâng cao, thử thách thêm yếu tố bất ngờ trong tình huống';
  }

  // 5. Cập nhật hồ sơ User & Cộng điểm thưởng +30 XP lần đầu
  if (learningGoal) {
    user.learningGoal = learningGoal;
  }
  user.cefrLevel = estimatedLevel;
  user.hasCompletedPlacement = true;

  // Kiểm tra chống cộng trùng XP Placement Test (Mục 5.8)
  const eventKey = `placement_bonus:${user._id.toString()}`;
  const existingTx = await XPTransaction.findOne({ eventKey });

  let xpAwarded = 0;
  if (!existingTx) {
    xpAwarded = 30;
    await XPTransaction.create({
      userId: user._id,
      eventKey,
      transactionType: 'placement_bonus',
      amount: 30,
      reason: 'Hoàn thành bài kiểm tra ước lượng năng lực đầu vào (Placement Test)',
    });
    user.xp = (user.xp || 0) + 30;
  }

  await user.save();

  // 6. Đề xuất tình huống ban đầu phù hợp
  const scenarioRecommendations = [
    {
      title: 'Ordering at a Coffee Shop',
      category: 'Daily Life',
      cefrLevel: 'A2',
      description: 'Gọi đồ uống, chọn kích cỡ và yêu cầu lượng đường/đá tại quầy pha chế.',
      emoji: '☕',
    },
    {
      title: 'Airport Check-in Counter',
      category: 'Travel',
      cefrLevel: 'B1',
      description: 'Làm thủ tục gửi hành lý và chọn chỗ ngồi ưa thích trên chuyến bay.',
      emoji: '✈️',
    },
  ];

  return {
    estimatedLevel,
    supportLevel,
    xpAwarded,
    skillBreakdown: {
      vocabGrammar: {
        correct: part1Correct,
        total: part1Questions.length,
      },
      listening: {
        correct: part2Correct,
        total: part2Questions.length,
      },
      speaking: {
        rating: speakingScore,
        comment: speakingFeedback,
      },
    },
    strengths: [
      'Nắm bắt tốt các từ vựng và ngữ cảnh giao tiếp căn bản.',
      'Hiểu rõ mục đích của các câu hỏi thông dụng trong đời sống.',
    ],
    improvements: [
      'Cần luyện thêm ngữ điệu và phản xạ trả lời nhanh hơn khi giao tiếp với người đối diện.',
      'Mở rộng vốn cụm từ (collocations) theo từng bối cảnh cụ thể.',
    ],
    recommendedScenarios: scenarioRecommendations,
    user: user.toPublicJSON(),
  };
};

export const selfSelectCefrLevel = async (userId, { cefrLevel, learningGoal }) => {
  const allowedLevels = ['A1', 'A2', 'B1', 'B2', 'C1'];
  if (!allowedLevels.includes(cefrLevel)) {
    throw new AppError('Cấp độ CEFR không hợp lệ. Chỉ chấp nhận A1, A2, B1, B2 hoặc C1.', 400, 'INVALID_CEFR_LEVEL');
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('Không tìm thấy tài khoản người dùng', 404, 'USER_NOT_FOUND');
  }

  user.cefrLevel = cefrLevel;
  if (learningGoal) {
    user.learningGoal = learningGoal;
  }
  user.hasCompletedPlacement = true;
  await user.save();

  return {
    cefrLevel: user.cefrLevel,
    learningGoal: user.learningGoal,
    user: user.toPublicJSON(),
  };
};
