import User from '../models/User.js';
import XPTransaction from '../models/XPTransaction.js';
import ConversationSession from '../models/ConversationSession.js';
import Vocabulary from '../models/Vocabulary.js';
import Badge from '../models/Badge.js';
import UserBadge from '../models/UserBadge.js';

/**
 * Danh mục 8 Huy hiệu chuẩn theo tài liệu PRD
 */
export const BADGE_CATALOG = [
  {
    code: 'FIRST_STEP',
    icon: '🐣',
    nameVi: 'Bước Đầu Tiên',
    nameEn: 'First Step',
    descriptionVi: 'Hoàn thành phiên hội thoại đầu tiên với AI',
    descriptionEn: 'Complete your first AI conversation session'
  },
  {
    code: 'VOICE_BRAVE',
    icon: '🎙️',
    nameVi: 'Tự Tin Cất Tiếng',
    nameEn: 'Voice Brave',
    descriptionVi: 'Có ít nhất 3 lượt trả lời bằng giọng nói trong một phiên',
    descriptionEn: 'Speak at least 3 voice turns in a single session'
  },
  {
    code: 'HIGH_SCORER',
    icon: '🎯',
    nameVi: 'Phản Xạ Xuất Sắc',
    nameEn: 'High Scorer',
    descriptionVi: 'Đạt điểm đánh giá từ 85/100 trở lên trong một phiên',
    descriptionEn: 'Achieve an evaluation score of 85/100 or higher'
  },
  {
    code: 'CHATTERBOX',
    icon: '💬',
    nameVi: 'Chăm Chỉ Hội Thoại',
    nameEn: 'Chatterbox',
    descriptionVi: 'Hoàn thành 5 phiên luyện nói tiếng Anh',
    descriptionEn: 'Complete 5 speaking practice sessions'
  },
  {
    code: 'VOCAB_COLLECTOR',
    icon: '📚',
    nameVi: 'Nhà Sưu Tầm Từ Vựng',
    nameEn: 'Vocab Collector',
    descriptionVi: 'Lưu 20 từ hoặc cụm từ vựng vào sổ tay cá nhân',
    descriptionEn: 'Save 20 unique words or phrases to your notebook'
  },
  {
    code: 'FLASHCARD_MASTER',
    icon: '🧠',
    nameVi: 'Bậc Thầy Trí Nhớ',
    nameEn: 'Flashcard Master',
    descriptionVi: 'Đánh dấu thuộc lòng (Mastered) 15 từ vựng',
    descriptionEn: 'Master 15 unique vocabulary items via Flashcards'
  },
  {
    code: 'STREAK_3',
    icon: '🔥',
    nameVi: 'Khởi Đầu Bền Bỉ',
    nameEn: '3-Day Streak',
    descriptionVi: 'Duy trì chuỗi ngày luyện tập liên tiếp đạt 3 ngày',
    descriptionEn: 'Maintain a 3-day learning streak'
  },
  {
    code: 'STREAK_7',
    icon: '⚡',
    nameVi: 'Chiến Binh Tuần Lễ',
    nameEn: '7-Day Warrior',
    descriptionVi: 'Duy trì chuỗi ngày luyện tập liên tiếp đạt 7 ngày',
    descriptionEn: 'Maintain a 7-day learning streak'
  }
];

/**
 * Xác định Danh hiệu cấp bậc theo tổng điểm XP (PRD Mục 5.B)
 */
export const getUserRankByXp = (xp = 0) => {
  const safeXp = Math.max(0, Number(xp) || 0);

  if (safeXp >= 1000) {
    return {
      code: 'FLUENT_LEGEND',
      icon: '👑',
      titleVi: 'Bậc thầy hội thoại',
      titleEn: 'Fluent Legend',
      minXp: 1000,
      nextXp: null
    };
  }
  if (safeXp >= 600) {
    return {
      code: 'CONTEXT_MASTER',
      icon: '🏆',
      titleVi: 'Chuyên gia tình huống',
      titleEn: 'Context Master',
      minXp: 600,
      nextXp: 1000
    };
  }
  if (safeXp >= 300) {
    return {
      code: 'CONFIDENT_COMMUNICATOR',
      icon: '🌟',
      titleVi: 'Giao tiếp tự tin',
      titleEn: 'Confident Communicator',
      minXp: 300,
      nextXp: 600
    };
  }
  if (safeXp >= 100) {
    return {
      code: 'APPRENTICE_SPEAKER',
      icon: '🗣️',
      titleVi: 'Người tập sự',
      titleEn: 'Apprentice Speaker',
      minXp: 100,
      nextXp: 300
    };
  }
  return {
    code: 'NEWCOMER',
    icon: '🌱',
    titleVi: 'Tân binh',
    titleEn: 'Newcomer',
    minXp: 0,
    nextXp: 100
  };
};

/**
 * Chuyển đổi Date sang chuỗi YYYY-MM-DD theo múi giờ Việt Nam (Asia/Ho_Chi_Minh)
 */
export const toVietnamDateString = (dateInput = new Date()) => {
  return new Date(dateInput).toLocaleDateString('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh'
  });
};

