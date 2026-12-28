import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Scenario } from '../models/Scenario.js';
import { ConversationSession } from '../models/ConversationSession.js';
import { Vocabulary } from '../models/Vocabulary.js';
import { GameRecord } from '../models/GameRecord.js';
import { XPTransaction } from '../models/XPTransaction.js';
import { SpeakingTimeLog } from '../models/SpeakingTimeLog.js';
import { AIUsageLog } from '../models/AIUsageLog.js';
import { AdminAuditLog } from '../models/AdminAuditLog.js';
import { AppError } from '../middlewares/errorHandler.js';
import { getEffectiveStreakDays, toVietnamDateString } from '../utils/streakUtils.js';
import { recordAdminAction } from './adminAuditService.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const VIETNAM_TZ = 'Asia/Ho_Chi_Minh';
const RANGE_DAYS_MAP = {
  '7d': 7,
  '30d': 30,
  '90d': 90
};
const LEARNER_ROLE_FILTER = { role: { $ne: 'admin' } };

const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const addDaysToVnDateString = (dateStr, offsetDays) => {
  const anchor = new Date(`${dateStr}T12:00:00.000+07:00`);
  return toVietnamDateString(new Date(anchor.getTime() + offsetDays * DAY_MS));
};

const getVnDateBounds = (dateStr) => ({
  start: new Date(`${dateStr}T00:00:00.000+07:00`),
  end: new Date(`${dateStr}T23:59:59.999+07:00`)
});

const buildRangeWindows = (rangeKey = '30d') => {
  const safeRange = RANGE_DAYS_MAP[rangeKey] ? rangeKey : '30d';
  const days = RANGE_DAYS_MAP[safeRange];
  const todayStr = toVietnamDateString(new Date());

  const currentStartStr = addDaysToVnDateString(todayStr, -(days - 1));
  const previousEndStr = addDaysToVnDateString(currentStartStr, -1);
  const previousStartStr = addDaysToVnDateString(currentStartStr, -days);

  const currentDates = [];
  for (let i = 0; i < days; i += 1) {
    currentDates.push(addDaysToVnDateString(currentStartStr, i));
  }

  const previousDates = [];
  for (let i = 0; i < days; i += 1) {
    previousDates.push(addDaysToVnDateString(previousStartStr, i));
  }

  return {
    range: safeRange,
    days,
    todayStr,
    currentStart: getVnDateBounds(currentStartStr).start,
    currentEnd: getVnDateBounds(todayStr).end,
    previousStart: getVnDateBounds(previousStartStr).start,
    previousEnd: getVnDateBounds(previousEndStr).end,
    currentDates,
    previousDates
  };
};

const buildComparisonMetric = (current, previous) => {
  const currNum = Number(current || 0);
  const prevNum = Number(previous || 0);
  const delta = Math.round((currNum - prevNum) * 10) / 10;
  let deltaPercent = 0;
  if (prevNum > 0) {
    deltaPercent = Math.round(((currNum - prevNum) / prevNum) * 1000) / 10;
  } else if (currNum > 0) {
    deltaPercent = 100;
  }
  return {
    current: currNum,
    previous: prevNum,
    delta,
    deltaPercent
  };
};

/**
 * Thu thập tập userId có hoạt động học tập thực sự trong khoảng [start, end]
 * và map theo ngày (YYYY-MM-DD, giờ Việt Nam) để vẽ biểu đồ DAU/tăng trưởng.
 * Lưu ý: KHÔNG tính hành động đăng nhập đơn thuần là Active User.
 */
const collectLearningActivityMap = async (start, end, adminIdSet = new Set()) => {
  const dateFilter = { $gte: start, $lte: end };

  const [sessions, xpTx, vocabReviews, gameRecords, speakingLogs] = await Promise.all([
    ConversationSession.find({
      isDeleted: { $ne: true },
      $or: [{ startedAt: dateFilter }, { completedAt: dateFilter }]
    })
      .select('userId startedAt completedAt status')
      .lean(),
    XPTransaction.find({ createdAt: dateFilter })
      .select('userId createdAt')
      .lean(),
    Vocabulary.find({ lastReviewedAt: dateFilter })
      .select('userId lastReviewedAt')
      .lean(),
    GameRecord.find({ lastPlayedAt: dateFilter })
      .select('userId lastPlayedAt')
      .lean(),
    SpeakingTimeLog.find({ date: dateFilter })
      .select('userId date dateString')
      .lean()
  ]);

  const dailyUsersMap = new Map(); // dateStr -> Set(userId)

  const markActivity = (userId, timestamp, explicitDateStr = null) => {
    if (!userId) return;
    const uid = String(userId);
    if (adminIdSet.has(uid)) return;
    const dateStr = explicitDateStr || toVietnamDateString(timestamp);
    if (!dateStr) return;
    if (!dailyUsersMap.has(dateStr)) {
      dailyUsersMap.set(dateStr, new Set());
    }
    dailyUsersMap.get(dateStr).add(uid);
  };

  for (const s of sessions) {
    if (s.startedAt >= start && s.startedAt <= end) {
      markActivity(s.userId, s.startedAt);
    }
    if (s.completedAt && s.completedAt >= start && s.completedAt <= end) {
      markActivity(s.userId, s.completedAt);
    }
  }
  for (const tx of xpTx) markActivity(tx.userId, tx.createdAt);
  for (const v of vocabReviews) markActivity(v.userId, v.lastReviewedAt);
  for (const g of gameRecords) markActivity(g.userId, g.lastPlayedAt);
  for (const log of speakingLogs) markActivity(log.userId, log.date, log.dateString);

  return dailyUsersMap;
};

