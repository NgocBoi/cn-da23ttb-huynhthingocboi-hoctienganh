import mongoose from 'mongoose';
import { ConversationSession } from '../models/ConversationSession.js';
import { Scenario } from '../models/Scenario.js';
import { User } from '../models/User.js';
import { AppError } from '../middlewares/errorHandler.js';
import * as aiConversationService from './aiConversationService.js';

/**
 * Khởi tạo một phiên luyện tập giao tiếp mới (POST /api/sessions/start)
 * @param {string} userId - ID người học
 * @param {string} scenarioId - ID hoặc slug của tình huống
 * @param {string} requestedCefrLevel - Cấp độ CEFR người học chọn (tùy chọn)
 */
export const startSession = async ({ userId, scenarioId, requestedCefrLevel }) => {
  // 1. Kiểm tra tình huống tồn tại và đang hoạt động
  let scenario = null;
  if (mongoose.Types.ObjectId.isValid(scenarioId)) {
    scenario = await Scenario.findById(scenarioId);
  }
  if (!scenario) {
    scenario = await Scenario.findOne({ slug: scenarioId.toLowerCase(), isActive: true });
  }

  if (!scenario || !scenario.isActive) {
    throw new AppError(
      'Tình huống giao tiếp không tồn tại hoặc đã tạm dừng hoạt động.',
      404,
      'SCENARIO_NOT_FOUND'
    );
  }

  // 2. Xác định trình độ CEFR áp dụng cho phiên này
  let effectiveCefr = requestedCefrLevel;
  if (!effectiveCefr || !['A1', 'A2', 'B1', 'B2', 'C1'].includes(effectiveCefr)) {
    const user = await User.findById(userId);
    effectiveCefr = user?.cefrLevel || scenario.cefrLevel || 'A1';
  }

  // 3. Sinh câu thoại mở đầu tự nhiên từ AI
  const openingText = await aiConversationService.generateOpeningMessage({
    scenario,
    cefrLevel: effectiveCefr
  });

  const initialAiMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    clientMessageId: `init_${Date.now()}`,
    sender: 'ai',
    content: openingText,
    inputMode: 'system',
    createdAt: new Date()
  };

  // 4. Tạo bản ghi ConversationSession mới trong MongoDB
  const newSession = await ConversationSession.create({
    userId,
    scenarioId: scenario._id,
    cefrLevel: effectiveCefr,
    status: 'in_progress',
    startedAt: new Date(),
    messages: [initialAiMessage],
    completedObjectives: [],
    feedback: {
      status: 'pending'
    }
  });

  return {
    session: newSession,
    scenario
  };
};

/**
 * Lấy thông tin chi tiết một phiên hội thoại
 * @param {string} sessionId - ID phiên
 * @param {string} userId - ID người dùng sở hữu
 */
export const getSessionById = async ({ sessionId, userId }) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new AppError('Định dạng mã phiên hội thoại không hợp lệ.', 400, 'INVALID_SESSION_ID');
  }

  const session = await ConversationSession.findById(sessionId).populate('scenarioId');
  if (!session) {
    throw new AppError('Không tìm thấy phiên luyện tập yêu cầu.', 404, 'SESSION_NOT_FOUND');
  }

  // Kiểm tra quyền sở hữu
  if (session.userId.toString() !== userId.toString()) {
    throw new AppError('Bạn không có quyền truy cập vào phiên luyện tập này.', 403, 'FORBIDDEN_RESOURCE');
  }

  return session;
};

/**
 * Lấy danh sách lịch sử các phiên luyện tập của người dùng
 * @param {string} userId - ID người dùng
 * @param {Object} query - Bộ lọc status, limit, page
 */
export const getUserSessions = async ({ userId, status, limit = 20, page = 1 }) => {
  const filter = { userId };
  if (status && ['in_progress', 'completed', 'abandoned', 'failed'].includes(status)) {
    filter.status = status;
  }

  const skip = (Math.max(1, page) - 1) * limit;

  const [sessions, total] = await Promise.all([
    ConversationSession.find(filter)
      .populate('scenarioId', 'title titleVi icon category cefrLevel')
      .sort({ startedAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    ConversationSession.countDocuments(filter)
  ]);

  return {
    sessions,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / limit)
  };
};

/**
 * Xóa một phiên luyện tập khỏi lịch sử
 */
export const deleteSession = async ({ sessionId, userId }) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new AppError('Định dạng mã phiên hội thoại không hợp lệ.', 400, 'INVALID_SESSION_ID');
  }

  const session = await ConversationSession.findById(sessionId);
  if (!session) {
    throw new AppError('Không tìm thấy phiên luyện tập cần xóa.', 404, 'SESSION_NOT_FOUND');
  }

  if (session.userId.toString() !== userId.toString()) {
    throw new AppError('Bạn không có quyền xóa phiên luyện tập này.', 403, 'FORBIDDEN_RESOURCE');
  }

  await ConversationSession.findByIdAndDelete(sessionId);
  return { success: true };
};

/**
 * Xóa toàn bộ lịch sử luyện tập của người dùng
 */
export const clearUserSessions = async (userId) => {
  await ConversationSession.deleteMany({ userId });
  return { success: true };
};

