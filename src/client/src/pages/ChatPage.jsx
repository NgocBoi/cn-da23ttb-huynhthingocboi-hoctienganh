import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Volume2,
  VolumeX,
  Bookmark,
  Languages,
  Mic,
  MicOff,
  Send,
  ChevronDown,
  RotateCcw,
  Lightbulb,
  Keyboard,
  Clock,
  Sparkles,
  Check,
  CheckCircle2,
  SlidersHorizontal,
  LogOut,
  Target,
  Plus,
  RefreshCw,
  Zap,
  Award,
  AlertCircle,
  X,
  ArrowLeft,
  ThumbsUp,
  BookOpen
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  startSessionApi,
  getSessionByIdApi,
  getSessionDetectedVocabApi,
  sendMessageApi,
  getSessionHintApi,
  completeSessionApi,
  updateJourneyStageApi,
  recordActiveTimeApi,
  flushPendingTimeBatchesApi,
  getVietnamTodayDateString
} from '../services/sessionService';
import {
  getVocabulariesApi,
  createVocabularyApi,
  bulkCreateVocabulariesApi
} from '../services/vocabularyService';
import { DEFAULT_SCENARIOS } from '../utils/defaultScenarios';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import AiMessageActionBar from '../components/chat/AiMessageActionBar';
import HintPopover from '../components/chat/HintPopover';
import TextSelectionVocabPopover from '../components/chat/TextSelectionVocabPopover';
import { ChickAvatarIcon } from '../components/chat/ConversationPreparingOverlay';
import { Spiral } from '../components/loading-ui/Spiral';
import {
  JourneyStepperBar,
  VocabularyStageView,
  SentencePatternsStageView,
  getScenarioJourneyContent
} from '../components/chat/SpeakingJourneyStages';
import {
  saveScenarioProgress,
  getProgressBySessionId,
  getScenarioProgress,
  normalizePhase,
  clearScenarioProgress
} from '../utils/learningProgressStorage';

const normalizeForMatch = (text) =>
  String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const getAvatarInitial = (label, fallback = 'A') => {
  const raw = String(label || '').trim();
  if (!raw) return fallback;
  const parenMatch = raw.match(/\(([^)]+)\)/);
  const candidate = (parenMatch?.[1] || raw).trim();
  const letterMatch = candidate.match(/[A-Za-zÀ-ỹ0-9]/);
  return (letterMatch?.[0] || fallback).toUpperCase();
};

const getGrammarCorrectionForMessage = (msgContent, grammarList = []) => {
  if (!msgContent || !Array.isArray(grammarList) || grammarList.length === 0) return null;
  const msgNorm = normalizeForMatch(msgContent);
  if (!msgNorm) return null;
  return (
    grammarList.find((g) => {
      const gNorm = normalizeForMatch(g?.userSentence);
      if (!gNorm) return false;
      if (msgNorm === gNorm) return true;
      const lenRatio =
        Math.min(msgNorm.length, gNorm.length) / Math.max(msgNorm.length, gNorm.length, 1);
      return lenRatio >= 0.7 && (msgNorm.includes(gNorm) || gNorm.includes(msgNorm));
    }) || null
  );
};

const buildEvaluationData = ({ feedbackReport, scenario, messages, isEnMode }) => {
  const userMsgs = (messages || []).filter((m) => m.sender === 'user');
  const combinedUserText = normalizeForMatch(userMsgs.map((m) => m.content).join(' '));
  const journeyContent = getScenarioJourneyContent(scenario, isEnMode);
  const targetVocabs = journeyContent?.vocabularies || [];

  const computedUsed = [];
  const computedUnused = [];
  targetVocabs.forEach((v) => {
    const word = String(v?.word || '').trim();
    if (!word) return;
    const normWord = normalizeForMatch(word);
    if (normWord && combinedUserText.includes(normWord)) {
      computedUsed.push({ ...v, word, isUsed: true });
    } else {
      computedUnused.push({ ...v, word, isUsed: false });
    }
  });

  const usedVocabularies =
    Array.isArray(feedbackReport?.usedVocabularies) && feedbackReport.usedVocabularies.length > 0
      ? feedbackReport.usedVocabularies
      : computedUsed;

  const fallbackSuggested = (
    feedbackReport?.usefulVocabularies ||
    feedbackReport?.vocabulary ||
    []
  ).map((v) => ({
    word: v.wordOrPhrase || v.word,
    phonetic: v.phonetic || '',
    meaning: v.meaning || '',
    exampleSentence: v.exampleSentence || v.example || '',
    isUsed: false
  }));

  const unusedVocabularies =
    Array.isArray(feedbackReport?.unusedVocabularies) && feedbackReport.unusedVocabularies.length > 0
      ? feedbackReport.unusedVocabularies
      : computedUnused.length > 0
      ? computedUnused
      : fallbackSuggested;

  const unusedNormSet = new Set(
    unusedVocabularies.map((v) => normalizeForMatch(v.word || v.wordOrPhrase)).filter(Boolean)
  );
  const seenSuggestedSet = new Set();
  const suggestedVocabularies = fallbackSuggested.filter((v) => {
    const norm = normalizeForMatch(v.word);
    if (!norm || unusedNormSet.has(norm) || seenSuggestedSet.has(norm)) return false;
    seenSuggestedSet.add(norm);
    return true;
  });

  const grammarList =
    Array.isArray(feedbackReport?.grammarCorrections) && feedbackReport.grammarCorrections.length > 0
      ? feedbackReport.grammarCorrections
      : Array.isArray(feedbackReport?.sentenceCorrections)
      ? feedbackReport.sentenceCorrections
      : [];

  const rawUsefulSentences =
    Array.isArray(feedbackReport?.usefulSentences) && feedbackReport.usefulSentences.length > 0
      ? feedbackReport.usefulSentences
      : Array.isArray(feedbackReport?.useful_sentences)
      ? feedbackReport.useful_sentences
      : [];

  const suggestedGrammarItems =
    rawUsefulSentences.length > 0
      ? rawUsefulSentences
          .map((s) => ({
            title: s.english || s.sentence || s.structure || '',
            subtitle: s.vietnamese || s.translation || '',
            note: s.context || s.purpose || '',
            speakText: s.english || s.sentence || ''
          }))
          .filter((item) => item.title)
      : (journeyContent?.patterns || []).slice(0, 3).map((p) => ({
          title: p.structure || p.sentence || '',
          subtitle: isEnMode ? p.purposeEn || p.purpose || '' : p.purpose || '',
          note: p.sentence && p.sentence !== p.structure ? p.sentence : '',
          speakText: p.sentence || p.structure || ''
        }));

  const whatWentWell =
    feedbackReport?.threeQuestions?.whatWentWell ||
    (Array.isArray(feedbackReport?.strengths) && feedbackReport.strengths.length > 0
      ? feedbackReport.strengths.join(' ')
      : isEnMode
      ? `You completed ${userMsgs.length} conversational turn(s) and stayed on topic.`
      : `Bạn đã hoàn thành ${userMsgs.length} lượt trao đổi và phản hồi bám sát tình huống.`);

  const whereStruggled =
    feedbackReport?.threeQuestions?.whereStruggled ||
    feedbackReport?.improvements?.[0] ||
    feedbackReport?.areasForImprovement?.[0] ||
    (grammarList.length > 0
      ? isEnMode
        ? `Notice ${grammarList.length} sentence(s) marked directly inside the conversation for grammar or word choice refinement.`
        : `Có ${grammarList.length} câu cần chỉnh ngữ pháp và cách dùng từ được hiển thị ngay trên đoạn hội thoại.`
      : unusedVocabularies.length > 0
      ? isEnMode
        ? `You have not used ${unusedVocabularies.length} target word(s) from this topic yet.`
        : `Bạn chưa kịp áp dụng ${unusedVocabularies.length} từ vựng mục tiêu của chủ đề vào lời thoại.`
      : isEnMode
      ? 'No major difficulties detected across your replies.'
      : 'Chưa ghi nhận lỗi ngữ pháp nổi bật trong các câu bạn đã nói.');

  const nextTimeImprove =
    feedbackReport?.threeQuestions?.nextTimeImprove ||
    feedbackReport?.recommendationNote ||
    (unusedVocabularies.length > 0
      ? isEnMode
        ? `Practice reusing words like ${unusedVocabularies
            .slice(0, 3)
            .map((v) => v.word || v.wordOrPhrase)
            .join(', ')} in natural full sentences.`
        : `Thử vận dụng thêm các từ như ${unusedVocabularies
            .slice(0, 3)
            .map((v) => v.word || v.wordOrPhrase)
            .join(', ')} và mở rộng ý trong lần luyện tới.`
      : isEnMode
      ? 'Keep practicing natural full responses and polite follow-up questions.'
      : 'Tiếp tục duy trì cách trả lời trọn câu và mở rộng ý tự nhiên hơn ở lần luyện tới.');

  const pronunciationSummary = feedbackReport?.pronunciationSummary || null;
  const voiceTurnsCount = userMsgs.filter((m) => m.inputMode === 'voice').length;

  return {
    whatWentWell,
    whereStruggled,
    nextTimeImprove,
    communicationNote: feedbackReport?.communicationNote || '',
    pronunciationSummary,
    voiceTurnsCount,
    usedVocabularies,
    unusedVocabularies,
    suggestedVocabularies,
    grammarList,
    suggestedGrammarItems
  };
};