const getActiveUserSetInDates = (dailyUsersMap, dates) => {
  const result = new Set();
  for (const d of dates) {
    const daySet = dailyUsersMap.get(d);
    if (!daySet) continue;
    for (const uid of daySet) result.add(uid);
  }
  return result;
};

/**
 * 01. Admin Dashboard Analytics (7d / 30d / 90d + so sánh kỳ trước)
 */
export const getAdminDashboard = async (rangeKey = '30d') => {
  const windows = buildRangeWindows(rangeKey);
  const {
    range,
    days,
    todayStr,
    currentStart,
    currentEnd,
    previousStart,
    previousEnd,
    currentDates,
    previousDates
  } = windows;

  const wauDates = [];
  for (let i = 6; i >= 0; i -= 1) {
    wauDates.push(addDaysToVnDateString(todayStr, -i));
  }
  const prevWauDates = [];
  for (let i = 13; i >= 7; i -= 1) {
    prevWauDates.push(addDaysToVnDateString(todayStr, -i));
  }

  const yesterdayStr = addDaysToVnDateString(todayStr, -1);
  const adminDocs = await User.find({ role: 'admin' }).select('_id').lean();
  const adminObjectIds = adminDocs.map((a) => a._id);
  const adminIdSet = new Set(adminObjectIds.map((id) => String(id)));
  const nonAdminUserMatch =
    adminObjectIds.length > 0 ? { userId: { $nin: adminObjectIds } } : {};

  const [
    totalUsers,
    lockedUsers,
    cefrAgg,
    usersCreatedInWindow,
    sessionsInWindow,
    aiAggCurrent,
    aiAggPrevious,
    dailyLearningMap,
    vocabReviewsCurrent,
    vocabReviewsPrevious,
    gamePlayEventsCurrent,
    gamePlayEventsPrevious,
    publishedScenariosCount,
    gameRecordsInWindow,
    topScenariosAgg,
    allLearners,
    learnerSessionAgg,
    learnerSpeakingAgg,
    learnerGameAgg,
    learnerVocabAgg
  ] = await Promise.all([
    User.countDocuments(LEARNER_ROLE_FILTER),
    User.countDocuments({ ...LEARNER_ROLE_FILTER, isActive: false }),
    User.aggregate([
      { $match: LEARNER_ROLE_FILTER },
      {
        $group: {
          _id: { $ifNull: ['$cefrLevel', 'UNSET'] },
          count: { $sum: 1 }
        }
      }
    ]),
    User.find({ ...LEARNER_ROLE_FILTER, createdAt: { $gte: previousStart, $lte: currentEnd } })
      .select('createdAt')
      .lean(),
    ConversationSession.find({
      ...nonAdminUserMatch,
      isDeleted: { $ne: true },
      $or: [
        { startedAt: { $gte: previousStart, $lte: currentEnd } },
        { completedAt: { $gte: previousStart, $lte: currentEnd } }
      ]
    })
      .select('status startedAt completedAt')
      .lean(),
    AIUsageLog.aggregate([
      {
        $match: {
          feature: { $ne: 'admin_ai_preview' },
          createdAt: { $gte: currentStart, $lte: currentEnd }
        }
      },
      {
        $group: {
          _id: null,
          totalCalls: { $sum: 1 },
          errorCount: {
            $sum: { $cond: [{ $eq: ['$status', 'error'] }, 1, 0] }
          },
          avgLatencyMs: { $avg: '$latencyMs' }
        }
      }
    ]),
    AIUsageLog.aggregate([
      {
        $match: {
          feature: { $ne: 'admin_ai_preview' },
          createdAt: { $gte: previousStart, $lte: previousEnd }
        }
      },
      {
        $group: {
          _id: null,
          totalCalls: { $sum: 1 },
          errorCount: {
            $sum: { $cond: [{ $eq: ['$status', 'error'] }, 1, 0] }
          },
          avgLatencyMs: { $avg: '$latencyMs' }
        }
      }
    ]),
    collectLearningActivityMap(previousStart, currentEnd, adminIdSet),
    Vocabulary.countDocuments({
      ...nonAdminUserMatch,
      lastReviewedAt: { $gte: currentStart, $lte: currentEnd }
    }),
    Vocabulary.countDocuments({
      ...nonAdminUserMatch,
      lastReviewedAt: { $gte: previousStart, $lte: previousEnd }
    }),
    GameRecord.countDocuments({
      ...nonAdminUserMatch,
      lastPlayedAt: { $gte: currentStart, $lte: currentEnd }
    }),
    GameRecord.countDocuments({
      ...nonAdminUserMatch,
      lastPlayedAt: { $gte: previousStart, $lte: previousEnd }
    }),
    Scenario.countDocuments({
      isActive: true,
      isCustom: { $ne: true },
      $or: [{ status: 'published' }, { status: { $exists: false } }]
    }),
    GameRecord.find({
      ...nonAdminUserMatch,
      lastPlayedAt: { $gte: currentStart, $lte: currentEnd }
    })
      .select('lastPlayedAt')
      .lean(),
    ConversationSession.aggregate([
      {
        $match: {
          ...nonAdminUserMatch,
          isDeleted: { $ne: true }
        }
      },
      {
        $group: {
          _id: '$scenarioId',
          totalSessions: { $sum: 1 },
          completedSessions: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          avgScore: {
            $avg: {
              $cond: [
                { $ne: ['$feedback.overallScore', null] },
                '$feedback.overallScore',
                null
              ]
            }
          },
          lastPracticedAt: { $max: '$startedAt' },
          snapshotTitle: { $first: '$scenarioSnapshot.title' },
          snapshotCategory: { $first: '$scenarioSnapshot.category' },
          snapshotCefr: { $first: '$scenarioSnapshot.cefrLevel' },
          snapshotIcon: { $first: '$scenarioSnapshot.icon' }
        }
      },
      {
        $lookup: {
          from: 'scenarios',
          localField: '_id',
          foreignField: '_id',
          as: 'scenarioDoc'
        }
      },
      { $unwind: { path: '$scenarioDoc', preserveNullAndEmptyArrays: true } },
      { $sort: { totalSessions: -1, completedSessions: -1, lastPracticedAt: -1 } },
      { $limit: 5 }
    ]),
    User.find(LEARNER_ROLE_FILTER)
      .select('fullName email avatarUrl cefrLevel xp streakDays lastActiveDate isActive')
      .lean(),
    ConversationSession.aggregate([
      {
        $match: {
          ...nonAdminUserMatch,
          isDeleted: { $ne: true }
        }
      },
      {
        $group: {
          _id: '$userId',
          totalSessions: { $sum: 1 },
          completedSessions: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          }
        }
      }
    ]),
    SpeakingTimeLog.aggregate([
      {
        $match: {
          ...nonAdminUserMatch
        }
      },
      {
        $group: {
          _id: '$userId',
          totalMinutes: { $sum: '$minutes' },
          totalSeconds: { $sum: '$durationSeconds' }
        }
      }
    ]),
    GameRecord.aggregate([
      {
        $match: {
          ...nonAdminUserMatch
        }
      },
      {
        $group: {
          _id: '$userId',
          totalGamesPlayed: { $sum: '$gamesPlayed' }
        }
      }
    ]),
    Vocabulary.aggregate([
      {
        $match: {
          ...nonAdminUserMatch
        }
      },
      {
        $group: {
          _id: '$userId',
          reviewedVocab: {
            $sum: { $cond: [{ $gt: ['$reviewCount', 0] }, 1, 0] }
          }
        }
      }
    ])
  ]);

  // Phân bố trình độ CEFR
  const cefrOrder = ['A1', 'A2', 'B1', 'B2', 'C1', 'UNSET'];
  const cefrLabels = {
    A1: 'A1 — Sơ cấp',
    A2: 'A2 — Cơ bản',
    B1: 'B1 — Trung cấp',
    B2: 'B2 — Trung cao cấp',
    C1: 'C1 — Thành thạo',
    UNSET: 'Chưa xác định'
  };
  const cefrCounts = new Map(cefrAgg.map((item) => [item._id, item.count]));
  const cefrDistribution = cefrOrder.map((level) => {
    const count = cefrCounts.get(level) || 0;
    return {
      level,
      label: cefrLabels[level] || level,
      count,
      percentage: totalUsers > 0 ? Math.round((count / totalUsers) * 1000) / 10 : 0
    };
  });

  // Người dùng mới theo ngày
  const dailyNewUsersMap = new Map();
  let newUsersCurrent = 0;
  let newUsersPrevious = 0;
  for (const u of usersCreatedInWindow) {
    const dateStr = toVietnamDateString(u.createdAt);
    if (!dateStr) continue;
    dailyNewUsersMap.set(dateStr, (dailyNewUsersMap.get(dateStr) || 0) + 1);
    if (u.createdAt >= currentStart && u.createdAt <= currentEnd) {
      newUsersCurrent += 1;
    } else if (u.createdAt >= previousStart && u.createdAt <= previousEnd) {
      newUsersPrevious += 1;
    }
  }

  // Phiên hội thoại bắt đầu, hoàn thành & chưa hoàn thành theo ngày và kỳ
  let startedCurrent = 0;
  let startedPrevious = 0;
  let completedCurrent = 0;
  let completedPrevious = 0;
  const dailyCompletedSessionsMap = new Map();
  const dailyIncompleteSessionsMap = new Map();

  for (const s of sessionsInWindow) {
    if (s.startedAt >= currentStart && s.startedAt <= currentEnd) {
      startedCurrent += 1;
    } else if (s.startedAt >= previousStart && s.startedAt <= previousEnd) {
      startedPrevious += 1;
    }

    if (s.status === 'completed') {
      const doneAt = s.completedAt || s.startedAt;
      const doneDateStr = toVietnamDateString(doneAt);
      if (doneDateStr) {
        dailyCompletedSessionsMap.set(
          doneDateStr,
          (dailyCompletedSessionsMap.get(doneDateStr) || 0) + 1
        );
      }
      if (doneAt >= currentStart && doneAt <= currentEnd) {
        completedCurrent += 1;
      } else if (doneAt >= previousStart && doneAt <= previousEnd) {
        completedPrevious += 1;
      }
    } else if (s.startedAt) {
      const startDateStr = toVietnamDateString(s.startedAt);
      if (startDateStr) {
        dailyIncompleteSessionsMap.set(
          startDateStr,
          (dailyIncompleteSessionsMap.get(startDateStr) || 0) + 1
        );
      }
    }
  }

  const completionRateCurrent =
    startedCurrent > 0 ? Math.round((completedCurrent / startedCurrent) * 1000) / 10 : 0;
  const completionRatePrevious =
    startedPrevious > 0 ? Math.round((completedPrevious / startedPrevious) * 1000) / 10 : 0;

  // Active users (DAU, WAU, Range active, Retention)
  const dauTodayCount = (dailyLearningMap.get(todayStr) || new Set()).size;
  const dauYesterdayCount = (dailyLearningMap.get(yesterdayStr) || new Set()).size;

  const wauCurrentSet = getActiveUserSetInDates(dailyLearningMap, wauDates);
  const wauPreviousSet = getActiveUserSetInDates(dailyLearningMap, prevWauDates);

  const rangeActiveCurrentSet = getActiveUserSetInDates(dailyLearningMap, currentDates);
  const rangeActivePreviousSet = getActiveUserSetInDates(dailyLearningMap, previousDates);

  let retainedUsers = 0;
  for (const uid of rangeActivePreviousSet) {
    if (rangeActiveCurrentSet.has(uid)) retainedUsers += 1;
  }
  const retentionRateCurrent =
    rangeActivePreviousSet.size > 0
      ? Math.round((retainedUsers / rangeActivePreviousSet.size) * 1000) / 10
      : 0;

  // AI usage metrics
  const aiCurr = aiAggCurrent[0] || { totalCalls: 0, errorCount: 0, avgLatencyMs: 0 };
  const aiPrev = aiAggPrevious[0] || { totalCalls: 0, errorCount: 0, avgLatencyMs: 0 };
  const aiErrorRateCurrent =
    aiCurr.totalCalls > 0 ? Math.round((aiCurr.errorCount / aiCurr.totalCalls) * 1000) / 10 : 0;
  const aiErrorRatePrevious =
    aiPrev.totalCalls > 0 ? Math.round((aiPrev.errorCount / aiPrev.totalCalls) * 1000) / 10 : 0;

  // Số lượt chơi trò chơi theo ngày trong kỳ hiện tại
  const dailyGamesMap = new Map();
  for (const gr of gameRecordsInWindow) {
    const gDateStr = toVietnamDateString(gr.lastPlayedAt);
    if (!gDateStr) continue;
    dailyGamesMap.set(gDateStr, (dailyGamesMap.get(gDateStr) || 0) + 1);
  }

  // Chuỗi tần suất hoạt động theo ngày
  const growthSeries = currentDates.map((dateStr, idx) => {
    const prevDateStr = previousDates[idx];
    const activeCount = (dailyLearningMap.get(dateStr) || new Set()).size;
    const prevActiveCount = prevDateStr ? (dailyLearningMap.get(prevDateStr) || new Set()).size : 0;
    const newCount = dailyNewUsersMap.get(dateStr) || 0;
    const prevNewCount = prevDateStr ? (dailyNewUsersMap.get(prevDateStr) || 0) : 0;
    const completedSessionsCount = dailyCompletedSessionsMap.get(dateStr) || 0;
    const incompleteSessionsCount = dailyIncompleteSessionsMap.get(dateStr) || 0;
    const gamesCount = dailyGamesMap.get(dateStr) || 0;
    const [, mm, dd] = dateStr.split('-');

    return {
      date: dateStr,
      label: `${dd}/${mm}`,
      activeUsers: activeCount,
      previousActiveUsers: prevActiveCount,
      newUsers: newCount,
      previousNewUsers: prevNewCount,
      completedSessions: completedSessionsCount,
      incompleteSessions: incompleteSessionsCount,
      gamesPlayed: gamesCount,
      totalActivities: completedSessionsCount + gamesCount
    };
  });

  // Top 5 tình huống được luyện tập nhiều nhất
  const topScenarios = topScenariosAgg.map((item) => {
    const doc = item.scenarioDoc || {};
    const total = item.totalSessions || 0;
    const completed = item.completedSessions || 0;
    return {
      scenarioId: item._id ? String(item._id) : null,
      title: doc.title || item.snapshotTitle || 'Tình huống giao tiếp',
      category: doc.category || item.snapshotCategory || 'Daily Life',
      cefrLevel: doc.cefrLevel || item.snapshotCefr || 'A1',
      icon: doc.icon || item.snapshotIcon || '💬',
      totalSessions: total,
      completedSessions: completed,
      completionRate: total > 0 ? Math.round((completed / total) * 1000) / 10 : 0,
      avgScore:
        typeof item.avgScore === 'number' && !Number.isNaN(item.avgScore)
          ? Math.round(item.avgScore)
          : null,
      lastPracticedAt: item.lastPracticedAt || null
    };
  });

  // Top 5 học viên học nhiều nhất
  const learnerSessionMap = new Map(learnerSessionAgg.map((s) => [String(s._id), s]));
  const learnerSpeakingMap = new Map(learnerSpeakingAgg.map((s) => [String(s._id), s]));
  const learnerGameMap = new Map(learnerGameAgg.map((g) => [String(g._id), g]));
  const learnerVocabMap = new Map(learnerVocabAgg.map((v) => [String(v._id), v]));

  const topLearners = allLearners
    .map((u) => {
      const uid = String(u._id);
      const sess = learnerSessionMap.get(uid);
      const sp = learnerSpeakingMap.get(uid);
      const gm = learnerGameMap.get(uid);
      const vb = learnerVocabMap.get(uid);

      const totalSessions = sess?.totalSessions || 0;
      const completedSessions = sess?.completedSessions || 0;
      const totalGamesPlayed = gm?.totalGamesPlayed || 0;
      const reviewedVocab = vb?.reviewedVocab || 0;
      const speakingMinutes = Math.max(
        Math.round(sp?.totalMinutes || 0),
        Math.round((sp?.totalSeconds || 0) / 60)
      );
      const totalActivities = totalSessions + totalGamesPlayed + reviewedVocab;
      const streakDays = getEffectiveStreakDays(u);
      const xp = u.xp || 0;

      return {
        userId: uid,
        fullName: u.fullName || 'Học viên',
        email: u.email || '',
        avatarUrl: u.avatarUrl || '',
        cefrLevel: u.cefrLevel || null,
        isActive: u.isActive !== false,
        totalSessions,
        completedSessions,
        totalGamesPlayed,
        reviewedVocab,
        totalActivities,
        speakingMinutes,
        streakDays,
        xp
      };
    })
    .filter((u) => u.totalActivities > 0 || u.speakingMinutes > 0 || u.xp > 0)
    .sort(
      (a, b) =>
        b.totalActivities - a.totalActivities ||
        b.speakingMinutes - a.speakingMinutes ||
        b.xp - a.xp ||
        b.streakDays - a.streakDays
    )
    .slice(0, 5);

  return {
    range,
    days,
    timezone: VIETNAM_TZ,
    period: {
      currentStart: currentStart.toISOString(),
      currentEnd: currentEnd.toISOString(),
      previousStart: previousStart.toISOString(),
      previousEnd: previousEnd.toISOString()
    },
    activeDefinition:
      'Người dùng có ít nhất một hoạt động học tập thực tế (hội thoại AI, ôn tập từ vựng, trò chơi từ vựng hoặc tích lũy thời gian luyện nói), không tính đăng nhập đơn thuần.',
    summary: {
      totalUsers,
      activeStatusUsers: totalUsers - lockedUsers,
      lockedUsers,
      publishedScenarios: publishedScenariosCount
    },
    topScenarios,
    topLearners,
    kpis: {
      newUsers: buildComparisonMetric(newUsersCurrent, newUsersPrevious),
      activeUsersInRange: buildComparisonMetric(
        rangeActiveCurrentSet.size,
        rangeActivePreviousSet.size
      ),
      dau: buildComparisonMetric(dauTodayCount, dauYesterdayCount),
      wau: buildComparisonMetric(wauCurrentSet.size, wauPreviousSet.size),
      retentionRate: {
        current: retentionRateCurrent,
        retainedUsers,
        previousCohortSize: rangeActivePreviousSet.size
      },
      startedSessions: buildComparisonMetric(startedCurrent, startedPrevious),
      completedSessions: buildComparisonMetric(completedCurrent, completedPrevious),
      conversationCompletionRate: buildComparisonMetric(
        completionRateCurrent,
        completionRatePrevious
      ),
      vocabReviews: buildComparisonMetric(vocabReviewsCurrent, vocabReviewsPrevious),
      activeGameLearners: buildComparisonMetric(gamePlayEventsCurrent, gamePlayEventsPrevious),
      aiCalls: buildComparisonMetric(aiCurr.totalCalls, aiPrev.totalCalls),
      aiErrorCount: buildComparisonMetric(aiCurr.errorCount, aiPrev.errorCount),
      aiErrorRate: buildComparisonMetric(aiErrorRateCurrent, aiErrorRatePrevious),
      aiAvgLatencyMs: Math.round(aiCurr.avgLatencyMs || 0)
    },
    cefrDistribution,
    growthSeries
  };
};

