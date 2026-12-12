import * as placementService from '../services/placementService.js';

export const getQuestions = async (req, res, next) => {
  try {
    const data = await placementService.getPlacementQuestions(req.user?._id);
    res.status(200).json({
      message: 'Lấy ngân hàng câu hỏi thành công',
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const submitTest = async (req, res, next) => {
  try {
    const result = await placementService.submitPlacementTest(req.user._id, req.body);
    res.status(200).json({
      message: 'Nộp bài đánh giá thành công',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const selfSelectLevel = async (req, res, next) => {
  try {
    const { cefrLevel, learningGoal } = req.body;
    const result = await placementService.selfSelectCefrLevel(req.user._id, {
      cefrLevel,
      learningGoal,
    });
    res.status(200).json({
      message: 'Cập nhật trình độ CEFR thành công',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
