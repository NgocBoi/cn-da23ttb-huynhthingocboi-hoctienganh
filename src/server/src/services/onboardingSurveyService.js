import { OnboardingSurveyConfig } from '../models/OnboardingSurveyConfig.js';
import { Scenario } from '../models/Scenario.js';
import { User } from '../models/User.js';
import { XPTransaction } from '../models/XPTransaction.js';
import { AppError } from '../middlewares/errorHandler.js';

export const VALID_TOPIC_TAGS = [
  'food',
  'shopping',
  'travel',
  'hobbies',
  'office',
  'technology',
  'health'
];

export const TOPIC_LABELS_VI = {
  food: 'Ẩm thực',
  shopping: 'Mua sắm',
  travel: 'Du lịch',
  hobbies: 'Sở thích',
  office: 'Công sở',
  technology: 'Công nghệ',
  health: 'Sức khỏe'
};

export const SKILL_LABELS_VI = {
  speaking_reflex: 'Phản xạ nói trong hội thoại thực tế',
  listening: 'Nghe & Hiểu người đối diện',
  pronunciation: 'Phát âm rõ ràng, tự nhiên',
  vocabulary: 'Mở rộng từ vựng & Mẫu câu thông dụng'
};

export const SELF_LEVEL_LABELS_VI = {
  starter: 'Mới bắt đầu, biết một số từ đơn lẻ',
  elementary: 'Biết các câu đơn giản nhưng còn ngập ngừng',
  intermediate: 'Giao tiếp được các chủ đề quen thuộc',
  advanced: 'Khá tự tin, muốn thảo luận sâu & chuyên nghiệp'
};

