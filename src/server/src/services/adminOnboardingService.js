import { User } from '../models/User.js';
import { AppError } from '../middlewares/errorHandler.js';
import { recordAdminAction } from './adminAuditService.js';
import {
  getOrCreateSurveyConfig,
  TOPIC_LABELS_VI,
  SKILL_LABELS_VI,
  SELF_LEVEL_LABELS_VI
} from './onboardingSurveyService.js';

/**
 * 04. Lấy cấu hình 5 câu hỏi khảo sát Onboarding cho Admin
 */
export const getAdminOnboardingConfig = async () => {
  const config = await getOrCreateSurveyConfig();
  return { config: config.toObject() };
};

/**
 * 04. Cập nhật cấu hình câu hỏi & lựa chọn khảo sát Onboarding
 */
export const updateAdminOnboardingConfig = async ({ payload, actor, req }) => {
  const config = await getOrCreateSurveyConfig();
  const rawQuestions = payload?.questions;

  if (!Array.isArray(rawQuestions) || rawQuestions.length === 0) {
    throw new AppError('Danh sách câu hỏi khảo sát không hợp lệ.', 400, 'VALIDATION_ERROR');
  }

  const normalizedQuestions = rawQuestions.map((q, idx) => {
    const title = String(q?.title || '').trim();
    const key = String(q?.key || `question_${idx + 1}`).trim();
    if (!title) {
      throw new AppError(`Tiêu đề câu hỏi #${idx + 1} không được để trống.`, 400, 'VALIDATION_ERROR');
    }

    const selectionMode = q?.selectionMode === 'multi' ? 'multi' : 'single';
    const minSelect = Math.max(1, Number(q?.minSelect || 1));
    const maxSelect = selectionMode === 'single' ? 1 : Math.max(minSelect, Number(q?.maxSelect || 2));

    const options = Array.isArray(q?.options)
      ? q.options
          .map((opt, optIdx) => {
            const id = String(opt?.id || `opt_${optIdx + 1}`).trim();
            const label = String(opt?.label || '').trim();
            if (!id || !label) return null;
            return {
              id,
              label,
              description: String(opt?.description || '').trim(),
              badge: String(opt?.badge || '').trim(),
              icon: String(opt?.icon || '').trim(),
              isActive: opt?.isActive !== false,
              meta: opt?.meta && typeof opt.meta === 'object' ? opt.meta : {}
            };
          })
          .filter(Boolean)
      : [];

    if (options.filter((o) => o.isActive).length === 0) {
      throw new AppError(
        `Câu hỏi "${title}" phải có ít nhất 1 lựa chọn đang bật.`,
        400,
        'VALIDATION_ERROR'
      );
    }

    return {
      key,
      step: idx + 1,
      title,
      subtitle: String(q?.subtitle || '').trim(),
      selectionMode,
      minSelect,
      maxSelect,
      isActive: q?.isActive !== false,
      options
    };
  });

  const before = {
    version: config.version,
    questionCount: config.questions?.length || 0
  };

  config.questions = normalizedQuestions;
  config.version = (config.version || 1) + 1;
  config.updatedBy = actor?._id || null;
  await config.save();

  const after = {
    version: config.version,
    questionCount: config.questions.length
  };

  await recordAdminAction({
    actor,
    req,
    action: 'ONBOARDING_SURVEY_UPDATED',
    targetType: 'OnboardingSurveyConfig',
    targetId: config._id,
    targetLabel: `Khảo sát Onboarding (v${config.version})`,
    summary: `Cập nhật bộ câu hỏi Khảo sát Onboarding lên phiên bản v${config.version}`,
    before,
    after
  });

  return { config: config.toObject() };
};

/**
 * 04. Thống kê nhu cầu & câu trả lời khảo sát của Học viên
 */
