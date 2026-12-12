import { AIUsageLog } from '../models/AIUsageLog.js';
import { toVietnamDateString } from '../utils/streakUtils.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const VIETNAM_TZ = 'Asia/Ho_Chi_Minh';
const RANGE_DAYS_MAP = {
  '7d': 7,
  '30d': 30,
  '90d': 90
};

const FEATURE_LABELS = {
  conversation_opening: 'Mở đầu hội thoại AI',
  conversation_turn: 'Phản hồi lượt hội thoại',
  conversation_hint: 'Gợi ý hội thoại (Hint)',
  session_feedback: 'Chấm điểm & Tổng kết phiên',
  vocab_sentence_eval: 'Chấm điểm đặt câu từ vựng',
  admin_ai_preview: 'Admin AI Preview (Sandbox)',
  unknown: 'Khác'
};

const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const addDaysToVnDateString = (dateStr, offsetDays) => {
  const anchor = new Date(`${dateStr}T12:00:00.000+07:00`);
  return toVietnamDateString(new Date(anchor.getTime() + offsetDays * DAY_MS));
};

const getVnDateBounds = (dateStr) => ({
  start: new Date(`${dateStr}T00:00:00.000+07:00`),
  end: new Date(`${dateStr}T23:59:59.999+07:00`)
});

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

const summarizeLogsPeriod = (logs = []) => {
  const totalCalls = logs.length;
  let successCalls = 0;
  let errorCalls = 0;
  let totalLatency = 0;
  let maxLatencyMs = 0;
  let totalTokens = 0;
  let promptTokens = 0;
  let completionTokens = 0;
  const latencies = [];

  for (const log of logs) {
    if (log.status === 'error') {
      errorCalls += 1;
    } else {
      successCalls += 1;
    }
    const lat = Number(log.latencyMs || 0);
    totalLatency += lat;
    if (lat > maxLatencyMs) maxLatencyMs = lat;
    latencies.push(lat);

    promptTokens += Number(log.promptTokens || 0);
    completionTokens += Number(log.completionTokens || 0);
    totalTokens += Number(log.totalTokens || 0);
  }

  latencies.sort((a, b) => a - b);
  const p95Index = latencies.length > 0 ? Math.min(latencies.length - 1, Math.floor(latencies.length * 0.95)) : 0;

  return {
    totalCalls,
    successCalls,
    errorCalls,
    errorRate: totalCalls > 0 ? Math.round((errorCalls / totalCalls) * 1000) / 10 : 0,
    avgLatencyMs: totalCalls > 0 ? Math.round(totalLatency / totalCalls) : 0,
    p95LatencyMs: latencies.length > 0 ? Math.round(latencies[p95Index]) : 0,
    maxLatencyMs: Math.round(maxLatencyMs),
    totalTokens,
    promptTokens,
    completionTokens
  };
};

/**
 * 05. Thống kê tổng quan Giám sát hệ thống AI (7d / 30d / 90d + so sánh kỳ trước)
 */