/**
 * 02. Danh sách người dùng (lọc, tìm kiếm, phân trang + thống kê nhanh)
 */
export const listAdminUsers = async ({
  page = 1,
  limit = 15,
  search = '',
  cefrLevel = '',
  status = ''
}) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 15));

  const conditions = [LEARNER_ROLE_FILTER];

  const trimmedSearch = String(search || '').trim();
  if (trimmedSearch) {
    const regex = new RegExp(escapeRegex(trimmedSearch), 'i');
    conditions.push({
      $or: [{ fullName: regex }, { email: regex }]
    });
  }

  if (cefrLevel) {
    if (cefrLevel === 'UNSET') {
      conditions.push({ $or: [{ cefrLevel: null }, { cefrLevel: { $exists: false } }] });
    } else {
      conditions.push({ cefrLevel });
    }
  }

  if (status === 'locked') {
    conditions.push({ isActive: false });
  } else if (status === 'active') {
    conditions.push({ isActive: { $ne: false } });
  }

  const filter = conditions.length > 1 ? { $and: conditions } : LEARNER_ROLE_FILTER;

  const [users, total, totalAllUsers, lockedAllUsers] = await Promise.all([
    User.find(filter)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),
    User.countDocuments(filter),
    User.countDocuments(LEARNER_ROLE_FILTER),
    User.countDocuments({ ...LEARNER_ROLE_FILTER, isActive: false })
  ]);

  const userIds = users.map((u) => u._id);

  const [sessionStats, vocabStats, xpLatest] =
    userIds.length > 0
      ? await Promise.all([
          ConversationSession.aggregate([
            { $match: { userId: { $in: userIds }, isDeleted: { $ne: true } } },
            {
              $group: {
                _id: '$userId',
                totalSessions: { $sum: 1 },
                completedSessions: {
                  $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                },
                lastSessionAt: { $max: '$startedAt' }
              }
            }
          ]),
          Vocabulary.aggregate([
            { $match: { userId: { $in: userIds } } },
            {
              $group: {
                _id: '$userId',
                totalVocab: { $sum: 1 },
                lastVocabReviewAt: { $max: '$lastReviewedAt' }
              }
            }
          ]),
          XPTransaction.aggregate([
            { $match: { userId: { $in: userIds } } },
            {
              $group: {
                _id: '$userId',
                lastXpAt: { $max: '$createdAt' }
              }
            }
          ])
        ])
      : [[], [], []];

  const sessionMap = new Map(sessionStats.map((s) => [String(s._id), s]));
  const vocabMap = new Map(vocabStats.map((v) => [String(v._id), v]));
  const xpMap = new Map(xpLatest.map((x) => [String(x._id), x]));

  const items = users.map((u) => {
    const uid = String(u._id);
    const sStat = sessionMap.get(uid);
    const vStat = vocabMap.get(uid);
    const xStat = xpMap.get(uid);

    const candidateDates = [
      sStat?.lastSessionAt,
      vStat?.lastVocabReviewAt,
      xStat?.lastXpAt,
      u.lastActiveDate
    ]
      .filter(Boolean)
      .map((d) => new Date(d).getTime())
      .filter((t) => !Number.isNaN(t));

    const lastLearningAt =
      candidateDates.length > 0 ? new Date(Math.max(...candidateDates)).toISOString() : null;

    return {
      ...u,
      role: u.role || 'user',
      isActive: u.isActive !== false,
      streakDays: getEffectiveStreakDays(u),
      stats: {
        totalSessions: sStat?.totalSessions || 0,
        completedSessions: sStat?.completedSessions || 0,
        totalVocab: vStat?.totalVocab || 0,
        lastLearningAt
      }
    };
  });

  return {
    items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit))
    },
    counts: {
      totalAllUsers,
      activeAllUsers: totalAllUsers - lockedAllUsers,
      lockedAllUsers
    }
  };
};

