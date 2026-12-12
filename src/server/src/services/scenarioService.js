import mongoose from 'mongoose';
import { Scenario } from '../models/Scenario.js';
import { AppError } from '../middlewares/errorHandler.js';
import { getGeminiModel } from '../config/gemini.js';

const VALID_SCENARIO_CATEGORIES = [
  'Daily Life',
  'Food & Dining',
  'Shopping',
  'Travel',
  'Social & Hobbies',
  'Health',
  'Work'
];

const getFallbackRolesByCategory = (category) => {
  if (category === 'Travel') {
    return { aiRole: 'Travel Staff', userRole: 'Traveler' };
  }
  if (category === 'Work') {
    return { aiRole: 'Colleague', userRole: 'Professional' };
  }
  if (category === 'Food & Dining') {
    return { aiRole: 'Server / Barista', userRole: 'Customer' };
  }
  if (category === 'Shopping') {
    return { aiRole: 'Sales Assistant', userRole: 'Shopper' };
  }
  if (category === 'Health') {
    return { aiRole: 'Doctor / Pharmacist', userRole: 'Patient' };
  }
  if (category === 'Social & Hobbies') {
    return { aiRole: 'Friendly Acquaintance', userRole: 'Friend' };
  }
  return { aiRole: 'Conversation Partner', userRole: 'Learner' };
};

/**
 * Dùng Gemini API tự động sinh vai trò AI, vai trò học viên và lời mở đầu từ Tiêu đề + Mô tả
 */
const generateCustomScenarioRoles = async ({
  title,
  contextDescription,
  category,
  cefrLevel,
  userId
}) => {
  const fallback = getFallbackRolesByCategory(category);
  const model = getGeminiModel(undefined, true, {
    feature: 'custom_scenario_roles',
    userId
  });

  if (!model) {
    return { ...fallback, openingMessage: '' };
  }

  const prompt = `You are designing an English speaking roleplay scenario for a learner.
Given the scenario details below (which may be written in Vietnamese or English):
- Title: "${title}"
- Category: "${category}"
- Target CEFR level: "${cefrLevel}"
- Context description: "${contextDescription}"

Generate:
1. "aiRole": A concise, natural English role name for the AI conversation partner (2-4 words, e.g. "Barista", "Subway Station Officer", "Hiring Manager").
2. "userRole": A concise, natural English role name for the learner (1-3 words, e.g. "Customer", "Traveler", "Job Candidate").
3. "openingMessage": A natural, welcoming 1-2 sentence opening line in English spoken by aiRole to start the roleplay, appropriate for CEFR ${cefrLevel}.

Return ONLY valid JSON with exact keys:
{
  "aiRole": "...",
  "userRole": "...",
  "openingMessage": "..."
}`;

  try {
    const result = await model.generateContent(prompt);
    const rawText = result?.response?.text?.() || '';
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    const parsed = JSON.parse(cleaned);

    const aiRole =
      typeof parsed?.aiRole === 'string' && parsed.aiRole.trim()
        ? parsed.aiRole.trim().slice(0, 80)
        : fallback.aiRole;
    const userRole =
      typeof parsed?.userRole === 'string' && parsed.userRole.trim()
        ? parsed.userRole.trim().slice(0, 80)
        : fallback.userRole;
    const openingMessage =
      typeof parsed?.openingMessage === 'string' && parsed.openingMessage.trim()
        ? parsed.openingMessage.trim().slice(0, 400)
        : '';

    return { aiRole, userRole, openingMessage };
  } catch (err) {
    console.warn('[ScenarioService] Không thể tự sinh vai trò qua Gemini, dùng mặc định:', err.message);
    return { ...fallback, openingMessage: '' };
  }
};

/**
 * Lấy danh sách tình huống giao tiếp theo bộ lọc
 * @param {Object} queryParams - Tham số lọc từ query (category, cefrLevel, search, isCustom, userId)
 */
