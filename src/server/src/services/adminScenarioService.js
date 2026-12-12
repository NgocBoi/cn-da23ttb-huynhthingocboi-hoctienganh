import mongoose from 'mongoose';
import { Scenario } from '../models/Scenario.js';
import { ConversationSession } from '../models/ConversationSession.js';
import { AppError } from '../middlewares/errorHandler.js';
import { recordAdminAction } from './adminAuditService.js';
import { generateOpeningMessage, generateNextTurn } from './aiConversationService.js';

const VALID_CATEGORIES = [
  'Daily Life',
  'Food & Dining',
  'Shopping',
  'Travel',
  'Social & Hobbies',
  'Health',
  'Work'
];
const VALID_CEFR = ['A1', 'A2', 'B1', 'B2', 'C1'];
const VALID_STATUSES = ['draft', 'published', 'archived'];

const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const slugify = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

const ensureUniqueSlug = async (rawSlug, title, excludeId = null) => {
  const base = slugify(rawSlug || title) || `scenario-${Date.now()}`;
  let candidate = base;
  let counter = 1;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await Scenario.findOne(query).select('_id').lean();
    if (!existing) return candidate;
    counter += 1;
    candidate = `${base}-${counter}`;
  }
};

const normalizeStringList = (input) => {
  if (Array.isArray(input)) {
    return input.map((item) => String(item || '').trim()).filter(Boolean);
  }
  if (typeof input === 'string') {
    return input
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  }
  return [];
};

const normalizeSampleVocabularies = (list) => {
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => {
      const wordOrPhrase = String(item?.wordOrPhrase || '').trim();
      const meaning = String(item?.meaning || '').trim();
      if (!wordOrPhrase || !meaning) return null;
      return {
        wordOrPhrase,
        partOfSpeech: String(item?.partOfSpeech || '').trim(),
        phonetic: String(item?.phonetic || '').trim(),
        meaning,
        exampleSentence: String(item?.exampleSentence || '').trim(),
        exampleTranslation: String(item?.exampleTranslation || '').trim(),
        imageUrl: String(item?.imageUrl || '').trim(),
        visualIcon: String(item?.visualIcon || '✨').trim() || '✨'
      };
    })
    .filter(Boolean);
};

const normalizeSentencePatterns = (list) => {
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => {
      const pattern = String(item?.pattern || '').trim();
      if (!pattern) return null;
      const sentence = String(item?.sentence || '').trim();
      const translation = String(item?.translation || '').trim();
      const purposeVi = String(item?.purposeVi || '').trim() || translation || 'Mẫu câu giao tiếp';
      const example = String(item?.example || '').trim() || sentence || pattern;
      return {
        pattern,
        sentence: sentence || example,
        translation,
        purposeVi,
        purposeEn: String(item?.purposeEn || '').trim(),
        example,
        situation: String(item?.situation || '').trim(),
        situationEn: String(item?.situationEn || '').trim(),
        whenToUse: String(item?.whenToUse || '').trim(),
        whenToUseEn: String(item?.whenToUseEn || '').trim(),
        explanation: String(item?.explanation || '').trim(),
        explanationEn: String(item?.explanationEn || '').trim(),
        structure: String(item?.structure || '').trim() || pattern,
        changeablePart: String(item?.changeablePart || '').trim(),
        changeablePartEn: String(item?.changeablePartEn || '').trim(),
        replaceableWords: normalizeStringList(item?.replaceableWords),
        swapGuide: String(item?.swapGuide || '').trim(),
        swapGuideEn: String(item?.swapGuideEn || '').trim(),
        applyPrompt: String(item?.applyPrompt || '').trim(),
        applyPromptEn: String(item?.applyPromptEn || '').trim(),
        applyTarget: String(item?.applyTarget || '').trim(),
        examples: Array.isArray(item?.examples) ? item.examples : [],
        memoryPromptVi: String(item?.memoryPromptVi || '').trim(),
        memoryPromptEn: String(item?.memoryPromptEn || '').trim(),
        visualIcon: String(item?.visualIcon || '💬').trim() || '💬',
        alternativeWords: normalizeStringList(item?.alternativeWords)
      };
    })
    .filter(Boolean);
};

