import SpeakingTimeLog from '../models/SpeakingTimeLog.js';
import ConversationSession from '../models/ConversationSession.js';

/**
 * Định dạng ngày YYYY-MM-DD theo múi giờ Việt Nam (GMT+7)
 */
export const getVietnamDateString = (dateInput = new Date()) => {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) {
    const nowVn = new Date(Date.now() + 7 * 60 * 60 * 1000);
    return nowVn.toISOString().split('T')[0];
  }
  const vnTime = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  return vnTime.toISOString().split('T')[0];
};

const addDaysToDateString = (dateStr, days) => {
  const [y, m, d] = String(dateStr).split('-').map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
  utcDate.setUTCDate(utcDate.getUTCDate() + days);
  return utcDate.toISOString().split('T')[0];
};

const getMondayStringForDate = (dateStr) => {
  const [y, m, d] = String(dateStr).split('-').map(Number);
  if (!y || !m || !d) return null;
  const utcDate = new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
  if (Number.isNaN(utcDate.getTime())) return null;
  const utcDay = utcDate.getUTCDay();
  const diffToMonday = utcDay === 0 ? -6 : 1 - utcDay;
  utcDate.setUTCDate(utcDate.getUTCDate() + diffToMonday);
  return utcDate.toISOString().split('T')[0];
};

/**
 * Tính khoảng Thứ 2 -> Chủ Nhật theo giờ Việt Nam (GMT+7) cho tuần bất kỳ (không vượt quá tuần hiện tại)
 */
export const getWeekRangeBounds = (weekStartInput = null) => {
  const todayDateString = getVietnamDateString(new Date());
  const currentMondayStr = getMondayStringForDate(todayDateString);

  let requestedMondayStr = currentMondayStr;
  if (weekStartInput) {
    const cleanStr = String(weekStartInput).trim().slice(0, 10);
    const parsedMonday = getMondayStringForDate(cleanStr);
    if (parsedMonday) {
      requestedMondayStr = parsedMonday;
    }
  }

  // Không cho phép chọn tuần tương lai
  const effectiveMondayStr =
    requestedMondayStr > currentMondayStr ? currentMondayStr : requestedMondayStr;
  const effectiveSundayStr = addDaysToDateString(effectiveMondayStr, 6);

  const startOfMonday = new Date(`${effectiveMondayStr}T00:00:00.000+07:00`);
  const endOfSunday = new Date(`${effectiveSundayStr}T23:59:59.999+07:00`);
  const weekDateStrings = Array.from({ length: 7 }, (_, i) =>
    addDaysToDateString(effectiveMondayStr, i)
  );

  return {
    mondayDateString: effectiveMondayStr,
    sundayDateString: effectiveSundayStr,
    startOfMonday,
    endOfSunday,
    weekDateStrings,
    isCurrentWeek: effectiveMondayStr === currentMondayStr,
    todayDateString
  };
};

/**
 * Ước lượng thời gian tương tác thực tế từ từng cặp tin nhắn cho các phiên cũ
 * (Loại bỏ hoàn toàn khoảng thời gian treo máy / bỏ dở giữa chừng > 180 giây)
 */
export const estimateActiveSecondsFromMessages = (session) => {
  const dailySecondsMap = {};
  if (!session) return { totalSeconds: 0, dailySecondsMap };

  const rawMsgs = Array.isArray(session.messages) ? session.messages : [];
  const sortedMsgs = [...rawMsgs].sort(
    (a, b) =>
      new Date(a?.createdAt || session.startedAt || 0).getTime() -
      new Date(b?.createdAt || session.startedAt || 0).getTime()
  );

  const hasUserMessages = sortedMsgs.some((m) => m?.sender === 'user');
  if (hasUserMessages) {
    let prevTs = null;
    sortedMsgs.forEach((msg, idx) => {
      const ts = new Date(msg?.createdAt || session.startedAt || Date.now()).getTime();
      const dateStr = getVietnamDateString(ts);
      const audioSec = Math.min(Math.round(Number(msg?.audioDuration) || 0), 180);

      if (idx === 0) {
        if (msg?.sender === 'user') {
          dailySecondsMap[dateStr] = (dailySecondsMap[dateStr] || 0) + Math.max(audioSec, 20);
        }
        prevTs = ts;
        return;
      }

      const gapSec = prevTs !== null ? Math.round((ts - prevTs) / 1000) : 0;
      let turnSecs = 0;

      if (gapSec > 0 && gapSec <= 180) {
        turnSecs = msg?.sender === 'user' ? Math.max(gapSec, audioSec, 12) : gapSec;
      } else {
        // Bỏ qua khoảng treo/nghỉ > 3 phút; chỉ tính thời gian thao tác của lượt nói đó
        turnSecs = msg?.sender === 'user' ? Math.max(audioSec, 20) : 5;
      }

      if (turnSecs > 0) {
        dailySecondsMap[dateStr] = (dailySecondsMap[dateStr] || 0) + turnSecs;
      }
      prevTs = ts;
    });
  } else {
    // Nếu chưa có lượt nói nhưng người học đã học từ vựng / mẫu câu
    const viewedCount =
      session.stageResults?.vocabProgress?.viewedVocabWords?.length ||
      session.stageResults?.preparation?.viewedVocabWords?.length ||
      0;
    const learnedCount =
      session.stageResults?.patternProgress?.learnedPatterns?.length ||
      session.stageResults?.preparation?.learnedPatterns?.length ||
      0;
    const prepSecs = viewedCount * 10 + learnedCount * 15;
    if (prepSecs > 0) {
      const dateStr = getVietnamDateString(
        session.updatedAt || session.startedAt || session.createdAt || new Date()
      );
      dailySecondsMap[dateStr] = prepSecs;
    }
  }

  const totalSeconds = Object.values(dailySecondsMap).reduce((sum, s) => sum + s, 0);
  return { totalSeconds, dailySecondsMap };
};

