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
 * Gửi tin nhắn của người dùng trong phiên và nhận phản xạ tiếp theo từ AI
 * @param {string} sessionId
 * @param {Object} payload - { content, clientMessageId, inputMode, speechMetadata }
 */
export const sendMessageApi = async (sessionId, { content, clientMessageId, inputMode = 'text', speechMetadata = null }) => {
  const response = await api.post(
    `/sessions/${sessionId}/messages`,
    {
      content,
      clientMessageId,
      inputMode,
      speechMetadata
    },
    { timeout: 45000 } // Không để người học chờ vô hạn (server tự fallback sau ~25s)
  );
  return response.data;
};

/**
 * Xin gợi ý từ khóa và câu trả lời mẫu theo ngữ cảnh lượt hiện tại (POST /api/sessions/:id/hint)
 * @param {string} sessionId
 * @param {string} language - 'vi' | 'en'
 */
export const getSessionHintApi = async (sessionId, language = 'vi') => {
  const response = await api.post(`/sessions/${sessionId}/hint`, { language });
  return response.data;
};

/**
 * Kết thúc phiên luyện tập và nhận đánh giá AI 4 khía cạnh (POST /api/sessions/:id/complete)
 * @param {string} sessionId
 * @param {string} language - 'vi' | 'en'
 */
export const completeSessionApi = async (sessionId, language = 'vi') => {
  const response = await api.post(`/sessions/${sessionId}/complete`, { language });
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
