import SpeakingTimeLog from '../models/SpeakingTimeLog.js';
import User from '../models/User.js';

/**
 * Tính số phút học từ phiên (mỗi tin nhắn ~ 2 phút, tối thiểu 5 phút nếu có phiên)
 */
export const calculateSessionMinutes = (session) => {
  if (!session) return 0;
  const msgCount = session.messages?.length || 1;
  const durationSec = session.durationSeconds || 0;
  if (durationSec > 0) {
    return Math.max(3, Math.round(durationSec / 60));
  }
  return Math.max(5, msgCount * 2);
};

/**
 * Định dạng ngày YYYY-MM-DD theo múi giờ Việt Nam (GMT+7)
 */
export const getVietnamDateString = (dateInput = new Date()) => {
  const d = new Date(dateInput);
  const vnTime = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  return vnTime.toISOString().split('T')[0];
};

/**
 * Đồng bộ thời gian luyện nói của một phiên vào SpeakingTimeLog
 * Idempotent: Nếu đã có log cho sessionId thì cập nhật số phút (chỉ tăng, không giảm)
 */
export const syncSpeakingTimeForSession = async (session) => {
  if (!session || !session.userId) return null;
  const sessionMins = calculateSessionMinutes(session);
  const targetDate = session.completedAt || session.updatedAt || session.startedAt || session.createdAt || new Date();
  const dateString = getVietnamDateString(targetDate);

  let log = null;
  if (session._id) {
    log = await SpeakingTimeLog.findOne({ sessionId: session._id });
  }

  if (log) {
    if (sessionMins > log.minutes) {
      log.minutes = sessionMins;
      log.durationSeconds = Math.max(log.durationSeconds || 0, session.durationSeconds || 0);
      await log.save();
    }
  } else {
    log = await SpeakingTimeLog.create({
      userId: session.userId,
      sessionId: session._id || null,
      scenarioId: session.scenarioId?._id || session.scenarioId || null,
      scenarioTitle: session.scenarioId?.title || '',
      date: targetDate,
      dateString,
      minutes: sessionMins,
      durationSeconds: session.durationSeconds || sessionMins * 60
    });
  }

  return log;
};

/**
 * Lấy thống kê thời gian luyện nói tuần này theo múi giờ địa phương
 * Luôn tính từ SpeakingTimeLog để bảo toàn 100% thời gian học ngay cả khi xóa phiên hội thoại
 */
export const getWeeklySpeakingStats = async (userId, startOfMonday, endOfSunday) => {
  const weeklyLogs = await SpeakingTimeLog.find({
    userId,
    date: { $gte: startOfMonday, $lte: endOfSunday }
  });

  const dayLabels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const dailyMinutes = [0, 0, 0, 0, 0, 0, 0];

  weeklyLogs.forEach((log) => {
    const d = new Date(log.date);
    const dayOfWeek = d.getDay(); // 0 (CN) -> 6 (T7)
    const idx = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    dailyMinutes[idx] += log.minutes || 0;
  });

  const now = new Date();
  const currentDay = now.getDay();
  const todayIndex = currentDay === 0 ? 6 : currentDay - 1;

  const weeklyActivity = dayLabels.map((label, idx) => ({
    label,
    minutes: dailyMinutes[idx],
    hasActivity: dailyMinutes[idx] > 0,
    isToday: idx === todayIndex
  }));

  const totalWeeklyMinutes = dailyMinutes.reduce((sum, m) => sum + m, 0);

  return {
    dailyMinutes,
    weeklyActivity,
    totalWeeklyMinutes
  };
};
