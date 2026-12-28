import fs from 'fs';
import {
  getVocabulariesService,
  createVocabularyService,
  bulkCreateVocabulariesService,
  updateVocabularyService,
  updateVocabularyStatusService,
  deleteVocabularyService,
  getCategoriesService,
  createCategoryService,
  updateCategoryService,
  deleteCategoryService,
  getDailyReviewService,
  evaluateVocabSentenceService,
  deductHintXpService
} from '../services/vocabularyService.js';
import {
  listPresetSetsService,
  getPresetSetDetailService
} from '../services/presetVocabService.js';
import {
  listVocabTopicsService,
  getTopicVocabDetailService,
  getScenarioMasterVocabService,
  listFoundationStagesService,
  getFoundationStageDetailService,
  getMispronouncedWordsService
} from '../services/masterVocabService.js';
import { lookupWordService } from '../services/dictionaryService.js';
import {
  assessPronunciationFromFile,
  isAzureSpeechConfigured
} from '../services/azureSpeechService.js';

export const getVocabularies = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { status, search, scenarioId, collectionName } = req.query;
    const data = await getVocabulariesService(userId, {
      status,
      search,
      scenarioId,
      collectionName
    });
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

export const createVocabulary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const data = await createVocabularyService(userId, req.body);
    res.status(201).json({
      success: true,
      message: data.isNewWord
        ? 'Đã lưu từ vựng mới vào sổ tay'
        : 'Đã cập nhật từ vựng trong sổ tay',
      data: data.vocabulary,
      xpAdded: data.xpAdded || 0
    });
  } catch (error) {
    next(error);
  }
};

export const bulkCreateVocabularies = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const data = await bulkCreateVocabulariesService(userId, req.body || {});
    res.status(201).json({
      success: true,
      message: `Đã lưu ${data.totalProcessed} từ vựng vào bộ từ`,
      data,
      xpAdded: data.xpAdded || 0
    });
  } catch (error) {
    next(error);
  }
};

export const updateVocabulary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;
    const vocabulary = await updateVocabularyService(userId, id, req.body || {});
    res.status(200).json({
      success: true,
      message: 'Cập nhật từ vựng thành công',
      data: vocabulary
    });
  } catch (error) {
    next(error);
  }
};

export const updateVocabularyStatus = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;
    const { status, accuracy } = req.body;
    const result = await updateVocabularyStatusService(userId, id, { status, accuracy });
    res.status(200).json({
      success: true,
      message: 'Cập nhật trạng thái từ vựng thành công',
      data: result.vocabulary || result,
      xpAdded: result.xpAdded || 0
    });
  } catch (error) {
    next(error);
  }
};

export const deleteVocabulary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;
    await deleteVocabularyService(userId, id);
    res.status(200).json({
      success: true,
      message: 'Đã xóa từ vựng khỏi sổ tay'
    });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const categories = await getCategoriesService(userId);
    res.status(200).json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const category = await createCategoryService(userId, req.body || {});
    res.status(201).json({
      success: true,
      message: 'Đã tạo danh mục từ vựng',
      data: category
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;
    const category = await updateCategoryService(userId, id, req.body || {});
    res.status(200).json({
      success: true,
      message: 'Cập nhật danh mục thành công',
      data: category
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;
    const { deleteWords } = req.query;
    const data = await deleteCategoryService(userId, id, { deleteWords });
    res.status(200).json({
      success: true,
      message: 'Đã xóa danh mục từ vựng',
      data
    });
  } catch (error) {
    next(error);
  }
};

export const getPresetSets = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const sets = await listPresetSetsService(userId);
    res.status(200).json({
      success: true,
      data: sets
    });
  } catch (error) {
    next(error);
  }
};

export const getPresetSetDetail = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { slug } = req.params;
    const { page, limit, search, letter } = req.query;
    const data = await getPresetSetDetailService(userId, slug, {
      page,
      limit,
      search,
      letter
    });
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

export const getVocabTopics = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const data = await listVocabTopicsService(userId);
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

export const getVocabTopicDetail = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { category } = req.params;
    const { page, limit, search, letter, cefr, scenarioSlug } = req.query;
    const data = await getTopicVocabDetailService(userId, decodeURIComponent(category), {
      page,
      limit,
      search,
      letter,
      cefr,
      scenarioSlug
    });
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

export const getScenarioMasterVocab = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { slugOrId } = req.params;
    const enrichVi = req.query.enrichVi === '1' || req.query.enrichVi === 'true';
    const data = await getScenarioMasterVocabService(userId, decodeURIComponent(slugOrId), {
      enrichVi
    });
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

export const getFoundationStages = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const data = await listFoundationStagesService(userId);
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

export const getFoundationStageDetail = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { cefr, stageNumber } = req.params;
    const data = await getFoundationStageDetailService(userId, cefr, stageNumber);
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

export const getMispronouncedWords = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const data = await getMispronouncedWordsService(userId);
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

export const assessVocabPronunciation = async (req, res, next) => {
  try {
    const word = String(req.body?.word || '').trim();
    if (!req.file?.path || !word) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu file ghi âm hoặc từ vựng cần chấm phát âm'
      });
    }

    if (!isAzureSpeechConfigured()) {
      return res.status(200).json({
        success: true,
        azureConfigured: false,
        data: null
      });
    }

    const assessment = await assessPronunciationFromFile({
      audioFilePath: req.file.path,
      referenceText: word,
      language: 'en-US'
    });

    res.status(200).json({
      success: true,
      azureConfigured: true,
      data: assessment
    });
  } catch (error) {
    next(error);
  } finally {
    if (req.file?.path) {
      await fs.promises.unlink(req.file.path).catch(() => {});
    }
  }
};

export const lookupDictionaryWord = async (req, res, next) => {
  try {
    const { word } = req.query;
    const data = await lookupWordService(word);
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

export const getDailyReview = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { limit, status, scenarioId, collectionName, sourceDataset, dueOnly, random } = req.query;
    const data = await getDailyReviewService(userId, {
      limit,
      status,
      scenarioId,
      collectionName,
      sourceDataset,
      dueOnly,
      random
    });
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

export const evaluateVocabSentence = async (req, res, next) => {
  try {
    const data = await evaluateVocabSentenceService(req.body || {});
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

export const deductHintXp = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { vocabularyId } = req.body;
    const result = await deductHintXpService(userId, { vocabularyId });
    res.status(200).json({
      success: true,
      message: 'Đã trừ 7 XP khi mở gợi ý từ vựng',
      data: result
    });
  } catch (error) {
    next(error);
  }
};