/**
 * 02. Chi tiết hồ sơ học tập người dùng (bao gồm hội thoại, hoạt động học tập & lịch sử khóa/mở khóa)
 */
export const getAdminUserDetail = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError('ID người dùng không hợp lệ.', 400, 'INVALID_USER_ID');
  }

  const userDoc = await User.findById(userId).select('-passwordHash').lean();
  if (!userDoc) {
    throw new AppError('Không tìm thấy người dùng.', 404, 'USER_NOT_FOUND');
  }
  if (userDoc.role === 'admin') {
    throw new AppError(
      'Không thao tác trên tài khoản quản trị viên trong danh sách học viên.',
      400,
      'ADMIN_ACCOUNT_RESTRICTED'
    );
  }

  const objectUserId = new mongoose.Types.ObjectId(userId);

  const [
    totalSessions,
    completedSessions,
    recentSessions,
    vocabAgg,
    speakingAgg,
    gameRecords,
    recentXpTx,
    recentVocabReviews,
    auditHistory
  ] = await Promise.all([
    ConversationSession.countDocuments({ userId: objectUserId, isDeleted: { $ne: true } }),
    ConversationSession.countDocuments({
      userId: objectUserId,
      isDeleted: { $ne: true },
      status: 'completed'
    }),
    ConversationSession.find({ userId: objectUserId, isDeleted: { $ne: true } })
      .populate('scenarioId', 'title cefrLevel category')
      .select('scenarioId scenarioSnapshot scenarioVersion cefrLevel status startedAt completedAt durationSeconds xpEarned feedback.overallScore')
      .sort({ startedAt: -1 })
      .limit(20)
      .lean(),
    Vocabulary.aggregate([
      { $match: { userId: objectUserId } },
      {
        $group: {
          _id: '$masteryStatus',
          count: { $sum: 1 }
        }
      }
    ]),
    SpeakingTimeLog.aggregate([
      { $match: { userId: objectUserId } },
      {
        $group: {
          _id: null,
          totalMinutes: { $sum: '$minutes' },
          totalSeconds: { $sum: '$durationSeconds' }
        }
      }
    ]),
    GameRecord.find({ userId: objectUserId }).sort({ lastPlayedAt: -1 }).lean(),
    XPTransaction.find({ userId: objectUserId })
      .sort({ createdAt: -1 })
      .limit(25)
      .lean(),
    Vocabulary.find({ userId: objectUserId, lastReviewedAt: { $ne: null } })
      .select('word meaning masteryStatus lastReviewAccuracy lastReviewedAt')
      .sort({ lastReviewedAt: -1 })
      .limit(15)
      .lean(),
    AdminAuditLog.find({ targetType: 'User', targetId: String(userId) })
      .sort({ createdAt: -1 })
      .limit(15)
      .lean()
  ]);

  const vocabCounts = { new: 0, learning: 0, mastered: 0 };
  for (const v of vocabAgg) {
    if (vocabCounts[v._id] !== undefined) vocabCounts[v._id] = v.count;
  }
  const totalVocab = vocabCounts.new + vocabCounts.learning + vocabCounts.mastered;

  // Xây dựng dòng thời gian hoạt động học tập tổng hợp
  const activityEvents = [];

  for (const s of recentSessions) {
    const title = s.scenarioSnapshot?.title || s.scenarioId?.title || 'Hội thoại AI';
    activityEvents.push({
      id: `session-${s._id}`,
      type: 'conversation',
      title:
        s.status === 'completed'
          ? `Hoàn thành hội thoại: ${title}`
          : `Bắt đầu hội thoại: ${title}`,
      detail:
        s.feedback?.overallScore != null
          ? `Điểm: ${Math.round(s.feedback.overallScore)}/100 • +${s.xpEarned || 0} XP`
          : `Trạng thái: ${s.status}`,
      timestamp: s.completedAt || s.startedAt
    });
  }

  for (const tx of recentXpTx) {
    activityEvents.push({
      id: `xp-${tx._id}`,
      type: 'xp',
      title: tx.reason || 'Nhận XP học tập',
      detail: `+${tx.amount} XP (${tx.transactionType})`,
      timestamp: tx.createdAt
    });
  }

  for (const v of recentVocabReviews) {
    activityEvents.push({
      id: `vocab-${v._id}-${new Date(v.lastReviewedAt).getTime()}`,
      type: 'vocabulary',
      title: `Ôn tập từ vựng: ${v.word}`,
      detail: `${v.meaning || ''} • Trạng thái: ${v.masteryStatus}${
        v.lastReviewAccuracy != null ? ` (${v.lastReviewAccuracy}%)` : ''
      }`,
      timestamp: v.lastReviewedAt
    });
  }

  for (const g of gameRecords) {
    if (!g.lastPlayedAt) continue;
    activityEvents.push({
      id: `game-${g._id}`,
      type: 'game',
      title: `Chơi trò chơi: ${g.gameType}`,
      detail: `Điểm cao nhất: ${g.bestScore} • Tổng ${g.gamesPlayed} lượt`,
      timestamp: g.lastPlayedAt
    });
  }

  activityEvents.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  const lastLearningAt =
    activityEvents[0]?.timestamp ||
    (userDoc.lastActiveDate ? new Date(userDoc.lastActiveDate).toISOString() : null);

  return {
    user: {
      ...userDoc,
      role: userDoc.role || 'user',
      isActive: userDoc.isActive !== false,
      streakDays: getEffectiveStreakDays(userDoc)
    },
    learningStats: {
      totalSessions,
      completedSessions,
      completionRate:
        totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 1000) / 10 : 0,
      totalVocab,
      vocabCounts,
      totalSpeakingMinutes: Math.round(speakingAgg[0]?.totalMinutes || 0),
      totalGamesPlayed: gameRecords.reduce((acc, g) => acc + (g.gamesPlayed || 0), 0),
      lastLearningAt
    },
    recentSessions: recentSessions.map((s) => ({
      _id: s._id,
      scenarioTitle: s.scenarioSnapshot?.title || s.scenarioId?.title || 'Tình huống đã xóa/tùy chỉnh',
      scenarioCefr: s.scenarioSnapshot?.cefrLevel || s.scenarioId?.cefrLevel || s.cefrLevel,
      scenarioCategory: s.scenarioSnapshot?.category || s.scenarioId?.category || '',
      scenarioVersion: s.scenarioVersion || s.scenarioSnapshot?.version || 1,
      cefrLevel: s.cefrLevel,
      status: s.status,
      startedAt: s.startedAt,
      completedAt: s.completedAt,
      durationSeconds: s.durationSeconds || 0,
      xpEarned: s.xpEarned || 0,
      overallScore: s.feedback?.overallScore ?? null
    })),
    gameRecords,
    activityTimeline: activityEvents.slice(0, 35),
    auditHistory
  };
};