const buildScenarioSummarySnapshot = (s) => ({
  title: s.title,
  titleVi: s.titleVi,
  slug: s.slug,
  category: s.category,
  cefrLevel: s.cefrLevel,
  status: s.status || 'published',
  version: s.version || 1,
  isActive: Boolean(s.isActive),
  vocabCount: Array.isArray(s.sampleVocabularies) ? s.sampleVocabularies.length : 0,
  patternCount: Array.isArray(s.sentencePatterns) ? s.sentencePatterns.length : 0
});

/**
 * 03. Danh sách Scenarios hệ thống cho Admin (bao gồm draft/published/archived)
 */
export const listAdminScenarios = async ({
  page = 1,
  limit = 20,
  search = '',
  category = '',
  cefrLevel = '',
  status = ''
}) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));

  const baseFilter = { isCustom: { $ne: true } };
  const conditions = [baseFilter];

  if (category && VALID_CATEGORIES.includes(category)) {
    conditions.push({ category });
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
      $or: [
        { title: regex },
        { titleVi: regex },
        { slug: regex },
        { contextDescription: regex }
      ]
    });
  }

  const filter = conditions.length > 1 ? { $and: conditions } : baseFilter;

  const [scenarios, total, totalAll, publishedCount, draftCount, archivedCount] = await Promise.all([
    Scenario.find(filter)
      .sort({ updatedAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),
    Scenario.countDocuments(filter),
    Scenario.countDocuments(baseFilter),
    Scenario.countDocuments({
      ...baseFilter,
      $or: [{ status: 'published' }, { status: { $exists: false } }]
    }),
    Scenario.countDocuments({ ...baseFilter, status: 'draft' }),
    Scenario.countDocuments({ ...baseFilter, status: 'archived' })
  ]);

  const ids = scenarios.map((s) => s._id);
  const sessionAgg =
    ids.length > 0
      ? await ConversationSession.aggregate([
          { $match: { scenarioId: { $in: ids }, isDeleted: { $ne: true } } },
          { $group: { _id: '$scenarioId', count: { $sum: 1 } } }
        ])
      : [];
  const sessionsMap = new Map(sessionAgg.map((item) => [String(item._id), item.count]));

  const items = scenarios.map((s) => ({
    ...s,
    status: s.status || (s.isActive === false ? 'archived' : 'published'),
    version: s.version || 1,
    vocabCount: Array.isArray(s.sampleVocabularies) ? s.sampleVocabularies.length : 0,
    patternCount: Array.isArray(s.sentencePatterns) ? s.sentencePatterns.length : 0,
    sessionsCount: sessionsMap.get(String(s._id)) || 0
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
      archived: archivedCount
    }
  };
};

/**
 * 03. Lấy chi tiết một Scenario cho Admin Editor
 */
export const getAdminScenarioDetail = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('ID tình huống không hợp lệ.', 400, 'INVALID_SCENARIO_ID');
  }

  const scenario = await Scenario.findById(id).lean();
  if (!scenario) {
    throw new AppError('Không tìm thấy tình huống.', 404, 'SCENARIO_NOT_FOUND');
  }

  const sessionsCount = await ConversationSession.countDocuments({
    scenarioId: scenario._id,
    isDeleted: { $ne: true }
  });

  return {
    scenario: {
      ...scenario,
      status: scenario.status || (scenario.isActive === false ? 'archived' : 'published'),
      version: scenario.version || 1
    },
    sessionsCount
  };
};

/**
 * 03. Tạo tình huống mới (Admin)
 */
