import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import { ConversationSession } from '../models/ConversationSession.js';
import { Scenario } from '../models/Scenario.js';
import { User } from '../models/User.js';
import { XPTransaction } from '../models/XPTransaction.js';
import { AppError } from '../middlewares/errorHandler.js';
import * as aiConversationService from './aiConversationService.js';
import * as feedbackService from './feedbackService.js';
import * as gamificationService from './gamificationService.js';
import * as azureSpeechService from './azureSpeechService.js';
import {
  extractSessionVocabularies,
  syncSessionVocabularyAndSrs
} from './sessionVocabService.js';
import {
  syncSpeakingTimeForSession,
  recordSessionActiveTime,
  getVietnamDateString
} from './speakingTimeService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_ROOT_DIR = path.join(__dirname, '../..');

const getUnassessedVoiceMessages = (session) => {
  if (!azureSpeechService.isAzureSpeechConfigured()) return [];
  return (session.messages || [])
    .filter(
      (m) =>
        m.sender === 'user' &&
        m.inputMode === 'voice' &&
        !m.speechMetadata?.pronunciationAssessment &&
        m.audioUrl &&
        String(m.audioUrl).toLowerCase().endsWith('.wav')
    )
    .slice(-5);
};

const runPronunciationBackfill = async (unassessedVoiceMsgs = []) => {
  if (unassessedVoiceMsgs.length === 0) return [];
  return Promise.all(
    unassessedVoiceMsgs.map(async (msg) => {
      const cleanRel = String(msg.audioUrl).replace(/^\/+/, '');
      const resolvedPath = path.join(SERVER_ROOT_DIR, cleanRel);
      const pa = await azureSpeechService.assessPronunciationFromFile({
        audioFilePath: resolvedPath,
        referenceText: String(msg.content || '').trim()
      });
      return { msg, pa };
    })
  );
};

const applyPronunciationBackfill = (session, backfillResults = []) => {
  let modifiedMessages = false;
  backfillResults.forEach(({ msg, pa }) => {
    if (!pa) return;
    msg.speechMetadata = {
      ...(msg.speechMetadata && typeof msg.speechMetadata.toObject === 'function'
        ? msg.speechMetadata.toObject()
        : msg.speechMetadata || {}),
      pronunciationAssessment: pa
    };
    modifiedMessages = true;
  });
  if (modifiedMessages) {
    session.markModified('messages');
  }
  return azureSpeechService.aggregateSessionPronunciation(session.messages);
};

