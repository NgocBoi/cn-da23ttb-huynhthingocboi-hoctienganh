import mongoose from 'mongoose';
import { ConversationSession } from '../models/ConversationSession.js';
import { Scenario } from '../models/Scenario.js';
import { User } from '../models/User.js';
import { XPTransaction } from '../models/XPTransaction.js';
import { AppError } from '../middlewares/errorHandler.js';
import * as aiConversationService from './aiConversationService.js';
import * as feedbackService from './feedbackService.js';
import * as gamificationService from './gamificationService.js';
import { syncSpeakingTimeForSession } from './speakingTimeService.js';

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
    scenario = await Scenario.findOne({ slug: String(scenarioId).toLowerCase(), isActive: true });
  }
  if (!scenario) {
    // Tìm kiếm linh hoạt theo slug tương đối hoặc tiêu đề
    const cleanId = String(scenarioId).replace(/^default_scenario_/, '');
    scenario = await Scenario.findOne({
      $or: [
        { slug: cleanId.toLowerCase() },
        { slug: new RegExp(cleanId, 'i') },
        { title: new RegExp(cleanId.replace(/[-_]/g, ' '), 'i') }
      ],
      isActive: true
    });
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
  // Chỉ lấy các phiên chưa bị xóa khỏi lịch sử
  const filter = { userId, isDeleted: { $ne: true } };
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
 * ĐẢM BẢO BẢO TOÀN THỜI GIAN LUYỆN NÓI:
 * Trước khi ẩn phiên khỏi lịch sử, đồng bộ toàn bộ thời gian luyện nói vào SpeakingTimeLog
 * để thành tựu học tập không bao giờ bị trừ đi.
 */
export const deleteSession = async ({ sessionId, userId }) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new AppError('Định dạng mã phiên hội thoại không hợp lệ.', 400, 'INVALID_SESSION_ID');
  }

  const session = await ConversationSession.findById(sessionId).populate('scenarioId');
  if (!session) {
    throw new AppError('Không tìm thấy phiên luyện tập cần xóa.', 404, 'SESSION_NOT_FOUND');
  }

  if (session.userId.toString() !== userId.toString()) {
    throw new AppError('Bạn không có quyền xóa phiên luyện tập này.', 403, 'FORBIDDEN_RESOURCE');
  }

  // 1. Lưu bảo toàn vĩnh viễn thời gian luyện nói của phiên vào SpeakingTimeLog
  try {
    await syncSpeakingTimeForSession(session);
  } catch (err) {
    console.warn('[deleteSession] Không thể đồng bộ thời gian luyện nói:', err.message);
  }

  // 2. Ẩn phiên khỏi danh sách lịch sử hội thoại (soft-delete)
  session.isDeleted = true;
  await session.save();

  return { success: true };
};

/**
 * Xóa toàn bộ lịch sử luyện tập của người dùng
 * ĐẢM BẢO BẢO TOÀN THỜI GIAN LUYỆN NÓI:
 * Đồng bộ toàn bộ các phiên vào SpeakingTimeLog trước khi ẩn.
 */
export const clearUserSessions = async (userId) => {
  try {
    const sessions = await ConversationSession.find({ userId, isDeleted: { $ne: true } }).populate('scenarioId');
    for (const sess of sessions) {
      await syncSpeakingTimeForSession(sess);
    }
  } catch (err) {
    console.warn('[clearUserSessions] Không thể đồng bộ thời gian luyện nói:', err.message);
  }

  // Ẩn toàn bộ phiên khỏi danh sách lịch sử (soft-delete)
  await ConversationSession.updateMany({ userId }, { $set: { isDeleted: true } });
  return { success: true };
};

/**
 * Gửi tin nhắn của người học và nhận phản hồi tiếp theo từ AI (POST /api/sessions/:id/messages)
 * @param {Object} params
 */