export const createAdminScenario = async ({ payload, actor, req }) => {
  const title = String(payload?.title || '').trim();
  const contextDescription = String(payload?.contextDescription || '').trim();
  const aiRole = String(payload?.aiRole || '').trim();
  const userRole = String(payload?.userRole || '').trim();
  const openingMessage = String(payload?.openingMessage || '').trim();

  if (!title) throw new AppError('Tiêu đề tiếng Anh không được để trống.', 400, 'VALIDATION_ERROR');
  if (!contextDescription) throw new AppError('Mô tả ngữ cảnh không được để trống.', 400, 'VALIDATION_ERROR');
  if (!aiRole) throw new AppError('Vai trò AI không được để trống.', 400, 'VALIDATION_ERROR');
  if (!userRole) throw new AppError('Vai trò người học không được để trống.', 400, 'VALIDATION_ERROR');
  if (!openingMessage) throw new AppError('Câu mở đầu của AI không được để trống.', 400, 'VALIDATION_ERROR');

  const category = VALID_CATEGORIES.includes(payload?.category) ? payload.category : 'Daily Life';
  const cefrLevel = VALID_CEFR.includes(payload?.cefrLevel) ? payload.cefrLevel : 'A2';
  const status = VALID_STATUSES.includes(payload?.status) ? payload.status : 'draft';
  const slug = await ensureUniqueSlug(payload?.slug, title);

  const created = await Scenario.create({
    title,
    titleVi: String(payload?.titleVi || '').trim(),
    slug,
    category,
    topicTags: normalizeStringList(payload?.topicTags),
    cefrLevel,
    contextDescription,
    contextDescriptionVi: String(payload?.contextDescriptionVi || '').trim(),
    aiRole,
    userRole,
    objectives: normalizeStringList(payload?.objectives),
    openingMessage,
    sampleVocabularies: normalizeSampleVocabularies(payload?.sampleVocabularies),
    sentencePatterns: normalizeSentencePatterns(payload?.sentencePatterns),
    communicationTips: Array.isArray(payload?.communicationTips) ? payload.communicationTips : [],
    surpriseChallenges: Array.isArray(payload?.surpriseChallenges) ? payload.surpriseChallenges : [],
    fallbackReplies: normalizeStringList(payload?.fallbackReplies),
    icon: String(payload?.icon || '💬').trim() || '💬',
    imageUrl: String(payload?.imageUrl || '').trim(),
    isCustom: false,
    createdBy: actor?._id || null,
    updatedBy: actor?._id || null,
    managedByAdmin: true,
    status,
    version: 1,
    isActive: status === 'published',
    publishedAt: status === 'published' ? new Date() : null,
    archivedAt: status === 'archived' ? new Date() : null
  });

  await recordAdminAction({
    actor,
    req,
    action: 'SCENARIO_CREATED',
    targetType: 'Scenario',
    targetId: created._id,
    targetLabel: `${created.title} (v${created.version})`,
    summary: `Tạo tình huống "${created.title}" [${created.cefrLevel} • ${created.status}]`,
    before: null,
    after: buildScenarioSummarySnapshot(created)
  });

  return created;
};

/**
 * 03. Cập nhật tình huống & tự động tăng version (bảo toàn lịch sử phiên cũ qua scenarioSnapshot)
 */
export const updateAdminScenario = async ({ id, payload, actor, req }) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('ID tình huống không hợp lệ.', 400, 'INVALID_SCENARIO_ID');
  }

  const scenario = await Scenario.findById(id);
  if (!scenario) {
    throw new AppError('Không tìm thấy tình huống.', 404, 'SCENARIO_NOT_FOUND');
  }

  const before = buildScenarioSummarySnapshot(scenario);

  const title = String(payload?.title ?? scenario.title).trim();
  const contextDescription = String(payload?.contextDescription ?? scenario.contextDescription).trim();
  const aiRole = String(payload?.aiRole ?? scenario.aiRole).trim();
  const userRole = String(payload?.userRole ?? scenario.userRole).trim();
  const openingMessage = String(payload?.openingMessage ?? scenario.openingMessage).trim();

  if (!title || !contextDescription || !aiRole || !userRole || !openingMessage) {
    throw new AppError('Vui lòng nhập đầy đủ các trường bắt buộc của tình huống.', 400, 'VALIDATION_ERROR');
  }

  const nextStatus = VALID_STATUSES.includes(payload?.status)
    ? payload.status
    : scenario.status || 'published';
  const nextSlug =
    payload?.slug !== undefined
      ? await ensureUniqueSlug(payload.slug, title, scenario._id)
      : scenario.slug;

  scenario.title = title;
  if (payload?.titleVi !== undefined) scenario.titleVi = String(payload.titleVi || '').trim();
  scenario.slug = nextSlug;
  if (VALID_CATEGORIES.includes(payload?.category)) scenario.category = payload.category;
  if (payload?.topicTags !== undefined) {
    scenario.topicTags = normalizeStringList(payload.topicTags);
  }
  if (VALID_CEFR.includes(payload?.cefrLevel)) scenario.cefrLevel = payload.cefrLevel;
  scenario.contextDescription = contextDescription;
  if (payload?.contextDescriptionVi !== undefined) {
    scenario.contextDescriptionVi = String(payload.contextDescriptionVi || '').trim();
  }
  scenario.aiRole = aiRole;
  scenario.userRole = userRole;
  scenario.openingMessage = openingMessage;

  if (payload?.objectives !== undefined) {
    scenario.objectives = normalizeStringList(payload.objectives);
  }
  if (payload?.sampleVocabularies !== undefined) {
    scenario.sampleVocabularies = normalizeSampleVocabularies(payload.sampleVocabularies);
  }
  if (payload?.sentencePatterns !== undefined) {
    scenario.sentencePatterns = normalizeSentencePatterns(payload.sentencePatterns);
  }
  if (payload?.fallbackReplies !== undefined) {
    scenario.fallbackReplies = normalizeStringList(payload.fallbackReplies);
  }
  if (payload?.icon !== undefined) {
    scenario.icon = String(payload.icon || '💬').trim() || '💬';
  }
  if (payload?.imageUrl !== undefined) {
    scenario.imageUrl = String(payload.imageUrl || '').trim();
  }

  scenario.status = nextStatus;
  scenario.isActive = nextStatus === 'published';
  if (nextStatus === 'published' && !scenario.publishedAt) {
    scenario.publishedAt = new Date();
  }
  if (nextStatus === 'archived') {
    scenario.archivedAt = new Date();
  } else {
    scenario.archivedAt = null;
  }

  scenario.version = (scenario.version || 1) + 1;
  scenario.managedByAdmin = true;
  scenario.updatedBy = actor?._id || null;

  await scenario.save();

  const after = buildScenarioSummarySnapshot(scenario);

  await recordAdminAction({
    actor,
    req,
    action: 'SCENARIO_UPDATED',
    targetType: 'Scenario',
    targetId: scenario._id,
    targetLabel: `${scenario.title} (v${scenario.version})`,
    summary: `Cập nhật tình huống "${scenario.title}" lên phiên bản v${scenario.version}`,
    before,
    after
  });

  return scenario;
};

