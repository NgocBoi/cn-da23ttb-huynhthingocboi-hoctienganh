import {
  getGameRecordsService,
  getGameWordsService,
  submitGameResultService
} from '../services/gameService.js';

export const getGameRecords = async (req, res, next) => {
  try {
    const data = await getGameRecordsService(req.user._id);
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

export const getGameWords = async (req, res, next) => {
  try {
    const { gameType, source, count } = req.query;
    const data = await getGameWordsService(req.user._id, {
      gameType,
      source,
      count
    });
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

export const submitGameResult = async (req, res, next) => {
  try {
    const data = await submitGameResultService(req.user._id, req.body || {});
    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};
