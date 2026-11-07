import api from './api';

/**
 * Khởi tạo một phiên luyện tập hội thoại mới (POST /api/sessions/start)
 * @param {Object} payload - { scenarioId, cefrLevel }
 */
export const startSessionApi = async ({ scenarioId, cefrLevel }) => {
  const response = await api.post('/sessions/start', { scenarioId, cefrLevel });
  return response.data;
};

/**
 * Lấy chi tiết thông tin và tin nhắn của một phiên
 * @param {string} sessionId
 */
export const getSessionByIdApi = async (sessionId) => {
  const response = await api.get(`/sessions/${sessionId}`);
  return response.data;
};

/**
 * Lấy danh sách lịch sử các phiên của người dùng
 * @param {Object} params - { status, limit, page }
 */
export const getUserSessionsApi = async (params = {}) => {
  const response = await api.get('/sessions', { params });
  return response.data;
};

/**
 * Xóa một phiên hội thoại
 * @param {string} sessionId
 */
export const deleteSessionApi = async (sessionId) => {
  const response = await api.delete(`/sessions/${sessionId}`);
  return response.data;
};

/**
 * Xóa toàn bộ lịch sử luyện tập
 */
export const clearUserSessionsApi = async () => {
  const response = await api.delete('/sessions');
  return response.data;
};

