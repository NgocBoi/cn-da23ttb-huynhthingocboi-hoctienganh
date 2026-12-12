import mongoose from 'mongoose';
import { PlacementQuestion } from '../models/PlacementQuestion.js';
import { PlacementConfig } from '../models/PlacementConfig.js';
import { PlacementAttempt } from '../models/PlacementAttempt.js';
import { User } from '../models/User.js';
import { XPTransaction } from '../models/XPTransaction.js';
import { AppError } from '../middlewares/errorHandler.js';

const SUPPORT_LEVEL_DESCRIPTIONS = {
  A1: 'Tốc độ nói chậm (0.75x) & hỗ trợ câu mẫu hoàn chỉnh có dịch nghĩa',
  A2: 'Tốc độ chuẩn & hiển thị gợi ý từ khóa, cấu trúc câu thông dụng',
  B1: 'Gợi ý cụm từ (collocations), rèn phản xạ giao tiếp tự nhiên',
  B2: 'Hội thoại phản xạ nâng cao, thử thách thêm yếu tố bất ngờ trong tình huống',
  C1: 'Phản xạ giao tiếp nâng cao, thảo luận chuyên sâu và sử dụng thành ngữ tự nhiên'
};

const CEFR_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1'];

export const getOrCreatePlacementConfig = async () => {
  let config = await PlacementConfig.findOne({ key: 'default' });
  if (!config) {
    config = await PlacementConfig.create({ key: 'default' });
  }
  return config;
};

const shuffleArray = (arr = []) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const pickBalancedByCefr = (pool, count) => {
  if (count <= 0 || pool.length === 0) return [];
  if (pool.length <= count) return pool;

  const buckets = new Map(CEFR_ORDER.map((lvl) => [lvl, []]));
  for (const q of shuffleArray(pool)) {
    const lvl = buckets.has(q.cefrLevel) ? q.cefrLevel : 'A2';
    buckets.get(lvl).push(q);
  }

  const picked = [];
  while (picked.length < count) {
    let addedInRound = false;
    for (const lvl of CEFR_ORDER) {
      const bucket = buckets.get(lvl);
      if (bucket && bucket.length > 0) {
        picked.push(bucket.shift());
        addedInRound = true;
        if (picked.length >= count) break;
      }
    }
    if (!addedInRound) break;
  }
  return picked;
};

