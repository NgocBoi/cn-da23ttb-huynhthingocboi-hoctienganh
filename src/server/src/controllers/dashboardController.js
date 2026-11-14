import User from '../models/User.js';
import ConversationSession from '../models/ConversationSession.js';
import Scenario from '../models/Scenario.js';
import Vocabulary from '../models/Vocabulary.js';
import SpeakingTimeLog from '../models/SpeakingTimeLog.js';
import { getUserGamificationProfile } from '../services/gamificationService.js';
import { getWeeklySpeakingStats, syncSpeakingTimeForSession } from '../services/speakingTimeService.js';

export const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // 1. Thông tin người dùng
    const user = await User.findById(userId).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Người dùng không tồn tại' });
    }

    // 2. Ưu tiên tìm phiên học đang diễn ra (in_progress).
    // Nếu không còn phiên dở dang (hội thoại trước đã hoàn thành), đề xuất bài học tiếp theo chưa học.
    let activeSession = await ConversationSession.findOne({
      userId,
      status: 'in_progress',
      isDeleted: { $ne: true }
    })
      .populate('scenarioId')
      .sort({ updatedAt: -1 });

    let featuredScenario = null;
    let heroStatus = 'recommended';

    if (activeSession && activeSession.scenarioId) {
      featuredScenario = activeSession.scenarioId;
      heroStatus = 'in_progress';
    } else {
      // Tìm các tình huống người dùng đã hoàn thành
      const completedSessions = await ConversationSession.find(
        { userId, status: 'completed' },
        'scenarioId'
      );
      const completedScenarioIds = completedSessions
        .map((s) => s.scenarioId)
        .filter(Boolean);

      // Đề xuất tình huống mới theo trình độ CEFR của người dùng mà chưa hoàn thành
      featuredScenario = await Scenario.findOne({
        _id: { $nin: completedScenarioIds },
        cefrLevel: user.cefrLevel || 'A2',
        isActive: true
      });

      // Nếu không có, tìm bất kỳ tình huống nào chưa hoàn thành
      if (!featuredScenario) {
        featuredScenario = await Scenario.findOne({
          _id: { $nin: completedScenarioIds },
          isActive: true
        });
      }

      // Nếu đã hoàn thành tất cả tình huống, lấy tình huống có điểm hoặc thời gian lâu nhất để luyện lại
      if (!featuredScenario) {
        featuredScenario =
          (await Scenario.findOne({ cefrLevel: user.cefrLevel || 'A2', isActive: true })) ||
          (await Scenario.findOne({ isActive: true }).sort({ createdAt: 1 }));
      }

      heroStatus = 'recommended';
      activeSession = null;
    }

    // 3. Thống kê học tập tuần này (Thứ 2 -> Chủ Nhật theo giờ địa phương)
    const now = new Date();
    const currentDay = now.getDay(); // 0 (CN) -> 6 (T7)
    const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;

    const startOfMonday = new Date(now);
    startOfMonday.setDate(now.getDate() + diffToMonday);
    startOfMonday.setHours(0, 0, 0, 0);

    const endOfSunday = new Date(startOfMonday);
    endOfSunday.setDate(startOfMonday.getDate() + 6);
    endOfSunday.setHours(23, 59, 59, 999);

    // Đồng bộ các phiên hội thoại trong tuần vào SpeakingTimeLog (nếu chưa có log)
    const weeklySessions = await ConversationSession.find({
      userId,
      updatedAt: { $gte: startOfMonday, $lte: endOfSunday }
    }).populate('scenarioId');

    for (const sess of weeklySessions) {
      await syncSpeakingTimeForSession(sess);
    }

    // LẤY THỜI GIAN LUYỆN NÓI TỪ SpeakingTimeLog
    // BẢO TOÀN VĨNH VIỄN: Khi người dùng xóa phiên hội thoại, thời gian luyện nói ở đây KHÔNG BAO GIỜ bị trừ đi!
    const { dailyMinutes, weeklyActivity, totalWeeklyMinutes } = await getWeeklySpeakingStats(
      userId,
      startOfMonday,
      endOfSunday
    );

    // 4. Thống kê từ vựng, phiên học và Gamification từ DB
    const [allUserVocabs, totalSessions, completedSessions, gamification] = await Promise.all([
      Vocabulary.find({ userId }, 'masteryStatus'),
      ConversationSession.countDocuments({ userId, isDeleted: { $ne: true } }),
      ConversationSession.countDocuments({ userId, status: 'completed', isDeleted: { $ne: true } }),
      getUserGamificationProfile(userId)
    ]);

    const totalVocabularies = allUserVocabs.length;
    const masteredVocabularies = allUserVocabs.filter((v) => v.masteryStatus === 'mastered').length;
    const reviewingVocabularies = totalVocabularies - masteredVocabularies;

    // 5. Chủ đề đề xuất tiếp theo (lấy 3 chủ đề từ DB, loại trừ chủ đề đang ở Hero nếu có thể)
    const excludeId = featuredScenario?._id;
    const scenarioFilter = { isActive: true };
    if (excludeId) {
      scenarioFilter._id = { $ne: excludeId };
    }

    let recommendedScenarios = await Scenario.find(scenarioFilter)
      .sort({ isCustom: 1, createdAt: 1 })
      .limit(3);

    if (recommendedScenarios.length < 3) {
      recommendedScenarios = await Scenario.find({ isActive: true }).limit(3);
    }

    const completedObjectivesCount = activeSession
      ? activeSession.status === 'completed'
        ? featuredScenario?.objectives?.length || 5
        : Math.max(
            1,
            activeSession.completedObjectives?.length ||
              Math.min(
                featuredScenario?.objectives?.length || 5,
                Math.floor((activeSession.messages?.length || 1) / 2)
              )
          )
      : 0;

    const totalObjectivesCount = featuredScenario?.objectives?.length || 5;

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          cefrLevel: user.cefrLevel || 'A2',
          learningGoal: user.learningGoal || 'Daily Life',
          streakDays: user.streakDays || 0,
          xp: user.xp || 0
        },
        heroLesson: featuredScenario
          ? {
              sessionId: activeSession?._id || null,
              status: heroStatus,
              completedSteps: activeSession ? completedObjectivesCount : 0,
              totalSteps: totalObjectivesCount,
              progressPercent: activeSession
                ? Math.min(
                    100,
                    Math.round((completedObjectivesCount / Math.max(1, totalObjectivesCount)) * 100)
                  )
                : 0,
              scenario: featuredScenario
            }
          : null,
        stats: {
          weeklyMinutes: totalWeeklyMinutes,
          weeklyTargetMinutes: 60,
          weeklyActivity,
          streakDays: user.streakDays || 0,
          xp: user.xp || 0,
          totalVocabularies,
          weeklyTargetVocab: 40,
          masteredVocabularies,
          reviewingVocabularies,
          totalSessions,
          completedSessions
        },
        gamification,
        recommendedScenarios
      }
    });
  } catch (error) {
    next(error);
  }
};
