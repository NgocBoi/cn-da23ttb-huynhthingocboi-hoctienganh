import mongoose from 'mongoose';
import { Scenario } from '../models/Scenario.js';
import { AppError } from '../middlewares/errorHandler.js';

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
  const filter = { isActive: true };

  // Lọc theo danh mục (Daily Life | Travel | Work)
  if (category && ['Daily Life', 'Travel', 'Work'].includes(category)) {
    filter.category = category;
  }

  // Lọc theo cấp độ CEFR (A1 | A2 | B1 | B2 | C1)
  if (cefrLevel && ['A1', 'A2', 'B1', 'B2', 'C1'].includes(cefrLevel)) {
    filter.cefrLevel = cefrLevel;
  }

  // Lọc theo nguồn gốc (hệ thống hay người dùng tự tạo)
  if (isCustom === 'true' || isCustom === true) {
    filter.isCustom = true;
    if (userId) {
      filter.createdBy = userId;
    }
  } else if (isCustom === 'false' || isCustom === false) {
    filter.isCustom = false;
  } else {
    // Mặc định: hiện toàn bộ tình huống chuẩn của hệ thống và tình huống tùy chỉnh của chính user này
    if (userId) {
      filter.$or = [
        { isCustom: false },
        { isCustom: true, createdBy: userId }
      ];
    } else {
      filter.isCustom = false;
    }
  }

  // Tìm kiếm theo từ khóa (tiêu đề, bối cảnh, vai trò)
  if (search && search.trim()) {
    const searchRegex = new RegExp(search.trim(), 'i');
    const searchCondition = {
      $or: [
        { title: searchRegex },
        { titleVi: searchRegex },
        { contextDescription: searchRegex },
        { contextDescriptionVi: searchRegex },
        { aiRole: searchRegex },
        { userRole: searchRegex }
      ]
    };

    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, searchCondition];
      delete filter.$or;
    } else {
      Object.assign(filter, searchCondition);
    }
  }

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

  if (!scenario || !scenario.isActive) {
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
    aiRole = 'AI Partner',
    userRole = 'Learner',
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

  // Tạo slug duy nhất
  const baseSlug = title
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
  const randomSuffix = Math.random().toString(36).substring(2, 7);
  const slug = `${baseSlug}-${randomSuffix}`;

  const generatedOpening =
    openingMessage && openingMessage.trim()
      ? openingMessage.trim()
      : `Hello! I am happy to practice English with you today in this scenario: "${title}". How are you doing?`;

  const newScenario = await Scenario.create({
    title: title.trim(),
    titleVi: (titleVi || '').trim(),
    slug,
    category,
    cefrLevel,
    contextDescription: contextDescription.trim(),
    contextDescriptionVi: (contextDescriptionVi || '').trim(),
    aiRole: aiRole.trim(),
    userRole: userRole.trim(),
    objectives: Array.isArray(objectives) ? objectives : [objectives],
    openingMessage: generatedOpening,
    sampleVocabularies,
    icon,
    isCustom: true,
    createdBy: userId,
    isActive: true
  });

  return newScenario;
};