export const DEFAULT_SURVEY_QUESTIONS = [
  {
    key: 'learningGoal',
    step: 1,
    title: 'Bạn học tiếng Anh với mục tiêu chính là gì?',
    subtitle: '',
    selectionMode: 'single',
    minSelect: 1,
    maxSelect: 1,
    isActive: true,
    options: [
      {
        id: 'Daily Life',
        label: 'Giao tiếp đời sống hằng ngày',
        description: 'Trò chuyện tự nhiên, ăn uống, mua sắm, kết bạn.',
        icon: '☕',
        isActive: true,
        meta: {}
      },
      {
        id: 'Travel',
        label: 'Du lịch',
        description: 'Tự tin ở sân bay, khách sạn, hỏi đường, di chuyển ở nước ngoài.',
        icon: '✈️',
        isActive: true,
        meta: {}
      },
      {
        id: 'Work',
        label: 'Công việc',
        description: 'Phỏng vấn xin việc, trao đổi công việc, thảo luận dự án.',
        icon: '💼',
        isActive: true,
        meta: {}
      }
    ]
  },
  {
    key: 'focusSkills',
    step: 2,
    title: 'Bạn muốn ưu tiên cải thiện điều gì nhất hiện tại?',
    subtitle: '',
    selectionMode: 'multi',
    minSelect: 1,
    maxSelect: 2,
    isActive: true,
    options: [
      {
        id: 'speaking_reflex',
        label: 'Phản xạ nói trong hội thoại thực tế',
        description: 'Ưu tiên gợi ý đóng vai Hội thoại AI theo tình huống.',
        icon: '💬',
        isActive: true,
        meta: { targetRoute: '/scenarios', activityTitle: 'Đóng vai Hội thoại AI' }
      },
      {
        id: 'listening',
        label: 'Nghe & Hiểu người đối diện',
        description: 'Ưu tiên nghe lời thoại AI và chế độ ôn tập Nghe & Điền từ.',
        icon: '🎧',
        isActive: true,
        meta: { targetRoute: '/vocabularies', activityTitle: 'Luyện nghe lời thoại & Điền từ' }
      },
      {
        id: 'pronunciation',
        label: 'Phát âm rõ ràng, tự nhiên',
        description: 'Đề xuất luyện bảng âm IPA và phân tích phát âm giọng nói.',
        icon: '🎙️',
        isActive: true,
        meta: { targetRoute: '/pronunciation', activityTitle: 'Bảng phiên âm IPA & Chấm phát âm' }
      },
      {
        id: 'vocabulary',
        label: 'Mở rộng từ vựng & Mẫu câu thông dụng',
        description: 'Đề xuất Sổ từ vựng và Trò chơi từ vựng (Nối từ, Xây cầu, Bắn bong bóng).',
        icon: '📚',
        isActive: true,
        meta: { targetRoute: '/games', activityTitle: 'Sổ từ vựng & Trò chơi từ vựng' }
      }
    ]
  },
  {
    key: 'favoriteTopics',
    step: 3,
    title: 'Bạn hứng thú luyện giao tiếp về những chủ đề nào?',
    subtitle: '',
    selectionMode: 'multi',
    minSelect: 1,
    maxSelect: 3,
    isActive: true,
    options: [
      { id: 'food', label: 'Ẩm thực', description: 'Quán cà phê, gọi món, nhà hàng', icon: '🍽️', isActive: true, meta: {} },
      { id: 'shopping', label: 'Mua sắm', description: 'Chọn đồ, hỏi giá, kích cỡ', icon: '🛍️', isActive: true, meta: {} },
      { id: 'travel', label: 'Du lịch', description: 'Sân bay, khách sạn, phương tiện', icon: '🗺️', isActive: true, meta: {} },
      { id: 'hobbies', label: 'Sở thích', description: 'Giải trí, kết bạn, trò chuyện xã giao', icon: '🎨', isActive: true, meta: {} },
      { id: 'office', label: 'Công sở', description: 'Đồng nghiệp, họp dự án, phỏng vấn', icon: '🏢', isActive: true, meta: {} },
      { id: 'technology', label: 'Công nghệ', description: 'Thiết bị, ứng dụng, kết nối số', icon: '💻', isActive: true, meta: {} },
      { id: 'health', label: 'Sức khỏe', description: 'Hiệu thuốc, khám bệnh, chăm sóc bản thân', icon: '🩺', isActive: true, meta: {} }
    ]
  },
  {
    key: 'selfAssessedLevel',
    step: 4,
    title: 'Bạn tự nhận thấy khả năng giao tiếp tiếng Anh hiện tại của mình như thế nào?',
    subtitle: '',
    selectionMode: 'single',
    minSelect: 1,
    maxSelect: 1,
    isActive: true,
    options: [
      {
        id: 'starter',
        label: 'Mới bắt đầu, biết một số từ đơn lẻ',
        description: 'Bắt đầu từ bài cơ bản nhất, bật sẵn gợi ý câu mẫu + dịch nghĩa, giọng AI đọc chậm rõ.',
        icon: '🌱',
        isActive: true,
        meta: {
          startingDifficulty: 'A1',
          aiSpeed: 0.85,
          hintMode: 'full_bilingual',
          enableSurprise: false
        }
      },
      {
        id: 'elementary',
        label: 'Biết các câu đơn giản nhưng còn ngập ngừng khi phản xạ',
        description: 'Bắt đầu với hội thoại ngắn quen thuộc, gợi ý từ khóa trọng tâm.',
        icon: '🌿',
        isActive: true,
        meta: {
          startingDifficulty: 'A2',
          aiSpeed: 1.0,
          hintMode: 'keywords',
          enableSurprise: false
        }
      },
      {
        id: 'intermediate',
        label: 'Giao tiếp được các chủ đề quen thuộc, muốn nói trôi chảy hơn',
        description: 'Bắt đầu với hội thoại mở rộng và tình huống bất ngờ, gợi ý cụm từ tự nhiên.',
        icon: '🌳',
        isActive: true,
        meta: {
          startingDifficulty: 'B1',
          aiSpeed: 1.0,
          hintMode: 'collocations',
          enableSurprise: true
        }
      },
      {
        id: 'advanced',
        label: 'Khá tự tin giao tiếp, muốn luyện thảo luận sâu & chuyên nghiệp',
        description: 'Tình huống có tình tiết phức tạp, bày tỏ quan điểm sâu đúng theo chủ đề bạn chọn, từ vựng nâng cao và giảm gợi ý sẵn để tăng phản xạ độc lập.',
        icon: '🚀',
        isActive: true,
        meta: {
          startingDifficulty: 'B2',
          aiSpeed: 1.05,
          hintMode: 'minimal',
          enableSurprise: true
        }
      }
    ]
  },
  {
    key: 'dailyGoalMinutes',
    step: 5,
    title: 'Bạn muốn dành bao nhiêu thời gian luyện tập mỗi ngày?',
    subtitle: '',
    selectionMode: 'single',
    minSelect: 1,
    maxSelect: 1,
    isActive: true,
    options: [
      {
        id: '10',
        label: '10 phút/ngày',
        description: 'Nhẹ nhàng: 1 trò chơi/lượt ôn từ hoặc 1 hội thoại ngắn để giữ chuỗi ngày học.',
        icon: '⚡',
        isActive: true,
        meta: { minutes: 10 }
      },
      {
        id: '15',
        label: '15 phút/ngày',
        badge: 'Khuyên dùng',
        description: 'Cân bằng: học từ mẫu + hoàn thành 1 tình huống hội thoại AI.',
        icon: '🎯',
        isActive: true,
        meta: { minutes: 15 }
      },
      {
        id: '25',
        label: '25 phút/ngày',
        description: 'Chuyên sâu: hội thoại AI kết hợp luyện phát âm IPA và ôn từ vựng.',
        icon: '🔥',
        isActive: true,
        meta: { minutes: 25 }
      }
    ]
  }
];

