import mongoose from 'mongoose';
import { PlacementQuestion } from '../models/PlacementQuestion.js';
import { PlacementAttempt } from '../models/PlacementAttempt.js';
import { User } from '../models/User.js';
import { AppError } from '../middlewares/errorHandler.js';
import { recordAdminAction } from './adminAuditService.js';
import { getOrCreatePlacementConfig } from './placementService.js';

const VALID_PARTS = [1, 2, 3];
const VALID_CEFR = ['A1', 'A2', 'B1', 'B2', 'C1'];
const VALID_SKILLS = ['vocabulary', 'grammar', 'reading', 'listening', 'speaking'];
const VALID_TYPES = ['mcq', 'listening_mcq', 'speaking_prompt'];
const VALID_STATUSES = ['draft', 'published', 'archived'];

const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const defaultSkillForPart = (part) => {
  if (part === 2) return 'listening';
  if (part === 3) return 'speaking';
  return 'grammar';
};

const defaultTypeForPart = (part) => {
  if (part === 2) return 'listening_mcq';
  if (part === 3) return 'speaking_prompt';
  return 'mcq';
};

const normalizeOptions = (options = []) => {
  if (!Array.isArray(options)) return [];
  return options
    .map((opt, idx) => {
      const id = String(opt?.id || String.fromCharCode(65 + idx)).trim().toUpperCase();
      const text = String(opt?.text || '').trim();
      if (!id || !text) return null;
      return { id, text };
    })
    .filter(Boolean);
};

const buildQuestionAuditSnapshot = (q) => ({
  part: q.part,
  order: q.order,
  skill: q.skill,
  questionType: q.questionType,
  cefrLevel: q.cefrLevel,
  status: q.status || 'published',
  version: q.version || 1,
  questionText: q.questionText,
  correctOptionId: q.correctOptionId || ''
});

const areOptionsEqual = (a = [], b = []) => {
  if (a.length !== b.length) return false;
  return a.every((item, idx) => item.id === b[idx]?.id && item.text === b[idx]?.text);
};

/**
 * 04. Danh sách ngân hàng câu hỏi Placement Test
 */
export const listAdminPlacementQuestions = async ({
  page = 1,
  limit = 20,
  search = '',
  part = '',
  skill = '',
  cefrLevel = '',
  status = ''
}) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));

  const conditions = [];

  if (part && VALID_PARTS.includes(Number(part))) {
    conditions.push({ part: Number(part) });
  }
  if (skill && VALID_SKILLS.includes(skill)) {
    conditions.push({ skill });
  }
  if (cefrLevel && VALID_CEFR.includes(cefrLevel)) {
    conditions.push({ cefrLevel });
  }
  if (status && VALID_STATUSES.includes(status)) {
    if (status === 'published') {
      conditions.push({ $or: [{ status: 'published' }, { status: { $exists: false } }] });
    } else {
      conditions.push({ status });
    }
  }

  const trimmedSearch = String(search || '').trim();
  if (trimmedSearch) {
    const regex = new RegExp(escapeRegex(trimmedSearch), 'i');
    conditions.push({
      $or: [{ questionText: regex }, { audioText: regex }, { contextPrompt: regex }]
    });
  }

  const filter = conditions.length > 0 ? { $and: conditions } : {};

  const [questions, total, totalAll, publishedCount, draftCount, archivedCount, partAgg] =
    await Promise.all([
      PlacementQuestion.find(filter)
        .sort({ part: 1, order: 1, updatedAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit)
        .lean(),
      PlacementQuestion.countDocuments(filter),
      PlacementQuestion.countDocuments({}),
      PlacementQuestion.countDocuments({
        $or: [{ status: 'published' }, { status: { $exists: false } }]
      }),
      PlacementQuestion.countDocuments({ status: 'draft' }),
      PlacementQuestion.countDocuments({ status: 'archived' }),
      PlacementQuestion.aggregate([
        {
          $match: { $or: [{ status: 'published' }, { status: { $exists: false } }] }
        },
        {
          $group: {
            _id: '$part',
            count: { $sum: 1 }
          }
        }
      ])
    ]);

  const ids = questions.map((q) => q._id);
  const attemptsAgg =
    ids.length > 0
      ? await PlacementAttempt.aggregate([
          { $match: { questionIds: { $in: ids } } },
          { $unwind: '$questionIds' },
          { $match: { questionIds: { $in: ids } } },
          { $group: { _id: '$questionIds', count: { $sum: 1 } } }
        ])
      : [];
  const attemptsMap = new Map(attemptsAgg.map((a) => [String(a._id), a.count]));
  const partMap = new Map(partAgg.map((p) => [p._id, p.count]));

  const items = questions.map((q) => ({
    ...q,
    skill: q.skill || defaultSkillForPart(q.part),
    questionType: q.questionType || defaultTypeForPart(q.part),
    status: q.status || 'published',
    version: q.version || 1,
    attemptsCount: attemptsMap.get(String(q._id)) || 0
  }));

  return {
    items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit))
    },
    counts: {
      total: totalAll,
      published: publishedCount,
      draft: draftCount,
      archived: archivedCount,
      publishedByPart: {
        part1: partMap.get(1) || 0,
        part2: partMap.get(2) || 0,
        part3: partMap.get(3) || 0
      }
    }
  };
};