const buildScenarioSnapshot = (scenarioDoc) => {
  if (!scenarioDoc) return null;
  const s = typeof scenarioDoc.toObject === 'function' ? scenarioDoc.toObject() : scenarioDoc;
  return {
    _id: s._id || null,
    title: s.title || '',
    titleVi: s.titleVi || '',
    slug: s.slug || '',
    category: s.category || 'Daily Life',
    topicTags: Array.isArray(s.topicTags) ? s.topicTags : [],
    cefrLevel: s.cefrLevel || 'A1',
    contextDescription: s.contextDescription || '',
    contextDescriptionVi: s.contextDescriptionVi || '',
    aiRole: s.aiRole || 'AI Partner',
    userRole: s.userRole || 'Learner',
    objectives: Array.isArray(s.objectives) ? s.objectives : [],
    openingMessage: s.openingMessage || '',
    sampleVocabularies: Array.isArray(s.sampleVocabularies) ? s.sampleVocabularies : [],
    sentencePatterns: Array.isArray(s.sentencePatterns) ? s.sentencePatterns : [],
    communicationTips: Array.isArray(s.communicationTips) ? s.communicationTips : [],
    surpriseChallenges: Array.isArray(s.surpriseChallenges) ? s.surpriseChallenges : [],
    fallbackReplies: Array.isArray(s.fallbackReplies) ? s.fallbackReplies : [],
    icon: s.icon || '💬',
    imageUrl: s.imageUrl || '',
    version: s.version || 1
  };
};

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

  const isPublished =
    scenario &&
    scenario.isActive &&
    (!scenario.status || scenario.status === 'published');

  if (!isPublished) {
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
    cefrLevel: effectiveCefr,
    userId,
    feature: 'conversation_opening'
  });

  const initialAiMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    clientMessageId: `init_${Date.now()}`,
    sender: 'ai',
    content: openingText,
    inputMode: 'system',
    createdAt: new Date()
  };

  // 4. Tạo bản ghi ConversationSession mới trong MongoDB (kèm snapshot bảo toàn lịch sử)
  const newSession = await ConversationSession.create({
    userId,
    scenarioId: scenario._id,
    scenarioVersion: scenario.version || 1,
    scenarioSnapshot: buildScenarioSnapshot(scenario),
    cefrLevel: effectiveCefr,
    status: 'in_progress',
    currentPhase: 'vocab',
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
 * Khởi tạo phiên luyện nói AI từ danh sách từ vựng trong Sổ từ vựng (POST /api/sessions/start-vocab-speaking)
 * AI được truyền sẵn danh sách từ vựng để chủ động dẫn dắt & ép người học vận dụng từ trong hội thoại.
 */
export const startVocabSpeakingSession = async ({
  userId,
  setTitle = '',
  vocabularies = [],
  requestedCefrLevel
}) => {
  const cleanedVocabs = (Array.isArray(vocabularies) ? vocabularies : [])
    .map((item) => {
      const word = String(item?.word || item?.wordOrPhrase || '').trim();
      if (!word) return null;
      return {
        wordOrPhrase: word,
        word,
        phonetic: String(item?.phonetic || '').trim(),
        meaning: String(item?.meaning || item?.meaningVi || '').trim(),
        exampleSentence: String(item?.exampleSentence || item?.contextSentence || '').trim()
      };
    })
    .filter(Boolean)
    .slice(0, 15);

  if (cleanedVocabs.length === 0) {
    throw new AppError(
      'Cần ít nhất 1 từ vựng để bắt đầu phiên luyện nói với AI.',
      400,
      'MISSING_VOCABULARIES'
    );
  }

  let effectiveCefr = requestedCefrLevel;
  if (!effectiveCefr || !['A1', 'A2', 'B1', 'B2', 'C1'].includes(effectiveCefr)) {
    const user = await User.findById(userId);
    effectiveCefr = user?.cefrLevel || 'A2';
  }

  // Tái sử dụng 1 Scenario gốc ẩn (isActive: false) để không làm rối danh sách tình huống công khai
  let baseScenario = await Scenario.findOne({ slug: 'vocab-speaking-practice' });
  if (!baseScenario) {
    baseScenario = await Scenario.create({
      title: 'Vocabulary Speaking Practice',
      titleVi: 'Luyện nói cùng từ vựng đã học',
      slug: 'vocab-speaking-practice',
      category: 'Daily Life',
      cefrLevel: 'A2',
      contextDescription:
        'Practice speaking English naturally while actively using target words from your vocabulary notebook.',
      contextDescriptionVi:
        'Luyện nói tiếng Anh trực tiếp với AI để vận dụng các từ vựng từ Sổ từ cá nhân.',
      aiRole: 'Speaking Coach & Conversation Partner',
      userRole: 'Learner',
      objectives: ['Use target vocabulary words naturally in conversation'],
      openingMessage:
        'Hi! Let us practice speaking using your vocabulary list today. Ready to jump in?',
      sampleVocabularies: [],
      icon: '🎙️',
      isCustom: false,
      isActive: false,
      status: 'archived'
    });
  }

  const displayTitle = setTitle?.trim()
    ? `Luyện nói: ${setTitle.trim()}`
    : 'Luyện nói từ vựng cùng AI';
  const wordListPlain = cleanedVocabs.map((v) => v.wordOrPhrase).join(', ');
  const firstWord = cleanedVocabs[0]?.wordOrPhrase || 'vocabulary';

  const dynamicSnapshot = {
    _id: baseScenario._id,
    title: displayTitle,
    titleVi: displayTitle,
    slug: 'vocab-speaking-practice',
    category: 'Daily Life',
    topicTags: [],
    cefrLevel: effectiveCefr,
    contextDescription: `Active vocabulary speaking drill. Steer a natural everyday conversation so the learner actively uses these target words: ${wordListPlain}.`,
    contextDescriptionVi: `Hội thoại trực tiếp cùng AI để vận dụng ${cleanedVocabs.length} từ vựng mục tiêu: ${wordListPlain}.`,
    aiRole: 'Conversation Partner',
    userRole: 'Learner',
    objectives: cleanedVocabs.slice(0, 6).map(
      (v) => `Use "${v.wordOrPhrase}"${v.meaning ? ` (${v.meaning})` : ''} naturally in a sentence`
    ),
    openingMessage: `Hi! Can you make a short sentence using "${firstWord}"?`,
    sampleVocabularies: cleanedVocabs,
    sentencePatterns: [],
    communicationTips: [],
    surpriseChallenges: [],
    fallbackReplies: [],
    icon: '🎙️',
    imageUrl: '',
    version: 1,
    isVocabPractice: true
  };

  const openingText = await aiConversationService.generateOpeningMessage({
    scenario: dynamicSnapshot,
    cefrLevel: effectiveCefr,
    userId,
    feature: 'vocab_speaking_opening'
  });

  const initialAiMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    clientMessageId: `init_${Date.now()}`,
    sender: 'ai',
    content: openingText,
    inputMode: 'system',
    createdAt: new Date()
  };

  const newSession = await ConversationSession.create({
    userId,
    scenarioId: baseScenario._id,
    scenarioVersion: 1,
    scenarioSnapshot: dynamicSnapshot,
    cefrLevel: effectiveCefr,
    status: 'in_progress',
    currentPhase: 'vocab',
    startedAt: new Date(),
    messages: [initialAiMessage],
    completedObjectives: [],
    feedback: {
      status: 'pending'
    }
  });

  return {
    session: newSession,
    scenario: dynamicSnapshot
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

  // Nếu phiên đã hoàn thành nhưng chưa có kết quả chấm phát âm (ví dụ mới cấu hình Azure sau), chấm bổ sung từ file .wav
  if (
    session.status === 'completed' &&
    !session.feedback?.pronunciationSummary &&
    azureSpeechService.isAzureSpeechConfigured()
  ) {
    const unassessed = getUnassessedVoiceMessages(session);
    if (unassessed.length > 0) {
      const backfillResults = await runPronunciationBackfill(unassessed);
      const pronunciationSummary = applyPronunciationBackfill(session, backfillResults);
      if (pronunciationSummary) {
        if (!session.feedback) session.feedback = {};
        session.feedback.hasPronunciationAnalysis = true;
        session.feedback.pronunciationSummary = pronunciationSummary;
        session.markModified('feedback');
        await session.save();
      }
    }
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
      .populate('scenarioId', 'title titleVi icon category cefrLevel imageUrl slug')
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
  speechMetadata = null,
  audioUrl = null,
  audioFilePath = null,
  audioDuration = 0,
  activeSecondsDelta = 0,
  interactionBatchId = null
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

  // 1. Khởi tạo object tin nhắn người dùng & chạy song song AI hội thoại + chấm điểm phát âm Azure (nếu là voice)
  const userMsgId = `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const normalizedMode = inputMode === 'voice' ? 'voice' : 'text';
  const activePhase = session.currentPhase === 'surprise' ? 'surprise' : 'guided';
  const shouldAssessPronunciation =
    normalizedMode === 'voice' && Boolean(audioFilePath) && azureSpeechService.isAzureSpeechConfigured();

  const effectiveScenario = session.scenarioSnapshot || session.scenarioId;

  const [aiTurnResult, pronunciationAssessment] = await Promise.all([
    aiConversationService.generateNextTurn({
      scenario: effectiveScenario,
      cefrLevel: session.cefrLevel,
      messages: [...session.messages],
      newUserMessage: content.trim(),
      currentPhase: activePhase,
      userId,
      sessionId: session._id,
      feature: 'conversation_turn'
    }),
    shouldAssessPronunciation
      ? azureSpeechService.assessPronunciationFromFile({
          audioFilePath,
          referenceText: content.trim()
        })
      : Promise.resolve(null)
  ]);

  const mergedSpeechMetadata =
    pronunciationAssessment || speechMetadata
      ? {
          ...(speechMetadata || {}),
          ...(pronunciationAssessment ? { pronunciationAssessment } : {})
        }
      : null;

  const userMessage = {
    id: userMsgId,
    clientMessageId: clientMessageId || `client_${Date.now()}`,
    sender: 'user',
    content: content.trim(),
    inputMode: normalizedMode,
    audioUrl: audioUrl || null,
    audioDuration: audioDuration || 0,
    speechMetadata: mergedSpeechMetadata,
    createdAt: new Date()
  };

  session.messages.push(userMessage);

  // Lưu thống kê theo giai đoạn
  if (!session.stageResults) session.stageResults = {};
  if (activePhase === 'surprise') {
    session.stageResults.surpriseChallenge = {
      ...(session.stageResults.surpriseChallenge || {}),
      userResponse: userMessage.content,
      passed: true,
      completedAt: new Date()
    };
  } else {
    const prevGuided = session.stageResults.guidedConversation || {};
    session.stageResults.guidedConversation = {
      ...prevGuided,
      turnsCount: (prevGuided.turnsCount || 0) + 1
    };
  }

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
    const rawObjectives = Array.isArray(effectiveScenario?.objectives)
      ? effectiveScenario.objectives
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

  // 5. Cộng thời gian tương tác thực tế của lượt này (không lấy now - startedAt)
  const effectiveDelta =
    Number(activeSecondsDelta) > 0
      ? Math.round(Number(activeSecondsDelta))
      : Math.max(Math.round(Number(audioDuration) || 0), 15);

  recordSessionActiveTime(session, {
    activeSecondsDelta: effectiveDelta,
    batchId: interactionBatchId || (clientMessageId ? `msg_${clientMessageId}` : `turn_${userMsgId}`),
    dateString: getVietnamDateString(new Date())
  });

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

  const effectiveScenario = session.scenarioSnapshot || session.scenarioId;
  const lastAiMsg = [...(session.messages || [])].reverse().find((m) => m.sender === 'ai');
  const explainLanguage = language === 'en' ? 'English' : 'Vietnamese';

  const hint = await aiConversationService.generateHint({
    scenario: effectiveScenario,
    cefrLevel: session.cefrLevel,
    lastAiMessage: lastAiMsg?.content || effectiveScenario?.openingMessage || '',
    explainLanguage,
    userId,
    sessionId: session._id,
    feature: 'conversation_hint'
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
export const completeSession = async ({
  sessionId,
  userId,
  language = 'vi',
  activeSecondsDelta = 0,
  interactionBatchId = null
}) => {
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

  // Idempotent: nếu phiên đã hoàn thành và đã có feedback hoàn chỉnh thì trả về ngay (vẫn ghi nhận nếu còn lô thời gian cuối chưa lưu hoặc chưa chấm phát âm)
  if (session.status === 'completed' && session.feedback?.status === 'completed') {
    let needsSave = false;
    if (Number(activeSecondsDelta) > 0) {
      const added = recordSessionActiveTime(session, {
        activeSecondsDelta: Math.round(Number(activeSecondsDelta)),
        batchId: interactionBatchId || null,
        dateString: getVietnamDateString(new Date())
      });
      if (added) needsSave = true;
    }

    if (!session.feedback.pronunciationSummary && azureSpeechService.isAzureSpeechConfigured()) {
      const unassessed = getUnassessedVoiceMessages(session);
      if (unassessed.length > 0) {
        const backfillResults = await runPronunciationBackfill(unassessed);
        const pronunciationSummary = applyPronunciationBackfill(session, backfillResults);
        if (pronunciationSummary) {
          session.feedback.hasPronunciationAnalysis = true;
          session.feedback.pronunciationSummary = pronunciationSummary;
          session.markModified('feedback');
          needsSave = true;
        }
      }
    }

    if (needsSave) {
      await session.save();
      await syncSpeakingTimeForSession(session).catch(() => {});
    }
    return session;
  }

  const explainLanguage = language === 'en' ? 'English' : 'Vietnamese';

  // 1. Chấm bổ sung các lượt nói voice .wav chưa có dữ liệu Azure (tối đa 5 lượt gần nhất) song song với đánh giá Gemini
  const unassessedVoiceMsgs = getUnassessedVoiceMessages(session);

  const effectiveScenario = session.scenarioSnapshot || session.scenarioId;

  const [feedbackResult, backfillResults] = await Promise.all([
    feedbackService.generateSessionFeedback({
      session,
      scenario: effectiveScenario,
      explainLanguage
    }),
    runPronunciationBackfill(unassessedVoiceMsgs)
  ]);

  const pronunciationSummary = applyPronunciationBackfill(session, backfillResults);

  session.feedback = {
    status: 'completed',
    overallScore: feedbackResult.overallScore,
    summary: feedbackResult.summary,
    strengths: feedbackResult.strengths || [],
    areasForImprovement: feedbackResult.improvements || feedbackResult.areasForImprovement || [],
    sentenceCorrections: feedbackResult.sentenceCorrections || [],
    usefulVocabularies: feedbackResult.usefulVocabularies || [],
    usefulSentences: feedbackResult.useful_sentences || feedbackResult.usefulSentences || [],
    threeQuestions: feedbackResult.threeQuestions || null,
    completionStats: feedbackResult.completionStats || null,
    usedVocabularies: feedbackResult.usedVocabularies || [],
    unusedVocabularies: feedbackResult.unusedVocabularies || [],
    grammarCorrections: feedbackResult.grammarCorrections || [],
    communicationNote: feedbackResult.communicationNote || '',
    recommendationNote: feedbackResult.recommendationNote || '',
    hasPronunciationAnalysis: Boolean(pronunciationSummary),
    pronunciationSummary: pronunciationSummary || null,
    generatedAt: new Date()
  };

  session.status = 'completed';
  session.currentPhase = 'completed';
  const now = new Date();
  session.completedAt = session.completedAt || now;

  // 1B. Trích xuất từ vựng xuất hiện trong hội thoại & đồng bộ spokenCount/SRS cho Sổ từ cá nhân
  try {
    const detectedVocabularies = await syncSessionVocabularyAndSrs({
      userId,
      session,
      scenario: effectiveScenario
    });
    session.feedback.detectedVocabularies = detectedVocabularies;
  } catch (err) {
    console.warn('[sessionService] Không thể đồng bộ từ vựng hội thoại & SRS:', err.message);
  }

  // Cộng khoảng tương tác thực tế cuối phiên nếu có (không dùng completedAt - startedAt)
  if (Number(activeSecondsDelta) > 0) {
    recordSessionActiveTime(session, {
      activeSecondsDelta: Math.round(Number(activeSecondsDelta)),
      batchId: interactionBatchId || null,
      dateString: getVietnamDateString(now)
    });
  } else if (!Array.isArray(session.recordedBatchIds) || session.recordedBatchIds.length === 0) {
    await syncSpeakingTimeForSession(session);
  }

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

/**
 * Cập nhật tiến độ từng giai đoạn trong luồng 6 bước AI-Powered Speaking Journey
 * (PATCH /api/sessions/:id/journey)
 */
export const updateJourneyStage = async ({
  sessionId,
  userId,
  phase,
  stageData = {},
  triggerSurprise = false,
  activeSecondsDelta = 0,
  interactionBatchId = null
}) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new AppError('Định dạng mã phiên hội thoại không hợp lệ.', 400, 'INVALID_SESSION_ID');
  }

  const session = await ConversationSession.findById(sessionId).populate('scenarioId');
  if (!session) {
    throw new AppError('Không tìm thấy phiên luyện tập.', 404, 'SESSION_NOT_FOUND');
  }

  if (session.userId.toString() !== userId.toString()) {
    throw new AppError('Bạn không có quyền cập nhật phiên luyện tập này.', 403, 'FORBIDDEN_RESOURCE');
  }

  if (
    phase &&
    ['vocab', 'patterns', 'preparation', 'warmup', 'guided', 'surprise', 'report', 'completed'].includes(phase)
  ) {
    session.currentPhase = phase;
  }

  if (!session.stageResults) {
    session.stageResults = {};
  }

  if (stageData.preparation) {
    session.stageResults.preparation = {
      ...(session.stageResults.preparation || {}),
      ...stageData.preparation,
      completedAt: new Date()
    };
  }

  if (stageData.vocabProgress) {
    session.stageResults.vocabProgress = {
      ...(session.stageResults.vocabProgress || {}),
      ...stageData.vocabProgress
    };
    session.stageResults.preparation = {
      ...(session.stageResults.preparation || {}),
      viewedVocabWords: stageData.vocabProgress.viewedVocabWords || [],
      currentVocabIndex: stageData.vocabProgress.currentVocabIndex || 0
    };
  }

  if (stageData.patternProgress) {
    session.stageResults.patternProgress = {
      ...(session.stageResults.patternProgress || {}),
      ...stageData.patternProgress
    };
    session.stageResults.preparation = {
      ...(session.stageResults.preparation || {}),
      learnedPatterns: stageData.patternProgress.learnedPatterns || [],
      currentPatternIndex: stageData.patternProgress.currentPatternIndex || 0
    };
  }

  if (stageData.warmup) {
    session.stageResults.warmup = {
      ...(session.stageResults.warmup || {}),
      ...stageData.warmup,
      completedAt: new Date()
    };
  }

  if (stageData.guidedConversation) {
    session.stageResults.guidedConversation = {
      ...(session.stageResults.guidedConversation || {}),
      ...stageData.guidedConversation
    };
  }

  if (stageData.surpriseChallenge) {
    session.stageResults.surpriseChallenge = {
      ...(session.stageResults.surpriseChallenge || {}),
      ...stageData.surpriseChallenge
    };
  }

  let surpriseAiMessage = null;

  // Nếu kích hoạt giai đoạn 04 (Surprise Challenge), sinh câu thoại biến thể bất ngờ từ AI
  if (phase === 'surprise' && triggerSurprise) {
    const scenario = session.scenarioId;
    const titleLower = [scenario?.title, scenario?.aiRole, scenario?.slug]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    const defaultSurpriseLine =
      scenario?.surpriseChallenges?.[0]?.aiOpeningLine ||
      (titleLower.includes('coffee') || titleLower.includes('cafe') || titleLower.includes('restaurant')
        ? "I'm sorry! We're out of Latte today. Would you like a Cappuccino or Tea?"
        : titleLower.includes('hotel')
        ? "I'm sorry! All rooms on the higher floor are taken today. Would a quiet room on the third floor be okay?"
        : titleLower.includes('airport') || titleLower.includes('flight')
        ? "I'm sorry! All window seats are full on this flight. Would an aisle seat in the front row work for you?"
        : "I'm sorry! That option is out of stock right now. Would you like to choose our alternative option instead?");

    const aiMsgId = `msg_surprise_${Date.now()}`;
    surpriseAiMessage = {
      id: aiMsgId,
      clientMessageId: aiMsgId,
      sender: 'ai',
      content: defaultSurpriseLine,
      inputMode: 'system',
      createdAt: new Date()
    };

    session.messages.push(surpriseAiMessage);
    session.stageResults.surpriseChallenge = {
      ...(session.stageResults.surpriseChallenge || {}),
      challengeType: scenario?.surpriseChallenges?.[0]?.type || 'choice_change',
      aiPrompt: defaultSurpriseLine
    };
  }

  const hasRecordedTime =
    Number(activeSecondsDelta) > 0 &&
    recordSessionActiveTime(session, {
      activeSecondsDelta: Math.round(Number(activeSecondsDelta)),
      batchId: interactionBatchId || null,
      dateString: getVietnamDateString(new Date())
    });

  session.markModified('stageResults');
  await session.save();

  if (hasRecordedTime) {
    syncSpeakingTimeForSession(session).catch((e) =>
      console.warn('[updateJourneyStage] Không thể đồng bộ thời gian:', e.message)
    );
  }

  return {
    session,
    currentPhase: session.currentPhase,
    stageResults: session.stageResults,
    surpriseAiMessage
  };
};

/**
 * Ghi nhận một khoảng thời gian tương tác thực tế cho phiên (từ timer định kỳ, blur, hoặc khi đóng trình duyệt)
 */
export const recordActiveTimeForSession = async ({
  sessionId,
  userId,
  activeSecondsDelta = 0,
  batchId = null,
  dateString = null
}) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new AppError('Định dạng mã phiên hội thoại không hợp lệ.', 400, 'INVALID_SESSION_ID');
  }

  const session = await ConversationSession.findById(sessionId).populate('scenarioId');
  if (!session) {
    throw new AppError('Không tìm thấy phiên luyện tập.', 404, 'SESSION_NOT_FOUND');
  }

  if (session.userId.toString() !== userId.toString()) {
    throw new AppError('Bạn không có quyền cập nhật phiên luyện tập này.', 403, 'FORBIDDEN_RESOURCE');
  }

  const added = recordSessionActiveTime(session, {
    activeSecondsDelta,
    batchId,
    dateString
  });

  if (added) {
    await session.save();
    await syncSpeakingTimeForSession(session).catch((e) =>
      console.warn('[recordActiveTimeForSession] Không thể đồng bộ thời gian luyện nói:', e.message)
    );
  }

  return {
    recorded: added,
    durationSeconds: session.durationSeconds || 0
  };
};

/**
 * Lấy danh sách từ vựng phát hiện trong hội thoại kèm trạng thái lưu & SRS mới nhất
 * (GET /api/sessions/:id/vocabularies)
 */
export const getSessionDetectedVocabularies = async ({ sessionId, userId }) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new AppError('Định dạng mã phiên hội thoại không hợp lệ.', 400, 'INVALID_SESSION_ID');
  }

  const session = await ConversationSession.findById(sessionId).populate('scenarioId');
  if (!session) {
    throw new AppError('Không tìm thấy phiên luyện tập.', 404, 'SESSION_NOT_FOUND');
  }

  if (session.userId.toString() !== userId.toString()) {
    throw new AppError('Bạn không có quyền truy cập phiên luyện tập này.', 403, 'FORBIDDEN_RESOURCE');
  }

  const effectiveScenario = session.scenarioSnapshot || session.scenarioId;
  return extractSessionVocabularies({
    userId,
    session,
    scenario: effectiveScenario
  });
};