/**
 * Ghi nhận giao dịch XP có khóa chống lặp eventKey (Idempotent)
 */
export const awardXpIdempotent = async ({
  userId,
  eventKey,
  transactionType,
  amount,
  reason
}) => {
  if (!userId || !eventKey || !amount) {
    return { awarded: false, amount: 0 };
  }

  try {
    const existing = await XPTransaction.findOne({ eventKey });
    if (existing) {
      return { awarded: false, amount: 0, transaction: existing };
    }

    const tx = await XPTransaction.create({
      userId,
      eventKey,
      transactionType,
      amount,
      reason
    });

    await User.findByIdAndUpdate(userId, { $inc: { xp: amount } });
    return { awarded: true, amount, transaction: tx };
  } catch (err) {
    // Trường hợp race condition trùng unique key eventKey
    return { awarded: false, amount: 0 };
  }
};

/**
 * Cập nhật chuỗi ngày học liên tiếp (Streak) theo chuẩn múi giờ Asia/Ho_Chi_Minh (PRD Mục 5.C)
 */
export const updateUserStreak = async (userId) => {
  const user = await User.findById(userId);
  if (!user) return null;

  const todayStr = toVietnamDateString(new Date());
  const lastActiveStr = user.lastActiveDate ? toVietnamDateString(user.lastActiveDate) : null;

  if (lastActiveStr === todayStr) {
    // Đã ghi nhận hoạt động trong ngày hôm nay -> giữ nguyên Streak
    if (!user.streakDays || user.streakDays < 1) {
      user.streakDays = 1;
      await user.save();
    }
    return user.streakDays;
  }

  // Tính ngày hôm qua theo múi giờ Asia/Ho_Chi_Minh
  const nowVn = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' }));
  const yesterdayVn = new Date(nowVn);
  yesterdayVn.setDate(nowVn.getDate() - 1);
  const yesterdayStr = yesterdayVn.toLocaleDateString('en-CA');

  if (lastActiveStr === yesterdayStr) {
    user.streakDays = (user.streakDays || 0) + 1;
  } else {
    user.streakDays = 1;
  }

  user.lastActiveDate = new Date();
  await user.save();
  return user.streakDays;
};

/**
 * Kiểm tra và tự động mở khóa các Huy hiệu (Badges) đủ điều kiện cho người học
 */
export const evaluateAndUnlockBadges = async ({ userId, latestSession = null }) => {
  const [
    user,
    existingUserBadges,
    completedSessionsCount,
    highScoreSessionExists,
    totalVocabCount,
    masteredVocabCount
  ] = await Promise.all([
    User.findById(userId),
    UserBadge.find({ userId }),
    ConversationSession.countDocuments({ userId, status: 'completed' }),
    ConversationSession.exists({
      userId,
      status: 'completed',
      'feedback.overallScore': { $gte: 85 }
    }),
    Vocabulary.countDocuments({ userId }),
    Vocabulary.countDocuments({ userId, masteryStatus: 'mastered' })
  ]);

  const unlockedSet = new Set(existingUserBadges.map((b) => b.badgeCode));
  const newlyUnlocked = [];

  const tryUnlock = async (code) => {
    if (!unlockedSet.has(code)) {
      try {
        await UserBadge.create({ userId, badgeCode: code, unlockedAt: new Date() });
        unlockedSet.add(code);
        const meta = BADGE_CATALOG.find((b) => b.code === code);
        if (meta) newlyUnlocked.push(meta);
      } catch (e) {
        // Bỏ qua nếu đã mở khóa song song
      }
    }
  };

  // 1. FIRST_STEP: Hoàn thành phiên đầu tiên
  if (completedSessionsCount >= 1) {
    await tryUnlock('FIRST_STEP');
  }

  // 2. VOICE_BRAVE: Có ít nhất 3 lượt trả lời bằng voice trong một phiên
  if (latestSession && Array.isArray(latestSession.messages)) {
    const voiceTurns = latestSession.messages.filter(
      (m) => m.sender === 'user' && m.inputMode === 'voice'
    ).length;
    if (voiceTurns >= 3) {
      await tryUnlock('VOICE_BRAVE');
    }
  }

  // 3. HIGH_SCORER: Đạt điểm >= 85/100
  const latestScore = latestSession?.feedback?.overallScore || 0;
  if (latestScore >= 85 || highScoreSessionExists) {
    await tryUnlock('HIGH_SCORER');
  }

  // 4. CHATTERBOX: Hoàn thành 5 phiên
  if (completedSessionsCount >= 5) {
    await tryUnlock('CHATTERBOX');
  }

  // 5. VOCAB_COLLECTOR: Lưu 20 từ vựng
  if (totalVocabCount >= 20) {
    await tryUnlock('VOCAB_COLLECTOR');
  }

  // 6. FLASHCARD_MASTER: Thuộc 15 từ vựng
  if (masteredVocabCount >= 15) {
    await tryUnlock('FLASHCARD_MASTER');
  }

  // 7. STREAK_3 & STREAK_7
  const streak = user?.streakDays || 0;
  if (streak >= 3) {
    await tryUnlock('STREAK_3');
  }
  if (streak >= 7) {
    await tryUnlock('STREAK_7');
  }

  return {
    unlockedCodes: Array.from(unlockedSet),
    newlyUnlocked
  };
};