/**
 * 04. Chi tiết câu hỏi + lịch sử phiên bản
 */
export const getAdminPlacementQuestionDetail = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('ID câu hỏi không hợp lệ.', 400, 'INVALID_QUESTION_ID');
  }

  const question = await PlacementQuestion.findById(id).lean();
  if (!question) {
    throw new AppError('Không tìm thấy câu hỏi.', 404, 'QUESTION_NOT_FOUND');
  }

  const rootId = question.parentQuestionId || question._id;
  const [attemptsCount, versions] = await Promise.all([
    PlacementAttempt.countDocuments({ questionIds: question._id }),
    PlacementQuestion.find({
      $or: [{ _id: rootId }, { parentQuestionId: rootId }]
    })
      .select('version status cefrLevel part questionText createdAt updatedAt')
      .sort({ version: -1, createdAt: -1 })
      .lean()
  ]);

  return {
    question: {
      ...question,
      skill: question.skill || defaultSkillForPart(question.part),
      questionType: question.questionType || defaultTypeForPart(question.part),
      status: question.status || 'published',
      version: question.version || 1
    },
    attemptsCount,
    versions
  };
};

/**
 * 04. Tạo câu hỏi Placement Test mới
 */
export const createAdminPlacementQuestion = async ({ payload, actor, req }) => {
  const part = Number(payload?.part);
  if (!VALID_PARTS.includes(part)) {
    throw new AppError('Phần thi phải là 1, 2 hoặc 3.', 400, 'VALIDATION_ERROR');
  }

  const cefrLevel = VALID_CEFR.includes(payload?.cefrLevel) ? payload.cefrLevel : 'A2';
  const questionText = String(payload?.questionText || '').trim();
  if (!questionText) {
    throw new AppError('Nội dung câu hỏi không được để trống.', 400, 'VALIDATION_ERROR');
  }

  let options = [];
  let correctOptionId = '';
  if (part === 1 || part === 2) {
    options = normalizeOptions(payload?.options);
    if (options.length < 2) {
      throw new AppError('Câu hỏi trắc nghiệm/nghe hiểu phải có ít nhất 2 phương án.', 400, 'VALIDATION_ERROR');
    }
    correctOptionId = String(payload?.correctOptionId || '').trim().toUpperCase();
    if (!options.some((o) => o.id === correctOptionId)) {
      throw new AppError('Đáp án đúng phải trùng khớp với mã một phương án.', 400, 'VALIDATION_ERROR');
    }
  }

  const status = VALID_STATUSES.includes(payload?.status) ? payload.status : 'draft';
  const skill = VALID_SKILLS.includes(payload?.skill) ? payload.skill : defaultSkillForPart(part);
  const questionType = VALID_TYPES.includes(payload?.questionType)
    ? payload.questionType
    : defaultTypeForPart(part);

  let order = Number(payload?.order);
  if (!Number.isFinite(order) || order <= 0) {
    const count = await PlacementQuestion.countDocuments({});
    order = count + 1;
  }

  const created = await PlacementQuestion.create({
    part,
    order,
    cefrLevel,
    skill,
    questionType,
    questionText,
    audioText: String(payload?.audioText || '').trim(),
    options,
    correctOptionId,
    contextPrompt: String(payload?.contextPrompt || '').trim(),
    explanation: String(payload?.explanation || '').trim(),
    status,
    version: 1,
    publishedAt: status === 'published' ? new Date() : null,
    archivedAt: status === 'archived' ? new Date() : null,
    updatedBy: actor?._id || null
  });

  await recordAdminAction({
    actor,
    req,
    action: 'PLACEMENT_QUESTION_CREATED',
    targetType: 'PlacementQuestion',
    targetId: created._id,
    targetLabel: `Phần ${created.part} • ${created.cefrLevel} (v${created.version})`,
    summary: `Tạo câu hỏi kiểm tra đầu vào Phần ${created.part} [${created.cefrLevel} • ${created.status}]`,
    before: null,
    after: buildQuestionAuditSnapshot(created)
  });

  return created;
};