export const sendMessage = async ({
  sessionId,
  userId,
  content,
  clientMessageId,
  inputMode = 'text',
  speechMetadata = null
}) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new AppError('Định dạng mã phiên hội thoại không hợp lệ.', 400, 'INVALID_SESSION_ID');
  }

  if (!content || !content.trim()) {
    throw new AppError('Nội dung tin nhắn không được để trống.', 400, 'EMPTY_MESSAGE_CONTENT');
  }

  const session = await ConversationSession.findById(sessionId).populate('scenarioId');
  if (!session) {
    throw new AppError('Không tìm thấy phiên luyện tập.', 404, 'SESSION_NOT_FOUND');
  }

  if (session.userId.toString() !== userId.toString()) {
    throw new AppError('Bạn không có quyền gửi tin nhắn trong phiên luyện tập này.', 403, 'FORBIDDEN_RESOURCE');
  }

  if (session.status === 'completed') {
    throw new AppError('Phiên luyện tập này đã kết thúc.', 400, 'SESSION_ALREADY_COMPLETED');
  }

  // Idempotency: Kiểm tra nếu clientMessageId đã từng được xử lý
  if (clientMessageId) {
    const existingMsg = session.messages.find((m) => m.clientMessageId === clientMessageId);
    if (existingMsg) {
      const msgIndex = session.messages.indexOf(existingMsg);
      const nextAiMsg = session.messages[msgIndex + 1];
      return {
        isDuplicate: true,
        userMessage: existingMsg,
        aiMessage: nextAiMsg || null,
        session
      };
    }
  }

  // 1. Tạo tin nhắn của người dùng
  const userMsgId = `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const userMessage = {
    id: userMsgId,
    clientMessageId: clientMessageId || `client_${Date.now()}`,
    sender: 'user',
    content: content.trim(),
    inputMode: inputMode === 'voice' ? 'voice' : 'text',
    speechMetadata: speechMetadata || null,
    createdAt: new Date()
  };

  session.messages.push(userMessage);

  // 2. Gọi AI tạo phản xạ tiếp theo theo đúng vai diễn
  const aiTurnResult = await aiConversationService.generateNextTurn({
    scenario: session.scenarioId,
    cefrLevel: session.cefrLevel,
    messages: session.messages.slice(0, -1),
    newUserMessage: userMessage.content
  });

  // 3. Tạo tin nhắn phản hồi của AI
  const aiMsgId = `msg_${Date.now() + 1}_${Math.random().toString(36).substring(2, 7)}`;
  const aiMessage = {
    id: aiMsgId,
    clientMessageId: `ai_${Date.now()}`,
    sender: 'ai',
    content: aiTurnResult.reply,
    inputMode: 'system',
    createdAt: new Date()
  };

  session.messages.push(aiMessage);

  // 4. Cập nhật các mục tiêu đã hoàn thành (nếu có) - bảo đảm luôn là kiểu [Number]
  if (Array.isArray(aiTurnResult.completedObjectives) && aiTurnResult.completedObjectives.length > 0) {
    const rawObjectives = Array.isArray(session.scenarioId?.objectives)
      ? session.scenarioId.objectives
      : [];

    const newIndices = [];
    aiTurnResult.completedObjectives.forEach((item) => {
      if (typeof item === 'number' && !isNaN(item)) {
        newIndices.push(item);
      } else if (typeof item === 'string') {
        const parsed = parseInt(item, 10);
        if (!isNaN(parsed)) {
          newIndices.push(parsed);
        } else {
          // Nếu AI trả về nguyên văn chuỗi mục tiêu, map sang index trong scenario.objectives
          const foundIdx = rawObjectives.findIndex((obj) => {
            const objText = typeof obj === 'string' ? obj : obj?.en || obj?.text || '';
            return objText.includes(item) || item.includes(objText);
          });
          if (foundIdx !== -1) {
            newIndices.push(foundIdx);
          }
        }
      }
    });

    const existing = (session.completedObjectives || []).filter(
      (x) => typeof x === 'number' && !isNaN(x)
    );
    session.completedObjectives = Array.from(new Set([...existing, ...newIndices]));
  }

  // 5. Cập nhật thời lượng luyện tập ước tính
  const now = new Date();
  const start = session.startedAt ? new Date(session.startedAt) : now;
  session.durationSeconds = Math.max(
    session.durationSeconds || 0,
    Math.round((now.getTime() - start.getTime()) / 1000)
  );

  // 6. Lưu lại vào MongoDB
  await session.save();

  // 7. Đồng bộ tự động vào SpeakingTimeLog
  syncSpeakingTimeForSession(session).catch((e) =>
    console.warn('[sendMessage] Không thể đồng bộ thời gian luyện nói:', e.message)
  );

  return {
    isDuplicate: false,
    userMessage,
    aiMessage,
    completedObjectives: session.completedObjectives,
    conversationStatus: aiTurnResult.conversationStatus || 'continue',
    session
  };
};

/**
 * Xin gợi ý (Hint) theo câu thoại AI mới nhất trong phiên (POST /api/sessions/:id/hint)
 */
export const getSessionHint = async ({ sessionId, userId, language = 'vi' }) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new AppError('Định dạng mã phiên hội thoại không hợp lệ.', 400, 'INVALID_SESSION_ID');
  }

  const session = await ConversationSession.findById(sessionId).populate('scenarioId');
  if (!session) {
    throw new AppError('Không tìm thấy phiên luyện tập.', 404, 'SESSION_NOT_FOUND');
  }

  if (session.userId.toString() !== userId.toString()) {
    throw new AppError('Bạn không có quyền truy cập vào phiên luyện tập này.', 403, 'FORBIDDEN_RESOURCE');
  }

  const lastAiMsg = [...(session.messages || [])].reverse().find((m) => m.sender === 'ai');
  const explainLanguage = language === 'en' ? 'English' : 'Vietnamese';

  const hint = await aiConversationService.generateHint({
    scenario: session.scenarioId,
    cefrLevel: session.cefrLevel,
    lastAiMessage: lastAiMsg?.content || session.scenarioId?.openingMessage || '',
    explainLanguage
  });

  return {
    hint,
    lastAiMessage: lastAiMsg?.content || ''
  };
};

/**
 * Đánh dấu kết thúc phiên luyện tập, gọi Gemini chấm điểm 4 khía cạnh & cộng XP (POST /api/sessions/:id/complete)
 * Đảm bảo tính Idempotent: gọi lại nhiều lần trên cùng 1 phiên đã hoàn tất không chấm lại hoặc cộng trùng XP.
 */
export const completeSession = async ({ sessionId, userId, language = 'vi' }) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new AppError('Định dạng mã phiên hội thoại không hợp lệ.', 400, 'INVALID_SESSION_ID');
  }

  const session = await ConversationSession.findById(sessionId).populate('scenarioId');
  if (!session) {
    throw new AppError('Không tìm thấy phiên luyện tập.', 404, 'SESSION_NOT_FOUND');
  }

  if (session.userId.toString() !== userId.toString()) {
    throw new AppError('Bạn không có quyền kết thúc phiên luyện tập này.', 403, 'FORBIDDEN_RESOURCE');
  }

  // Idempotent: nếu phiên đã hoàn thành và đã có feedback hoàn chỉnh thì trả về ngay
  if (session.status === 'completed' && session.feedback?.status === 'completed') {
    return session;
  }

  const explainLanguage = language === 'en' ? 'English' : 'Vietnamese';

  // 1. Gọi feedbackService chấm điểm & sinh nhận xét 4 khía cạnh
  const feedbackResult = await feedbackService.generateSessionFeedback({
    session,
    scenario: session.scenarioId,
    explainLanguage
  });

  session.feedback = {
    status: 'completed',
    overallScore: feedbackResult.overallScore,
    summary: feedbackResult.summary,
    strengths: feedbackResult.strengths || [],
    areasForImprovement: feedbackResult.improvements || feedbackResult.areasForImprovement || [],
    sentenceCorrections: [],
    usefulVocabularies: feedbackResult.usefulVocabularies || [],
    usefulSentences: feedbackResult.useful_sentences || feedbackResult.usefulSentences || [],
    generatedAt: new Date()
  };

  session.status = 'completed';
  const now = new Date();
  session.completedAt = session.completedAt || now;
  const start = session.startedAt ? new Date(session.startedAt) : now;
  session.durationSeconds = Math.max(
    session.durationSeconds || 0,
    Math.round((session.completedAt.getTime() - start.getTime()) / 1000)
  );

  // 2. Xử lý Gamification (XP, Streak theo múi giờ Việt Nam & Huy hiệu Badges) qua gamificationService
  try {
    const gameRes = await gamificationService.processSessionCompletionGamification({
      userId,
      session,
      scenario: session.scenarioId,
      overallScore: feedbackResult.overallScore
    });
    session.xpEarned = gameRes.xpEarned;
  } catch (err) {
    console.warn('[sessionService] Không thể ghi nhận XP khi kết thúc phiên:', err.message);
  }

  await session.save();

  // 3. ĐẢM BẢO BẢO TOÀN THỜI GIAN LUYỆN NÓI VĨNH VIỄN
  syncSpeakingTimeForSession(session).catch((e) =>
    console.warn('[completeSession] Không thể đồng bộ thời gian luyện nói:', e.message)
  );

  return session;
};