export const getAdminAiMonitorOverview = async (rangeKey = '30d') => {
  const range = RANGE_DAYS_MAP[rangeKey] ? rangeKey : '30d';
  const days = RANGE_DAYS_MAP[range];
  const todayStr = toVietnamDateString(new Date());

  const currentStartStr = addDaysToVnDateString(todayStr, -(days - 1));
  const previousEndStr = addDaysToVnDateString(currentStartStr, -1);
  const previousStartStr = addDaysToVnDateString(currentStartStr, -days);

  const currentDates = [];
  for (let i = 0; i < days; i += 1) {
    currentDates.push(addDaysToVnDateString(currentStartStr, i));
  }

  const currentStart = getVnDateBounds(currentStartStr).start;
  const currentEnd = getVnDateBounds(todayStr).end;
  const previousStart = getVnDateBounds(previousStartStr).start;
  const previousEnd = getVnDateBounds(previousEndStr).end;

  const [currentLogs, previousLogs] = await Promise.all([
    AIUsageLog.find({ createdAt: { $gte: currentStart, $lte: currentEnd } })
      .select('feature model status latencyMs promptTokens completionTokens totalTokens errorCode errorMessage createdAt')
      .lean(),
    AIUsageLog.find({ createdAt: { $gte: previousStart, $lte: previousEnd } })
      .select('status latencyMs promptTokens completionTokens totalTokens')
      .lean()
  ]);

  const currSummary = summarizeLogsPeriod(currentLogs);
  const prevSummary = summarizeLogsPeriod(previousLogs);

  // Nhóm theo Feature, Model, Lỗi & Ngày
  const featureMap = new Map();
  const modelMap = new Map();
  const errorMap = new Map();
  const dailyMap = new Map(
    currentDates.map((d) => [
      d,
      { totalCalls: 0, successCalls: 0, errorCalls: 0, latencySum: 0 }
    ])
  );

  for (const log of currentLogs) {
    const feat = log.feature || 'unknown';
    if (!featureMap.has(feat)) {
      featureMap.set(feat, {
        feature: feat,
        label: FEATURE_LABELS[feat] || feat,
        totalCalls: 0,
        errorCalls: 0,
        latencySum: 0,
        totalTokens: 0
      });
    }
    const fRow = featureMap.get(feat);
    fRow.totalCalls += 1;
    if (log.status === 'error') fRow.errorCalls += 1;
    fRow.latencySum += Number(log.latencyMs || 0);
    fRow.totalTokens += Number(log.totalTokens || 0);

    const modelName = log.model || 'unknown';
    if (!modelMap.has(modelName)) {
      modelMap.set(modelName, {
        model: modelName,
        totalCalls: 0,
        errorCalls: 0,
        latencySum: 0,
        totalTokens: 0
      });
    }
    const mRow = modelMap.get(modelName);
    mRow.totalCalls += 1;
    if (log.status === 'error') mRow.errorCalls += 1;
    mRow.latencySum += Number(log.latencyMs || 0);
    mRow.totalTokens += Number(log.totalTokens || 0);

    if (log.status === 'error') {
      const code = log.errorCode || 'UNKNOWN_ERROR';
      if (!errorMap.has(code)) {
        errorMap.set(code, {
          errorCode: code,
          count: 0,
          latestMessage: log.errorMessage || '',
          latestAt: log.createdAt
        });
      }
      const eRow = errorMap.get(code);
      eRow.count += 1;
      if (new Date(log.createdAt) > new Date(eRow.latestAt)) {
        eRow.latestMessage = log.errorMessage || eRow.latestMessage;
        eRow.latestAt = log.createdAt;
      }
    }

    const dStr = toVietnamDateString(log.createdAt);
    if (dStr && dailyMap.has(dStr)) {
      const dRow = dailyMap.get(dStr);
      dRow.totalCalls += 1;
      if (log.status === 'error') dRow.errorCalls += 1;
      else dRow.successCalls += 1;
      dRow.latencySum += Number(log.latencyMs || 0);
    }
  }

  const byFeature = Array.from(featureMap.values())
    .map((f) => ({
      feature: f.feature,
      label: f.label,
      totalCalls: f.totalCalls,
      errorCalls: f.errorCalls,
      errorRate: f.totalCalls > 0 ? Math.round((f.errorCalls / f.totalCalls) * 1000) / 10 : 0,
      avgLatencyMs: f.totalCalls > 0 ? Math.round(f.latencySum / f.totalCalls) : 0,
      totalTokens: f.totalTokens
    }))
    .sort((a, b) => b.totalCalls - a.totalCalls);

  const byModel = Array.from(modelMap.values())
    .map((m) => ({
      model: m.model,
      totalCalls: m.totalCalls,
      errorCalls: m.errorCalls,
      errorRate: m.totalCalls > 0 ? Math.round((m.errorCalls / m.totalCalls) * 1000) / 10 : 0,
      avgLatencyMs: m.totalCalls > 0 ? Math.round(m.latencySum / m.totalCalls) : 0,
      totalTokens: m.totalTokens
    }))
    .sort((a, b) => b.totalCalls - a.totalCalls);

  const topErrors = Array.from(errorMap.values()).sort((a, b) => b.count - a.count);

  const dailySeries = currentDates.map((dateStr) => {
    const dRow = dailyMap.get(dateStr) || { totalCalls: 0, successCalls: 0, errorCalls: 0, latencySum: 0 };
    const [, mm, dd] = dateStr.split('-');
    return {
      date: dateStr,
      label: `${dd}/${mm}`,
      totalCalls: dRow.totalCalls,
      successCalls: dRow.successCalls,
      errorCalls: dRow.errorCalls,
      avgLatencyMs: dRow.totalCalls > 0 ? Math.round(dRow.latencySum / dRow.totalCalls) : 0
    };
  });

  return {
    range,
    days,
    timezone: VIETNAM_TZ,
    kpis: {
      totalCalls: buildComparisonMetric(currSummary.totalCalls, prevSummary.totalCalls),
      successCalls: buildComparisonMetric(currSummary.successCalls, prevSummary.successCalls),
      errorCalls: buildComparisonMetric(currSummary.errorCalls, prevSummary.errorCalls),
      errorRate: buildComparisonMetric(currSummary.errorRate, prevSummary.errorRate),
      avgLatencyMs: buildComparisonMetric(currSummary.avgLatencyMs, prevSummary.avgLatencyMs),
      p95LatencyMs: currSummary.p95LatencyMs,
      maxLatencyMs: currSummary.maxLatencyMs,
      totalTokens: buildComparisonMetric(currSummary.totalTokens, prevSummary.totalTokens),
      promptTokens: currSummary.promptTokens,
      completionTokens: currSummary.completionTokens
    },
    byFeature,
    byModel,
    topErrors,
    dailySeries
  };
};

/**
 * 05. Nhật ký gọi Gemini API chi tiết có lọc & phân trang
 */
export const listAdminAiUsageLogs = async ({
  page = 1,
  limit = 20,
  status = '',
  feature = '',
  model = '',
  search = ''
}) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));

  const filter = {};
  if (status === 'success' || status === 'error') filter.status = status;
  if (feature) filter.feature = String(feature).trim();
  if (model) filter.model = String(model).trim();

  const trimmedSearch = String(search || '').trim();
  if (trimmedSearch) {
    const regex = new RegExp(escapeRegex(trimmedSearch), 'i');
    filter.$or = [
      { model: regex },
      { feature: regex },
      { errorCode: regex },
      { errorMessage: regex }
    ];
  }

  const [items, total, distinctFeatures, distinctModels] = await Promise.all([
    AIUsageLog.find(filter)
      .populate('userId', 'fullName email')
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),
    AIUsageLog.countDocuments(filter),
    AIUsageLog.distinct('feature'),
    AIUsageLog.distinct('model')
  ]);

  return {
    items: items.map((item) => ({
      ...item,
      featureLabel: FEATURE_LABELS[item.feature] || item.feature
    })),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit))
    },
    facets: {
      features: distinctFeatures.filter(Boolean).sort().map((f) => ({
        value: f,
        label: FEATURE_LABELS[f] || f
      })),
      models: distinctModels.filter(Boolean).sort()
    }
  };
};