/**
 * 04. Cập nhật câu hỏi: nếu câu hỏi đã có lượt làm bài & thay đổi nội dung/đáp án -> tự động lưu trữ bản cũ và sinh version mới
 */
export const updateAdminPlacementQuestion = async ({ id, payload, actor, req }) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('ID câu hỏi không hợp lệ.', 400, 'INVALID_QUESTION_ID');
  }

  const existing = await PlacementQuestion.findById(id);
  if (!existing) {
    throw new AppError('Không tìm thấy câu hỏi.', 404, 'QUESTION_NOT_FOUND');
  }

  const nextPart = payload?.part !== undefined ? Number(payload.part) : existing.part;
  if (!VALID_PARTS.includes(nextPart)) {
    throw new AppError('Phần thi phải là 1, 2 hoặc 3.', 400, 'VALIDATION_ERROR');
  }

  const nextCefr = VALID_CEFR.includes(payload?.cefrLevel)
    ? payload.cefrLevel
    : existing.cefrLevel;
  const nextQuestionText = String(payload?.questionText ?? existing.questionText).trim();
  if (!nextQuestionText) {
    throw new AppError('Nội dung câu hỏi không được để trống.', 400, 'VALIDATION_ERROR');
  }

  const nextAudioText = String(payload?.audioText ?? existing.audioText ?? '').trim();
  const nextContextPrompt = String(payload?.contextPrompt ?? existing.contextPrompt ?? '').trim();
  const nextExplanation = String(payload?.explanation ?? existing.explanation ?? '').trim();
  const nextOrder =
    payload?.order !== undefined && Number.isFinite(Number(payload.order))
      ? Number(payload.order)
      : existing.order;

  let nextOptions = existing.options || [];
  let nextCorrectOptionId = existing.correctOptionId || '';
  if (nextPart === 1 || nextPart === 2) {
    nextOptions =
      payload?.options !== undefined
        ? normalizeOptions(payload.options)
        : normalizeOptions(existing.options);
    if (nextOptions.length < 2) {
      throw new AppError('Câu hỏi trắc nghiệm/nghe hiểu phải có ít nhất 2 phương án.', 400, 'VALIDATION_ERROR');
    }
    nextCorrectOptionId = String(
      payload?.correctOptionId !== undefined ? payload.correctOptionId : existing.correctOptionId
    )
      .trim()
      .toUpperCase();
    if (!nextOptions.some((o) => o.id === nextCorrectOptionId)) {
      throw new AppError('Đáp án đúng phải trùng khớp với mã một phương án.', 400, 'VALIDATION_ERROR');
    }
  } else {
    nextOptions = [];
    nextCorrectOptionId = '';
  }

  const nextSkill = VALID_SKILLS.includes(payload?.skill)
    ? payload.skill
    : existing.skill || defaultSkillForPart(nextPart);
  const nextType = VALID_TYPES.includes(payload?.questionType)
    ? payload.questionType
    : existing.questionType || defaultTypeForPart(nextPart);
  const nextStatus = VALID_STATUSES.includes(payload?.status)
    ? payload.status
    : existing.status || 'published';

  const attemptsCount = await PlacementAttempt.countDocuments({ questionIds: existing._id });

  const coreChanged =
    nextPart !== existing.part ||
    nextCefr !== existing.cefrLevel ||
    nextQuestionText !== existing.questionText ||
    nextAudioText !== (existing.audioText || '') ||
    nextContextPrompt !== (existing.contextPrompt || '') ||
    nextCorrectOptionId !== (existing.correctOptionId || '') ||
    !areOptionsEqual(normalizeOptions(existing.options), nextOptions);

  const before = buildQuestionAuditSnapshot(existing);

  if (attemptsCount > 0 && coreChanged) {
    // Không sửa đè bản đã được học viên làm bài -> Archive bản cũ và tạo version mới
    const prevVersion = existing.version || 1;
    existing.status = 'archived';
    existing.archivedAt = new Date();
    existing.updatedBy = actor?._id || null;
    await existing.save();

    const newVersionStatus =
      payload?.status && VALID_STATUSES.includes(payload.status)
        ? payload.status
        : before.status === 'archived'
          ? 'draft'
          : before.status;

    const newQuestion = await PlacementQuestion.create({
      part: nextPart,
      order: nextOrder,
      cefrLevel: nextCefr,
      skill: nextSkill,
      questionType: nextType,
      questionText: nextQuestionText,
      audioText: nextAudioText,
      options: nextOptions,
      correctOptionId: nextCorrectOptionId,
      contextPrompt: nextContextPrompt,
      explanation: nextExplanation,
      status: newVersionStatus,
      version: prevVersion + 1,
      parentQuestionId: existing.parentQuestionId || existing._id,
      publishedAt: newVersionStatus === 'published' ? new Date() : null,
      archivedAt: newVersionStatus === 'archived' ? new Date() : null,
      updatedBy: actor?._id || null
    });

    await recordAdminAction({
      actor,
      req,
      action: 'PLACEMENT_QUESTION_VERSIONED',
      targetType: 'PlacementQuestion',
      targetId: newQuestion._id,
      targetLabel: `Phần ${newQuestion.part} • ${newQuestion.cefrLevel} (v${newQuestion.version})`,
      summary: `Tạo phiên bản mới v${newQuestion.version} (lưu trữ v${prevVersion} đã có ${attemptsCount} lượt làm bài)`,
      before,
      after: buildQuestionAuditSnapshot(newQuestion)
    });

    return { question: newQuestion, createdNewVersion: true };
  }

  // Cập nhật trực tiếp khi chưa có lượt làm bài hoặc chỉ chỉnh meta/giải thích
  existing.part = nextPart;
  existing.order = nextOrder;
  existing.cefrLevel = nextCefr;
  existing.skill = nextSkill;
  existing.questionType = nextType;
  existing.questionText = nextQuestionText;
  existing.audioText = nextAudioText;
  existing.options = nextOptions;
  existing.correctOptionId = nextCorrectOptionId;
  existing.contextPrompt = nextContextPrompt;
  existing.explanation = nextExplanation;
  existing.status = nextStatus;
  if (nextStatus === 'published' && !existing.publishedAt) {
    existing.publishedAt = new Date();
  }
  if (nextStatus === 'archived') {
    existing.archivedAt = new Date();
  } else {
    existing.archivedAt = null;
  }
  existing.updatedBy = actor?._id || null;

  await existing.save();

  await recordAdminAction({
    actor,
    req,
    action: 'PLACEMENT_QUESTION_UPDATED',
    targetType: 'PlacementQuestion',
    targetId: existing._id,
    targetLabel: `Phần ${existing.part} • ${existing.cefrLevel} (v${existing.version || 1})`,
    summary: `Cập nhật câu hỏi kiểm tra đầu vào Phần ${existing.part} [${existing.cefrLevel}]`,
    before,
    after: buildQuestionAuditSnapshot(existing)
  });

  return { question: existing, createdNewVersion: false };
};

