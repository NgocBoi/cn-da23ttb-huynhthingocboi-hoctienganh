import * as onboardingSurveyService from '../services/onboardingSurveyService.js';

export const getSurvey = async (req, res, next) => {
  try {
    const data = await onboardingSurveyService.getPublicOnboardingSurvey();
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
};

export const submitSurvey = async (req, res, next) => {
  try {
    const data = await onboardingSurveyService.submitOnboardingSurvey(req.user._id, req.body);
    res.status(200).json({
      message: 'Thiết lập trải nghiệm học tập thành công',
      data
    });
  } catch (error) {
    next(error);
  }
};
