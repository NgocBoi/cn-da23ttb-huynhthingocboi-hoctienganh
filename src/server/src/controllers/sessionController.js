import * as sessionService from '../services/sessionService.js';
import User from '../models/User.js';
import { getEffectiveStreakDays } from '../utils/streakUtils.js';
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
 * @route   POST /api/sessions/start-vocab-speaking
 * @desc    Khởi tạo phiên hội thoại AI luyện nói kèm danh sách từ vựng mục tiêu từ Sổ từ vựng
 * @access  Private (JWT Required)
 */
export const startVocabSpeakingSession = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { setTitle, vocabularies, cefrLevel } = req.body;

    const result = await sessionService.startVocabSpeakingSession({
      userId,
      setTitle,
      vocabularies,
      requestedCefrLevel: cefrLevel
    });

    res.status(201).json({
      status: 'success',
      message: 'Khởi tạo phiên luyện nói từ vựng cùng AI thành công.',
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
    const {
      content,
      clientMessageId,
      inputMode,
      speechMetadata,
      activeSecondsDelta,
      interactionBatchId
    } = req.body;

    let audioUrl = null;
    let audioFilePath = null;
    if (req.file) {
      audioUrl = `/uploads/audio/${req.file.filename}`;
      audioFilePath = req.file.path;
    } else if (req.body.audioUrl) {
      audioUrl = req.body.audioUrl;
    }

    let parsedSpeechMetadata = speechMetadata;
    if (typeof speechMetadata === 'string') {
      try {
        parsedSpeechMetadata = JSON.parse(speechMetadata);
      } catch (e) {
        parsedSpeechMetadata = null;
      }
    }

    const audioDuration = Number(
      req.body.audioDuration || parsedSpeechMetadata?.audioDurationSeconds || 0
    );

    const result = await sessionService.sendMessage({
      sessionId: id,
      userId,
      content,
      clientMessageId,
      inputMode,
      speechMetadata: parsedSpeechMetadata,
      audioUrl,
      audioFilePath,
      audioDuration,
      activeSecondsDelta: Number(activeSecondsDelta || 0),
      interactionBatchId: interactionBatchId || null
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
    const activeSecondsDelta = Number(req.body?.activeSecondsDelta || 0);
    const interactionBatchId = req.body?.interactionBatchId || null;

    const session = await sessionService.completeSession({
      sessionId: id,
      userId,
      language,
      activeSecondsDelta,
      interactionBatchId
    });

    const updatedUser = await User.findById(userId)
      .select('xp streakDays lastActiveDate')
      .lean();
    const currentStreakDays = updatedUser ? getEffectiveStreakDays(updatedUser) : null;

    res.status(200).json({
      status: 'success',
      message: 'Đã kết thúc và đánh giá phiên luyện tập thành công.',
      data: {
        session,
        feedback: session.feedback,
        xpEarned: session.xpEarned || 0,
        streakDays: currentStreakDays,
        userStats: updatedUser
          ? {
              xp: updatedUser.xp || 0,
              streakDays: currentStreakDays,
              lastActiveDate: updatedUser.lastActiveDate || null
            }
          : null
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/sessions/:id/journey
 * @desc    Cập nhật giai đoạn và kết quả của quy trình 6 bước AI-Powered Speaking Journey
 * @access  Private (JWT Required)
 */
export const updateJourneyStage = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;
    const { phase, stageData, triggerSurprise, activeSecondsDelta, interactionBatchId } = req.body;

    const result = await sessionService.updateJourneyStage({
      sessionId: id,
      userId,
      phase,
      stageData,
      triggerSurprise: Boolean(triggerSurprise),
      activeSecondsDelta: Number(activeSecondsDelta || 0),
      interactionBatchId: interactionBatchId || null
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
 * @route   POST /api/sessions/:id/active-time
 * @desc    Ghi nhận thời gian luyện nói thực tế theo khoảng tương tác (idempotent theo batchId)
 * @access  Private (JWT Required)
 */
export const recordActiveTime = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;
    const { activeSecondsDelta, batchId, dateString } = req.body || {};

    const result = await sessionService.recordActiveTimeForSession({
      sessionId: id,
      userId,
      activeSecondsDelta: Number(activeSecondsDelta || 0),
      batchId: batchId || null,
      dateString: dateString || null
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
 * @route   GET /api/sessions/:id/vocabularies
 * @desc    Trích xuất từ vựng xuất hiện trong hội thoại kèm trạng thái Sổ từ cá nhân
 * @access  Private (JWT Required)
 */
export const getSessionVocabularies = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;
    const data = await sessionService.getSessionDetectedVocabularies({
      sessionId: id,
      userId
    });
    res.status(200).json({
      status: 'success',
      data
    });
  } catch (error) {
    next(error);
  }
};