/**
 * 04. Đổi trạng thái câu hỏi (draft / published / archived)
 */
export const updateAdminPlacementQuestionStatus = async ({ id, status, actor, req }) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('ID câu hỏi không hợp lệ.', 400, 'INVALID_QUESTION_ID');
  }
  if (!VALID_STATUSES.includes(status)) {
    throw new AppError('Trạng thái phải là draft, published hoặc archived.', 400, 'INVALID_STATUS');
  }

  const question = await PlacementQuestion.findById(id);
  if (!question) {
    throw new AppError('Không tìm thấy câu hỏi.', 404, 'QUESTION_NOT_FOUND');
  }

  const prevStatus = question.status || 'published';
  if (prevStatus === status) return question;

  const before = { status: prevStatus };
  question.status = status;
  question.updatedBy = actor?._id || null;
  if (status === 'published') {
    question.publishedAt = new Date();
    question.archivedAt = null;
  } else if (status === 'archived') {
    question.archivedAt = new Date();
  }

  await question.save();

  await recordAdminAction({
    actor,
    req,
    action: 'PLACEMENT_QUESTION_STATUS_UPDATED',
    targetType: 'PlacementQuestion',
    targetId: question._id,
    targetLabel: `Phần ${question.part} • ${question.cefrLevel} (v${question.version || 1})`,
    summary: `Đổi trạng thái câu hỏi Phần ${question.part} từ "${prevStatus}" sang "${status}"`,
    before,
    after: { status: question.status }
  });

  return question;
};

