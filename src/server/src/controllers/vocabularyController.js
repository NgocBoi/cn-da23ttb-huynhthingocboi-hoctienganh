import {
  getVocabulariesService,
  createVocabularyService,
  updateVocabularyStatusService,
  deleteVocabularyService,
  getDailyReviewService,
  deductHintXpService
} from '../services/vocabularyService.js';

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

export const updateVocabularyStatus = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;
    const { status } = req.body;
    const result = await updateVocabularyStatusService(userId, id, status);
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

export const getDailyReview = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { limit } = req.query;
    const data = await getDailyReviewService(userId, limit);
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
