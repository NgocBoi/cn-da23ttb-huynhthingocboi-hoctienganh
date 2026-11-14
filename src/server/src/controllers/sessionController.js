import * as sessionService from '../services/sessionService.js';
import { AppError } from '../middlewares/errorHandler.js';

/**
 * @route   POST /api/sessions/start
 * @desc    Khởi tạo phiên hội thoại mới và sinh câu thoại mở đầu của AI
 * @access  Private (JWT Required)
 */
export const startSession = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { scenarioId, cefrLevel } = req.body;

    if (!scenarioId) {
      throw new AppError('Mã tình huống (scenarioId) là bắt buộc để bắt đầu phiên luyện tập.', 400, 'MISSING_SCENARIO_ID');
    }

    const result = await sessionService.startSession({
      userId,
      scenarioId,
      requestedCefrLevel: cefrLevel
    });

    res.status(201).json({
      status: 'success',
      message: 'Khởi tạo phiên luyện tập thành công.',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/sessions/:id
 * @desc    Lấy chi tiết transcript và trạng thái của một phiên hội thoại
 * @access  Private (JWT Required)
 */
export const getSessionById = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;

    const session = await sessionService.getSessionById({ sessionId: id, userId });

    res.status(200).json({
      status: 'success',
      data: {
        session
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/sessions
 * @desc    Lấy danh sách các phiên luyện tập của người dùng
 * @access  Private (JWT Required)
 */
export const getUserSessions = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { status, limit, page } = req.query;

    const result = await sessionService.getUserSessions({
      userId,
      status,
      limit,
      page
    });

    res.status(200).json({
      status: 'success',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/sessions/:id
 * @desc    Xóa một phiên hội thoại khỏi lịch sử
 * @access  Private (JWT Required)
 */
export const deleteSession = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;

    await sessionService.deleteSession({ sessionId: id, userId });

    res.status(200).json({
      status: 'success',
      message: 'Đã xóa phiên luyện tập thành công.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/sessions
 * @desc    Xóa toàn bộ lịch sử luyện tập của người dùng
 * @access  Private (JWT Required)
 */
export const clearUserSessions = async (req, res, next) => {
  try {
    const userId = req.user._id;

    await sessionService.clearUserSessions(userId);

    res.status(200).json({
      status: 'success',
      message: 'Đã dọn sạch toàn bộ lịch sử luyện tập.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/sessions/:id/messages
 * @desc    Gửi tin nhắn của người dùng và nhận câu thoại phản hồi của AI
 * @access  Private (JWT Required)
 */
export const sendMessage = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;
    const { content, clientMessageId, inputMode, speechMetadata } = req.body;

    const result = await sessionService.sendMessage({
      sessionId: id,
      userId,
      content,
      clientMessageId,
      inputMode,
      speechMetadata
    });

    res.status(200).json({
      status: 'success',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/sessions/:id/hint
 * @desc    Xin gợi ý từ khóa và câu trả lời mẫu theo ngữ cảnh lượt hiện tại
 * @access  Private (JWT Required)
 */
export const getSessionHint = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;
    const language = req.body?.language || req.user?.preferences?.language || 'vi';

    const result = await sessionService.getSessionHint({
      sessionId: id,
      userId,
      language
    });

    res.status(200).json({
      status: 'success',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/sessions/:id/complete
 * @desc    Đánh dấu kết thúc phiên luyện tập, chấm điểm AI 4 khía cạnh & cộng XP
 * @access  Private (JWT Required)
 */
export const completeSession = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;
    const language = req.body?.language || req.user?.preferences?.language || 'vi';

    const session = await sessionService.completeSession({
      sessionId: id,
      userId,
      language
    });

    res.status(200).json({
      status: 'success',
      message: 'Đã kết thúc và đánh giá phiên luyện tập thành công.',
      data: {
        session,
        feedback: session.feedback,
        xpEarned: session.xpEarned || 0
      }
    });
  } catch (error) {
    next(error);
  }
};