/**
 * 04. Xóa câu hỏi (chỉ cho xóa cứng nếu chưa từng xuất hiện trong PlacementAttempt)
 */
export const deleteAdminPlacementQuestion = async ({ id, actor, req }) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('ID câu hỏi không hợp lệ.', 400, 'INVALID_QUESTION_ID');
  }

  const question = await PlacementQuestion.findById(id);
  if (!question) {
    throw new AppError('Không tìm thấy câu hỏi.', 404, 'QUESTION_NOT_FOUND');
  }

  const attemptsCount = await PlacementAttempt.countDocuments({ questionIds: question._id });
  if (attemptsCount > 0) {
    throw new AppError(
      `Không thể xóa câu hỏi đã xuất hiện trong ${attemptsCount} bài kiểm tra của học viên. Hãy chuyển sang "Lưu trữ" để bảo toàn kết quả lịch sử.`,
      400,
      'PLACEMENT_QUESTION_IN_USE'
    );
  }

  const before = buildQuestionAuditSnapshot(question);
  await PlacementQuestion.deleteOne({ _id: question._id });

  await recordAdminAction({
    actor,
    req,
    action: 'PLACEMENT_QUESTION_DELETED',
    targetType: 'PlacementQuestion',
    targetId: question._id,
    targetLabel: `Phần ${before.part} • ${before.cefrLevel} (v${before.version})`,
    summary: `Xóa vĩnh viễn câu hỏi Phần ${before.part} [${before.cefrLevel}] (chưa có lượt làm)`,
    before,
    after: null
  });

  return { deleted: true, id: String(question._id) };
};

/**
 * 04. Lấy cấu hình phân bổ & quy tắc chấm điểm Placement Test
 */
export const getAdminPlacementConfig = async () => {
  const [config, publishedAgg] = await Promise.all([
    getOrCreatePlacementConfig(),
    PlacementQuestion.aggregate([
      {
        $match: { $or: [{ status: 'published' }, { status: { $exists: false } }] }
      },
      {
        $group: {
          _id: '$part',
          count: { $sum: 1 }
        }
      }
    ])
  ]);

  const partMap = new Map(publishedAgg.map((item) => [item._id, item.count]));

  return {
    config: config.toObject(),
    publishedInventory: {
      part1: partMap.get(1) || 0,
      part2: partMap.get(2) || 0,
      part3: partMap.get(3) || 0
    }
  };
};

/**
 * 04. Cập nhật PlacementConfig (phân bổ câu, chống lặp, trọng số và ngưỡng 5 mức A1–C1)
 */