function PronunciationPieChart({ summary, isEnMode }) {
  if (!summary) return null;

  const segments = [
    {
      key: 'accuracy',
      label: isEnMode ? 'Accuracy' : 'Chính xác',
      value: summary.accuracyScore,
      color: '#059669'
    },
    {
      key: 'fluency',
      label: isEnMode ? 'Fluency' : 'Trôi chảy',
      value: summary.fluencyScore,
      color: '#0ea5e9'
    },
    {
      key: 'prosody',
      label: isEnMode ? 'Prosody' : 'Ngữ điệu',
      value: summary.prosodyScore,
      color: '#f59e0b'
    }
  ].filter((s) => typeof s.value === 'number' && s.value >= 0);

  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  return (
    <div className="flex items-center gap-4">
      <svg
        viewBox="0 0 110 110"
        className="w-24 h-24 shrink-0"
        role="img"
        aria-label={isEnMode ? 'Pronunciation score chart' : 'Biểu đồ điểm phát âm'}
      >
        <circle
          cx="55"
          cy="55"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="14"
          className="text-gray-200 dark:text-gray-700"
        />
        <g transform="rotate(-90 55 55)">
          {total > 0 &&
            segments.map((seg) => {
              const segLen = (seg.value / total) * circumference;
              const offset = -accumulated;
              accumulated += segLen;
              return (
                <circle
                  key={seg.key}
                  cx="55"
                  cy="55"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="14"
                  strokeDasharray={`${Math.max(0, segLen - 1.5)} ${circumference}`}
                  strokeDashoffset={offset}
                />
              );
            })}
        </g>
        <text
          x="55"
          y="53"
          textAnchor="middle"
          className="fill-gray-900 dark:fill-white font-black"
          style={{ fontSize: '20px' }}
        >
          {summary.overallScore ?? '--'}
        </text>
        <text
          x="55"
          y="67"
          textAnchor="middle"
          className="fill-gray-400 font-semibold"
          style={{ fontSize: '9px' }}
        >
          / 100
        </text>
      </svg>

      <div className="space-y-1.5 text-xs">
        {segments.map((seg) => (
          <div key={seg.key} className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: seg.color }}
            />
            <span className="text-gray-600 dark:text-gray-300">{seg.label}:</span>
            <strong className="text-gray-900 dark:text-white">{seg.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

const sanitizeLoadedMessages = (rawMessages = []) => {
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) return [];
  const cleaned = rawMessages.filter((msg) => {
    const idStr = String(msg?.id || '');
    const clientIdStr = String(msg?.clientMessageId || '');
    return !idStr.startsWith('msg_surprise_') && !clientIdStr.startsWith('msg_surprise_');
  });
  const hasUserSpoken = cleaned.some((m) => m?.sender === 'user');
  if (!hasUserSpoken) {
    const firstAi = cleaned.find((m) => m?.sender === 'ai');
    return firstAi ? [firstAi] : [];
  }
  return cleaned;
};

export default function ChatPage() {
  const { id: sessionId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const passedScenario = location.state?.scenario;
  const { user, updateUser } = useAuth();
  const { language } = useLanguage();
  const isEnMode = language === 'en';

  // State phiên & tin nhắn
  const [session, setSession] = useState(null);
  const [scenario, setScenario] = useState(null);
  const [messages, setMessages] = useState([]);
  const [completedCount, setCompletedCount] = useState(1);
  const [totalObjectives, setTotalObjectives] = useState(5);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [loading, setLoading] = useState(true);

  // Chế độ nhập liệu: 'voice' (mặc định theo PRD) | 'text'
  const [inputMode, setInputMode] = useState('voice');
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [autoPlayTTS, setAutoPlayTTS] = useState(true);

  // Trạng thái dịch song ngữ & mở rộng thẻ sửa ngữ pháp (mặc định thu gọn)
  const [translatedMsgIds, setTranslatedMsgIds] = useState(new Set());
  const [dynamicTranslations, setDynamicTranslations] = useState({});
  const [revealedInlineVocab, setRevealedInlineVocab] = useState(new Set());
  const [expandedCorrectionIds, setExpandedCorrectionIds] = useState(() => new Set());

  const toggleCorrectionAccordion = useCallback((msgKey) => {
    setExpandedCorrectionIds((prev) => {
      const next = new Set(prev);
      if (next.has(msgKey)) next.delete(msgKey);
      else next.add(msgKey);
      return next;
    });
  }, []);

  // Trạng thái đã lưu câu / lưu từ & bản đồ Sổ từ cá nhân
  const [savedSentences, setSavedSentences] = useState(new Set());
  const [savedVocabs, setSavedVocabs] = useState(new Set());
  const [userVocabMap, setUserVocabMap] = useState({});
  const [detectedVocabData, setDetectedVocabData] = useState(null);
  const [savingAllDetected, setSavingAllDetected] = useState(false);

  const isWordSaved = useCallback(
    (word) => {
      const clean = String(word || '').trim();
      if (!clean) return false;
      const lower = clean.toLowerCase();
      return savedVocabs.has(clean) || savedVocabs.has(lower) || Boolean(userVocabMap[lower]);
    },
    [savedVocabs, userVocabMap]
  );

  // Menu popup: Thao tác nhanh & Gợi ý câu (Task 3.3)
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [hintData, setHintData] = useState(null);
  const [loadingHint, setLoadingHint] = useState(false);

  // Modals xác nhận & Báo cáo đánh giá sau phiên (Task 3.4 & Task 3.5)
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showObjectivesModal, setShowObjectivesModal] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [isReplaying, setIsReplaying] = useState(false);
  const [feedbackReport, setFeedbackReport] = useState(null);
  const [xpEarned, setXpEarned] = useState(0);
  const [showEvaluationModal, setShowEvaluationModal] = useState(false);
  const [evalModalTab, setEvalModalTab] = useState('overview');

  // Tự động kết thúc phiên thông minh khi đạt mục tiêu hoặc AI chào kết
  const [completionSuggested, setCompletionSuggested] = useState(false);
  const [autoEndCountdown, setAutoEndCountdown] = useState(null);

  // Phát lại âm thanh giọng nói thật của người học
  const [playingAudioId, setPlayingAudioId] = useState(null);
  const audioPlayerRef = useRef(null);

  // Tiến trình học hội thoại 4 bước:
  // 'vocab' -> 'patterns' -> 'guided' -> 'report' (isReviewMode = true)
  const [journeyStage, setJourneyStage] = useState('vocab');
  const [stageResults, setStageResults] = useState({});
  const [currentVocabIndex, setCurrentVocabIndex] = useState(0);
  const [viewedVocabWords, setViewedVocabWords] = useState([]);
  const [currentPatternIndex, setCurrentPatternIndex] = useState(0);
  const [learnedPatterns, setLearnedPatterns] = useState([]);
  const [maxHintTierUsed, setMaxHintTierUsed] = useState(0);

  // Refs
  const quickMenuRef = useRef(null);
  const chatStreamRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const hasSpokenOpeningRef = useRef(false);
  const lastActivityAtRef = useRef(Date.now());
  const pendingActiveSecondsRef = useRef(0);
  const isFlushingTimeRef = useRef(false);
  const batchSeqRef = useRef(0);
  const activeSessionIdRef = useRef(sessionId);

  // Khởi tạo Custom Hooks STT (Speech Recognition) & TTS (Speech Synthesis)
  const stt = useSpeechRecognition({
    lang: 'en-US',
    continuous: true,
    interimResults: true,
    onError: (err) => {
      console.warn('STT Error:', err);
    }
  });

  const tts = useSpeechSynthesis({
    defaultRate: 1.0
  });

  useEffect(() => {
    activeSessionIdRef.current = session?._id || sessionId;
  }, [session?._id, sessionId]);

  const markUserActivity = useCallback(() => {
    lastActivityAtRef.current = Date.now();
  }, []);

  const createTimeBatchId = useCallback((sid) => {
    batchSeqRef.current += 1;
    return `batch_${sid}_${Date.now()}_${batchSeqRef.current}`;
  }, []);

  const consumePendingActiveTimePayload = useCallback(() => {
    const sid = activeSessionIdRef.current;
    const secs = Math.round(pendingActiveSecondsRef.current || 0);
    if (!sid || !/^[0-9a-fA-F]{24}$/.test(String(sid)) || secs <= 0) {
      return { activeSecondsDelta: 0, interactionBatchId: null };
    }
    pendingActiveSecondsRef.current = 0;
    return {
      activeSecondsDelta: secs,
      interactionBatchId: createTimeBatchId(sid)
    };
  }, [createTimeBatchId]);

  const flushActiveTimeNow = useCallback(
    async ({ keepalive = false } = {}) => {
      const sid = activeSessionIdRef.current;
      const secs = Math.round(pendingActiveSecondsRef.current || 0);
      if (!sid || !/^[0-9a-fA-F]{24}$/.test(String(sid)) || secs <= 0) return;
      if (!keepalive && isFlushingTimeRef.current) return;

      const batchId = createTimeBatchId(sid);
      const dateString = getVietnamTodayDateString();
      pendingActiveSecondsRef.current = 0;

      if (keepalive) {
        recordActiveTimeApi(sid, { activeSecondsDelta: secs, batchId, dateString }, { keepalive: true });
        return;
      }

      isFlushingTimeRef.current = true;
      try {
        await recordActiveTimeApi(sid, { activeSecondsDelta: secs, batchId, dateString });
      } finally {
        isFlushingTimeRef.current = false;
      }
    },
    [createTimeBatchId]
  );

  // Ghi nhận tương tác thực tế của người học (thu âm, nghe mẫu, gõ chữ, học thẻ)
  useEffect(() => {
    markUserActivity();
  }, [
    markUserActivity,
    stt.isListening,
    tts.isSpeaking,
    currentVocabIndex,
    currentPatternIndex,
    journeyStage,
    showHints,
    inputValue
  ]);

  // Bộ đếm thời gian luyện nói thực tế (dừng ngay khi ẩn tab hoặc không thao tác > 45s) & lưu khi mất kết nối / đóng trình duyệt
  useEffect(() => {
    flushPendingTimeBatchesApi().catch(() => {});

    const handleActivity = () => markUserActivity();
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushActiveTimeNow({ keepalive: true });
      } else {
        markUserActivity();
      }
    };
    const handleUnload = () => {
      flushActiveTimeNow({ keepalive: true });
    };
    const handleOnline = () => {
      flushPendingTimeBatchesApi().catch(() => {});
    };

    window.addEventListener('pointerdown', handleActivity, { passive: true });
    window.addEventListener('keydown', handleActivity, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handleUnload);
    window.addEventListener('beforeunload', handleUnload);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('pointerdown', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handleUnload);
      window.removeEventListener('beforeunload', handleUnload);
      window.removeEventListener('online', handleOnline);
      flushActiveTimeNow({ keepalive: true });
    };
  }, [flushActiveTimeNow, markUserActivity]);

  useEffect(() => {
    if (loading || isReviewMode) return;
    const sid = session?._id || sessionId;
    if (!sid || !/^[0-9a-fA-F]{24}$/.test(String(sid))) return;

    const activeTicker = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      const isActivelyLearning =
        stt.isListening ||
        tts.isSpeaking ||
        isSending ||
        now - lastActivityAtRef.current <= 45000;

      if (isActivelyLearning) {
        pendingActiveSecondsRef.current += 1;
      }

      if (pendingActiveSecondsRef.current >= 25 && !isFlushingTimeRef.current) {
        flushActiveTimeNow();
      }
    }, 1000);

    return () => clearInterval(activeTicker);
  }, [
    loading,
    isReviewMode,
    session?._id,
    sessionId,
    stt.isListening,
    tts.isSpeaking,
    isSending,
    flushActiveTimeNow
  ]);

  // Tự động cuộn xuống cuối khi có tin nhắn mới
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  // Đóng Quick Menu khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (quickMenuRef.current && !quickMenuRef.current.contains(e.target)) {
        setShowQuickMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Timer đếm giây khi thu âm giọng nói (khi stt.isListening và không pause)
  useEffect(() => {
    if (stt.isListening && !stt.isPaused) {
      timerRef.current = setInterval(() => {
        setRecordSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [stt.isListening, stt.isPaused]);

  // Tải trạng thái từ vựng đã lưu trong Sổ từ cá nhân để hiển thị trước & sau hội thoại
  useEffect(() => {
    if (!user?._id) return undefined;
    let active = true;
    getVocabulariesApi()
      .then((res) => {
        if (!active) return;
        const list = res?.data?.vocabularies || [];
        const nextMap = {};
        const nextSet = new Set();
        list.forEach((v) => {
          const w = String(v.word || '').trim();
          if (!w) return;
          const lower = w.toLowerCase();
          nextMap[lower] = v;
          nextSet.add(w);
          nextSet.add(lower);
        });
        setUserVocabMap(nextMap);
        setSavedVocabs((prev) => new Set([...prev, ...nextSet]));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?._id]);

  // Tải chi tiết phiên hội thoại và khôi phục trạng thái đang học dở nếu có
  useEffect(() => {
    let isMounted = true;
    const resumeState = location.state?.resumeProgress;
    const forceRestart = Boolean(location.state?.forceRestart);

    const loadSession = async () => {
      setLoading(true);
      setIsReviewMode(false);
      hasSpokenOpeningRef.current = false;
      try {
        const res = await getSessionByIdApi(sessionId);
        if (!isMounted) return;

        const sessionData = res?.data?.session;
        if (sessionData) {
          const loadedScenario =
            sessionData.scenarioSnapshot || sessionData.scenarioId || passedScenario || null;
          const localProgress = !forceRestart
            ? resumeState ||
              getProgressBySessionId(user, sessionId) ||
              getScenarioProgress(user, loadedScenario)
            : null;

          setSession(sessionData);
          setScenario(loadedScenario);
          setMessages(sanitizeLoadedMessages(sessionData.messages || []));
          setCompletedCount(sessionData.completedObjectives?.length || 0);
          setTotalObjectives(
            loadedScenario?.objectives?.length || passedScenario?.objectives?.length || 5
          );
          setStageResults(sessionData.stageResults || {});

          if (sessionData.status === 'completed') {
            setFeedbackReport(sessionData.feedback || null);
            setDetectedVocabData(sessionData.feedback?.detectedVocabularies || null);
            setXpEarned(sessionData.xpEarned || 0);
            setJourneyStage('guided');
            setIsReviewMode(true);
            setEvalModalTab('overview');
            setShowEvaluationModal(true);
            getSessionDetectedVocabApi(sessionData._id || sessionId)
              .then((detRes) => {
                if (isMounted && detRes?.data) {
                  setDetectedVocabData(detRes.data);
                }
              })
              .catch(() => {});
          } else {
            const restoredPhase = normalizePhase(
              localProgress?.currentPhase || sessionData.currentPhase || 'vocab'
            );
            setJourneyStage(restoredPhase);

            const serverPrep = sessionData.stageResults?.preparation || {};
            const serverVocab = sessionData.stageResults?.vocabProgress || {};
            const serverPat = sessionData.stageResults?.patternProgress || {};

            setCurrentVocabIndex(
              localProgress?.currentVocabIndex ??
                serverVocab.currentVocabIndex ??
                serverPrep.currentVocabIndex ??
                0
            );
            setViewedVocabWords(
              localProgress?.viewedVocabWords?.length
                ? localProgress.viewedVocabWords
                : serverVocab.viewedVocabWords || serverPrep.viewedVocabWords || []
            );
            setCurrentPatternIndex(
              localProgress?.currentPatternIndex ??
                serverPat.currentPatternIndex ??
                serverPrep.currentPatternIndex ??
                0
            );
            setLearnedPatterns(
              localProgress?.learnedPatterns?.length
                ? localProgress.learnedPatterns
                : serverPat.learnedPatterns || serverPrep.learnedPatterns || []
            );
          }
          setLoading(false);
          return;
        }
      } catch (err) {
        // Fallback sang dữ liệu cục bộ nếu offline hoặc session slug
      }

      if (!isMounted) return;

      const matchedScenario =
        passedScenario ||
        DEFAULT_SCENARIOS.find(
          (s) =>
            s._id === sessionId ||
            s.slug === sessionId ||
            (s.slug && sessionId.toLowerCase().includes(s.slug.toLowerCase())) ||
            (s._id && sessionId.toLowerCase().includes(s._id.toLowerCase())) ||
            s.title.toLowerCase().includes(sessionId.toLowerCase())
        ) ||
        DEFAULT_SCENARIOS[0];

      const localProgress = !forceRestart
        ? resumeState ||
          getProgressBySessionId(user, sessionId) ||
          getScenarioProgress(user, matchedScenario)
        : null;

      const openingMsg =
        matchedScenario.openingMessage ||
        'Good morning! Welcome. How can I help you today?';

      const sanitizedLocalMessages = sanitizeLoadedMessages(localProgress?.messages || []);
      const initialMessages =
        sanitizedLocalMessages.length > 0
          ? sanitizedLocalMessages
          : [
              {
                id: 'msg_ai_opening',
                sender: 'ai',
                content: openingMsg,
                time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
              }
            ];

      const simSession = {
        _id: localProgress?.sessionId || sessionId,
        scenarioId: matchedScenario,
        cefrLevel: matchedScenario.cefrLevel || 'A2',
        status: 'in_progress',
        messages: initialMessages
      };

      setSession(simSession);
      setScenario(matchedScenario);
      setMessages(initialMessages);
      setCompletedCount(localProgress?.completedObjectives?.length || 0);
      setTotalObjectives(matchedScenario.objectives?.length || 5);
      setJourneyStage(normalizePhase(localProgress?.currentPhase || 'vocab'));
      setCurrentVocabIndex(localProgress?.currentVocabIndex || 0);
      setViewedVocabWords(localProgress?.viewedVocabWords || []);
      setCurrentPatternIndex(localProgress?.currentPatternIndex || 0);
      setLearnedPatterns(localProgress?.learnedPatterns || []);
      setLoading(false);
    };

    loadSession();

    return () => {
      isMounted = false;
      tts.cancel();
      stt.cancelListening();
    };
  }, [sessionId]);

  // Tự động lưu trạng thái tiến trình học vào localStorage mỗi khi có thay đổi
  useEffect(() => {
    if (loading || isReviewMode || !scenario) return;
    saveScenarioProgress(user, scenario, {
      sessionId: session?._id || sessionId,
      currentPhase: journeyStage,
      currentVocabIndex,
      viewedVocabWords,
      currentPatternIndex,
      learnedPatterns,
      messages,
      completedObjectives: Array.from({ length: completedCount }, (_, i) => i),
      status: 'in_progress'
    });
  }, [
    loading,
    isReviewMode,
    scenario,
    user,
    session?._id,
    sessionId,
    journeyStage,
    currentVocabIndex,
    viewedVocabWords,
    currentPatternIndex,
    learnedPatterns,
    messages,
    completedCount
  ]);

  // Tự động phát âm thanh câu chào mở đầu của AI khi bước vào giai đoạn Hội thoại với AI
  useEffect(() => {
    if (
      loading ||
      hasSpokenOpeningRef.current ||
      !autoPlayTTS ||
      isReviewMode ||
      journeyStage !== 'guided'
    )
      return;

    const firstAiMsg = messages.find((m) => m.sender === 'ai');
    if (!firstAiMsg?.content) return;

    hasSpokenOpeningRef.current = true;

    const timer = setTimeout(() => {
      tts.speak({
        id: firstAiMsg.id || 'msg_ai_opening',
        text: firstAiMsg.content,
        speakRate: tts.rate
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [loading, messages, autoPlayTTS, isReviewMode, tts, journeyStage]);

  // Chuyển giai đoạn trong quy trình học hội thoại
  const handleSelectJourneyStage = async (targetStage) => {
    const normalized = normalizePhase(targetStage);
    setJourneyStage(normalized);
    try {
      await updateJourneyStageApi(session?._id || sessionId, { phase: normalized });
    } catch {
      // Bỏ qua nếu offline
    }
  };

  // Lưu tiến trình từng thẻ Flashcard từ vựng
  const handleVocabProgressChange = ({ currentVocabIndex: nextIdx, viewedVocabWords: nextWords }) => {
    setCurrentVocabIndex(nextIdx);
    setViewedVocabWords(nextWords);
    updateJourneyStageApi(session?._id || sessionId, {
      phase: 'vocab',
      stageData: {
        vocabProgress: {
          currentVocabIndex: nextIdx,
          viewedVocabWords: nextWords
        }
      }
    }).catch(() => {});
  };

  // Hoàn tất Học từ vựng -> Chuyển sang Hội thoại AI (nếu là luyện nói từ Sổ từ) hoặc Học mẫu câu
  const handleCompleteVocabStage = async (vocabData) => {
    const nextPhase = scenario?.isVocabPractice ? 'guided' : 'patterns';
    setViewedVocabWords(vocabData?.viewedVocabWords || viewedVocabWords);
    setStageResults((prev) => ({ ...prev, preparation: vocabData }));
    setJourneyStage(nextPhase);
    try {
      await updateJourneyStageApi(session?._id || sessionId, {
        phase: nextPhase,
        stageData: {
          vocabProgress: {
            currentVocabIndex,
            viewedVocabWords: vocabData?.viewedVocabWords || viewedVocabWords
          }
        }
      });
    } catch {
      // Bỏ qua nếu offline
    }
  };

  // Lưu tiến trình từng mẫu câu
  const handlePatternProgressChange = ({
    currentPatternIndex: nextIdx,
    learnedPatterns: nextPatterns
  }) => {
    setCurrentPatternIndex(nextIdx);
    setLearnedPatterns(nextPatterns);
    updateJourneyStageApi(session?._id || sessionId, {
      phase: 'patterns',
      stageData: {
        patternProgress: {
          currentPatternIndex: nextIdx,
          learnedPatterns: nextPatterns
        }
      }
    }).catch(() => {});
  };

  // Hoàn tất Học mẫu câu -> Chuyển sang Hội thoại với AI
  const handleCompletePatternStage = async (patternData) => {
    setLearnedPatterns(patternData?.learnedPatterns || learnedPatterns);
    setStageResults((prev) => ({ ...prev, warmup: patternData }));
    setJourneyStage('guided');
    try {
      await updateJourneyStageApi(session?._id || sessionId, {
        phase: 'guided',
        stageData: {
          patternProgress: {
            currentPatternIndex,
            learnedPatterns: patternData?.learnedPatterns || learnedPatterns
          }
        }
      });
    } catch {
      // Bỏ qua nếu offline
    }
  };

  // Lắng nghe phím tắt: Space (Nói), H (Gợi ý), R (Nghe lại), K (Đổi chế độ gõ)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isReviewMode || showEvaluationModal || journeyStage !== 'guided') return;
      const isInputFocused = document.activeElement === inputRef.current;

      if (!isInputFocused) {
        if (e.key === 'h' || e.key === 'H') {
          e.preventDefault();
          setShowHints((prev) => !prev);
        } else if (e.key === 'k' || e.key === 'K') {
          e.preventDefault();
          setInputMode((prev) => {
            const nextMode = prev === 'text' ? 'voice' : 'text';
            if (nextMode === 'text') {
              stt.cancelListening();
              setTimeout(() => inputRef.current?.focus(), 100);
            }
            return nextMode;
          });
        } else if (e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          handleReplayLastAi();
        } else if (e.code === 'Space' && !e.repeat && document.activeElement !== inputRef.current) {
          e.preventDefault();
          toggleVoiceRecording();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [messages, tts.rate, stt.isListening, isReviewMode, showEvaluationModal, journeyStage]);

  // Bật / tắt thu âm giọng nói:
  // - Nhấn lần 1: Bắt đầu ghi âm
  // - Click lần nữa: Gửi câu thoại đi ngay
  const toggleVoiceRecording = () => {
    if (!stt.isSupported) {
      alert(
        isEnMode
          ? 'Browser speech recognition is not supported in this environment.'
          : 'Trình duyệt chưa hỗ trợ thu âm trực tiếp. Hãy sử dụng ô gõ chữ để luyện tập nhé!'
      );
      return;
    }

    if (stt.isListening) {
      // Đang ghi âm -> click lần nữa thì gửi đi
      handleVoiceSend();
    } else {
      // Chưa ghi âm -> bắt đầu ghi âm
      setRecordSeconds(0);
      stt.startListening();
    }
  };

  // Nghe lại câu AI gần nhất
  const handleReplayLastAi = useCallback(() => {
    const lastAiMsg = [...messages].reverse().find((m) => m.sender === 'ai');
    if (lastAiMsg) {
      tts.speak({
        id: lastAiMsg.id,
        text: lastAiMsg.content,
        speakRate: tts.rate
      });
    }
  }, [messages, tts]);

  // Bật/tắt dịch câu tiếng Việt chủ động theo yêu cầu người học
  const toggleTranslate = async (msgId) => {
    const isCurrentlyOpen = translatedMsgIds.has(msgId);
    setTranslatedMsgIds((prev) => {
      const next = new Set(prev);
      if (next.has(msgId)) next.delete(msgId);
      else next.add(msgId);
      return next;
    });

    if (!isCurrentlyOpen) {
      const targetMsg = messages.find((m) => m.id === msgId);
      if (targetMsg && !targetMsg.translation && !dynamicTranslations[msgId]) {
        try {
          const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=${encodeURIComponent(
            targetMsg.content
          )}`;
          const res = await fetch(url);
          const data = await res.json();
          const translatedText = Array.isArray(data?.[0])
            ? data[0].map((part) => part[0]).join('')
            : '';
          if (translatedText) {
            setDynamicTranslations((prev) => ({ ...prev, [msgId]: translatedText }));
          }
        } catch (err) {
          setDynamicTranslations((prev) => ({
            ...prev,
            [msgId]: 'Bản dịch tham khảo cho câu thoại tiếng Anh phía trên.'
          }));
        }
      }
    }
  };

  // Lưu câu thoại
  const toggleSaveSentence = (msgId) => {
    setSavedSentences((prev) => {
      const next = new Set(prev);
      if (next.has(msgId)) next.delete(msgId);
      else next.add(msgId);
      return next;
    });
  };

  // Lưu từ vựng vào sổ từ (kết nối cơ sở dữ liệu MongoDB + thưởng XP + gắn đa ngữ cảnh)
  const handleSaveVocab = async (vocab) => {
    if (!vocab) return;
    const wordStr = typeof vocab === 'string' ? vocab : vocab.word;
    if (!wordStr) return;
    const lowerKey = wordStr.trim().toLowerCase();
    const isMongoSessionId = session?._id && /^[0-9a-fA-F]{24}$/.test(String(session._id));

    setSavedVocabs((prev) => new Set([...prev, wordStr, lowerKey]));
    setUserVocabMap((prev) => ({
      ...prev,
      [lowerKey]: prev[lowerKey] || { word: wordStr, masteryStatus: 'new' }
    }));

    try {
      const res = await createVocabularyApi({
        word: wordStr,
        phonetic: vocab.phonetic || '',
        partOfSpeech: vocab.partOfSpeech || '',
        meaning: vocab.meaning || vocab.meaningVi || 'Từ vựng trong đoạn hội thoại',
        exampleSentence: vocab.exampleSentence || vocab.contextSentence || vocab.example || '',
        exampleTranslation: vocab.exampleTranslation || '',
        sourceType: 'scenario',
        scenarioId: session?.scenarioId?._id || session?.scenarioId || scenario?._id || null,
        scenarioTitle: scenario?.titleVi || scenario?.title || '',
        sessionId: isMongoSessionId ? session._id : null,
        topics: scenario?.category ? [scenario.category] : [],
        cefrLevel: vocab.cefr || scenario?.cefrLevel || ''
      });
      if (res?.data) {
        setUserVocabMap((prev) => ({ ...prev, [lowerKey]: res.data }));
      }
      if (res?.xpAdded > 0 && updateUser && user) {
        updateUser({ xp: (user.xp || 0) + res.xpAdded });
      }
    } catch (err) {
      console.warn('Không thể lưu từ vựng vào cơ sở dữ liệu:', err.message);
    }
  };

  // Lưu hàng loạt toàn bộ từ vựng mới xuất hiện trong hội thoại AI
  const handleSaveAllDetectedVocabs = async () => {
    const items = (detectedVocabData?.encounteredFromAi || []).filter(
      (voc) => !isWordSaved(voc.word)
    );
    if (savingAllDetected || items.length === 0) return;

    setSavingAllDetected(true);
    const isMongoSessionId = session?._id && /^[0-9a-fA-F]{24}$/.test(String(session._id));
    try {
      const res = await bulkCreateVocabulariesApi({
        items: items.map((voc) => ({
          word: voc.word,
          phonetic: voc.phonetic || '',
          partOfSpeech: voc.partOfSpeech || '',
          meaning: voc.meaningVi || voc.definition || 'Từ vựng trong đoạn hội thoại',
          description: voc.definition || '',
          exampleSentence: voc.contextSentence || voc.exampleSentence || '',
          exampleTranslation: voc.exampleTranslation || '',
          audioUrl: voc.audioUrl || '',
          cefrLevel: voc.cefr || ''
        })),
        scenarioId: session?.scenarioId?._id || session?.scenarioId || scenario?._id || null,
        scenarioTitle: scenario?.titleVi || scenario?.title || '',
        sessionId: isMongoSessionId ? session._id : null,
        topics: scenario?.category ? [scenario.category] : [],
        sourceType: 'scenario'
      });

      const savedDocs = res?.data?.vocabularies || [];
      setUserVocabMap((prev) => {
        const next = { ...prev };
        savedDocs.forEach((d) => {
          const wl = String(d.word || '').trim().toLowerCase();
          if (wl) next[wl] = d;
        });
        items.forEach((it) => {
          const wl = String(it.word || '').trim().toLowerCase();
          if (wl && !next[wl]) next[wl] = { word: it.word, masteryStatus: 'new' };
        });
        return next;
      });
      setSavedVocabs((prev) => {
        const next = new Set(prev);
        items.forEach((it) => {
          next.add(it.word);
          next.add(it.word.toLowerCase());
        });
        return next;
      });
      if (res?.xpAdded > 0 && updateUser && user) {
        updateUser({ xp: (user.xp || 0) + res.xpAdded });
      }
    } catch (err) {
      console.warn('Không thể lưu hàng loạt từ hội thoại:', err.message);
    } finally {
      setSavingAllDetected(false);
    }
  };

  // Cleanup audio player khi unmount
  useEffect(() => {
    return () => {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current = null;
      }
    };
  }, []);

  // Phát file ghi âm thật của người học
  const handlePlayUserAudio = (msgId, audioUrl) => {
    if (!audioUrl) return;

    if (playingAudioId === msgId) {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current = null;
      }
      setPlayingAudioId(null);
      return;
    }

    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }

    if (tts?.isSpeaking) {
      tts?.stop?.();
    }

    const sound = new Audio(audioUrl);
    audioPlayerRef.current = sound;
    setPlayingAudioId(msgId);

    sound.onended = () => {
      setPlayingAudioId(null);
      audioPlayerRef.current = null;
    };
    sound.onerror = () => {
      setPlayingAudioId(null);
      audioPlayerRef.current = null;
    };

    sound.play().catch(() => {
      setPlayingAudioId(null);
    });
  };

  // Hàm cốt lõi gửi câu thoại (hỗ trợ cả từ Voice STT lẫn Gõ phím, kèm file audio)
  const executeSendMessage = async (textToSend, modeUsed, retryMsg = null, audioBlob = null) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    // Dừng thu âm nếu đang bật & xóa lỗi cũ nếu có
    if (stt.isListening) {
      stt.cancelListening();
    }
    stt.clearError?.();

    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    // Khi gửi lại (retry) dùng lại clientMessageId cũ để server xử lý idempotent, không tạo trùng
    const clientMessageId =
      retryMsg?.clientMessageId ||
      `client_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // Tạo URL local cho audioBlob (nếu có) để người học có thể nghe ngay lập tức trên UI
    const localAudioUrl = audioBlob ? URL.createObjectURL(audioBlob) : null;

    if (retryMsg) {
      setMessages((prev) =>
        prev.map((m) => (m.id === retryMsg.id ? { ...m, failed: false } : m))
      );
    } else {
      const newUserMsg = {
        id: `msg_u_${Date.now()}`,
        clientMessageId,
        sender: 'user',
        content: trimmed,
        time: currentTime,
        inputMode: modeUsed,
        audioUrl: localAudioUrl
      };
      setMessages((prev) => [...prev, newUserMsg]);
      setInputValue('');
    }
    setIsSending(true);
    setShowHints(false);

    const timeBatch = consumePendingActiveTimePayload();

    try {
      const res = await sendMessageApi(session?._id || sessionId, {
        content: trimmed,
        clientMessageId,
        inputMode: modeUsed,
        audioFile: audioBlob,
        activeSecondsDelta: timeBatch.activeSecondsDelta,
        interactionBatchId: timeBatch.interactionBatchId
      });

      const data = res?.data;
      if (data?.userMessage?.audioUrl || data?.userMessage?.speechMetadata) {
        // Cập nhật URL âm thanh & dữ liệu chấm phát âm chính thức từ máy chủ
        setMessages((prev) =>
          prev.map((m) =>
            m.clientMessageId === clientMessageId
              ? {
                  ...m,
                  audioUrl: data.userMessage.audioUrl || m.audioUrl,
                  speechMetadata: data.userMessage.speechMetadata || m.speechMetadata
                }
              : m
          )
        );
      }

      if (data?.aiMessage) {
        const receivedAiMsg = {
          ...data.aiMessage,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages((prev) => [...prev, receivedAiMsg]);
        const newCompletedCount = data.completedObjectives?.length
          ? Math.min(totalObjectives, data.completedObjectives.length)
          : completedCount;
        if (data.completedObjectives?.length) {
          setCompletedCount(newCompletedCount);
        }
        setIsSending(false);

        // Chỉ gợi ý và đếm ngược kết thúc trong giai đoạn Guided Chat khi AI chủ động báo hoàn thành
        // VÀ câu thoại của AI không phải là một câu hỏi đang chờ người học trả lời
        const aiIsAskingQuestion = (receivedAiMsg.content || '').trim().endsWith('?');
        const isSuggestedComplete =
          data.conversationStatus === 'suggest_complete' && !aiIsAskingQuestion;

        if (isSuggestedComplete && journeyStage === 'guided') {
          setCompletionSuggested(true);
          setAutoEndCountdown(10);
        }

        // Tự động phát âm thanh TTS của AI theo PRD
        if (autoPlayTTS && receivedAiMsg.content) {
          setTimeout(() => {
            tts.speak({
              id: receivedAiMsg.id,
              text: receivedAiMsg.content,
              speakRate: tts.rate
            });
          }, 350);
        }
        return;
      }
    } catch (err) {
      console.warn('[ChatPage] Gửi tin nhắn thất bại:', err.message);
      if (timeBatch.activeSecondsDelta > 0) {
        recordActiveTimeApi(session?._id || sessionId, {
          activeSecondsDelta: timeBatch.activeSecondsDelta,
          batchId: timeBatch.interactionBatchId
        });
      }
    }

    // KHÔNG tự bịa câu trả lời (tránh lệch kịch bản). Đánh dấu tin nhắn lỗi để người học gửi lại.
    setMessages((prev) =>
      prev.map((m) =>
        m.clientMessageId === clientMessageId && m.sender === 'user' ? { ...m, failed: true } : m
      )
    );
    setIsSending(false);
  };

  // Gửi lại tin nhắn bị lỗi
  const handleRetryMessage = (msg) => {
    if (!msg || isSending) return;
    executeSendMessage(msg.content, msg.inputMode || 'text', msg);
  };

  // Submit từ ô Text input
  const handleTextSubmit = (e) => {
    if (e) e.preventDefault();
    if (!inputValue.trim() || isSending) return;
    executeSendMessage(inputValue, 'text');
  };

  // Submit từ Voice: Dừng nghe, lấy file audio thật và gửi câu thoại đi
  const handleVoiceSend = async () => {
    const spoken = stt.fullTranscript;
    if (!spoken) {
      stt.cancelListening();
      return;
    }
    if (isSending) return;
    const audioBlob = await stt.getAudioBlob?.();
    stt.cancelListening();
    executeSendMessage(spoken, 'voice', null, audioBlob);
  };

  // Lấy gợi ý từ khóa & câu mẫu theo ngữ cảnh từ Backend (Task 3.3)
  const fetchHint = useCallback(async () => {
    setLoadingHint(true);
    try {
      const res = await getSessionHintApi(session?._id || sessionId, language);
      if (res?.data?.hint) {
        setHintData(res.data.hint);
        setLoadingHint(false);
        return;
      }
    } catch (err) {
      console.warn('[ChatPage] Dùng gợi ý dự phòng theo kịch bản:', err.message);
    }

    // Fallback gợi ý từ vựng & cấu trúc câu mẫu của chủ đề
    const content = getScenarioJourneyContent(scenario);
    setHintData({
      keywords: content.vocabularies.slice(0, 4).map((v) => ({
        phrase: v.word,
        meaning: v.meaning
      })),
      patterns: content.patterns.slice(0, 3).map((p) => ({
        structure: p.structure,
        purpose: isEnMode ? p.purposeEn || p.purpose : p.purpose
      }))
    });
    setLoadingHint(false);
  }, [session, sessionId, language, scenario, isEnMode]);

  // Tự động tải Hint khi mở khung gợi ý
  useEffect(() => {
    if (showHints) {
      fetchHint();
    }
  }, [showHints, messages.length]);

  // Hoàn thành phiên & nhận đánh giá sau phiên, giữ người học ở khung hội thoại + mở modal đánh giá
  const handleCompleteSession = async () => {
    if (isCompleting) return;
    tts.cancel();
    stt.cancelListening();
    setCompletionSuggested(false);
    setAutoEndCountdown(null);
    setShowHints(false);
    setShowQuickMenu(false);
    setIsCompleting(true);

    const finalTimeBatch = consumePendingActiveTimePayload();

    try {
      const res = await completeSessionApi(
        session?._id || sessionId,
        language,
        finalTimeBatch
      );
      const completedSession = res?.data?.session;
      const fb = res?.data?.feedback || completedSession?.feedback;
      const earned = res?.data?.xpEarned ?? completedSession?.xpEarned ?? 25;
      const serverUserStats = res?.data?.userStats;
      const serverStreakDays =
        typeof res?.data?.streakDays === 'number'
          ? res.data.streakDays
          : typeof serverUserStats?.streakDays === 'number'
          ? serverUserStats.streakDays
          : null;

      if (completedSession) {
        setSession(completedSession);
      }
      if (fb) {
        setFeedbackReport(fb);
        if (fb.detectedVocabularies) {
          setDetectedVocabData(fb.detectedVocabularies);
        }
      }
      setXpEarned(earned);

      if (updateUser && user) {
        const nextPatch = {};
        if (typeof serverUserStats?.xp === 'number') {
          nextPatch.xp = serverUserStats.xp;
        } else if (earned > 0) {
          nextPatch.xp = (user.xp || 0) + earned;
        }
        if (typeof serverStreakDays === 'number') {
          nextPatch.streakDays = serverStreakDays;
        } else if (earned > 0) {
          nextPatch.streakDays = Math.max(1, user.streakDays || 0);
        }
        if (serverUserStats?.lastActiveDate) {
          nextPatch.lastActiveDate = serverUserStats.lastActiveDate;
        }
        if (Object.keys(nextPatch).length > 0) {
          updateUser(nextPatch);
        }
      }
    } catch (err) {
      console.warn('[ChatPage] Dùng báo cáo đánh giá dự phòng khi offline:', err.message);
      if (finalTimeBatch.activeSecondsDelta > 0) {
        recordActiveTimeApi(session?._id || sessionId, {
          activeSecondsDelta: finalTimeBatch.activeSecondsDelta,
          batchId: finalTimeBatch.interactionBatchId
        });
      }
      const offlineEval = buildEvaluationData({
        feedbackReport: null,
        scenario,
        messages,
        isEnMode
      });
      setFeedbackReport({
        overallScore: 85,
        summary: isEnMode
          ? `You completed "${scenario?.title || 'the conversation'}" with ${messages.filter((m) => m.sender === 'user').length} reply turns.`
          : `Bạn đã hoàn thành tình huống "${scenario?.title || 'Giao tiếp'}" với ${messages.filter((m) => m.sender === 'user').length} lượt trao đổi.`,
        threeQuestions: {
          whatWentWell: offlineEval.whatWentWell,
          whereStruggled: offlineEval.whereStruggled,
          nextTimeImprove: offlineEval.nextTimeImprove
        },
        usedVocabularies: offlineEval.usedVocabularies,
        unusedVocabularies: offlineEval.unusedVocabularies,
        grammarCorrections: [],
        usefulVocabularies: offlineEval.unusedVocabularies.slice(0, 4)
      });
      setXpEarned(25);
    } finally {
      clearScenarioProgress(user, scenario || session?._id || sessionId);
      setIsCompleting(false);
      setJourneyStage('guided');
      setIsReviewMode(true);
      setEvalModalTab('overview');
      setShowEvaluationModal(true);
    }
  };

  // Đếm ngược tự động kết thúc phiên và hiển thị đánh giá khi hội thoại hoàn tất
  useEffect(() => {
    if (autoEndCountdown === null) return;
    if (autoEndCountdown <= 0) {
      setAutoEndCountdown(null);
      handleCompleteSession();
      return;
    }
    const timer = setTimeout(() => {
      setAutoEndCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearTimeout(timer);
  }, [autoEndCountdown]);

  const handleDismissAutoEnd = () => {
    setAutoEndCountdown(null);
    setCompletionSuggested(false);
  };

  // Luyện tập lại từ đầu với cùng chủ đề
  const handleReplayScenario = async () => {
    if (isReplaying) return;
    tts.cancel();
    clearScenarioProgress(user, scenario || session?._id || sessionId);
    setIsReplaying(true);
    setShowEvaluationModal(false);
    setEvalModalTab('overview');
    setFeedbackReport(null);
    setCompletionSuggested(false);
    setAutoEndCountdown(null);
    try {
      const targetScenarioId = scenario?._id || scenario?.slug || session?.scenarioId;
      const targetCefr = session?.cefrLevel || scenario?.cefrLevel || 'A2';
      const res = await startSessionApi({
        scenarioId: targetScenarioId,
        cefrLevel: targetCefr
      });
      const newId = res?.data?.session?._id;
      if (newId && newId !== sessionId) {
        navigate(`/sessions/${newId}/chat`, { state: { scenario, forceRestart: true } });
      } else {
        setIsReviewMode(false);
        setJourneyStage('vocab');
        setCurrentVocabIndex(0);
        setCurrentPatternIndex(0);
      }
    } catch (err) {
      setIsReviewMode(false);
      setJourneyStage('vocab');
      setCurrentVocabIndex(0);
      setCurrentPatternIndex(0);
    } finally {
      setIsReplaying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Spiral className="w-14 h-14 text-emerald-500" />
      </div>
    );
  }

  // Xử lý mục tiêu theo ngôn ngữ: 
  // - English mode: "Greet the barista politely"
  // - Vietnamese mode: "Chào hỏi nhân viên lịch sự"
  const formatObjective = (obj, isEn) => {
    if (!obj) return '';
    if (typeof obj === 'object') {
      return isEn ? (obj.en || obj.text || '') : (obj.vi || obj.text || obj.en || '');
    }
    if (typeof obj === 'string') {
      const match = obj.match(/^(.*?)\s*\((.*?)\)\s*$/);
      if (match) {
        const enPart = match[1].trim();
        const viPart = match[2].trim();
        return isEn ? enPart : (viPart || enPart);
      }
      return obj;
    }
    return String(obj);
  };

  const evaluationData =
    isReviewMode || feedbackReport
      ? buildEvaluationData({
          feedbackReport,
          scenario,
          messages,
          isEnMode
        })
      : null;

  return (
    <div className="space-y-3 max-w-4xl mx-auto w-full">
      {/* THANH TIẾN TRÌNH HỌC TỐI GIẢN: TIÊU ĐỀ, BƯỚC HIỆN TẠI => SEGMENTED PROGRESS BAR */}
      <JourneyStepperBar
        title={scenario?.title}
        activeStage={journeyStage}
        onSelectStage={handleSelectJourneyStage}
        onFinishToReport={() => {
          if (isReviewMode) {
            setShowEvaluationModal(true);
          } else {
            handleCompleteSession();
          }
        }}
        onBack={() => (isReviewMode ? navigate('/scenarios') : setShowExitConfirm(true))}
        isReviewMode={isReviewMode}
        isCompleting={isCompleting}
      />

      {/* BƯỚC 3: HỌC TỪ VỰNG — LEARNING FLASHCARD (TỪNG TỪ MỘT) */}
      {journeyStage === 'vocab' && (
        <VocabularyStageView
          scenario={scenario}
          tts={tts}
          stt={stt}
          savedVocabs={savedVocabs}
          vocabStatusMap={userVocabMap}
          initialVocabIndex={currentVocabIndex}
          initialViewedWords={viewedVocabWords}
          onSaveVocab={handleSaveVocab}
          onProgressChange={handleVocabProgressChange}
          onCompleteVocabStage={handleCompleteVocabStage}
          onSkipToChat={() => handleSelectJourneyStage('guided')}
        />
      )}

      {/* BƯỚC 4: HỌC MẪU CÂU — MỤC ĐÍCH, CẤU TRÚC, VÍ DỤ & THỰC HÀNH */}
      {journeyStage === 'patterns' && (
        <SentencePatternsStageView
          scenario={scenario}
          tts={tts}
          stt={stt}
          initialPatternIndex={currentPatternIndex}
          initialLearnedPatterns={learnedPatterns}
          onProgressChange={handlePatternProgressChange}
          onCompletePatternStage={handleCompletePatternStage}
          onBackToVocab={() => handleSelectJourneyStage('vocab')}
        />
      )}

      {/* BƯỚC 5: HỘI THOẠI VỚI AI */}
      {journeyStage === 'guided' && (
        <>
          {/* 2. KHU VỰC HỘI THOẠI TRỰC QUAN, TỰ NHIÊN */}
          <TextSelectionVocabPopover
            containerRef={chatStreamRef}
            onSaveVocab={handleSaveVocab}
            onSpeak={(id, text) => tts.speak({ id, text, speakRate: tts.rate })}
            savedVocabs={savedVocabs}
          />

          <div
            ref={chatStreamRef}
            className={`rounded-3xl p-4 sm:p-6 space-y-5 min-h-[300px] overflow-y-auto transition-colors bg-white dark:bg-gray-800/80 border border-gray-200/90 dark:border-gray-700/80 shadow-xs ${
              isReviewMode ? 'max-h-[560px]' : 'max-h-[430px]'
            }`}
          >
        {(() => {
          const aiDisplayName = scenario?.aiRole || (isEnMode ? 'AI Partner' : 'Đối tác AI');
          const aiInitial = getAvatarInitial(aiDisplayName, 'A');
          const userDisplayName = isEnMode ? 'You' : 'Bạn';
          const userInitial = getAvatarInitial(user?.name, isEnMode ? 'Y' : 'B');

          return messages.map((msg, idx) => {
            const isAi = msg.sender === 'ai';
            const isTranslated = translatedMsgIds.has(msg.id);
            const isSaved = savedSentences.has(msg.id);

            return (
              <div
                key={msg.id || idx}
                className={`flex items-start gap-3 ${isAi ? '' : 'flex-row-reverse'}`}
              >
                {/* Avatar tròn bên cạnh tin nhắn */}
                {isAi ? (
                  <div
                    aria-hidden="true"
                    className="w-10 h-10 rounded-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-sm font-semibold text-gray-800 dark:text-gray-100 shrink-0 select-none"
                  >
                    {aiInitial}
                  </div>
                ) : user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name || userDisplayName}
                    className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-gray-700 shrink-0"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-sm font-semibold text-emerald-700 dark:text-emerald-300 shrink-0 select-none"
                  >
                    {userInitial}
                  </div>
                )}

                {/* Cột nội dung tin nhắn: Tên nhân vật ở trên + Bong bóng + Thanh công cụ */}
                <div
                  className={`flex-1 min-w-0 flex flex-col space-y-1.5 ${
                    isAi ? 'items-start' : 'items-end'
                  }`}
                >
                  {/* Tên nhân vật phía trên đoạn tin nhắn */}
                  <div
                    className={`flex items-center gap-2 px-0.5 text-xs sm:text-[13px] font-medium text-gray-500 dark:text-gray-400 ${
                      isAi ? '' : 'flex-row-reverse'
                    }`}
                  >
                    <span>{isAi ? aiDisplayName : userDisplayName}</span>
                    <span className="text-[11px] font-normal text-gray-400">
                      {msg.time || '09:15'}
                    </span>
                  </div>

                  {/* Bong bóng tin nhắn */}
                  <div
                    data-chat-bubble="true"
                    data-sentence={msg.content}
                    className={`max-w-full sm:max-w-[85%] rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 transition ${
                      isAi
                        ? 'rounded-tl-md bg-white dark:bg-gray-900/70 border border-gray-200/90 dark:border-gray-700 text-gray-900 dark:text-gray-100 shadow-[0_1px_2px_rgba(15,23,42,0.03)]'
                        : 'rounded-tr-md bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm shadow-emerald-600/10'
                    }`}
                  >
                    {/* Nội dung câu thoại tiếng Anh (kèm tô màu phát âm trực tiếp khi ở chế độ Xem lại) */}
                    {(() => {
                      const turnPron =
                        !isAi && isReviewMode
                          ? msg.speechMetadata?.pronunciationAssessment ||
                            evaluationData?.pronunciationSummary?.turnAssessments?.find(
                              (t) =>
                                t.messageId === msg.id ||
                                normalizeForMatch(t.sentence) === normalizeForMatch(msg.content)
                            ) ||
                            null
                          : null;

                      if (turnPron?.words?.length > 0) {
                        return (
                          <p className="text-[15px] sm:text-base leading-relaxed font-medium flex flex-wrap gap-x-1.5 gap-y-1 items-baseline">
                            {turnPron.words.map((w, wIdx) => {
                              const score = w.accuracyScore;
                              const wordClass =
                                typeof score !== 'number' || score >= 80
                                  ? 'text-white hover:underline'
                                  : score >= 60
                                  ? 'px-1 rounded bg-amber-200 text-gray-900 hover:bg-amber-100'
                                  : 'px-1 rounded bg-rose-100 text-rose-700 underline decoration-rose-500 hover:bg-white';
                              return (
                                <button
                                  key={wIdx}
                                  type="button"
                                  onClick={() =>
                                    tts.speak({
                                      id: `msg_pron_${msg.id}_${wIdx}`,
                                      text: w.word,
                                      speakRate: 0.85
                                    })
                                  }
                                  title={
                                    typeof score === 'number'
                                      ? `${w.word}: ${score}%`
                                      : w.word
                                  }
                                  className={`text-left transition cursor-pointer ${wordClass}`}
                                >
                                  {w.word}
                                </button>
                              );
                            })}
                          </p>
                        );
                      }

                      return (
                        <p
                          className={`text-[15px] sm:text-base leading-relaxed whitespace-pre-wrap ${
                            isAi ? 'font-normal' : 'font-medium'
                          }`}
                        >
                          {msg.content}
                        </p>
                      );
                    })()}

                    {/* Phần dịch tiếng Việt nếu người học chủ động bấm nút Dịch nghĩa / Translate */}
                    {isTranslated && (msg.translation || dynamicTranslations[msg.id]) && (
                      <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700/60 text-xs text-gray-600 dark:text-gray-300 italic flex items-start space-x-2">
                        <span className="font-bold not-italic">💡</span>
                        <span>{msg.translation || dynamicTranslations[msg.id]}</span>
                      </div>
                    )}

                    {/* THẺ TỪ VỰNG GỢI Ý NHÚNG TRỰC TIẾP TRONG TIN NHẮN (Ẩn nghĩa mặc định ở English Mode) */}
                    {isAi && msg.vocabulary && (
                      <div className="mt-3 p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 flex items-center justify-between gap-3">
                        <div className="flex items-center space-x-2.5 text-xs">
                          <div className="p-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 shrink-0">
                            <Sparkles className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="flex items-center space-x-2 flex-wrap">
                              <strong className="font-bold text-gray-900 dark:text-white">
                                {msg.vocabulary.word}
                              </strong>
                              {msg.vocabulary.phonetic && (
                                <span className="text-gray-400 font-mono text-[11px]">
                                  {msg.vocabulary.phonetic}
                                </span>
                              )}
                              {!isEnMode && msg.vocabulary.meaning && (
                                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                                  • {msg.vocabulary.meaning}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSaveVocab(msg.vocabulary)}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition flex items-center space-x-1.5 shrink-0 ${
                            isWordSaved(msg.vocabulary.word)
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-emerald-500 hover:text-emerald-600'
                          }`}
                        >
                          {isWordSaved(msg.vocabulary.word) ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>{isEnMode ? 'Saved' : 'Đã lưu'}</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>{isEnMode ? 'Save word' : 'Lưu từ vựng'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Thanh sửa ngữ pháp, từ vựng & phát âm tách riêng ngoài bong bóng (mặc định thu gọn) */}
                  {!isAi && (isReviewMode || evaluationData) && (() => {
                    const turnPron =
                      msg.speechMetadata?.pronunciationAssessment ||
                      evaluationData?.pronunciationSummary?.turnAssessments?.find(
                        (t) =>
                          t.messageId === msg.id ||
                          normalizeForMatch(t.sentence) === normalizeForMatch(msg.content)
                      ) ||
                      null;

                    const msgNorm = normalizeForMatch(msg.content);
                    const matchedUsedWords = evaluationData
                      ? evaluationData.usedVocabularies
                          .map((v) => v.word || v.wordOrPhrase)
                          .filter((w) => w && msgNorm.includes(normalizeForMatch(w)))
                      : [];

                    const corr = evaluationData
                      ? getGrammarCorrectionForMessage(
                          msg.content,
                          evaluationData.grammarList
                        )
                      : null;
                    const correctedText = corr?.correctedSentence || corr?.betterSentence;

                    if (!turnPron && matchedUsedWords.length === 0 && !corr) return null;

                    const msgKey = msg.id || `msg_${idx}`;
                    const isExpanded = expandedCorrectionIds.has(msgKey);
                    const hasWeakPron = turnPron?.words?.some(
                      (w) => typeof w.accuracyScore === 'number' && w.accuracyScore < 80
                    );
                    const pronMetrics = turnPron
                      ? [
                          typeof turnPron.accuracyScore === 'number' &&
                            `${isEnMode ? 'Accuracy' : 'Chính xác'}: ${turnPron.accuracyScore}`,
                          typeof turnPron.fluencyScore === 'number' &&
                            `${isEnMode ? 'Fluency' : 'Trôi chảy'}: ${turnPron.fluencyScore}`,
                          typeof turnPron.prosodyScore === 'number' &&
                            `${isEnMode ? 'Prosody' : 'Ngữ điệu'}: ${turnPron.prosodyScore}`
                        ].filter(Boolean)
                      : [];

                    return (
                      <div className="max-w-full sm:max-w-[85%] w-full sm:w-auto rounded-2xl bg-white dark:bg-gray-800/95 border border-gray-200 dark:border-gray-700 shadow-2xs overflow-hidden text-xs">
                        <button
                          type="button"
                          onClick={() => toggleCorrectionAccordion(msgKey)}
                          className="w-full px-3.5 py-2 flex items-center justify-between gap-3 text-left hover:bg-gray-50 dark:hover:bg-gray-750 transition cursor-pointer"
                        >
                          <span className="font-bold text-amber-600 dark:text-amber-400">
                            {isEnMode
                              ? 'Grammar, vocab & pronunciation'
                              : 'Sửa ngữ pháp, từ vựng & phát âm'}
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-gray-400 shrink-0 transition-transform duration-200 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {isExpanded && (
                          <div className="border-t border-gray-100 dark:border-gray-700/80 divide-y divide-gray-100 dark:divide-gray-700/80">
                            {turnPron && (
                              <div className="px-3.5 py-2.5 space-y-1">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                                  <span className="font-semibold text-gray-600 dark:text-gray-300">
                                    {isEnMode ? 'Pronunciation:' : 'Phát âm:'}
                                  </span>
                                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                                    {turnPron.pronScore ?? '--'}/100
                                  </span>
                                  {hasWeakPron && (
                                    <span className="text-gray-500 dark:text-gray-400">
                                      ·{' '}
                                      {isEnMode
                                        ? 'Tap highlighted words above to listen'
                                        : 'Nhấn vào từ trên câu để nghe chuẩn'}
                                    </span>
                                  )}
                                </div>
                                {pronMetrics.length > 0 && (
                                  <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                    {pronMetrics.join(' · ')}
                                  </p>
                                )}
                              </div>
                            )}

                            {matchedUsedWords.length > 0 && (
                              <div className="px-3.5 py-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                                <span className="font-semibold text-gray-600 dark:text-gray-300">
                                  {isEnMode ? 'Vocab used:' : 'Từ vựng đã dùng:'}
                                </span>
                                {matchedUsedWords.map((w, wIdx) => (
                                  <span
                                    key={wIdx}
                                    className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 font-bold"
                                  >
                                    ✓ {w}
                                  </span>
                                ))}
                              </div>
                            )}

                            {corr && (
                              <div className="px-3.5 py-2.5 space-y-1.5">
                                {(turnPron || matchedUsedWords.length > 0) && (
                                  <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                                    {isEnMode ? 'Suggested wording:' : 'Gợi ý sửa câu:'}
                                  </p>
                                )}
                                <div className="flex items-start justify-between gap-2">
                                  <p className="font-bold text-emerald-700 dark:text-emerald-400 text-xs sm:text-sm break-words">
                                    → &ldquo;{correctedText}&rdquo;
                                  </p>
                                  {correctedText && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        tts.speak({
                                          id: `inline_corr_${msgKey}`,
                                          text: correctedText,
                                          speakRate: tts.rate
                                        })
                                      }
                                      className="w-7 h-7 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 flex items-center justify-center shrink-0 cursor-pointer"
                                      title={isEnMode ? 'Listen' : 'Nghe câu chuẩn'}
                                    >
                                      <Volume2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                                {corr.explanation && (
                                  <p className="text-[11px] text-gray-600 dark:text-gray-300 leading-relaxed">
                                    {corr.explanation}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* THANH CÔNG CỤ TƯƠNG TÁC DƯỚI BONG BÓNG */}
                  {isAi ? (
                    /* Thanh thao tác chuẩn hóa cho AI: Nghe TTS + Tốc độ 0.75x/1.0x + Dịch + Lưu */
                    <AiMessageActionBar
                      msgId={msg.id}
                      content={msg.content}
                      isSpeaking={tts.isSpeaking && tts.currentSpeakingId === msg.id}
                      speechRate={tts.rate}
                      onSpeak={(id, text, rate) => {
                        tts.speak({ id, text, speakRate: rate });
                      }}
                      onRateChange={(newRate) => {
                        tts.setRate(newRate);
                      }}
                      isTranslated={isTranslated}
                      onToggleTranslate={toggleTranslate}
                      isSaved={isSaved}
                      onToggleSave={toggleSaveSentence}
                    />
                  ) : (
                    /* Thanh thao tác cho tin nhắn của người dùng: Nghe lại phát âm của câu người dùng & Lưu câu */
                    <div className="flex items-center space-x-3 text-xs text-gray-500 dark:text-gray-400 pt-0.5 pr-1 justify-end">
                      {msg.failed && (
                        <button
                          type="button"
                          onClick={() => handleRetryMessage(msg)}
                          disabled={isSending}
                          className="flex items-center space-x-1 px-2 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 font-bold hover:bg-rose-100 dark:hover:bg-rose-900/50 disabled:opacity-50 transition"
                          title={isEnMode ? 'AI did not respond. Click to resend.' : 'AI chưa phản hồi. Bấm để gửi lại.'}
                        >
                          <span>⚠</span>
                          <span>{isEnMode ? 'Not delivered • Retry' : 'Chưa gửi được • Gửi lại'}</span>
                        </button>
                      )}
                      {msg.audioUrl && (
                        <button
                          type="button"
                          onClick={() => handlePlayUserAudio(msg.id, msg.audioUrl)}
                          className={`flex items-center space-x-1 font-semibold transition ${
                            playingAudioId === msg.id
                              ? 'text-rose-600 dark:text-rose-400 animate-pulse'
                              : 'hover:text-rose-600 dark:hover:text-rose-400'
                          }`}
                          title={isEnMode ? 'Listen' : 'Nghe lại'}
                        >
                          <Mic className="w-3.5 h-3.5" />
                          <span>
                            {playingAudioId === msg.id
                              ? isEnMode ? 'Playing...' : 'Đang phát...'
                              : isEnMode ? 'Your Voice' : 'Giọng bạn'}
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          tts.speak({
                            id: msg.id,
                            text: msg.content,
                            speakRate: tts.rate
                          })
                        }
                        className="flex items-center space-x-1 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
                        title={isEnMode ? 'Listen' : 'Nghe phát âm'}
                      >
                        {tts.isSpeaking && tts.currentSpeakingId === msg.id ? (
                          <VolumeX className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                        <span>{isEnMode ? 'Listen' : 'Nghe lại'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleSaveSentence(msg.id)}
                        className={`flex items-center space-x-1 transition ${
                          isSaved ? 'text-emerald-600 font-bold' : 'hover:text-emerald-600 dark:hover:text-emerald-400'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-emerald-600' : ''}`} />
                        <span>
                          {isSaved
                            ? isEnMode
                              ? 'Saved'
                              : 'Đã lưu câu'
                            : isEnMode
                            ? 'Save sentence'
                            : 'Lưu câu'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          });
        })()}

        {/* Hiệu ứng AI đang phản hồi */}
        {isSending && (() => {
          const aiDisplayName = scenario?.aiRole || (isEnMode ? 'AI Partner' : 'Đối tác AI');
          const aiInitial = getAvatarInitial(aiDisplayName, 'A');
          return (
            <div className="flex items-start gap-3">
              <div
                aria-hidden="true"
                className="w-10 h-10 rounded-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-sm font-semibold text-gray-800 dark:text-gray-100 shrink-0 select-none"
              >
                {aiInitial}
              </div>
              <div className="flex-1 min-w-0 flex flex-col items-start space-y-1.5">
                <div className="px-0.5 text-xs sm:text-[13px] font-medium text-gray-500 dark:text-gray-400">
                  {aiDisplayName} {isEnMode ? 'is replying...' : 'đang trả lời...'}
                </div>
                <div className="rounded-2xl rounded-tl-md bg-white dark:bg-gray-900/70 border border-gray-200/90 dark:border-gray-700 px-4 py-3.5 w-24 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        <div ref={messagesEndRef} />
      </div>

      {/* 3. KHU VỰC ĐIỀU KHIỂN & NHẬP LIỆU DƯỚI ĐÁY */}
      <div className="relative">
        {/* Menu Thao tác nhanh khi nhấn Tiện ích */}
        {showQuickMenu && (
          <div
            ref={quickMenuRef}
            className="absolute left-0 bottom-full mb-3 z-30 w-72 rounded-3xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-2xl space-y-3 text-xs"
          >
            <div className="text-xs font-black uppercase tracking-wider text-gray-400">
              {isEnMode ? 'Quick Actions' : 'Thao tác nhanh'}
            </div>

            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  setShowHints((prev) => !prev);
                  setShowQuickMenu(false);
                }}
                className="w-full flex items-center justify-between p-2.5 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-750 transition text-left"
              >
                <div className="flex items-center space-x-2.5 text-gray-800 dark:text-gray-200 font-semibold">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <span>{isEnMode ? 'View response hints' : 'Xem gợi ý câu thoại'}</span>
                </div>
                <span className="px-2 py-0.5 rounded-lg border border-gray-200 dark:border-gray-700 text-[10px] font-mono text-gray-500">
                  {isEnMode ? 'Key H' : 'Phím H'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  handleReplayLastAi();
                  setShowQuickMenu(false);
                }}
                className="w-full flex items-center justify-between p-2.5 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-750 transition text-left"
              >
                <div className="flex items-center space-x-2.5 text-gray-800 dark:text-gray-200 font-semibold">
                  <RotateCcw className="w-4 h-4 text-sky-500" />
                  <span>{isEnMode ? 'Replay last AI message' : 'Nghe lại câu AI gần nhất'}</span>
                </div>
                <span className="px-2 py-0.5 rounded-lg border border-gray-200 dark:border-gray-700 text-[10px] font-mono text-gray-500">
                  {isEnMode ? 'Key R' : 'Phím R'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setInputMode((prev) => {
                    const next = prev === 'text' ? 'voice' : 'text';
                    if (next === 'text') {
                      stt.cancelListening();
                      setTimeout(() => inputRef.current?.focus(), 100);
                    }
                    return next;
                  });
                  setShowQuickMenu(false);
                }}
                className="w-full flex items-center justify-between p-2.5 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-750 transition text-left"
              >
                <div className="flex items-center space-x-2.5 text-gray-800 dark:text-gray-200 font-semibold">
                  <Keyboard className="w-4 h-4 text-emerald-500" />
                  <span>{isEnMode ? 'Switch Type / Voice mode' : 'Chuyển chế độ Gõ / Nói'}</span>
                </div>
                <span className="px-2 py-0.5 rounded-lg border border-gray-200 dark:border-gray-700 text-[10px] font-mono text-gray-500">
                  {isEnMode ? 'Key K' : 'Phím K'}
                </span>
              </button>
            </div>

            {/* Điều chỉnh tốc độ đọc */}
            <div className="pt-2.5 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <span className="text-gray-500 font-medium">
                {isEnMode ? 'Default speech speed:' : 'Tốc độ đọc mặc định:'}
              </span>
              <div className="flex items-center space-x-1.5">
                {[0.75, 1.0, 1.2].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => tts.setRate(r)}
                    className={`px-2.5 py-1 rounded-xl border text-xs font-bold transition ${
                      Math.abs(tts.rate - r) < 0.05
                        ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                        : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {r === 0.75 ? '0.75x' : `${r.toFixed(1)}x`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Khung gợi ý: Chỉ gợi ý Từ vựng & Cấu trúc câu mẫu */}
        <HintPopover
          isOpen={showHints}
          loading={loadingHint}
          hintData={hintData}
          scenario={scenario}
          onClose={() => setShowHints(false)}
          onRefresh={() => fetchHint()}
          onSpeak={(id, text) =>
            tts.speak({
              id,
              text,
              speakRate: tts.rate
            })
          }
          onSaveVocab={(vocabObj) => handleSaveVocab(vocabObj)}
          savedVocabs={savedVocabs}
        />

        {/* Thông báo lỗi nếu Micro bị lỗi / bị chặn */}
        {stt.errorMessage && (
          <div className="mb-3 px-4 py-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between">
            <span>{stt.errorMessage}</span>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => {
                  stt.cancelListening();
                  stt.clearError?.();
                  setInputMode('text');
                }}
                className="font-bold underline"
              >
                {isEnMode ? 'Switch to typing' : 'Chuyển sang gõ chữ'}
              </button>
              <button
                type="button"
                onClick={() => stt.clearError?.()}
                className="text-rose-500 hover:text-rose-700 p-0.5 rounded transition"
                title="Đóng thông báo"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* MODAL THÔNG BÁO HOÀN THÀNH HỘI THOẠI */}
        {completionSuggested && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
            <div
              role="dialog"
              aria-modal="true"
              className="w-full max-w-md rounded-3xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 shadow-2xl space-y-5 text-center"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-center gap-2">
                  <h4 className="font-extrabold text-base sm:text-lg text-gray-900 dark:text-white">
                    {isEnMode ? 'Conversation Completed!' : 'Cuộc hội thoại đã hoàn thành!'}
                  </h4>
                  {autoEndCountdown !== null && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-mono text-xs font-bold">
                      {autoEndCountdown}s
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                  {isEnMode
                    ? 'Ready to view your summary and detailed feedback.'
                    : 'Đang chuẩn bị chuyển sang phần tổng kết và phản hồi.'}
                </p>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleDismissAutoEnd}
                  className="flex-1 py-2.5 px-4 rounded-full border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition cursor-pointer"
                >
                  {isEnMode ? 'Keep chatting' : 'Nói thêm'}
                </button>

                <button
                  type="button"
                  onClick={handleCompleteSession}
                  disabled={isCompleting}
                  className="flex-1 py-2.5 px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isCompleting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isEnMode ? 'View Feedback' : 'Xem tổng kết & phản hồi'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* KHU VỰC ĐIỀU KHIỂN CHÍNH: KẾT THÚC -> HIỂN THỊ NÚT XEM ĐÁNH GIÁ & LUYỆN LẠI */}
        {isReviewMode ? (
          <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200/90 dark:border-gray-700/90 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-gray-600 dark:text-gray-300">
              <span className="font-semibold">
                {isEnMode
                  ? 'Session completed! Corrections appear directly on your messages.'
                  : 'Đã hoàn thành hội thoại!'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              
              <button
                type="button"
                onClick={handleReplayScenario}
                disabled={isReplaying}
                className="px-4 py-2 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 hover:bg-gray-50 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isReplaying ? 'animate-spin' : ''}`} />
                <span>{isEnMode ? 'Practice Again' : 'Luyện lại'}</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/scenarios')}
                className="px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
              >
                {isEnMode ? 'Other Topics' : 'Chủ đề khác'}
              </button>
            </div>
          </div>
        ) : inputMode === 'voice' ? (
          <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200/90 dark:border-gray-700/90 p-4 sm:p-5 shadow-lg flex flex-col items-center justify-center space-y-4 transition-all">
            {/* Chỉ hiển thị sóng âm & transcript thực tế khi đang thu âm */}
            {stt.isListening && (
              <div className="w-full max-w-xl px-4 py-3 rounded-2xl bg-rose-50/90 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800/80 shadow-inner flex items-center justify-between gap-3 animate-fadeIn">
                <div className="flex items-center space-x-3 min-w-0 flex-1">
                  <div className="flex items-center space-x-0.5 h-6 px-1 shrink-0">
                    {(stt.audioWave || [12, 24, 18, 30, 20, 26]).slice(0, 5).map((h, idx) => (
                      <span
                        key={idx}
                        style={{ height: `${Math.max(4, Math.min(22, h * 0.65))}px` }}
                        className="w-1 rounded-full bg-rose-500 transition-all duration-75"
                      />
                    ))}
                  </div>
                  {stt.fullTranscript && (
                    <p className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white leading-snug break-words">
                      "{stt.fullTranscript}"
                    </p>
                  )}
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <span className="text-xs font-mono font-extrabold text-rose-700 dark:text-rose-300">
                    {Math.floor(recordSeconds / 60)}:{String(recordSeconds % 60).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => stt.cancelListening()}
                    className="p-1 text-gray-400 hover:text-rose-600 rounded-lg transition cursor-pointer"
                    title={isEnMode ? 'Cancel recording' : 'Hủy ghi âm'}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* 2. CỤM ĐIỀU KHIỂN TRUNG TÂM VỚI NHÃN GIẢI THÍCH RÕ VAI TRÒ TỪNG CHỨC NĂNG */}
            <div className="grid grid-cols-3 items-center w-full max-w-lg gap-2 pt-1">
              {/* Cột trái: Nút Gợi ý từng bước */}
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => setShowHints((prev) => !prev)}
                  className={`px-3.5 py-2.5 rounded-2xl border transition flex items-center gap-1.5 font-extrabold text-xs cursor-pointer ${
                    showHints
                      ? 'bg-amber-500 text-white border-amber-500 shadow-md'
                      : 'bg-amber-50/70 dark:bg-gray-750 border-amber-200 dark:border-gray-700 text-amber-800 dark:text-amber-300 hover:border-amber-400'
                  }`}
                >
                  <Lightbulb className="w-4 h-4 shrink-0" />
                  <span>{isEnMode ? 'Hints' : 'Gợi ý'}</span>
                </button>
                
              </div>

              {/* Cột giữa: Nút Micro thu âm chính */}
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={toggleVoiceRecording}
                  disabled={isSending}
                  className={`w-16 h-16 sm:w-18 sm:h-18 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer shadow-xl active:scale-95 shrink-0 ${
                    stt.isListening
                      ? 'bg-gradient-to-tr from-rose-600 to-red-500 text-white ring-8 ring-rose-500/30 animate-pulse scale-105'
                      : 'bg-gradient-to-tr from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white ring-4 ring-emerald-500/20 hover:scale-105'
                  }`}
                >
                  <Mic className="w-8 h-8 stroke-[2.2]" />
                </button>
                
              </div>

              {/* Cột phải: Tùy chọn Tốc độ / Nghe lại & Chuyển gõ chữ */}
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowQuickMenu((prev) => !prev)}
                    className="px-2.5 py-2.5 rounded-2xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-750 transition flex items-center gap-1 text-xs font-bold cursor-pointer"
                    title={isEnMode ? 'Speed & Replay' : 'Tốc độ & Nghe lại'}
                  >
                    <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
                    <span className="hidden sm:inline">{isEnMode ? 'Options' : 'Tùy chỉnh'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      stt.cancelListening();
                      setInputMode('text');
                      setTimeout(() => inputRef.current?.focus(), 100);
                    }}
                    className="px-2.5 py-2.5 rounded-2xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-emerald-400 transition flex items-center gap-1 text-xs font-bold cursor-pointer"
                    title={isEnMode ? 'Type with keyboard' : 'Chuyển sang gõ phím'}
                  >
                    <Keyboard className="w-4 h-4 text-indigo-500" />
                    <span className="hidden sm:inline">{isEnMode ? 'Type' : 'Gõ chữ'}</span>
                  </button>
                </div>
              
              </div>
            </div>
          </div>
        ) : (
          /* CHẾ ĐỘ GÕ VĂN BẢN (Text Mode dự phòng khi người dùng bấm icon Bàn phím) */
          <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 p-3 shadow-md flex items-center justify-between gap-2.5">
            {/* Nút Tiện ích */}
            <button
              type="button"
              onClick={() => setShowQuickMenu((prev) => !prev)}
              className="px-3.5 py-2.5 rounded-2xl border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750 transition flex items-center space-x-1.5 shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden sm:inline">{isEnMode ? 'Tools' : 'Tiện ích'}</span>
            </button>

            {/* Nút Gợi ý */}
            <button
              type="button"
              onClick={() => setShowHints((prev) => !prev)}
              className={`px-3 py-2.5 rounded-2xl border text-xs font-bold transition flex items-center space-x-1.5 shrink-0 ${
                showHints
                  ? 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                  : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-amber-50/50 dark:hover:bg-gray-750'
              }`}
            >
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <span className="hidden sm:inline">{isEnMode ? 'Hints' : 'Gợi ý'}</span>
            </button>

            {/* Nút quay lại Chế độ Nói (Voice) */}
            <button
              type="button"
              onClick={() => {
                setInputMode('voice');
              }}
              className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 transition flex items-center justify-center shrink-0 cursor-pointer"
              title={isEnMode ? 'Switch back to Speaking mode' : 'Quay lại chế độ Luyện nói'}
            >
              <Mic className="w-5 h-5" />
            </button>

            {/* Ô nhập text */}
            <div className="flex-1 min-w-0">
              <form onSubmit={handleTextSubmit} className="w-full">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={
                    isEnMode
                      ? 'Type reply in English (Press Enter to send)...'
                      : 'Nhập câu trả lời bằng tiếng Anh (Enter để gửi)...'
                  }
                  disabled={isSending}
                  className="w-full px-4 py-2.5 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white placeholder-gray-400 font-normal"
                />
              </form>
            </div>

            {/* Nút gửi */}
            <button
              type="button"
              onClick={handleTextSubmit}
              disabled={!inputValue.trim() || isSending}
              className="p-2.5 sm:px-4 sm:py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center space-x-1.5 shrink-0"
              title={isEnMode ? 'Send' : 'Gửi'}
            >
              <span className="hidden sm:inline">{isEnMode ? 'Send' : 'Gửi'}</span>
              <Send className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
      </>
      )}

      {/* 4. MODAL DANH SÁCH MỤC TIÊU GIAO TIẾP (OBJECTIVES) */}
      {showObjectivesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-700">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Target className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-gray-900 dark:text-white">
                    {isEnMode ? 'Conversation Objectives' : 'Mục tiêu cần hoàn thành'}
                  </h3>
                  <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                    {isEnMode
                      ? `Completed ${completedCount} of ${totalObjectives} targets`
                      : `Đã hoàn thành ${completedCount} / ${totalObjectives} mục tiêu`}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowObjectivesModal(false)}
                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Danh sách mục tiêu: Hiển thị tiếng Anh ở English mode, tiếng Việt ở Vietnamese mode */}
            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {(scenario?.objectives || []).map((obj, idx) => {
                const isDone = idx < completedCount;
                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-2xl border text-xs flex items-start space-x-2.5 transition ${
                      isDone
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200'
                        : 'bg-gray-50 dark:bg-gray-900/40 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-gray-300 dark:border-gray-600 shrink-0 mt-0.5" />
                    )}
                    <span className={`leading-relaxed ${isDone ? 'font-bold' : 'font-medium'}`}>
                      {formatObjective(obj, isEnMode)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowObjectivesModal(false)}
                className="w-full py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-xs font-bold text-gray-700 dark:text-gray-200 transition"
              >
                {isEnMode ? 'Got it' : 'Đóng'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. MODAL XÁC NHẬN RỜI PHÒNG */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
              {isEnMode ? 'Leave speaking room?' : 'Bạn muốn rời phòng luyện tập?'}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              {isEnMode
                ? 'Your conversation progress and saved vocabulary will be safely stored so you can continue anytime.'
                : 'Tiến trình cuộc hội thoại và các từ vựng bạn đã lưu sẽ được lưu lại an toàn để bạn tiếp tục luyện tập bất cứ lúc nào.'}
            </p>
            <div className="flex space-x-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 py-2.5 rounded-2xl border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750 transition"
              >
                {isEnMode ? 'Stay' : 'Ở lại'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (scenario) {
                    saveScenarioProgress(user, scenario, {
                      sessionId: session?._id || sessionId,
                      currentPhase: journeyStage,
                      currentVocabIndex,
                      viewedVocabWords,
                      currentPatternIndex,
                      learnedPatterns,
                      messages,
                      completedObjectives: Array.from({ length: completedCount }, (_, i) => i),
                      status: 'in_progress'
                    });
                  }
                  navigate('/scenarios');
                }}
                className="flex-1 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition cursor-pointer"
              >
                {isEnMode ? 'Save & Exit' : 'Lưu & Thoát'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. BIỂU TƯỢNG CON GÀ GÓC MÀN HÌNH ĐỂ MỞ LẠI MODAL ĐÁNH GIÁ */}
      {journeyStage === 'guided' && (isReviewMode || feedbackReport) && !showEvaluationModal && (
        <button
          type="button"
          onClick={() => setShowEvaluationModal(true)}
          className="fixed bottom-6 right-6 z-40 group flex items-center gap-2 p-2.5 sm:pr-4 rounded-full bg-amber-50 hover:bg-amber-100 dark:bg-gray-800 dark:hover:bg-gray-700 border-2 border-amber-400 dark:border-amber-500 shadow-xl hover:scale-105 active:scale-95 transition cursor-pointer"
          title={isEnMode ? 'View evaluation summary' : 'Mở đánh giá buổi hội thoại'}
          aria-label={isEnMode ? 'View evaluation summary' : 'Mở đánh giá buổi hội thoại'}
        >
          <ChickAvatarIcon className="w-9 h-9 shrink-0 group-hover:animate-bounce" />
          <span className="hidden sm:inline text-xs font-extrabold text-amber-900 dark:text-amber-300">
            {isEnMode ? 'Feedback' : 'Xem đánh giá'}
          </span>
        </button>
      )}

      {/* 6. MODAL ĐÁNH GIÁ SAU HỘI THOẠI (3 CÂU HỎI + TỪ VỰNG + NGỮ PHÁP) */}
      {showEvaluationModal && evaluationData && (
        <div
          onClick={() => setShowEvaluationModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-2xl overflow-hidden"
          >
            {/* Header Modal với icon con gà & XP */}
            <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-gray-100 dark:border-gray-700 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 flex items-center justify-center shrink-0">
                  <ChickAvatarIcon className="w-8 h-8" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
                      {isEnMode ? 'Conversation Feedback' : 'Đánh giá sau hội thoại'}
                    </h3>
                    {xpEarned > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-300/80 dark:border-amber-800 text-[11px] font-black flex items-center gap-1">
                        <Zap className="w-3 h-3 fill-amber-500 text-amber-500" />
                        <span>+{xpEarned} XP</span>
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                    {scenario?.title || (isEnMode ? 'Speaking Practice' : 'Luyện nói tiếng Anh')}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowEvaluationModal(false)}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition cursor-pointer shrink-0"
                title={isEnMode ? 'Close' : 'Đóng'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs: Nhận xét / Từ vựng / Ngữ pháp */}
            <div className="px-4 sm:px-5 pt-2 pb-0 flex items-center gap-1.5 border-b border-gray-100 dark:border-gray-700 shrink-0 overflow-x-auto">
              {[
                {
                  id: 'overview',
                  icon: ThumbsUp,
                  label: isEnMode ? 'Feedback' : 'Nhận xét'
                },
                {
                  id: 'vocab',
                  icon: BookOpen,
                  label: isEnMode
                    ? `Vocabulary (${evaluationData.unusedVocabularies.length + evaluationData.suggestedVocabularies.length})`
                    : `Từ vựng (${evaluationData.unusedVocabularies.length + evaluationData.suggestedVocabularies.length})`
                },
                {
                  id: 'grammar',
                  icon: AlertCircle,
                  label: isEnMode
                    ? `Grammar (${evaluationData.grammarList.length})`
                    : `Ngữ pháp (${evaluationData.grammarList.length})`
                }
              ].map((tab) => {
                const TabIcon = tab.icon;
                const active = evalModalTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setEvalModalTab(tab.id)}
                    className={`px-3 py-2 text-xs font-extrabold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                    }`}
                  >
                    <TabIcon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Nội dung Modal */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-3 text-xs">
              {evalModalTab === 'overview' && (
                <div className="divide-y divide-gray-100 dark:divide-gray-700/70 space-y-2.5">
                  {evaluationData.pronunciationSummary && (
                    <div className="space-y-2.5">
                      <p className="font-extrabold text-gray-900 dark:text-white">
                        {isEnMode ? 'Pronunciation Score' : 'Điểm phát âm'}
                      </p>

                      <PronunciationPieChart
                        summary={evaluationData.pronunciationSummary}
                        isEnMode={isEnMode}
                      />

                      <div className="space-y-1.5 pt-1">
                        <p className="font-bold text-gray-800 dark:text-gray-200">
                          {isEnMode ? 'Words to practice:' : 'Từ cần luyện phát âm thêm:'}
                        </p>
                        {Array.isArray(evaluationData.pronunciationSummary.mispronouncedWords) &&
                        evaluationData.pronunciationSummary.mispronouncedWords.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {evaluationData.pronunciationSummary.mispronouncedWords.map((mw, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() =>
                                  tts.speak({
                                    id: `eval_pron_word_${idx}`,
                                    text: mw.word,
                                    speakRate: 0.85
                                  })
                                }
                                title={
                                  isEnMode
                                    ? 'Click to hear native pronunciation'
                                    : 'Nhấn để nghe phát âm chuẩn'
                                }
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-emerald-500 text-xs transition cursor-pointer"
                              >
                                <Volume2 className="w-3 h-3 text-emerald-600" />
                                <span className="font-bold text-gray-900 dark:text-white">
                                  {mw.word}
                                </span>
                                <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                                  {mw.accuracyScore}%
                                </span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="text-emerald-700 dark:text-emerald-400 font-semibold">
                            {isEnMode
                              ? 'Clear pronunciation across all recognized words.'
                              : 'Các từ bạn phát âm trong phiên này đều khá rõ ràng.'}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  <div className={`${evaluationData.pronunciationSummary ? 'pt-2.5' : ''} space-y-1`}>
                    <p className="font-extrabold text-gray-900 dark:text-white">
                      {isEnMode ? '1. What did you do well?' : '1. Bạn đã làm tốt điều gì?'}
                    </p>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      {evaluationData.whatWentWell}
                    </p>
                  </div>

                  <div className="pt-2.5 space-y-1">
                    <p className="font-extrabold text-gray-900 dark:text-white">
                      {isEnMode ? '2. Where did you struggle?' : '2. Bạn gặp khó khăn ở đâu?'}
                    </p>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      {evaluationData.whereStruggled}
                    </p>
                  </div>

                  <div className="pt-2.5 space-y-1">
                    <p className="font-extrabold text-gray-900 dark:text-white">
                      {isEnMode
                        ? '3. What should you improve next time?'
                        : '3. Lần tiếp theo bạn cần cải thiện gì?'}
                    </p>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      {evaluationData.nextTimeImprove}
                    </p>
                  </div>

                  {evaluationData.communicationNote && (
                    <div className="pt-2.5 space-y-1">
                      <p className="font-extrabold text-gray-900 dark:text-white">
                        {isEnMode ? 'Communication note' : 'Mức độ giao tiếp'}
                      </p>
                      <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                        {evaluationData.communicationNote}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {evalModalTab === 'vocab' && (
                <div className="space-y-3.5">
                  {/* Từ vựng cần ôn tập thêm */}
                  <div className="space-y-2">
                    <h4 className="font-extrabold text-gray-900 dark:text-white text-xs">
                      {isEnMode
                        ? `Vocabulary to review (${evaluationData.unusedVocabularies.length})`
                        : `Từ vựng ôn tập thêm (${evaluationData.unusedVocabularies.length})`}
                    </h4>
                    {evaluationData.unusedVocabularies.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {evaluationData.unusedVocabularies.map((voc, idx) => {
                          const wordKey = voc.word || voc.wordOrPhrase;
                          const isSaved = isWordSaved(wordKey);
                          return (
                            <div
                              key={idx}
                              className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 flex items-start justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <strong className="font-bold text-gray-900 dark:text-white">
                                    {wordKey}
                                  </strong>
                                  {voc.phonetic && (
                                    <span className="text-[11px] font-mono text-gray-400">
                                      {voc.phonetic}
                                    </span>
                                  )}
                                </div>
                                {voc.meaning && (
                                  <p className="text-[11px] text-gray-600 dark:text-gray-300 mt-0.5">
                                    {voc.meaning}
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    tts.speak({
                                      id: `eval_voc_${idx}`,
                                      text: wordKey,
                                      speakRate: tts.rate
                                    })
                                  }
                                  className="p-1 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 hover:text-emerald-600 cursor-pointer"
                                  title={isEnMode ? 'Listen' : 'Nghe'}
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSaveVocab({
                                      word: wordKey,
                                      phonetic: voc.phonetic,
                                      meaning: voc.meaning,
                                      exampleSentence: voc.exampleSentence
                                    })
                                  }
                                  className={`px-2 py-1 rounded-lg border text-[11px] font-bold transition flex items-center gap-1 cursor-pointer ${
                                    isSaved
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-emerald-500 hover:text-emerald-600'
                                  }`}
                                >
                                  {isSaved ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                                  <span>{isSaved ? (isEnMode ? 'Saved' : 'Đã lưu') : (isEnMode ? 'Save' : 'Lưu')}</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        {isEnMode
                          ? 'Great! You used all key vocabulary from this topic.'
                          : 'Tuyệt vời! Bạn đã vận dụng hết các từ vựng chính của chủ đề.'}
                      </p>
                    )}
                  </div>

                  {/* Gợi ý từ vựng bổ sung */}
                  {evaluationData.suggestedVocabularies.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-gray-700/70">
                      <h4 className="font-extrabold text-emerald-700 dark:text-emerald-400 text-xs">
                        {isEnMode
                          ? `Suggested vocabulary (${evaluationData.suggestedVocabularies.length})`
                          : `Gợi ý từ vựng (${evaluationData.suggestedVocabularies.length})`}
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {evaluationData.suggestedVocabularies.map((voc, idx) => {
                          const wordKey = voc.word;
                          const isSaved = isWordSaved(wordKey);
                          return (
                            <div
                              key={idx}
                              className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 flex items-start justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <strong className="font-bold text-gray-900 dark:text-white">
                                    {wordKey}
                                  </strong>
                                  {voc.phonetic && (
                                    <span className="text-[11px] font-mono text-gray-400">
                                      {voc.phonetic}
                                    </span>
                                  )}
                                </div>
                                {voc.meaning && (
                                  <p className="text-[11px] text-gray-600 dark:text-gray-300 mt-0.5">
                                    {voc.meaning}
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    tts.speak({
                                      id: `eval_sug_voc_${idx}`,
                                      text: wordKey,
                                      speakRate: tts.rate
                                    })
                                  }
                                  className="p-1 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 hover:text-emerald-600 cursor-pointer"
                                  title={isEnMode ? 'Listen' : 'Nghe'}
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSaveVocab({
                                      word: wordKey,
                                      phonetic: voc.phonetic,
                                      meaning: voc.meaning,
                                      exampleSentence: voc.exampleSentence
                                    })
                                  }
                                  className={`px-2 py-1 rounded-lg border text-[11px] font-bold transition flex items-center gap-1 cursor-pointer ${
                                    isSaved
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-emerald-500 hover:text-emerald-600'
                                  }`}
                                >
                                  {isSaved ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                                  <span>{isSaved ? (isEnMode ? 'Saved' : 'Đã lưu') : (isEnMode ? 'Save' : 'Lưu')}</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Từ vựng người học đã chủ động vận dụng & đồng bộ SRS */}
                  {detectedVocabData?.usedByLearner?.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-gray-700/70">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-extrabold text-emerald-700 dark:text-emerald-400 text-xs">
                          {isEnMode
                            ? `Words you actively used (${detectedVocabData.usedByLearner.length})`
                            : `Từ vựng bạn đã vận dụng (${detectedVocabData.usedByLearner.length})`}
                        </h4>
                        {detectedVocabData.syncedSpokenWordsCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            ✓ {isEnMode
                              ? `Synced ${detectedVocabData.syncedSpokenWordsCount} to SRS`
                              : `Đã cập nhật ${detectedVocabData.syncedSpokenWordsCount} từ vào Sổ từ & SRS`}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {detectedVocabData.usedByLearner.map((voc, idx) => {
                          const savedFlag = isWordSaved(voc.word);
                          return (
                            <span
                              key={`used_${voc.word}_${idx}`}
                              title={voc.contextSentence || ''}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold ${
                                savedFlag
                                  ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                                  : 'bg-gray-50 dark:bg-gray-900/60 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200'
                              }`}
                            >
                              <span>{voc.word}</span>
                              {voc.meaningVi && (
                                <span className="font-normal text-gray-500 dark:text-gray-400">
                                  · {voc.meaningVi}
                                </span>
                              )}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Từ vựng hữu ích xuất hiện trong hội thoại AI (Bước 5 & 6: lưu kèm câu ngữ cảnh) */}
                  {detectedVocabData?.encounteredFromAi?.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-gray-700/70">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-extrabold text-gray-900 dark:text-white text-xs">
                          {isEnMode
                            ? `Vocabulary spotted in AI conversation (${detectedVocabData.encounteredFromAi.length})`
                            : `Từ vựng nổi bật trong hội thoại AI (${detectedVocabData.encounteredFromAi.length})`}
                        </h4>
                        {detectedVocabData.encounteredFromAi.some((v) => !isWordSaved(v.word)) && (
                          <button
                            type="button"
                            disabled={savingAllDetected}
                            onClick={handleSaveAllDetectedVocabs}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-[11px] font-bold cursor-pointer transition flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" />
                            <span>
                              {savingAllDetected
                                ? isEnMode
                                  ? 'Saving...'
                                  : 'Đang lưu...'
                                : isEnMode
                                ? 'Save all new words'
                                : 'Lưu tất cả từ mới'}
                            </span>
                          </button>
                        )}
                      </div>

                      <div className="space-y-2">
                        {detectedVocabData.encounteredFromAi.map((voc, idx) => {
                          const isSaved = isWordSaved(voc.word);
                          return (
                            <div
                              key={`ai_det_${voc.word}_${idx}`}
                              className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 flex items-start justify-between gap-2.5"
                            >
                              <div className="min-w-0 space-y-0.5 flex-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <strong className="font-bold text-gray-900 dark:text-white">
                                    {voc.word}
                                  </strong>
                                  {voc.phonetic && (
                                    <span className="text-[11px] font-mono text-gray-400">
                                      {voc.phonetic}
                                    </span>
                                  )}
                                  {voc.cefr && (
                                    <span className="px-1.5 py-0.5 rounded bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-[10px] font-extrabold text-gray-600 dark:text-gray-300">
                                      {voc.cefr}
                                    </span>
                                  )}
                                </div>
                                {(voc.meaningVi || voc.definition) && (
                                  <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                                    {voc.meaningVi || voc.definition}
                                  </p>
                                )}
                                {voc.contextSentence && (
                                  <p className="text-[11px] text-gray-500 dark:text-gray-400 italic line-clamp-2">
                                    &ldquo;{voc.contextSentence}&rdquo;
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    tts.speak({
                                      id: `eval_det_${idx}`,
                                      text: voc.word,
                                      speakRate: tts.rate
                                    })
                                  }
                                  className="p-1 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 hover:text-emerald-600 cursor-pointer"
                                  title={isEnMode ? 'Listen' : 'Nghe'}
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSaveVocab({
                                      word: voc.word,
                                      phonetic: voc.phonetic,
                                      partOfSpeech: voc.partOfSpeech,
                                      meaning: voc.meaningVi || voc.definition,
                                      exampleSentence: voc.contextSentence || voc.exampleSentence,
                                      exampleTranslation: voc.exampleTranslation,
                                      cefr: voc.cefr
                                    })
                                  }
                                  className={`px-2 py-1 rounded-lg border text-[11px] font-bold transition flex items-center gap-1 cursor-pointer ${
                                    isSaved
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-emerald-500 hover:text-emerald-600'
                                  }`}
                                >
                                  {isSaved ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                                  <span>{isSaved ? (isEnMode ? 'Saved' : 'Đã lưu') : (isEnMode ? 'Save' : 'Lưu')}</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {evalModalTab === 'grammar' && (
                <div className="space-y-3.5">
                  {/* Sửa lỗi ngữ pháp */}
                  <div className="space-y-2">
                    <h4 className="font-extrabold text-gray-900 dark:text-white text-xs">
                      {isEnMode
                        ? `Grammar corrections (${evaluationData.grammarList.length})`
                        : `Sửa lỗi ngữ pháp (${evaluationData.grammarList.length})`}
                    </h4>
                    {evaluationData.grammarList.length > 0 ? (
                      <div className="space-y-2">
                        {evaluationData.grammarList.map((corr, idx) => {
                          const correctedText = corr.correctedSentence || corr.betterSentence;
                          return (
                            <div
                              key={idx}
                              className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 space-y-1"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="space-y-0.5 min-w-0">
                                  <p className="text-gray-500 dark:text-gray-400 line-through">
                                    &ldquo;{corr.userSentence}&rdquo;
                                  </p>
                                  <p className="font-bold text-emerald-700 dark:text-emerald-400 text-xs sm:text-sm">
                                    → &ldquo;{correctedText}&rdquo;
                                  </p>
                                </div>
                                {correctedText && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      tts.speak({
                                        id: `modal_corr_${idx}`,
                                        text: correctedText,
                                        speakRate: tts.rate
                                      })
                                    }
                                    className="px-2 py-1 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:text-emerald-600 flex items-center gap-1 shrink-0 cursor-pointer"
                                  >
                                    <Volume2 className="w-3.5 h-3.5" />
                                    <span>{isEnMode ? 'Listen' : 'Nghe'}</span>
                                  </button>
                                )}
                              </div>
                              {corr.explanation && (
                                <p className="text-[11px] text-gray-600 dark:text-gray-300 leading-relaxed">
                                  {corr.explanation}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        {isEnMode
                          ? 'No notable grammar errors detected in your messages.'
                          : 'Không phát hiện lỗi ngữ pháp đáng kể nào trong các câu bạn đã nói.'}
                      </p>
                    )}
                  </div>

                  {/* Gợi ý ngữ pháp & mẫu câu */}
                  {evaluationData.suggestedGrammarItems.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-gray-700/70">
                      <h4 className="font-extrabold text-emerald-700 dark:text-emerald-400 text-xs">
                        {isEnMode
                          ? `Grammar & sentence suggestions (${evaluationData.suggestedGrammarItems.length})`
                          : `Gợi ý ngữ pháp & mẫu câu (${evaluationData.suggestedGrammarItems.length})`}
                      </h4>
                      <div className="space-y-2">
                        {evaluationData.suggestedGrammarItems.map((item, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 flex items-start justify-between gap-2"
                          >
                            <div className="space-y-0.5 min-w-0">
                              <p className="font-bold text-gray-900 dark:text-white text-xs sm:text-sm">
                                {item.title}
                              </p>
                              {item.subtitle && (
                                <p className="text-[11px] text-gray-600 dark:text-gray-300">
                                  {item.subtitle}
                                </p>
                              )}
                              {item.note && (
                                <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                                  {item.note}
                                </p>
                              )}
                            </div>
                            {item.speakText && (
                              <button
                                type="button"
                                onClick={() =>
                                  tts.speak({
                                    id: `eval_gram_sug_${idx}`,
                                    text: item.speakText,
                                    speakRate: tts.rate
                                  })
                                }
                                className="px-2 py-1 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:text-emerald-600 flex items-center gap-1 shrink-0 cursor-pointer"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                                <span>{isEnMode ? 'Listen' : 'Nghe'}</span>
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="px-4 sm:px-5 py-3 border-t border-gray-100 dark:border-gray-700 flex flex-wrap items-center justify-between gap-2 shrink-0 bg-gray-50/70 dark:bg-gray-900/40">
              <button
                type="button"
                onClick={() => setShowEvaluationModal(false)}
                className="px-3.5 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 text-xs font-bold transition cursor-pointer"
              >
                {isEnMode ? 'Inspect on chat' : 'Xem trên hội thoại'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReplayScenario}
                  disabled={isReplaying}
                  className="px-3.5 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${isReplaying ? 'animate-spin' : ''}`} />
                  <span>{isEnMode ? 'Practice Again' : 'Luyện lại'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/scenarios')}
                  className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold shadow-sm hover:from-emerald-700 hover:to-teal-700 transition cursor-pointer"
                >
                  {isEnMode ? 'Other Topics' : 'Chủ đề khác'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