export const getOrCreateSurveyConfig = async () => {
  let config = await OnboardingSurveyConfig.findOne({ key: 'default' });
  if (!config) {
    config = await OnboardingSurveyConfig.create({
      key: 'default',
      version: 1,
      questions: DEFAULT_SURVEY_QUESTIONS
    });
  }
  return config;
};

/**
 * Suy luận các topic tags của 1 Scenario (kết hợp topicTags Admin gắn và từ khóa ngữ nghĩa)
 */
export const inferScenarioTopics = (scenario = {}) => {
  const tags = new Set(
    Array.isArray(scenario.topicTags)
      ? scenario.topicTags.filter((t) => VALID_TOPIC_TAGS.includes(t))
      : []
  );

  const text = [
    scenario.slug,
    scenario.title,
    scenario.titleVi,
    scenario.contextDescription
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (/coffee|cafe|food|drink|restaurant|dining|meal|order/.test(text)) tags.add('food');
  if (/shop|clothes|size|buy|price|exchange|money/.test(text)) tags.add('shopping');
  if (
    scenario.category === 'Travel' ||
    /airport|hotel|taxi|train|subway|airplane|flight|immigration|direction|travel/.test(text)
  ) {
    tags.add('travel');
  }
  if (/hobby|hobbies|friend|greeting|compliment|weather|family|plan|congratulation/.test(text)) {
    tags.add('hobbies');
  }
  if (
    scenario.category === 'Work' ||
    /job|interview|workplace|project|office|phone|colleague|career/.test(text)
  ) {
    tags.add('office');
  }
  if (/sim|internet|app|tech|phone|digital|device|software/.test(text)) {
    tags.add('technology');
  }
  if (/doctor|clinic|medicine|pharmacy|health|hospital|sick/.test(text)) {
    tags.add('health');
  }

  return Array.from(tags);
};

const CEFR_RANK = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };

/**
 * Đề xuất danh sách Scenario dựa trên Hồ sơ khảo sát:
 * Ưu tiên Chủ đề yêu thích & Mục tiêu học tập TRƯỚC, sau đó mới xét độ gần của Độ khó khởi đầu
 * (Đảm bảo người chọn Advanced + Daily Life vẫn nhận bài Daily Life nâng cao, không bị ép sang Work).
 */
