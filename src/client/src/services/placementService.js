import api from './api';

export const getPlacementQuestionsApi = async () => {
  const response = await api.get('/placement/questions');
  return response.data;
};

export const submitPlacementTestApi = async (payload) => {
  const response = await api.post('/placement/submit', payload);
  return response.data;
};

export const selfSelectCefrLevelApi = async (payload) => {
  const response = await api.put('/users/cefr-level', payload);
  return response.data;
};
