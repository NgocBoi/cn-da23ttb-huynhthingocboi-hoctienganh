import api from './api';

/**
 * Lấy danh sách tình huống giao tiếp theo bộ lọc
 * @param {Object} params - { category, cefrLevel, search, isCustom }
 */
export const getScenariosApi = async (params = {}) => {
  const response = await api.get('/scenarios', { params });
  return response.data;
};

/**
 * Lấy chi tiết một tình huống theo ID hoặc slug
 * @param {string} id - ID hoặc slug của tình huống
 */
export const getScenarioByIdApi = async (id) => {
  const response = await api.get(`/scenarios/${id}`);
  return response.data;
};

/**
 * Tạo một tình huống giao tiếp tùy chỉnh do người học tự tạo
 * @param {Object} payload - Dữ liệu tình huống
 */
export const createScenarioApi = async (payload) => {
  const response = await api.post('/scenarios', payload);
  return response.data;
};