export const getAdminOnboardingAnalytics = async () => {
  const [config, learners] = await Promise.all([
    getOrCreateSurveyConfig(),
    User.find({ role: { $ne: 'admin' } })
      .select('fullName email learningGoal cefrLevel onboardingProfile createdAt')
      .sort({ 'onboardingProfile.completedAt': -1, createdAt: -1 })
      .lean()
  ]);

  const totalLearners = learners.length;
  const surveyedLearners = learners.filter((u) => u.onboardingProfile?.completed);
  const surveyedCount = surveyedLearners.length;

  const goalCounts = new Map();
  const skillCounts = new Map();
  const topicCounts = new Map();
  const levelCounts = new Map();
  const timeCounts = new Map();

  for (const u of surveyedLearners) {
    const p = u.onboardingProfile || {};
    const goal = u.learningGoal || 'Daily Life';
    goalCounts.set(goal, (goalCounts.get(goal) || 0) + 1);

    for (const sk of p.focusSkills || []) {
      skillCounts.set(sk, (skillCounts.get(sk) || 0) + 1);
    }
    for (const tp of p.favoriteTopics || []) {
      topicCounts.set(tp, (topicCounts.get(tp) || 0) + 1);
    }
    if (p.selfAssessedLevel) {
      levelCounts.set(p.selfAssessedLevel, (levelCounts.get(p.selfAssessedLevel) || 0) + 1);
    }
    const mins = String(p.dailyGoalMinutes || 15);
    timeCounts.set(mins, (timeCounts.get(mins) || 0) + 1);
  }

  const qMap = new Map((config.questions || []).map((q) => [q.key, q]));
  const toDistribution = (questionKey, countsMap, fallbackLabels = {}) => {
    const q = qMap.get(questionKey);
    const knownOptions = q?.options || [];
    const seenKeys = new Set();
    const rows = [];

    for (const opt of knownOptions) {
      seenKeys.add(opt.id);
      const count = countsMap.get(opt.id) || 0;
      rows.push({
        id: opt.id,
        label: opt.label,
        icon: opt.icon || '',
        count,
        percentage: surveyedCount > 0 ? Math.round((count / surveyedCount) * 1000) / 10 : 0
      });
    }

    for (const [id, count] of countsMap.entries()) {
      if (seenKeys.has(id)) continue;
      rows.push({
        id,
        label: fallbackLabels[id] || id,
        icon: '',
        count,
        percentage: surveyedCount > 0 ? Math.round((count / surveyedCount) * 1000) / 10 : 0
      });
    }

    return rows.sort((a, b) => b.count - a.count);
  };

  return {
    summary: {
      totalLearners,
      surveyedCount,
      completionRate: totalLearners > 0 ? Math.round((surveyedCount / totalLearners) * 1000) / 10 : 0,
      surveyVersion: config.version || 1
    },
    distributions: {
      learningGoals: toDistribution('learningGoal', goalCounts),
      focusSkills: toDistribution('focusSkills', skillCounts, SKILL_LABELS_VI),
      favoriteTopics: toDistribution('favoriteTopics', topicCounts, TOPIC_LABELS_VI),
      selfAssessedLevels: toDistribution('selfAssessedLevel', levelCounts, SELF_LEVEL_LABELS_VI),
      dailyGoalMinutes: toDistribution('dailyGoalMinutes', timeCounts)
    },
    recentResponses: surveyedLearners.slice(0, 15).map((u) => ({
      _id: u._id,
      fullName: u.fullName,
      email: u.email,
      learningGoal: u.learningGoal,
      startingDifficulty: u.cefrLevel || 'A2',
      focusSkills: (u.onboardingProfile?.focusSkills || []).map(
        (s) => SKILL_LABELS_VI[s] || s
      ),
      favoriteTopics: (u.onboardingProfile?.favoriteTopics || []).map(
        (t) => TOPIC_LABELS_VI[t] || t
      ),
      selfAssessedLevel:
        SELF_LEVEL_LABELS_VI[u.onboardingProfile?.selfAssessedLevel] ||
        u.onboardingProfile?.selfAssessedLevel ||
        '',
      dailyGoalMinutes: u.onboardingProfile?.dailyGoalMinutes || 15,
      completedAt: u.onboardingProfile?.completedAt || u.createdAt
    }))
  };
};