export const recommendScenariosForProfile = async ({
  learningGoal = 'Daily Life',
  favoriteTopics = [],
  startingDifficulty = 'A2',
  excludeIds = [],
  limit = 3
}) => {
  const filter = {
    isCustom: { $ne: true },
    isActive: true,
    $or: [{ status: 'published' }, { status: { $exists: false } }]
  };
  if (Array.isArray(excludeIds) && excludeIds.length > 0) {
    filter._id = { $nin: excludeIds };
  }

  const candidates = await Scenario.find(filter).lean();
  if (candidates.length === 0) return [];

  const favSet = new Set(Array.isArray(favoriteTopics) ? favoriteTopics : []);
  const targetRank = CEFR_RANK[startingDifficulty] || 2;

  const scored = candidates.map((sc) => {
    const scTopics = inferScenarioTopics(sc);
    let topicMatches = 0;
    for (const t of scTopics) {
      if (favSet.has(t)) topicMatches += 1;
    }

    const goalScore = sc.category === learningGoal ? 25 : 0;
    const topicScore = topicMatches * 40;
    const scRank = CEFR_RANK[sc.cefrLevel] || 2;
    const diffDistance = Math.abs(scRank - targetRank);
    // Nếu người học chọn advanced (B2), ưu tiên nhẹ bài B1/B2/C1 trong cùng chủ đề
    const difficultyScore = Math.max(0, 18 - diffDistance * 5);

    return {
      scenario: sc,
      score: topicScore + goalScore + difficultyScore
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((item) => item.scenario);
};

/**
 * Trả về cấu hình khảo sát hiển thị cho Học viên
 */
export const getPublicOnboardingSurvey = async () => {
  const config = await getOrCreateSurveyConfig();
  const activeQuestions = (config.questions || [])
    .filter((q) => q.isActive !== false)
    .sort((a, b) => a.step - b.step)
    .map((q) => ({
      key: q.key,
      step: q.step,
      title: q.title,
      subtitle: q.subtitle,
      selectionMode: q.selectionMode,
      minSelect: q.minSelect,
      maxSelect: q.maxSelect,
      options: (q.options || []).filter((opt) => opt.isActive !== false)
    }));

  return {
    version: config.version || 1,
    questions: activeQuestions
  };
};

/**
 * Lưu câu trả lời khảo sát của Học viên & thiết lập lộ trình cá nhân hóa
 */
export const submitOnboardingSurvey = async (userId, payload = {}) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('Không tìm thấy tài khoản người dùng.', 404, 'USER_NOT_FOUND');
  }

  const config = await getOrCreateSurveyConfig();
  const qMap = new Map((config.questions || []).map((q) => [q.key, q]));

  const learningGoal = ['Daily Life', 'Travel', 'Work'].includes(payload.learningGoal)
    ? payload.learningGoal
    : 'Daily Life';

  const focusSkills = Array.isArray(payload.focusSkills)
    ? payload.focusSkills.map((s) => String(s).trim()).filter(Boolean).slice(0, 2)
    : [];
  if (focusSkills.length === 0) {
    throw new AppError('Vui lòng chọn ít nhất 1 kỹ năng muốn cải thiện.', 400, 'VALIDATION_ERROR');
  }

  const favoriteTopics = Array.isArray(payload.favoriteTopics)
    ? payload.favoriteTopics.map((t) => String(t).trim()).filter(Boolean).slice(0, 3)
    : [];
  if (favoriteTopics.length === 0) {
    throw new AppError('Vui lòng chọn ít nhất 1 chủ đề yêu thích.', 400, 'VALIDATION_ERROR');
  }

  const selfAssessedLevel = String(payload.selfAssessedLevel || 'elementary').trim();
  const levelQ = qMap.get('selfAssessedLevel');
  const matchedLevelOpt = levelQ?.options?.find((o) => o.id === selfAssessedLevel);

  const startingDifficulty = ['A1', 'A2', 'B1', 'B2', 'C1'].includes(
    matchedLevelOpt?.meta?.startingDifficulty
  )
    ? matchedLevelOpt.meta.startingDifficulty
    : selfAssessedLevel === 'starter'
      ? 'A1'
      : selfAssessedLevel === 'intermediate'
        ? 'B1'
        : selfAssessedLevel === 'advanced'
          ? 'B2'
          : 'A2';

  const supportPreset = {
    aiSpeed: Number(matchedLevelOpt?.meta?.aiSpeed || 1.0),
    hintMode: String(matchedLevelOpt?.meta?.hintMode || 'keywords'),
    enableSurprise: Boolean(matchedLevelOpt?.meta?.enableSurprise)
  };

  const rawMinutes = Number(payload.dailyGoalMinutes || 15);
  const dailyGoalMinutes = Number.isFinite(rawMinutes)
    ? Math.max(5, Math.min(120, rawMinutes))
    : 15;

  user.learningGoal = learningGoal;
  user.cefrLevel = startingDifficulty;
  user.hasCompletedPlacement = true;
  user.onboardingProfile = {
    completed: true,
    focusSkills,
    favoriteTopics,
    selfAssessedLevel,
    dailyGoalMinutes,
    supportPreset,
    completedAt: new Date()
  };

  // Cộng +30 XP thưởng hoàn thành thiết lập lộ trình lần đầu (chống cộng trùng với placement_bonus cũ)
  const surveyKey = `onboarding_survey_bonus:${user._id.toString()}`;
  const legacyKey = `placement_bonus:${user._id.toString()}`;
  const existingBonus = await XPTransaction.findOne({
    eventKey: { $in: [surveyKey, legacyKey] }
  });

  let xpAwarded = 0;
  if (!existingBonus) {
    xpAwarded = 30;
    await XPTransaction.create({
      userId: user._id,
      eventKey: surveyKey,
      transactionType: 'placement_bonus',
      amount: 30,
      reason: 'Hoàn thành khảo sát thiết lập lộ trình học tập cá nhân'
    });
    user.xp = (user.xp || 0) + 30;
  }

  await user.save();

  const recommendedScenarios = await recommendScenariosForProfile({
    learningGoal,
    favoriteTopics,
    startingDifficulty,
    limit: 3
  });

  const skillQ = qMap.get('focusSkills');
  const recommendedActivities = focusSkills.map((sk) => {
    const opt = skillQ?.options?.find((o) => o.id === sk);
    return {
      skillId: sk,
      label: opt?.label || SKILL_LABELS_VI[sk] || sk,
      activityTitle: opt?.meta?.activityTitle || opt?.description || '',
      targetRoute: opt?.meta?.targetRoute || '/scenarios',
      icon: opt?.icon || '✨'
    };
  });

  return {
    xpAwarded,
    setupSummary: {
      learningGoal,
      focusSkills,
      favoriteTopics: favoriteTopics.map((id) => ({
        id,
        label: TOPIC_LABELS_VI[id] || id
      })),
      selfAssessedLevel,
      selfAssessedLabel: matchedLevelOpt?.label || SELF_LEVEL_LABELS_VI[selfAssessedLevel] || selfAssessedLevel,
      supportNote: matchedLevelOpt?.description || '',
      startingDifficulty,
      dailyGoalMinutes
    },
    recommendedActivities,
    recommendedScenarios,
    user: user.toPublicJSON()
  };
};