/**
 * Cộng dồn một khoảng tương tác thực tế vào phiên (chống cộng trùng bằng batchId)
 */
export const recordSessionActiveTime = (
  session,
  { activeSecondsDelta = 0, batchId = null, dateString = null } = {}
) => {
  if (!session) return false;

  const delta = Math.round(Number(activeSecondsDelta) || 0);
  if (!Number.isFinite(delta) || delta <= 0) {
    return false;
  }

  if (!Array.isArray(session.recordedBatchIds)) {
    session.recordedBatchIds = [];
  }

  if (batchId && session.recordedBatchIds.includes(batchId)) {
    return false;
  }

  // Nếu phiên cũ từng lưu durationSeconds bị vọt do (now - startedAt), đưa về chuẩn thực tế trước khi cộng lô mới
  if (session.recordedBatchIds.length === 0) {
    const baseline = estimateActiveSecondsFromMessages(session);
    session.durationSeconds = baseline.totalSeconds;
    const nextDailyMap = new Map();
    Object.entries(baseline.dailySecondsMap).forEach(([k, v]) => {
      if (v > 0) nextDailyMap.set(k, v);
    });
    session.dailyActiveSeconds = nextDailyMap;
  }

  if (!(session.dailyActiveSeconds instanceof Map)) {
    const rawObj = session.dailyActiveSeconds || {};
    session.dailyActiveSeconds = new Map(
      Object.entries(rawObj instanceof Map ? Object.fromEntries(rawObj) : rawObj)
    );
  }

  const targetDateStr =
    dateString && /^\d{4}-\d{2}-\d{2}$/.test(String(dateString))
      ? String(dateString)
      : getVietnamDateString(new Date());

  if (batchId) {
    session.recordedBatchIds.push(batchId);
    if (session.recordedBatchIds.length > 500) {
      session.recordedBatchIds = session.recordedBatchIds.slice(-300);
    }
  }

  session.durationSeconds = Math.max(0, (session.durationSeconds || 0) + delta);
  const prevDaySecs = Number(session.dailyActiveSeconds.get(targetDateStr) || 0);
  session.dailyActiveSeconds.set(targetDateStr, prevDaySecs + delta);
  if (typeof session.markModified === 'function') {
    session.markModified('dailyActiveSeconds');
  }

  return true;
};

/**
 * Tính số phút học thực tế của phiên từ tổng giây tương tác
 */
export const calculateSessionMinutes = (session) => {
  if (!session) return 0;
  const hasRealBatches =
    Array.isArray(session.recordedBatchIds) && session.recordedBatchIds.length > 0;
  const totalSec = hasRealBatches
    ? Number(session.durationSeconds || 0)
    : estimateActiveSecondsFromMessages(session).totalSeconds;
  if (totalSec <= 0) return 0;
  return Math.max(1, Math.round(totalSec / 60));
};

/**
 * Đồng bộ thời gian luyện nói của một phiên vào SpeakingTimeLog theo từng ngày YYYY-MM-DD
 * Idempotent & Self-healing: Không cộng trùng khi gọi nhiều lần và tự làm sạch bản ghi cũ bị phình thời gian
 */