/**
 * 02. Khóa hoặc mở khóa tài khoản người dùng (bảo toàn dữ liệu học tập, ghi Audit Log)
 */
export const updateAdminUserStatus = async ({
  targetUserId,
  isActive,
  lockReason = '',
  actor,
  req
}) => {
  if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
    throw new AppError('ID người dùng không hợp lệ.', 400, 'INVALID_USER_ID');
  }
  if (typeof isActive !== 'boolean') {
    throw new AppError('Trạng thái isActive phải là boolean.', 400, 'INVALID_STATUS');
  }
  if (String(targetUserId) === String(actor._id)) {
    throw new AppError(
      'Không thể tự khóa tài khoản quản trị viên đang đăng nhập.',
      400,
      'CANNOT_LOCK_SELF'
    );
  }

  const targetUser = await User.findById(targetUserId);
  if (!targetUser) {
    throw new AppError('Không tìm thấy người dùng.', 404, 'USER_NOT_FOUND');
  }
  if (targetUser.role === 'admin') {
    throw new AppError(
      'Không thao tác trên tài khoản quản trị viên trong danh sách học viên.',
      400,
      'ADMIN_ACCOUNT_RESTRICTED'
    );
  }

  const currentIsActive = targetUser.isActive !== false;
  if (currentIsActive === isActive) {
    return targetUser.toPublicJSON();
  }

  const trimmedReason = String(lockReason || '').trim().slice(0, 500);
  const before = {
    isActive: currentIsActive,
    lockedAt: targetUser.lockedAt,
    lockReason: targetUser.lockReason || ''
  };

  targetUser.isActive = isActive;
  if (!isActive) {
    targetUser.lockedAt = new Date();
    targetUser.lockReason = trimmedReason || 'Vi phạm quy định hoặc bị tạm khóa bởi quản trị viên.';
    targetUser.lockedBy = actor._id;
  } else {
    targetUser.lockedAt = null;
    targetUser.lockReason = '';
    targetUser.lockedBy = null;
  }

  await targetUser.save();

  const after = {
    isActive: targetUser.isActive,
    lockedAt: targetUser.lockedAt,
    lockReason: targetUser.lockReason
  };

  await recordAdminAction({
    actor,
    req,
    action: isActive ? 'USER_UNLOCKED' : 'USER_LOCKED',
    targetType: 'User',
    targetId: targetUser._id,
    targetLabel: `${targetUser.fullName} (${targetUser.email})`,
    summary: isActive
      ? `Mở khóa tài khoản ${targetUser.email}`
      : `Khóa tài khoản ${targetUser.email}${targetUser.lockReason ? ` — Lý do: ${targetUser.lockReason}` : ''}`,
    before,
    after
  });

  return targetUser.toPublicJSON();
};