export const updateAdminPlacementConfig = async ({ payload, actor, req }) => {
  const config = await getOrCreatePlacementConfig();
  const before = {
    version: config.version,
    distribution: config.distribution,
    antiRepeat: config.antiRepeat,
    scoringWeights: config.scoringWeights,
    cefrThresholds: config.cefrThresholds
  };

  const part1Count = Math.max(0, Math.min(30, Number(payload?.distribution?.part1Count ?? config.distribution.part1Count)));
  const part2Count = Math.max(0, Math.min(30, Number(payload?.distribution?.part2Count ?? config.distribution.part2Count)));
  const part3Count = Math.max(0, Math.min(15, Number(payload?.distribution?.part3Count ?? config.distribution.part3Count)));

  if (part1Count + part2Count + part3Count <= 0) {
    throw new AppError('Tổng số câu hỏi phân bổ phải lớn hơn 0.', 400, 'VALIDATION_ERROR');
  }

  const objectiveWeight = Number(payload?.scoringWeights?.objectiveWeight ?? config.scoringWeights.objectiveWeight);
  const speakingWeight = Number(payload?.scoringWeights?.speakingWeight ?? config.scoringWeights.speakingWeight);

  if (
    !Number.isFinite(objectiveWeight) ||
    !Number.isFinite(speakingWeight) ||
    objectiveWeight < 0 ||
    speakingWeight < 0 ||
    objectiveWeight + speakingWeight !== 100
  ) {
    throw new AppError('Tổng trọng số trắc nghiệm/nghe và kỹ năng nói phải bằng 100%.', 400, 'VALIDATION_ERROR');
  }

  const t = payload?.cefrThresholds || config.cefrThresholds;
  const a1Min = Number(t?.A1?.minPercent ?? 0);
  const a2Min = Number(t?.A2?.minPercent ?? 25);
  const b1Min = Number(t?.B1?.minPercent ?? 45);
  const b2Min = Number(t?.B2?.minPercent ?? 68);
  const c1Min = Number(t?.C1?.minPercent ?? 86);

  if (!(a1Min >= 0 && a1Min < a2Min && a2Min < b1Min && b1Min < b2Min && b2Min < c1Min && c1Min <= 100)) {
    throw new AppError(
      'Ngưỡng điểm CEFR phải tăng dần chặt từ 0 đến 100 (A1 < A2 < B1 < B2 < C1).',
      400,
      'VALIDATION_ERROR'
    );
  }

  config.distribution = { part1Count, part2Count, part3Count };
  config.antiRepeat = {
    enabled: Boolean(payload?.antiRepeat?.enabled ?? config.antiRepeat.enabled),
    recentAttemptsWindow: Math.max(
      0,
      Math.min(20, Number(payload?.antiRepeat?.recentAttemptsWindow ?? config.antiRepeat.recentAttemptsWindow))
    )
  };
  config.scoringWeights = { objectiveWeight, speakingWeight };
  config.cefrThresholds = {
    A1: { minPercent: a1Min },
    A2: { minPercent: a2Min },
    B1: { minPercent: b1Min },
    B2: { minPercent: b2Min },
    C1: { minPercent: c1Min }
  };
  config.version = (config.version || 1) + 1;
  config.updatedBy = actor?._id || null;

  await config.save();

  const after = {
    version: config.version,
    distribution: config.distribution,
    antiRepeat: config.antiRepeat,
    scoringWeights: config.scoringWeights,
    cefrThresholds: config.cefrThresholds
  };

  await recordAdminAction({
    actor,
    req,
    action: 'PLACEMENT_CONFIG_UPDATED',
    targetType: 'PlacementConfig',
    targetId: config._id,
    targetLabel: `Cấu hình đề Placement (v${config.version})`,
    summary: `Cập nhật cấu hình Placement Test v${config.version}: ${part1Count}+${part2Count}+${part3Count} câu, ngưỡng C1 >= ${c1Min}%`,
    before,
    after
  });

  return getAdminPlacementConfig();
};

/**
 * 04. Danh sách lịch sử làm bài Placement Test (PlacementAttempt)
 */
export const listAdminPlacementAttempts = async ({
  page = 1,
  limit = 15,
  search = '',
  estimatedLevel = ''
}) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 15));

  const filter = {};
  if (estimatedLevel && VALID_CEFR.includes(estimatedLevel)) {
    filter.estimatedLevel = estimatedLevel;
  }

  const trimmedSearch = String(search || '').trim();
  if (trimmedSearch) {
    const regex = new RegExp(escapeRegex(trimmedSearch), 'i');
    const matchedUsers = await User.find({
      $or: [{ fullName: regex }, { email: regex }]
    })
      .select('_id')
      .lean();
    filter.userId = { $in: matchedUsers.map((u) => u._id) };
  }

  const [items, total] = await Promise.all([
    PlacementAttempt.find(filter)
      .populate('userId', 'fullName email')
      .select('-questionSnapshots -configSnapshot')
      .sort({ completedAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),
    PlacementAttempt.countDocuments(filter)
  ]);

  return {
    items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit))
    }
  };
};

/**
 * 04. Chi tiết 1 lượt làm bài Placement Attempt (kèm snapshot câu hỏi & đáp án đã lưu)
 */
export const getAdminPlacementAttemptDetail = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('ID lượt làm bài không hợp lệ.', 400, 'INVALID_ATTEMPT_ID');
  }

  const attempt = await PlacementAttempt.findById(id)
    .populate('userId', 'fullName email cefrLevel')
    .lean();
  if (!attempt) {
    throw new AppError('Không tìm thấy lượt làm bài.', 404, 'ATTEMPT_NOT_FOUND');
  }

  return { attempt };
};