export const syncSpeakingTimeForSession = async (session) => {
  if (!session || !session.userId || !session._id) return null;

  const hasRealBatches =
    Array.isArray(session.recordedBatchIds) && session.recordedBatchIds.length > 0;

  let dailyEntries = [];

  if (hasRealBatches && session.dailyActiveSeconds) {
    const mapObj =
      session.dailyActiveSeconds instanceof Map
        ? Object.fromEntries(session.dailyActiveSeconds)
        : session.dailyActiveSeconds;
    dailyEntries = Object.entries(mapObj).filter(([, secs]) => Number(secs) > 0);
  } else {
    const baseline = estimateActiveSecondsFromMessages(session);
    dailyEntries = Object.entries(baseline.dailySecondsMap).filter(([, secs]) => secs > 0);

    // Tự làm sạch dữ liệu phiên cũ bị vọt do (now - startedAt) ngay tại DB nguồn
    if (session.durationSeconds !== baseline.totalSeconds) {
      session.durationSeconds = baseline.totalSeconds;
      await ConversationSession.updateOne(
        { _id: session._id, $or: [{ recordedBatchIds: { $exists: false } }, { recordedBatchIds: { $size: 0 } }] },
        {
          $set: {
            durationSeconds: baseline.totalSeconds,
            dailyActiveSeconds: baseline.dailySecondsMap
          }
        }
      ).catch(() => {});
    }
  }

  // Fallback nếu có batches nhưng dailyActiveSeconds trống
  if (dailyEntries.length === 0 && hasRealBatches && (session.durationSeconds || 0) > 0) {
    const fallbackDate = getVietnamDateString(
      session.completedAt || session.updatedAt || session.startedAt || new Date()
    );
    dailyEntries = [[fallbackDate, session.durationSeconds]];
  }

  const activeDateStrings = [];
  let lastLog = null;

  for (const [dateStr, rawSecs] of dailyEntries) {
    const secs = Math.max(0, Math.round(Number(rawSecs) || 0));
    if (secs <= 0) continue;

    activeDateStrings.push(dateStr);
    const mins = Math.max(1, Math.round(secs / 60));
    const logDate = new Date(`${dateStr}T12:00:00.000+07:00`);

    const existingLogs = await SpeakingTimeLog.find({
      userId: session.userId,
      sessionId: session._id,
      dateString: dateStr
    }).sort({ createdAt: 1 });

    if (existingLogs.length > 1) {
      const dupIds = existingLogs.slice(1).map((d) => d._id);
      await SpeakingTimeLog.deleteMany({ _id: { $in: dupIds } });
    }

    if (existingLogs.length > 0) {
      const targetLog = existingLogs[0];
      targetLog.minutes = mins;
      targetLog.durationSeconds = secs;
      targetLog.date = logDate;
      targetLog.scenarioId = session.scenarioId?._id || session.scenarioId || targetLog.scenarioId;
      targetLog.scenarioTitle = session.scenarioId?.title || targetLog.scenarioTitle;
      await targetLog.save();
      lastLog = targetLog;
    } else {
      lastLog = await SpeakingTimeLog.create({
        userId: session.userId,
        sessionId: session._id,
        scenarioId: session.scenarioId?._id || session.scenarioId || null,
        scenarioTitle: session.scenarioId?.title || '',
        date: logDate,
        dateString: dateStr,
        minutes: mins,
        durationSeconds: secs
      });
    }
  }

  // Xóa các log sai ngày / dư thừa cũ của phiên này (nếu có)
  await SpeakingTimeLog.deleteMany({
    userId: session.userId,
    sessionId: session._id,
    dateString: { $nin: activeDateStrings }
  });

  return lastLog;
};

/**
 * Lấy thống kê thời gian luyện nói cho 1 tuần (T2 -> CN) theo múi giờ Việt Nam
 */
export const getWeeklySpeakingStats = async (userId, startOfMonday, endOfSunday) => {
  const mondayStr = getVietnamDateString(startOfMonday);
  const weekDateStrings = Array.from({ length: 7 }, (_, i) => addDaysToDateString(mondayStr, i));
  const todayDateString = getVietnamDateString(new Date());

  const weeklyLogs = await SpeakingTimeLog.find({
    userId,
    $or: [
      { dateString: { $in: weekDateStrings } },
      { date: { $gte: startOfMonday, $lte: endOfSunday } }
    ]
  });

  const dayLabels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const dailySeconds = [0, 0, 0, 0, 0, 0, 0];

  weeklyLogs.forEach((log) => {
    const dateStr = log.dateString || getVietnamDateString(log.date);
    const idx = weekDateStrings.indexOf(dateStr);
    if (idx !== -1) {
      const secs =
        log.durationSeconds > 0 ? log.durationSeconds : Math.max(0, (log.minutes || 0) * 60);
      dailySeconds[idx] += secs;
    }
  });

  const dailyMinutes = dailySeconds.map((secs) => (secs > 0 ? Math.max(1, Math.round(secs / 60)) : 0));

  const weeklyActivity = dayLabels.map((label, idx) => ({
    label,
    dateString: weekDateStrings[idx],
    minutes: dailyMinutes[idx],
    hasActivity: dailyMinutes[idx] > 0,
    isToday: weekDateStrings[idx] === todayDateString
  }));

  const totalWeeklyMinutes = dailyMinutes.reduce((sum, m) => sum + m, 0);

  return {
    dailyMinutes,
    weeklyActivity,
    totalWeeklyMinutes
  };
};
