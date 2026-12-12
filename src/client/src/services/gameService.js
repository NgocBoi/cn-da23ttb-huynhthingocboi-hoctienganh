import api from './api';

export const getGameRecordsApi = async () => {
  const response = await api.get('/games/records');
  return response.data;
};

export const getGameWordsApi = async (params = {}) => {
  const response = await api.get('/games/words', { params });
  return response.data;
};

export const submitGameResultApi = async (payload) => {
  const response = await api.post('/games/results', payload);
  return response.data;
};
