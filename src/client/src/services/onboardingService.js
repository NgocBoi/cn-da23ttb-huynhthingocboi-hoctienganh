import api from './api';

export const getOnboardingSurveyApi = async () => {
  const response = await api.get('/onboarding/survey');
  return response.data;
};

export const submitOnboardingSurveyApi = async (payload) => {
  const response = await api.post('/onboarding/submit', payload);
  return response.data;
};