const selectQuestionsForPart = (pool, targetCount, recencyMap) => {
  if (targetCount <= 0 || pool.length === 0) return [];
  if (pool.length <= targetCount) {
    return [...pool].sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  const unseen = [];
  const seen = [];
  for (const q of pool) {
    const qid = String(q._id);
    if (recencyMap.has(qid)) {
      seen.push({ q, recency: recencyMap.get(qid) });
    } else {
      unseen.push(q);
    }
  }

  // Ưu tiên câu chưa xuất hiện gần đây, phân bổ đều CEFR; thiếu thì bù từ câu cũ nhất
  const selected = pickBalancedByCefr(unseen, targetCount);
  if (selected.length < targetCount && seen.length > 0) {
    // recency càng lớn nghĩa là xuất hiện càng xa đây
    seen.sort((a, b) => b.recency - a.recency);
    const needed = targetCount - selected.length;
    selected.push(...seen.slice(0, needed).map((item) => item.q));
  }

  return selected.sort((a, b) => (a.order || 0) - (b.order || 0));
};

export const getPlacementQuestions = async (userId = null) => {
  const config = await getOrCreatePlacementConfig();
  const publishedFilter = {
    $or: [{ status: 'published' }, { status: { $exists: false } }]
  };

  const questions = await PlacementQuestion.find(publishedFilter)
    .select('-correctOptionId -explanation')
    .sort({ part: 1, order: 1, createdAt: 1 })
    .lean();

  // Bản đồ độ gần (anti-repeat): questionId -> số lượt thi trước đó gần nhất (0 = lượt vừa rồi)
  const recencyMap = new Map();
  if (
    userId &&
    mongoose.Types.ObjectId.isValid(userId) &&
    config.antiRepeat?.enabled !== false &&
    Number(config.antiRepeat?.recentAttemptsWindow || 0) > 0
  ) {
    const windowSize = Number(config.antiRepeat.recentAttemptsWindow);
    const recentAttempts = await PlacementAttempt.find({ userId })
      .sort({ completedAt: -1 })
      .limit(windowSize)
      .select('questionIds')
      .lean();

    recentAttempts.forEach((attempt, attemptIdx) => {
      for (const qid of attempt.questionIds || []) {
        const key = String(qid);
        if (!recencyMap.has(key)) {
          recencyMap.set(key, attemptIdx);
        }
      }
    });
  }

  const part1Pool = questions.filter((q) => q.part === 1);
  const part2Pool = questions.filter((q) => q.part === 2);
  const part3Pool = questions.filter((q) => q.part === 3);

  const vocabGrammar = selectQuestionsForPart(
    part1Pool,
    Number(config.distribution?.part1Count ?? 4),
    recencyMap
  );
  const listening = selectQuestionsForPart(
    part2Pool,
    Number(config.distribution?.part2Count ?? 4),
    recencyMap
  );
  const speaking = selectQuestionsForPart(
    part3Pool,
    Number(config.distribution?.part3Count ?? 2),
    recencyMap
  );

  const combined = [...vocabGrammar, ...listening, ...speaking];

  return {
    totalQuestions: combined.length,
    configVersion: config.version || 1,
    questionIds: combined.map((q) => q._id),
    parts: {
      vocabGrammar,
      listening,
      speaking
    }
  };
};

const evaluateSpeakingTextScore = (text = '') => {
  const clean = String(text || '').trim();
  if (!clean) return 0;
  const wordCount = clean.split(/\s+/).filter(Boolean).length;
  if (clean.length >= 35 || wordCount >= 7) return 100;
  if (clean.length >= 15 || wordCount >= 4) return 75;
  return 45;
};

const resolveEstimatedCefr = (totalPercent, thresholds = {}) => {
  const c1Min = Number(thresholds?.C1?.minPercent ?? 86);
  const b2Min = Number(thresholds?.B2?.minPercent ?? 68);
  const b1Min = Number(thresholds?.B1?.minPercent ?? 45);
  const a2Min = Number(thresholds?.A2?.minPercent ?? 25);

  if (totalPercent >= c1Min) return 'C1';
  if (totalPercent >= b2Min) return 'B2';
  if (totalPercent >= b1Min) return 'B1';
  if (totalPercent >= a2Min) return 'A2';
  return 'A1';
};

export const submitPlacementTest = async (userId, payload) => {
  const {
    learningGoal,
    questionIds = [],
    part1Answers = {},
    part2Answers = {},
    part3SpeakingResponses = {}
  } = payload || {};

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('Không tìm thấy tài khoản người dùng', 404, 'USER_NOT_FOUND');
  }

  const config = await getOrCreatePlacementConfig();

  // Xác định đúng tập câu hỏi đã phát cho lượt làm bài này
  const candidateIds = new Set();
  if (Array.isArray(questionIds)) {
    questionIds.forEach((id) => {
      if (mongoose.Types.ObjectId.isValid(id)) candidateIds.add(String(id));
    });
  }
  if (candidateIds.size === 0) {
    [
      ...Object.keys(part1Answers || {}),
      ...Object.keys(part2Answers || {}),
      ...Object.keys(part3SpeakingResponses || {})
    ].forEach((id) => {
      if (mongoose.Types.ObjectId.isValid(id)) candidateIds.add(String(id));
    });
  }

  let evaluatedQuestions = [];
  if (candidateIds.size > 0) {
    evaluatedQuestions = await PlacementQuestion.find({
      _id: { $in: Array.from(candidateIds) }
    })
      .sort({ part: 1, order: 1 })
      .lean();
  }

  if (evaluatedQuestions.length === 0) {
    evaluatedQuestions = await PlacementQuestion.find({
      $or: [{ status: 'published' }, { status: { $exists: false } }]
    })
      .sort({ part: 1, order: 1 })
      .lean();
  }

  const part1Questions = evaluatedQuestions.filter((q) => q.part === 1);
  const part2Questions = evaluatedQuestions.filter((q) => q.part === 2);
  const part3Questions = evaluatedQuestions.filter((q) => q.part === 3);

  const questionSnapshots = [];

  // 1. Chấm Phần 1
  let part1Correct = 0;
  part1Questions.forEach((q) => {
    const qid = q._id.toString();
    const selectedAnswer = part1Answers[qid] || '';
    const isCorrect = Boolean(selectedAnswer && selectedAnswer === q.correctOptionId);
    if (isCorrect) part1Correct += 1;

    questionSnapshots.push({
      questionId: q._id,
      version: q.version || 1,
      part: q.part,
      skill: q.skill || 'grammar',
      cefrLevel: q.cefrLevel,
      questionText: q.questionText,
      audioText: q.audioText || '',
      options: q.options || [],
      correctOptionId: q.correctOptionId || '',
      explanation: q.explanation || '',
      userAnswer: selectedAnswer,
      isCorrect
    });
  });

  // 2. Chấm Phần 2
  let part2Correct = 0;
  part2Questions.forEach((q) => {
    const qid = q._id.toString();
    const selectedAnswer = part2Answers[qid] || '';
    const isCorrect = Boolean(selectedAnswer && selectedAnswer === q.correctOptionId);
    if (isCorrect) part2Correct += 1;

    questionSnapshots.push({
      questionId: q._id,
      version: q.version || 1,
      part: q.part,
      skill: q.skill || 'listening',
      cefrLevel: q.cefrLevel,
      questionText: q.questionText,
      audioText: q.audioText || '',
      options: q.options || [],
      correctOptionId: q.correctOptionId || '',
      explanation: q.explanation || '',
      userAnswer: selectedAnswer,
      isCorrect
    });
  });

  // 3. Chấm Phần 3 (Speaking)
  let speakingTotalPoints = 0;
  part3Questions.forEach((q) => {
    const qid = q._id.toString();
    const text = part3SpeakingResponses[qid] || '';
    const score = evaluateSpeakingTextScore(text);
    speakingTotalPoints += score;

    questionSnapshots.push({
      questionId: q._id,
      version: q.version || 1,
      part: q.part,
      skill: q.skill || 'speaking',
      cefrLevel: q.cefrLevel,
      questionText: q.questionText,
      audioText: q.audioText || '',
      options: [],
      correctOptionId: '',
      explanation: q.explanation || '',
      userAnswer: text,
      isCorrect: score >= 75
    });
  });

  const objectiveTotal = part1Questions.length + part2Questions.length;
  const objectiveCorrect = part1Correct + part2Correct;
  const objectivePercent =
    objectiveTotal > 0 ? Math.round((objectiveCorrect / objectiveTotal) * 1000) / 10 : 0;

  let speakingPercent = 0;
  if (part3Questions.length > 0) {
    speakingPercent = Math.round((speakingTotalPoints / part3Questions.length) * 10) / 10;
  } else {
    const fallbackResponses = Object.values(part3SpeakingResponses || {}).filter(
      (t) => typeof t === 'string' && t.trim().length > 0
    );
    if (fallbackResponses.length > 0) {
      const avg =
        fallbackResponses.reduce((acc, t) => acc + evaluateSpeakingTextScore(t), 0) /
        fallbackResponses.length;
      speakingPercent = Math.round(avg * 10) / 10;
    }
  }

  let speakingRating = 'Chưa hoàn thành';
  let speakingFeedback = 'Chưa ghi nhận câu trả lời nói trong bài kiểm tra.';
  if (speakingPercent >= 80) {
    speakingRating = 'Tốt';
    speakingFeedback = 'Câu trả lời đầy đủ cấu trúc, tự nhiên và đúng với vai trò giao tiếp.';
  } else if (speakingPercent >= 45) {
    speakingRating = 'Khá';
    speakingFeedback = 'Phản xạ tương đối rõ ràng, nắm được ý chính của tình huống.';
  } else if (speakingPercent > 0) {
    speakingRating = 'Cơ bản';
    speakingFeedback = 'Câu trả lời còn ngắn, bạn có thể mở rộng thêm ý hoàn chỉnh hơn.';
  }

  // 4. Tính tổng điểm % theo trọng số PlacementConfig & ước lượng 5 mức A1–C1
  const objWeight = Number(config.scoringWeights?.objectiveWeight ?? 80);
  const spkWeight = Number(config.scoringWeights?.speakingWeight ?? 20);
  let totalPercent = 0;
  if (objectiveTotal > 0 && part3Questions.length > 0) {
    const weightSum = objWeight + spkWeight || 100;
    totalPercent =
      Math.round(((objectivePercent * objWeight + speakingPercent * spkWeight) / weightSum) * 10) /
      10;
  } else if (objectiveTotal > 0) {
    totalPercent = objectivePercent;
  } else if (part3Questions.length > 0) {
    totalPercent = speakingPercent;
  }

  const estimatedLevel = resolveEstimatedCefr(totalPercent, config.cefrThresholds);
  const supportLevel = SUPPORT_LEVEL_DESCRIPTIONS[estimatedLevel] || SUPPORT_LEVEL_DESCRIPTIONS.A2;

  // 5. Cập nhật hồ sơ User & Cộng điểm thưởng +30 XP lần đầu
  if (learningGoal) {
    user.learningGoal = learningGoal;
  }
  user.cefrLevel = estimatedLevel;
  user.hasCompletedPlacement = true;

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
      reason: 'Hoàn thành bài kiểm tra ước lượng năng lực đầu vào (Placement Test)'
    });
    user.xp = (user.xp || 0) + 30;
  }

  await user.save();

  // 6. Lưu snapshot bất biến vào PlacementAttempt
  const attempt = await PlacementAttempt.create({
    userId: user._id,
    learningGoal: user.learningGoal || learningGoal || 'Daily Life',
    configVersion: config.version || 1,
    configSnapshot: {
      distribution: config.distribution,
      antiRepeat: config.antiRepeat,
      scoringWeights: config.scoringWeights,
      cefrThresholds: config.cefrThresholds
    },
    questionIds: evaluatedQuestions.map((q) => q._id),
    questionSnapshots,
    scores: {
      part1Correct,
      part1Total: part1Questions.length,
      part2Correct,
      part2Total: part2Questions.length,
      objectivePercent,
      speakingPercent,
      speakingRating,
      totalPercent
    },
    estimatedLevel,
    xpAwarded,
    completedAt: new Date()
  });

  const scenarioRecommendations = [
    {
      title: 'Ordering at a Coffee Shop',
      category: 'Daily Life',
      cefrLevel: 'A2',
      description: 'Gọi đồ uống, chọn kích cỡ và yêu cầu lượng đường/đá tại quầy pha chế.',
      emoji: '☕'
    },
    {
      title: 'Airport Check-in Counter',
      category: 'Travel',
      cefrLevel: 'B1',
      description: 'Làm thủ tục gửi hành lý và chọn chỗ ngồi ưa thích trên chuyến bay.',
      emoji: '✈️'
    }
  ];

  return {
    attemptId: attempt._id,
    estimatedLevel,
    supportLevel,
    totalPercent,
    objectivePercent,
    speakingPercent,
    xpAwarded,
    skillBreakdown: {
      vocabGrammar: {
        correct: part1Correct,
        total: part1Questions.length
      },
      listening: {
        correct: part2Correct,
        total: part2Questions.length
      },
      speaking: {
        rating: speakingRating,
        comment: speakingFeedback
      }
    },
    strengths: [
      'Nắm bắt tốt các từ vựng và ngữ cảnh giao tiếp căn bản.',
      'Hiểu rõ mục đích của các câu hỏi thông dụng trong đời sống.'
    ],
    improvements: [
      'Cần luyện thêm ngữ điệu và phản xạ trả lời nhanh hơn khi giao tiếp với người đối diện.',
      'Mở rộng vốn cụm từ (collocations) theo từng bối cảnh cụ thể.'
    ],
    recommendedScenarios: scenarioRecommendations,
    user: user.toPublicJSON()
  };
};

export const selfSelectCefrLevel = async (userId, { cefrLevel, learningGoal }) => {
  const allowedLevels = ['A1', 'A2', 'B1', 'B2', 'C1'];
  if (!allowedLevels.includes(cefrLevel)) {
    throw new AppError(
      'Cấp độ CEFR không hợp lệ. Chỉ chấp nhận A1, A2, B1, B2 hoặc C1.',
      400,
      'INVALID_CEFR_LEVEL'
    );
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
    user: user.toPublicJSON()
  };
};