export const getAllScenarios = async ({
  category,
  cefrLevel,
  search,
  isCustom,
  userId
}) => {
  const andConditions = [
    { isActive: true },
    { $or: [{ status: 'published' }, { status: { $exists: false } }] }
  ];

  // Lọc theo danh mục (7 chủ đề)
  if (category && VALID_SCENARIO_CATEGORIES.includes(category)) {
    andConditions.push({ category });
  }

  // Lọc theo cấp độ CEFR (A1 | A2 | B1 | B2 | C1)
  if (cefrLevel && ['A1', 'A2', 'B1', 'B2', 'C1'].includes(cefrLevel)) {
    andConditions.push({ cefrLevel });
  }

  // Lọc theo nguồn gốc (hệ thống hay người dùng tự tạo)
  if (isCustom === 'true' || isCustom === true) {
    andConditions.push({ isCustom: true });
    if (userId) {
      andConditions.push({ createdBy: userId });
    }
  } else if (isCustom === 'false' || isCustom === false) {
    andConditions.push({ isCustom: false });
  } else {
    // Mặc định: hiện toàn bộ tình huống chuẩn của hệ thống và tình huống tùy chỉnh của chính user này
    if (userId) {
      andConditions.push({
        $or: [
          { isCustom: false },
          { isCustom: true, createdBy: userId }
        ]
      });
    } else {
      andConditions.push({ isCustom: false });
    }
  }

  // Tìm kiếm theo từ khóa (tiêu đề, bối cảnh, vai trò)
  if (search && search.trim()) {
    const searchRegex = new RegExp(search.trim(), 'i');
    andConditions.push({
      $or: [
        { title: searchRegex },
        { titleVi: searchRegex },
        { contextDescription: searchRegex },
        { contextDescriptionVi: searchRegex },
        { aiRole: searchRegex },
        { userRole: searchRegex }
      ]
    });
  }

  const filter = { $and: andConditions };

  // Sắp xếp theo thứ tự CEFR (A1 -> C1) và thời gian tạo
  const cefrOrder = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };
  const scenarios = await Scenario.find(filter).sort({ createdAt: -1 });

  // Sắp xếp ưu tiên theo CEFR
  scenarios.sort((a, b) => (cefrOrder[a.cefrLevel] || 99) - (cefrOrder[b.cefrLevel] || 99));

  return scenarios;
};

/**
 * Lấy chi tiết một tình huống theo ID hoặc slug
 * @param {string} idOrSlug - ID dạng ObjectId hoặc slug của tình huống
 */
export const getScenarioById = async (idOrSlug) => {
  let scenario = null;

  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    scenario = await Scenario.findById(idOrSlug);
  }

  if (!scenario) {
    scenario = await Scenario.findOne({ slug: idOrSlug.toLowerCase(), isActive: true });
  }

  const isPublished = !scenario || (scenario.isActive && (!scenario.status || scenario.status === 'published'));
  if (!isPublished) {
    throw new AppError(
      'Không tìm thấy tình huống giao tiếp yêu cầu hoặc tình huống đã bị ẩn.',
      404,
      'SCENARIO_NOT_FOUND'
    );
  }

  return scenario;
};

/**
 * Tạo một tình huống giao tiếp tùy chỉnh do người học tự tạo (FR-3.4)
 * @param {string} userId - ID người dùng tạo
 * @param {Object} data - Dữ liệu tình huống
 */
export const createCustomScenario = async (userId, data) => {
  const {
    title,
    titleVi,
    category = 'Daily Life',
    cefrLevel = 'A2',
    contextDescription,
    contextDescriptionVi,
    aiRole,
    userRole,
    objectives = [],
    openingMessage,
    sampleVocabularies = [],
    icon = '✨'
  } = data;

  if (!title || !title.trim()) {
    throw new AppError('Tiêu đề tình huống không được để trống.', 400, 'VALIDATION_ERROR');
  }

  if (!contextDescription || !contextDescription.trim()) {
    throw new AppError('Mô tả ngữ cảnh tình huống không được để trống.', 400, 'VALIDATION_ERROR');
  }

  const trimmedTitle = title.trim();
  const trimmedContext = contextDescription.trim();

  // Tự động sinh vai trò AI, vai trò người học (và câu mở đầu) bằng Gemini nếu người dùng không nhập
  let resolvedAiRole = typeof aiRole === 'string' ? aiRole.trim() : '';
  let resolvedUserRole = typeof userRole === 'string' ? userRole.trim() : '';
  let resolvedOpening = typeof openingMessage === 'string' ? openingMessage.trim() : '';

  if (!resolvedAiRole || !resolvedUserRole) {
    const generated = await generateCustomScenarioRoles({
      title: trimmedTitle,
      contextDescription: trimmedContext,
      category,
      cefrLevel,
      userId
    });
    if (!resolvedAiRole) resolvedAiRole = generated.aiRole;
    if (!resolvedUserRole) resolvedUserRole = generated.userRole;
    if (!resolvedOpening && generated.openingMessage) {
      resolvedOpening = generated.openingMessage;
    }
  }

  // Tạo slug duy nhất
  const baseSlug = trimmedTitle
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
  const randomSuffix = Math.random().toString(36).substring(2, 7);
  const slug = `${baseSlug || 'custom-scenario'}-${randomSuffix}`;

  const generatedOpening =
    resolvedOpening ||
    `Hello! I am happy to practice English with you today in this scenario: "${trimmedTitle}". How are you doing?`;

  const newScenario = await Scenario.create({
    title: trimmedTitle,
    titleVi: (titleVi || '').trim(),
    slug,
    category,
    cefrLevel,
    contextDescription: trimmedContext,
    contextDescriptionVi: (contextDescriptionVi || trimmedContext).trim(),
    aiRole: resolvedAiRole || 'Conversation Partner',
    userRole: resolvedUserRole || 'Learner',
    objectives: Array.isArray(objectives) ? objectives : [objectives],
    openingMessage: generatedOpening,
    sampleVocabularies,
    icon,
    isCustom: true,
    createdBy: userId,
    isActive: true,
    status: 'published',
    version: 1,
    publishedAt: new Date()
  });

  return newScenario;
};

