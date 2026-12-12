import User from '../models/User.js';
import ConversationSession from '../models/ConversationSession.js';
import Scenario from '../models/Scenario.js';
import Vocabulary from '../models/Vocabulary.js';
import SpeakingTimeLog from '../models/SpeakingTimeLog.js';
import { getUserGamificationProfile } from '../services/gamificationService.js';
import { getEffectiveStreakDays } from '../utils/streakUtils.js';
import {
  getWeeklySpeakingStats,
  syncSpeakingTimeForSession,
  getWeekRangeBounds
} from '../services/speakingTimeService.js';
import { recommendScenariosForProfile } from '../services/onboardingSurveyService.js';

export const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { weekStart } = req.query;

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

      // Đề xuất tình huống mới bám sát Hồ sơ Khảo sát (chủ đề yêu thích + mục tiêu + độ khó khởi đầu)
      const personalizedPool = await recommendScenariosForProfile({
        learningGoal: user.learningGoal || 'Daily Life',
        favoriteTopics: user.onboardingProfile?.favoriteTopics || [],
        startingDifficulty: user.cefrLevel || 'A2',
        excludeIds: completedScenarioIds,
        limit: 1
      });
      featuredScenario = personalizedPool[0] || null;

      // Nếu đã hoàn thành tất cả tình huống, lấy tình huống phù hợp nhất để luyện lại
      if (!featuredScenario) {
        const retryPool = await recommendScenariosForProfile({
          learningGoal: user.learningGoal || 'Daily Life',
          favoriteTopics: user.onboardingProfile?.favoriteTopics || [],
          startingDifficulty: user.cefrLevel || 'A2',
          limit: 1
        });
        featuredScenario =
          retryPool[0] || (await Scenario.findOne({ isActive: true }).sort({ createdAt: 1 }));
      }

      heroStatus = 'recommended';
      activeSession = null;
    }

    // 3. Thống kê học tập theo tuần được chọn (mặc định tuần hiện tại, không vượt quá tuần hiện tại)
    const weekBounds = getWeekRangeBounds(weekStart);

    // Đồng bộ & tự làm sạch các phiên có dữ liệu liên quan trong tuần này vào SpeakingTimeLog
    const existingLogsInWeek = await SpeakingTimeLog.find(
      {
        userId,
        $or: [
          { dateString: { $in: weekBounds.weekDateStrings } },
          { date: { $gte: weekBounds.startOfMonday, $lte: weekBounds.endOfSunday } }
        ]
      },
      'sessionId'
    );
    const logSessionIds = existingLogsInWeek.map((l) => l.sessionId).filter(Boolean);

    const sessionsToSync = await ConversationSession.find({
      userId,
      $or: [
        { _id: { $in: logSessionIds } },
        { updatedAt: { $gte: weekBounds.startOfMonday, $lte: weekBounds.endOfSunday } },
        { startedAt: { $gte: weekBounds.startOfMonday, $lte: weekBounds.endOfSunday } }
      ]
    }).populate('scenarioId');

    for (const sess of sessionsToSync) {
      await syncSpeakingTimeForSession(sess);
    }

    // LẤY THỜI GIAN LUYỆN NÓI TỪ SpeakingTimeLog
    // BẢO TOÀN VĨNH VIỄN: Khi người dùng xóa phiên hội thoại, thời gian luyện nói ở đây KHÔNG BAO GIỜ bị trừ đi!
    const { weeklyActivity, totalWeeklyMinutes } = await getWeeklySpeakingStats(
      userId,
      weekBounds.startOfMonday,
      weekBounds.endOfSunday
    );

    // 4. Thống kê từ vựng trong tuần đang xem, phiên học và Gamification từ DB
    const [weeklyVocabs, totalSessions, completedSessions, gamification] = await Promise.all([
      Vocabulary.find(
        {
          userId,
          createdAt: { $gte: weekBounds.startOfMonday, $lte: weekBounds.endOfSunday }
        },
        'masteryStatus'
      ),
      ConversationSession.countDocuments({ userId, isDeleted: { $ne: true } }),
      ConversationSession.countDocuments({ userId, status: 'completed', isDeleted: { $ne: true } }),
      getUserGamificationProfile(userId)
    ]);

    const totalVocabularies = weeklyVocabs.length;
    const masteredVocabularies = weeklyVocabs.filter((v) => v.masteryStatus === 'mastered').length;
    const reviewingVocabularies = totalVocabularies - masteredVocabularies;

    // 5. Chủ đề đề xuất tiếp theo (cá nhân hóa theo Khảo sát Onboarding, loại trừ bài ở Hero)
    const excludeIds = featuredScenario?._id ? [featuredScenario._id] : [];
    let recommendedScenarios = await recommendScenariosForProfile({
      learningGoal: user.learningGoal || 'Daily Life',
      favoriteTopics: user.onboardingProfile?.favoriteTopics || [],
      startingDifficulty: user.cefrLevel || 'A2',
      excludeIds,
      limit: 3
    });

    if (recommendedScenarios.length < 3) {
      recommendedScenarios = await Scenario.find({
        isActive: true,
        $or: [{ status: 'published' }, { status: { $exists: false } }]
      }).limit(3);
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

    const effectiveStreakDays = getEffectiveStreakDays(user);

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          cefrLevel: user.cefrLevel || 'A2',
          learningGoal: user.learningGoal || 'Daily Life',
          onboardingProfile: user.onboardingProfile || null,
          streakDays: effectiveStreakDays,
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
          dailyGoalMinutes: user.onboardingProfile?.dailyGoalMinutes || 15,
          weeklyTargetMinutes: (user.onboardingProfile?.dailyGoalMinutes || 15) * 7,
          weeklyActivity,
          weekRange: {
            startDate: weekBounds.mondayDateString,
            endDate: weekBounds.sundayDateString,
            isCurrentWeek: weekBounds.isCurrentWeek,
            todayDateString: weekBounds.todayDateString
          },
          streakDays: effectiveStreakDays,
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
