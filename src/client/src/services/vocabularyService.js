import api from './api';

export const getVocabulariesApi = async (params = {}) => {
  const response = await api.get('/vocabularies', { params });
  return response.data;
};

export const createVocabularyApi = async (data) => {
  const response = await api.post('/vocabularies', data);
  return response.data;
};

export const bulkCreateVocabulariesApi = async (payload) => {
  const response = await api.post('/vocabularies/bulk', payload);
  return response.data;
};

export const updateVocabularyApi = async (id, data) => {
  const response = await api.put(`/vocabularies/${id}`, data);
  return response.data;
};

export const updateVocabularyStatusApi = async (id, status, accuracy) => {
  const payload = { status };
  if (typeof accuracy === 'number' && !Number.isNaN(accuracy)) {
    payload.accuracy = accuracy;
  }
  const response = await api.patch(`/vocabularies/${id}/status`, payload);
  return response.data;
};

export const deleteVocabularyApi = async (id) => {
  const response = await api.delete(`/vocabularies/${id}`);
  return response.data;
};

export const getVocabCategoriesApi = async () => {
  const response = await api.get('/vocabularies/categories');
  return response.data;
};

export const createVocabCategoryApi = async (data) => {
  const response = await api.post('/vocabularies/categories', data);
  return response.data;
};

export const updateVocabCategoryApi = async (id, data) => {
  const response = await api.put(`/vocabularies/categories/${id}`, data);
  return response.data;
};

export const deleteVocabCategoryApi = async (id, deleteWords = false) => {
  const response = await api.delete(`/vocabularies/categories/${id}`, {
    params: { deleteWords }
  });
  return response.data;
};

export const getPresetVocabSetsApi = async () => {
  const response = await api.get('/vocabularies/presets');
  return response.data;
};

export const getPresetVocabSetDetailApi = async (slug, params = {}) => {
  const response = await api.get(`/vocabularies/presets/${encodeURIComponent(slug)}`, {
    params
  });
  return response.data;
};

export const getVocabTopicsApi = async () => {
  const response = await api.get('/vocabularies/topics');
  return response.data;
};

export const getVocabTopicDetailApi = async (category, params = {}) => {
  const response = await api.get(`/vocabularies/topics/${encodeURIComponent(category)}`, {
    params
  });
  return response.data;
};

export const getScenarioMasterVocabApi = async (slugOrId, params = {}) => {
  const response = await api.get(`/vocabularies/scenarios/${encodeURIComponent(slugOrId)}/words`, {
    params
  });
  return response.data;
};

export const getFoundationStagesApi = async () => {
  const response = await api.get('/vocabularies/stages');
  return response.data;
};

export const getFoundationStageDetailApi = async (cefr, stageNumber) => {
  const response = await api.get(
    `/vocabularies/stages/${encodeURIComponent(cefr)}/${stageNumber}`
  );
  return response.data;
};

export const getMispronouncedWordsApi = async () => {
  const response = await api.get('/vocabularies/mispronounced');
  return response.data;
};

export const assessVocabPronunciationApi = async (audioBlob, word) => {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'vocab_pron.wav');
  formData.append('word', word);
  const response = await api.post('/vocabularies/assess-pronunciation', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const lookupDictionaryWordApi = async (word) => {
  const response = await api.get('/vocabularies/dictionary/lookup', {
    params: { word }
  });
  return response.data;
};

export const getDailyReviewApi = async (paramsOrLimit = 15) => {
  const params =
    typeof paramsOrLimit === 'object' && paramsOrLimit !== null
      ? paramsOrLimit
      : { limit: paramsOrLimit };
  const response = await api.get('/vocabularies/daily-review', { params });
  return response.data;
};

export const evaluateVocabSentenceApi = async (payload) => {
  const response = await api.post('/vocabularies/evaluate-sentence', payload);
  return response.data;
};

export const deductHintXpApi = async (vocabularyId) => {
  const response = await api.post('/vocabularies/hint-penalty', { vocabularyId });
  return response.data;
};