/**
 * 03. Chuyển trạng thái draft / published / archived
 */
export const updateAdminScenarioStatus = async ({ id, status, actor, req }) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('ID tình huống không hợp lệ.', 400, 'INVALID_SCENARIO_ID');
  }
  if (!VALID_STATUSES.includes(status)) {
    throw new AppError('Trạng thái phải là draft, published hoặc archived.', 400, 'INVALID_STATUS');
  }

  const scenario = await Scenario.findById(id);
  if (!scenario) {
    throw new AppError('Không tìm thấy tình huống.', 404, 'SCENARIO_NOT_FOUND');
  }

  const prevStatus = scenario.status || (scenario.isActive ? 'published' : 'archived');
  if (prevStatus === status && scenario.isActive === (status === 'published')) {
    return scenario;
  }

  const before = { status: prevStatus, isActive: Boolean(scenario.isActive) };
  scenario.status = status;
  scenario.isActive = status === 'published';
  scenario.managedByAdmin = true;
  scenario.updatedBy = actor?._id || null;
  if (status === 'published') {
    scenario.publishedAt = new Date();
    scenario.archivedAt = null;
  } else if (status === 'archived') {
    scenario.archivedAt = new Date();
  }

  await scenario.save();

  await recordAdminAction({
    actor,
    req,
    action: 'SCENARIO_STATUS_UPDATED',
    targetType: 'Scenario',
    targetId: scenario._id,
    targetLabel: `${scenario.title} (v${scenario.version || 1})`,
    summary: `Đổi trạng thái tình huống "${scenario.title}" từ "${prevStatus}" sang "${status}"`,
    before,
    after: { status: scenario.status, isActive: scenario.isActive }
  });

  return scenario;
};

/**
 * 03. Xóa tình huống (chỉ cho xóa cứng nếu chưa có ConversationSession nào tham chiếu)
 */
export const deleteAdminScenario = async ({ id, actor, req }) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('ID tình huống không hợp lệ.', 400, 'INVALID_SCENARIO_ID');
  }

  const scenario = await Scenario.findById(id);
  if (!scenario) {
    throw new AppError('Không tìm thấy tình huống.', 404, 'SCENARIO_NOT_FOUND');
  }

  const sessionsCount = await ConversationSession.countDocuments({ scenarioId: scenario._id });
  if (sessionsCount > 0) {
    throw new AppError(
      `Không thể xóa tình huống đã có ${sessionsCount} phiên học của học viên. Vui lòng chuyển sang trạng thái Lưu trữ (Archived) để bảo toàn lịch sử.`,
      400,
      'SCENARIO_IN_USE'
    );
  }

  const before = buildScenarioSummarySnapshot(scenario);
  await Scenario.deleteOne({ _id: scenario._id });

  await recordAdminAction({
    actor,
    req,
    action: 'SCENARIO_DELETED',
    targetType: 'Scenario',
    targetId: scenario._id,
    targetLabel: `${before.title} (v${before.version})`,
    summary: `Xóa vĩnh viễn tình huống "${before.title}" (chưa có lượt học)`,
    before,
    after: null
  });

  return { deleted: true, id: String(scenario._id) };
};

