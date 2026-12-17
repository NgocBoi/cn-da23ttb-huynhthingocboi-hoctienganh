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
 * Khởi tạo phiên luyện nói AI từ danh sách từ vựng trong Sổ từ vựng (POST /api/sessions/start-vocab-speaking)
 * @param {Object} payload - { setTitle, vocabularies, cefrLevel }
 */
export const startVocabSpeakingSessionApi = async ({ setTitle, vocabularies, cefrLevel }) => {
  const response = await api.post('/sessions/start-vocab-speaking', {
    setTitle,
    vocabularies,
    cefrLevel
  });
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
 * Lấy danh sách từ vựng phát hiện trong hội thoại kèm trạng thái lưu & SRS
 */
export const getSessionDetectedVocabApi = async (sessionId) => {
  const response = await api.get(`/sessions/${sessionId}/vocabularies`);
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

const PENDING_TIME_QUEUE_KEY = 'speaking_ai_pending_time_batches';
const MONGO_ID_REGEX = /^[0-9a-fA-F]{24}$/;

export const getVietnamTodayDateString = () => {
  const vnTime = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return vnTime.toISOString().split('T')[0];
};

const readPendingTimeQueue = () => {
  try {
    const raw = localStorage.getItem(PENDING_TIME_QUEUE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writePendingTimeQueue = (items) => {
  try {
    if (!items || items.length === 0) {
      localStorage.removeItem(PENDING_TIME_QUEUE_KEY);
    } else {
      localStorage.setItem(PENDING_TIME_QUEUE_KEY, JSON.stringify(items.slice(-50)));
    }
  } catch {
    // Ignore quota errors
  }
};

const queuePendingTimeBatch = (item) => {
  if (!item || !item.sessionId || !item.batchId || !(item.activeSecondsDelta > 0)) return;
  const current = readPendingTimeQueue();
  if (current.some((x) => x.batchId === item.batchId)) return;
  current.push(item);
  writePendingTimeQueue(current);
};

const removePendingTimeBatch = (batchId) => {
  if (!batchId) return;
  const current = readPendingTimeQueue();
  const next = current.filter((x) => x.batchId !== batchId);
  if (next.length !== current.length) {
    writePendingTimeQueue(next);
  }
};

/**
 * Gửi tin nhắn của người dùng trong phiên và nhận phản xạ tiếp theo từ AI (hỗ trợ kèm audio & thời gian tương tác thực)
 * @param {string} sessionId
 * @param {Object} payload - { content, clientMessageId, inputMode, speechMetadata, audioFile, activeSecondsDelta, interactionBatchId }
 */
export const sendMessageApi = async (
  sessionId,
  {
    content,
    clientMessageId,
    inputMode = 'text',
    speechMetadata = null,
    audioFile = null,
    activeSecondsDelta = 0,
    interactionBatchId = null
  }
) => {
  let requestData;
  let headers = {};

  if (audioFile) {
    const formData = new FormData();
    formData.append('content', content);
    formData.append('clientMessageId', clientMessageId || '');
    formData.append('inputMode', inputMode);
    if (activeSecondsDelta > 0) {
      formData.append('activeSecondsDelta', String(Math.round(activeSecondsDelta)));
    }
    if (interactionBatchId) {
      formData.append('interactionBatchId', interactionBatchId);
    }
    if (speechMetadata) {
      formData.append(
        'speechMetadata',
        typeof speechMetadata === 'object' ? JSON.stringify(speechMetadata) : speechMetadata
      );
    }
    const ext = audioFile.type?.includes('wav')
      ? 'wav'
      : audioFile.type?.includes('mp4')
      ? 'mp4'
      : 'webm';
    formData.append('audio', audioFile, `record_${Date.now()}.${ext}`);
    requestData = formData;
    headers['Content-Type'] = 'multipart/form-data';
  } else {
    requestData = {
      content,
      clientMessageId,
      inputMode,
      speechMetadata,
      activeSecondsDelta: Math.round(Number(activeSecondsDelta) || 0),
      interactionBatchId
    };
  }

  const response = await api.post(`/sessions/${sessionId}/messages`, requestData, {
    headers,
    timeout: 45000 // Không để người học chờ vô hạn (server tự fallback sau ~25s)
  });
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
 * @param {Object} timingPayload - { activeSecondsDelta, interactionBatchId }
 */
export const completeSessionApi = async (sessionId, language = 'vi', timingPayload = {}) => {
  const response = await api.post(`/sessions/${sessionId}/complete`, {
    language,
    activeSecondsDelta: Math.round(Number(timingPayload?.activeSecondsDelta) || 0),
    interactionBatchId: timingPayload?.interactionBatchId || null
  });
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

/**
 * Cập nhật tiến độ giai đoạn trong luồng 6 bước AI-Powered Speaking Journey
 * @param {string} sessionId
 * @param {Object} payload - { phase, stageData, triggerSurprise, activeSecondsDelta, interactionBatchId }
 */
export const updateJourneyStageApi = async (sessionId, payload) => {
  const response = await api.patch(`/sessions/${sessionId}/journey`, payload);
  return response.data;
};

/**
 * Ghi nhận thời gian luyện nói thực tế theo khoảng tương tác (hỗ trợ keepalive khi đóng trình duyệt & queue offline)
 */
export const recordActiveTimeApi = async (
  sessionId,
  { activeSecondsDelta = 0, batchId = null, dateString = null } = {},
  { keepalive = false } = {}
) => {
  const secs = Math.round(Number(activeSecondsDelta) || 0);
  if (!sessionId || !MONGO_ID_REGEX.test(String(sessionId)) || secs <= 0) {
    return null;
  }

  const finalBatchId = batchId || `batch_${sessionId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const finalDateStr = dateString || getVietnamTodayDateString();
  const payload = {
    sessionId,
    activeSecondsDelta: secs,
    batchId: finalBatchId,
    dateString: finalDateStr
  };

  if (keepalive) {
    // Lưu vào hàng đợi trước phòng trường hợp tab đóng ngay khi chưa nhận phản hồi; nếu server nhận rồi sẽ tự dedup theo batchId
    queuePendingTimeBatch(payload);
    const token = localStorage.getItem('speaking_ai_token');
    try {
      fetch(`/api/sessions/${sessionId}/active-time`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          activeSecondsDelta: secs,
          batchId: finalBatchId,
          dateString: finalDateStr
        }),
        keepalive: true
      })
        .then((res) => {
          if (res.ok) removePendingTimeBatch(finalBatchId);
        })
        .catch(() => {});
    } catch {
      // Đã có hàng đợi offline xử lý ở lần mở lại trang
    }
    return null;
  }

  try {
    const response = await api.post(`/sessions/${sessionId}/active-time`, {
      activeSecondsDelta: secs,
      batchId: finalBatchId,
      dateString: finalDateStr
    });
    removePendingTimeBatch(finalBatchId);
    return response.data;
  } catch (err) {
    queuePendingTimeBatch(payload);
    return null;
  }
};

/**
 * Đẩy các khoảng thời gian chưa gửi được (khi mất mạng / đóng trình duyệt đột ngột) lên server
 */
export const flushPendingTimeBatchesApi = async () => {
  const token = localStorage.getItem('speaking_ai_token');
  if (!token) return;

  const pending = readPendingTimeQueue();
  if (pending.length === 0) return;

  for (const item of pending) {
    if (!item?.sessionId || !MONGO_ID_REGEX.test(String(item.sessionId)) || !(item.activeSecondsDelta > 0)) {
      removePendingTimeBatch(item?.batchId);
      continue;
    }
    try {
      await api.post(`/sessions/${item.sessionId}/active-time`, {
        activeSecondsDelta: item.activeSecondsDelta,
        batchId: item.batchId,
        dateString: item.dateString || getVietnamTodayDateString()
      });
      removePendingTimeBatch(item.batchId);
    } catch (err) {
      // Nếu session không còn tồn tại hoặc lỗi 4xx vĩnh viễn thì loại bỏ; lỗi mạng thì giữ lại
      const msg = String(err?.message || '');
      if (msg.includes('Không tìm thấy') || msg.includes('không hợp lệ')) {
        removePendingTimeBatch(item.batchId);
      }
    }
  }
};