/**
 * Xử lý toàn diện Gamification khi kết thúc phiên hội thoại (Task 4.4)
 */
export const processSessionCompletionGamification = async ({
  userId,
  session,
  scenario,
  overallScore
}) => {
  let totalXpAwarded = 0;
  const sessionIdStr = session._id.toString();

  // 1. Hoàn thành phiên hội thoại hợp lệ (+30 XP theo PRD)
  const baseRes = await awardXpIdempotent({
    userId,
    eventKey: `session_completed:${sessionIdStr}`,
    transactionType: 'session_completed',
    amount: 30,
    reason: `Hoàn thành tình huống: ${scenario?.title || 'Hội thoại AI'}`
  });
  totalXpAwarded += baseRes.amount;

  // 2. Thưởng chất lượng hội thoại (+20 XP nếu >= 80, +10 XP nếu 60-79)
  if (overallScore >= 80) {
    const qualRes = await awardXpIdempotent({
      userId,
      eventKey: `quality_bonus:${sessionIdStr}`,
      transactionType: 'quality_bonus',
      amount: 20,
      reason: `Đạt điểm đánh giá xuất sắc (${overallScore}/100)`
    });
    totalXpAwarded += qualRes.amount;
  } else if (overallScore >= 60) {
    const qualRes = await awardXpIdempotent({
      userId,
      eventKey: `quality_bonus:${sessionIdStr}`,
      transactionType: 'quality_bonus',
      amount: 10,
      reason: `Đạt điểm đánh giá khá tốt (${overallScore}/100)`
    });
    totalXpAwarded += qualRes.amount;
  }

  // 3. Hoàn thành mục tiêu tình huống (+10 XP)
  const totalObjCount = scenario?.objectives?.length || 0;
  const completedObjCount = session.completedObjectives?.length || 0;
  if (totalObjCount > 0 && completedObjCount >= totalObjCount) {
    const objRes = await awardXpIdempotent({
      userId,
      eventKey: `objective_bonus:${sessionIdStr}`,
      transactionType: 'objective_bonus',
      amount: 10,
      reason: 'Hoàn thành 100% mục tiêu giao tiếp của tình huống'
    });
    totalXpAwarded += objRes.amount;
  }

  // 4. Thưởng luyện giọng nói (+10 XP nếu có >= 3 lượt voice)
  const voiceTurnsCount = (session.messages || []).filter(
    (m) => m.sender === 'user' && m.inputMode === 'voice'
  ).length;
  if (voiceTurnsCount >= 3) {
    const voiceRes = await awardXpIdempotent({
      userId,
      eventKey: `voice_bonus:${sessionIdStr}`,
      transactionType: 'voice_bonus',
      amount: 10,
      reason: `Tích cực luyện nói bằng giọng nói (${voiceTurnsCount} lượt)`
    });
    totalXpAwarded += voiceRes.amount;
  }

  // 5. Cập nhật Streak theo múi giờ Việt Nam
  const streakDays = await updateUserStreak(userId);

  // 6. Kiểm tra và mở khóa Huy hiệu (Badges)
  const badgeResult = await evaluateAndUnlockBadges({
    userId,
    latestSession: session
  });

  // Đảm bảo danh mục Badge có mặt trong DB
  try {
    const count = await Badge.countDocuments();
    if (count === 0) {
      await Badge.insertMany(BADGE_CATALOG, { ordered: false });
    }
  } catch (e) {
    // ignore duplicate seed
  }

  return {
    xpEarned: totalXpAwarded || session.xpEarned || 30,
    streakDays,
    newlyUnlockedBadges: badgeResult.newlyUnlocked
  };
};

/**
 * Lấy thông tin tổng hợp Gamification (Rank, XP, Streak, Badges, Lịch sử XP gần đây) của người dùng
 */
export const getUserGamificationProfile = async (userId) => {
  const [user, userBadges, recentTransactions] = await Promise.all([
    User.findById(userId).select('xp streakDays lastActiveDate'),
    UserBadge.find({ userId }).sort({ unlockedAt: -1 }),
    XPTransaction.find({ userId }).sort({ createdAt: -1 }).limit(10)
  ]);

  const unlockedMap = new Map(userBadges.map((ub) => [ub.badgeCode, ub.unlockedAt]));
  const badges = BADGE_CATALOG.map((b) => ({
    ...b,
    isUnlocked: unlockedMap.has(b.code),
    unlockedAt: unlockedMap.get(b.code) || null
  }));

  const rank = getUserRankByXp(user?.xp || 0);

  return {
    xp: user?.xp || 0,
    streakDays: user?.streakDays || 0,
    rank,
    badges,
    unlockedCount: userBadges.length,
    totalBadges: BADGE_CATALOG.length,
    recentTransactions
  };
};