/**
 * 03. AI Preview Sandbox: chạy thật với Gemini API trên cấu hình tình huống đang biên tập,
 * KHÔNG ghi ConversationSession / XP / SpeakingTimeLog vào DB.
 */
export const runAdminScenarioAiPreview = async ({
  scenarioConfig,
  mode = 'turn',
  messages = [],
  userMessage = '',
  currentPhase = 'guided',
  actor
}) => {
  if (!scenarioConfig || !String(scenarioConfig.title || '').trim()) {
    throw new AppError('Vui lòng nhập tiêu đề tình huống trước khi chạy AI Preview.', 400, 'VALIDATION_ERROR');
  }

  const sandboxScenario = {
    title: String(scenarioConfig.title || '').trim(),
    titleVi: String(scenarioConfig.titleVi || '').trim(),
    slug: String(scenarioConfig.slug || 'preview-sandbox').trim(),
    category: VALID_CATEGORIES.includes(scenarioConfig.category) ? scenarioConfig.category : 'Daily Life',
    cefrLevel: VALID_CEFR.includes(scenarioConfig.cefrLevel) ? scenarioConfig.cefrLevel : 'A2',
    contextDescription: String(scenarioConfig.contextDescription || 'English speaking practice').trim(),
    aiRole: String(scenarioConfig.aiRole || 'AI Partner').trim(),
    userRole: String(scenarioConfig.userRole || 'Learner').trim(),
    objectives: normalizeStringList(scenarioConfig.objectives),
    openingMessage: String(scenarioConfig.openingMessage || '').trim(),
    sampleVocabularies: normalizeSampleVocabularies(scenarioConfig.sampleVocabularies),
    sentencePatterns: normalizeSentencePatterns(scenarioConfig.sentencePatterns),
    communicationTips: Array.isArray(scenarioConfig.communicationTips)
      ? scenarioConfig.communicationTips
      : [],
    surpriseChallenges: Array.isArray(scenarioConfig.surpriseChallenges)
      ? scenarioConfig.surpriseChallenges
      : [],
    fallbackReplies: normalizeStringList(scenarioConfig.fallbackReplies)
  };

  if (mode === 'opening') {
    const t0 = Date.now();
    const reply = await generateOpeningMessage({
      scenario: sandboxScenario,
      cefrLevel: sandboxScenario.cefrLevel,
      userId: actor?._id || null,
      sessionId: null,
      feature: 'admin_ai_preview'
    });
    return {
      sandbox: true,
      mode: 'opening',
      reply,
      completedObjectives: [],
      conversationStatus: 'continue',
      latencyMs: Date.now() - t0
    };
  }

  const cleanUserMessage = String(userMessage || '').trim();
  if (!cleanUserMessage) {
    throw new AppError('Vui lòng nhập tin nhắn thử nghiệm.', 400, 'EMPTY_MESSAGE_CONTENT');
  }

  const safeHistory = Array.isArray(messages)
    ? messages
        .filter((m) => m && (m.sender === 'ai' || m.sender === 'user') && m.content)
        .map((m) => ({
          sender: m.sender,
          content: String(m.content).trim()
        }))
    : [];

  const result = await generateNextTurn({
    scenario: sandboxScenario,
    cefrLevel: sandboxScenario.cefrLevel,
    messages: safeHistory,
    newUserMessage: cleanUserMessage,
    currentPhase: currentPhase === 'surprise' ? 'surprise' : 'guided',
    userId: actor?._id || null,
    sessionId: null,
    feature: 'admin_ai_preview'
  });

  return {
    sandbox: true,
    mode: 'turn',
    reply: result.reply,
    completedObjectives: result.completedObjectives || [],
    conversationStatus: result.conversationStatus || 'continue',
    usedFallback: Boolean(result.usedFallback),
    modelUsed: result.modelUsed || null,
    latencyMs: result.latencyMs || 0
  };
};
