import api from './api';

export const getVocabulariesApi = async (params = {}) => {
  const response = await api.get('/vocabularies', { params });
  return response.data;
};

export const createVocabularyApi = async (data) => {
  const response = await api.post('/vocabularies', data);
  return response.data;
};

export const updateVocabularyStatusApi = async (id, status) => {
  const response = await api.patch(`/vocabularies/${id}/status`, { status });
  return response.data;
};

export const deleteVocabularyApi = async (id) => {
  const response = await api.delete(`/vocabularies/${id}`);
  return response.data;
};

export const getDailyReviewApi = async (limit = 10) => {
  const response = await api.get('/vocabularies/daily-review', { params: { limit } });
  return response.data;
};

export const deductHintXpApi = async (vocabularyId) => {
  const response = await api.post('/vocabularies/hint-penalty', { vocabularyId });
  return response.data;
};

