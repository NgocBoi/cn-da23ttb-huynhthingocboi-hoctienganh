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
  X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  startSessionApi,
  getSessionByIdApi,
  sendMessageApi,
  getSessionHintApi,
  completeSessionApi
} from '../services/sessionService';
import { createVocabularyApi } from '../services/vocabularyService';
import { DEFAULT_SCENARIOS } from '../utils/defaultScenarios';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import AiMessageActionBar from '../components/chat/AiMessageActionBar';
import HintPopover from '../components/chat/HintPopover';
import TextSelectionVocabPopover from '../components/chat/TextSelectionVocabPopover';
import SessionReviewView from '../components/feedback/SessionReviewView';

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

  // Trạng thái dịch song ngữ từng câu (lưu set các messageId đang mở dịch)
  const [translatedMsgIds, setTranslatedMsgIds] = useState(new Set());
  const [dynamicTranslations, setDynamicTranslations] = useState({});
  const [revealedInlineVocab, setRevealedInlineVocab] = useState(new Set());

  // Trạng thái đã lưu câu / lưu từ
  const [savedSentences, setSavedSentences] = useState(new Set());
  const [savedVocabs, setSavedVocabs] = useState(new Set());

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

  // Tự động kết thúc phiên thông minh khi đạt mục tiêu hoặc AI chào kết
  const [completionSuggested, setCompletionSuggested] = useState(false);
  const [autoEndCountdown, setAutoEndCountdown] = useState(null);

  // Refs
  const quickMenuRef = useRef(null);
  const chatStreamRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const hasSpokenOpeningRef = useRef(false);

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

  // Tải chi tiết phiên hội thoại
  useEffect(() => {
    let isMounted = true;

    const loadSession = async () => {
      setLoading(true);
      setIsReviewMode(false);
      hasSpokenOpeningRef.current = false;
      try {
        const res = await getSessionByIdApi(sessionId);
        if (!isMounted) return;

        const sessionData = res?.data?.session;
        if (sessionData) {
          setSession(sessionData);
          setScenario(sessionData.scenarioId || passedScenario || null);
          setMessages(sessionData.messages || []);
          setCompletedCount(sessionData.completedObjectives?.length || 0);
          setTotalObjectives(sessionData.scenarioId?.objectives?.length || passedScenario?.objectives?.length || 5);
          if (sessionData.status === 'completed') {
            setFeedbackReport(sessionData.feedback || null);
            setXpEarned(sessionData.xpEarned || 0);
            setIsReviewMode(true);
          }
          setLoading(false);
          return;
        }
      } catch (err) {
        // Fallback sang dữ liệu mẫu nếu API offline hoặc không tìm thấy session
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

      // Chỉ hiển thị duy nhất câu chào mở đầu của AI khi bắt đầu phiên mới
      const openingMsg =
        matchedScenario.openingMessage ||
        'Good morning! Welcome. How can I help you today?';

      const initialMessages = [
        {
          id: 'msg_ai_opening',
          sender: 'ai',
          content: openingMsg,
          time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
        }
      ];

      const simSession = {
        _id: sessionId,
        scenarioId: matchedScenario,
        cefrLevel: matchedScenario.cefrLevel || 'A2',
        status: 'in_progress',
        messages: initialMessages
      };

      setSession(simSession);
      setScenario(matchedScenario);
      setMessages(initialMessages);
      setCompletedCount(0);
      setTotalObjectives(matchedScenario.objectives?.length || 5);
      setLoading(false);
    };

    loadSession();

    return () => {
      isMounted = false;
      tts.cancel();
      stt.cancelListening();
    };
  }, [sessionId]);

  // Tự động phát âm thanh câu chào mở đầu của AI khi vào phòng chat
  useEffect(() => {
    if (loading || hasSpokenOpeningRef.current || !autoPlayTTS || isReviewMode) return;

    const firstAiMsg = messages.find((m) => m.sender === 'ai');
    if (!firstAiMsg?.content) return;

    hasSpokenOpeningRef.current = true;

    // Trì hoãn 350ms để SpeechSynthesis voice engine của trình duyệt sẵn sàng
    const timer = setTimeout(() => {
      tts.speak({
        id: firstAiMsg.id || 'msg_ai_opening',
        text: firstAiMsg.content,
        speakRate: tts.rate
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [loading, messages, autoPlayTTS, isReviewMode, tts]);

  // Lắng nghe phím tắt: Space (Nói), H (Gợi ý), R (Nghe lại), K (Đổi chế độ gõ)
  useEffect(() => {
    const handleKeyDown = (e) => {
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
  }, [messages, tts.rate, stt.isListening]);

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

  // Lưu từ vựng vào sổ từ (kết nối cơ sở dữ liệu MongoDB + thưởng XP)
  const handleSaveVocab = async (vocab) => {
    if (!vocab) return;
    const wordStr = typeof vocab === 'string' ? vocab : vocab.word;
    if (!wordStr) return;

    setSavedVocabs((prev) => new Set([...prev, wordStr]));

    try {
      const res = await createVocabularyApi({
        word: wordStr,
        phonetic: vocab.phonetic || '',
        meaning: vocab.meaning || 'Từ vựng trong đoạn hội thoại',
        exampleSentence: vocab.exampleSentence || '',
        scenarioId: session?.scenarioId?._id || session?.scenarioId || null
      });
      if (res?.xpAdded > 0 && updateUser && user) {
        updateUser({ xp: (user.xp || 0) + res.xpAdded });
      }
    } catch (err) {
      console.warn('Không thể lưu từ vựng vào cơ sở dữ liệu:', err.message);
    }
  };

  // Hàm cốt lõi gửi câu thoại (hỗ trợ cả từ Voice STT lẫn Gõ phím)
  const executeSendMessage = async (textToSend, modeUsed) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    // Dừng thu âm nếu đang bật & xóa lỗi cũ nếu có
    if (stt.isListening) {
      stt.cancelListening();
    }
    stt.clearError?.();

    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const clientMessageId = `client_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const newUserMsg = {
      id: `msg_u_${Date.now()}`,
      clientMessageId,
      sender: 'user',
      content: trimmed,
      time: currentTime,
      inputMode: modeUsed
    };

    setMessages((prev) => [...prev, newUserMsg]);
    setInputValue('');
    setIsSending(true);
    setShowHints(false);

    try {
      const res = await sendMessageApi(session?._id || sessionId, {
        content: trimmed,
        clientMessageId,
        inputMode: modeUsed
      });

      const data = res?.data;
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

        // Kiểm tra xem đã đạt điều kiện hoàn thành hội thoại chưa
        const isSuggestedComplete =
          data.conversationStatus === 'suggest_complete' ||
          newCompletedCount >= totalObjectives;

        if (isSuggestedComplete) {
          setCompletionSuggested(true);
          setAutoEndCountdown(7);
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
      console.warn('[ChatPage] Dùng phản hồi mô phỏng tự nhiên:', err.message);
    }

    // Mô phỏng phản hồi thông minh nếu Backend offline
    setTimeout(() => {
      let simReply = "That's wonderful! Is there anything else I can get started for you?";
      let simVocab = null;
      let simTrans = "Tuyệt vời! Tôi có thể chuẩn bị thêm món nào khác cho bạn không?";

      const lower = trimmed.toLowerCase();
      if (lower.includes('sweetener') || lower.includes('no') || lower.includes('yes') || lower.includes('sugar')) {
        simReply = "No problem at all. Your total comes to $4.75. Would you like to pay with card or cash?";
        simTrans = "Không thành vấn đề. Tổng cộng của bạn là $4.75. Bạn muốn thanh toán bằng thẻ hay tiền mặt?";
        simVocab = {
          word: 'receipt',
          phonetic: "/rɪ'si:t/",
          meaning: 'biên lai, hóa đơn thanh toán'
        };
      } else if (lower.includes('card') || lower.includes('cash') || lower.includes('pay')) {
        simReply = "Payment successful! Here is your receipt and your fresh coffee. Have a fantastic day!";
        simTrans = "Thanh toán thành công! Đây là biên lai và ly cà phê nóng hổi của bạn. Chúc bạn một ngày tốt lành!";
      }

      const simulatedAiMsg = {
        id: `msg_ai_${Date.now()}`,
        clientMessageId: `ai_${Date.now()}`,
        sender: 'ai',
        content: simReply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        translation: simTrans,
        vocabulary: simVocab
      };

      setMessages((prev) => [...prev, simulatedAiMsg]);
      const nextCount = Math.min(totalObjectives, completedCount + 1);
      setCompletedCount(nextCount);
      setIsSending(false);

      const isSimComplete =
        simReply.includes('Have a fantastic day') ||
        simReply.includes('Have a wonderful day') ||
        nextCount >= totalObjectives;

      if (isSimComplete) {
        setCompletionSuggested(true);
        setAutoEndCountdown(7);
      }

      if (autoPlayTTS && simulatedAiMsg.content) {
        setTimeout(() => {
          tts.speak({
            id: simulatedAiMsg.id,
            text: simulatedAiMsg.content,
            speakRate: tts.rate
          });
        }, 350);
      }
    }, 900);
  };

  // Submit từ ô Text input
  const handleTextSubmit = (e) => {
    if (e) e.preventDefault();
    if (!inputValue.trim() || isSending) return;
    executeSendMessage(inputValue, 'text');
  };

  // Submit từ Voice: Dừng nghe và gửi câu thoại đi
  const handleVoiceSend = () => {
    const spoken = stt.fullTranscript;
    if (!spoken) {
      stt.cancelListening();
      return;
    }
    if (isSending) return;
    stt.cancelListening();
    executeSendMessage(spoken, 'voice');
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

    // Fallback gợi ý theo từ vựng mẫu của kịch bản
    const sampleVocabs = Array.isArray(scenario?.sampleVocabularies)
      ? scenario.sampleVocabularies.slice(0, 3)
      : [];

    setHintData({
      keywords:
        sampleVocabs.length > 0
          ? sampleVocabs.map((v) => ({
              phrase: v.wordOrPhrase,
              meaning: v.meaning
            }))
          : [
              { phrase: 'I would like...', meaning: 'Cấu trúc lịch sự khi đưa ra yêu cầu' },
              { phrase: 'Could I get...', meaning: 'Cách hỏi gọi món hoặc nhờ hỗ trợ tự nhiên' }
            ],
      sampleResponses:
        sampleVocabs.length > 0 && sampleVocabs[0].exampleSentence
          ? [
              sampleVocabs[0].exampleSentence,
              sampleVocabs[1]?.exampleSentence || "Could I get that without extra sugar, please?"
            ]
          : [
              "I'd like an iced latte with oat milk, please.",
              'Could you tell me how much that comes to altogether?'
            ],
      explanation: `Hãy phản hồi lịch sự trong vai ${scenario?.userRole || 'người học'} đối với câu hỏi của ${scenario?.aiRole || 'AI'}.`
    });
    setLoadingHint(false);
  }, [session, sessionId, language, scenario]);

  // Tự động tải Hint khi mở khung gợi ý
  useEffect(() => {
    if (showHints) {
      fetchHint();
    }
  }, [showHints, messages.length]);

  // Hoàn thành phiên & nhận đánh giá 4 khía cạnh từ Gemini (Task 3.4)
  const handleCompleteSession = async () => {
    if (isCompleting) return;
    tts.cancel();
    stt.cancelListening();
    setIsCompleting(true);

    try {
      const res = await completeSessionApi(session?._id || sessionId, language);
      const completedSession = res?.data?.session;
      const fb = res?.data?.feedback || completedSession?.feedback;
      const earned = res?.data?.xpEarned ?? completedSession?.xpEarned ?? 25;

      if (completedSession) {
        setSession(completedSession);
      }
      if (fb) {
        setFeedbackReport(fb);
      }
      setXpEarned(earned);

      if (earned > 0 && updateUser && user) {
        updateUser({
          xp: (user.xp || 0) + earned,
          streakDays: Math.max(1, user.streakDays || 0)
        });
      }
    } catch (err) {
      console.warn('[ChatPage] Dùng báo cáo đánh giá dự phòng khi offline:', err.message);
      setFeedbackReport({
        overallScore: 85,
        summary: `Bạn đã hoàn thành tốt tình huống "${scenario?.title || 'Giao tiếp'}" với phản xạ tự nhiên, bám sát mục tiêu hội thoại.`,
        strengths: [
          'Sử dụng cấu trúc câu lịch sự và đúng ngữ cảnh giao tiếp.',
          'Phản hồi rõ ràng, mạch lạc trước các câu hỏi của đối tác AI.'
        ],
        areasForImprovement: [
          'Chủ động mở rộng câu trả lời bằng các liên từ và từ vựng chuyên sâu theo chủ đề.'
        ],
        sentenceCorrections: messages
          .filter((m) => m.sender === 'user')
          .slice(0, 2)
          .map((m) => ({
            userSentence: m.content,
            betterSentence: m.content.endsWith('.') || m.content.endsWith('?') ? m.content : `${m.content}, please.`,
            explanation: 'Bổ sung từ lịch sự ở cuối câu giúp ngữ điệu giao tiếp tự nhiên và thân thiện hơn.'
          })),
        usefulVocabularies: Array.isArray(scenario?.sampleVocabularies)
          ? scenario.sampleVocabularies.slice(0, 3)
          : []
      });
      setXpEarned(25);
    } finally {
      setIsCompleting(false);
      setIsReviewMode(true);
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

  // Luyện tập lại từ đầu với cùng chủ đề (Task 3.5)
  const handleReplayScenario = async () => {
    if (isReplaying) return;
    tts.cancel();
    setIsReplaying(true);
    try {
      const targetScenarioId = scenario?._id || scenario?.slug || session?.scenarioId;
      const targetCefr = session?.cefrLevel || scenario?.cefrLevel || 'A2';
      const res = await startSessionApi({
        scenarioId: targetScenarioId,
        cefrLevel: targetCefr
      });
      const newId = res?.data?.session?._id;
      if (newId && newId !== sessionId) {
        navigate(`/sessions/${newId}/chat`);
      } else {
        setIsReviewMode(false);
      }
    } catch (err) {
      setIsReviewMode(false);
    } finally {
      setIsReplaying(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-gray-500">
          {isEnMode ? 'Preparing speaking practice room...' : 'Đang chuẩn bị phòng luyện nói...'}
        </p>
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

  // CHẾ ĐỘ XEM LẠI & KẾT QUẢ ĐÁNH GIÁ SAU BUỔI HỌC (TASK 3.5 - 2 CỘT HIỆN ĐẠI)
  if (isReviewMode) {
    return (
      <SessionReviewView
        session={session}
        scenario={scenario}
        messages={messages}
        feedbackReport={feedbackReport}
        xpEarned={xpEarned}
        tts={tts}
        savedSentences={savedSentences}
        onToggleSaveSentence={toggleSaveSentence}
        savedVocabs={savedVocabs}
        onSaveVocab={handleSaveVocab}
        onReplayScenario={handleReplayScenario}
        onNextScenario={() => navigate('/scenarios')}
        isReplaying={isReplaying}
      />
    );
  }

  return (
    <div className="space-y-3 max-w-4xl mx-auto w-full">
      {/* 1. THẺ THÔNG TIN TÌNH HUỐNG TRÊN ĐẦU (ĐỒNG NHẤT VỚI HỆ THỐNG) */}
      <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 p-3.5 sm:p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-800/60 flex items-center justify-center text-lg shadow-inner shrink-0">
              {scenario?.icon || '☕'}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="font-extrabold text-base sm:text-lg text-gray-900 dark:text-white">
                  {scenario?.title || 'Ordering at Coffee Shop'}
                </h2>
                <span className="px-2 py-0.5 rounded-lg text-xs font-black bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60">
                  {scenario?.cefrLevel || 'A2'}
                </span>
              </div>
            </div>
          </div>

          {/* Bối cảnh giao tiếp: Không cần bản dịch */}
          {scenario?.contextDescription && (
            <p className="text-xs text-gray-600 dark:text-gray-300 mt-1.5 line-clamp-2 max-w-2xl font-normal leading-relaxed">
              {scenario.contextDescription}
            </p>
          )}

          {/* Metadata vai trò & nút mở Modal Mục tiêu cần hoàn thành */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-gray-600 dark:text-gray-300">
            <button
              type="button"
              onClick={() => setShowObjectivesModal(true)}
              className="flex items-center space-x-1.5 font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 border border-emerald-200/80 dark:border-emerald-800/60 px-2 py-0.5 rounded-lg transition cursor-pointer"
              title={isEnMode ? 'Click to view conversation objectives' : 'Bấm để xem danh sách mục tiêu cần hoàn thành'}
            >
              <Target className="w-3.5 h-3.5" />
              <span>
                {isEnMode
                  ? `Objectives: ${completedCount}/${totalObjectives}`
                  : `Mục tiêu: ${completedCount}/${totalObjectives}`}
              </span>
            </button>
            <span className="text-gray-300 dark:text-gray-600">•</span>
            <span className="text-gray-500 dark:text-gray-400">
              {isEnMode ? 'AI Partner:' : 'Đối tác AI:'}{' '}
              <strong className="text-gray-800 dark:text-gray-200">{scenario?.aiRole}</strong>
            </span>
            {scenario?.userRole && (
              <>
                <span className="text-gray-300 dark:text-gray-600">•</span>
                <span className="text-gray-500 dark:text-gray-400">
                  {isEnMode ? 'Your Role:' : 'Vai trò của bạn:'}{' '}
                  <strong className="text-emerald-600 dark:text-emerald-400 font-bold">{scenario.userRole}</strong>
                </span>
              </>
            )}
          </div>
        </div>

        {/* Cụm nút thao tác */}
        <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
          {/* Nút bật/tắt tự động đọc TTS của AI */}
          <button
            type="button"
            onClick={() => setAutoPlayTTS((prev) => !prev)}
            className={`p-2 sm:px-3 sm:py-1.5 rounded-xl border text-xs font-semibold transition flex items-center space-x-1.5 ${
              autoPlayTTS
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
            title={
              isEnMode
                ? 'Auto-play AI voice responses'
                : 'Tự động phát giọng đọc của AI khi có câu thoại mới'
            }
          >
            {autoPlayTTS ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">
              {autoPlayTTS
                ? isEnMode
                  ? 'Auto-voice'
                  : 'Tự đọc: Bật'
                : isEnMode
                ? 'Mute'
                : 'Tự đọc: Tắt'}
            </span>
          </button>

          {/* Nút Kết thúc trò chuyện */}
          <button
            type="button"
            onClick={handleCompleteSession}
            disabled={isCompleting}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition flex items-center space-x-1.5 cursor-pointer shrink-0"
            title={isEnMode ? 'End session and view feedback' : 'Kết thúc trò chuyện và xem đánh giá'}
          >
            {isCompleting ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>{isEnMode ? 'Evaluating...' : 'Đang chấm điểm...'}</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isEnMode ? 'End Session' : 'Kết thúc'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. KHU VỰC HỘI THOẠI (CHAT STREAM ĐỒNG NHẤT VỚI APP) */}
      <TextSelectionVocabPopover
        containerRef={chatStreamRef}
        onSaveVocab={handleSaveVocab}
        onSpeak={(id, text) => tts.speak({ id, text, speakRate: tts.rate })}
        savedVocabs={savedVocabs}
      />

      <div
        ref={chatStreamRef}
        className="rounded-2xl bg-white/70 dark:bg-gray-800/60 border border-gray-200/80 dark:border-gray-700/80 p-4 sm:p-5 space-y-4 min-h-[340px] max-h-[440px] overflow-y-auto"
      >
        {messages.map((msg, idx) => {
          const isAi = msg.sender === 'ai';
          const isTranslated = translatedMsgIds.has(msg.id);
          const isSaved = savedSentences.has(msg.id);

          return (
            <div key={msg.id || idx} className={`space-y-1.5 ${isAi ? '' : 'flex flex-col items-end'}`}>
              {/* Header người gửi & thời gian */}
              <div
                className={`flex items-center space-x-2 text-xs font-semibold ${
                  isAi ? 'text-gray-500 dark:text-gray-400' : 'text-gray-500 dark:text-gray-400 justify-end'
                }`}
              >
                <span>
                  {isAi ? scenario?.aiRole || (isEnMode ? 'AI Partner' : 'Đối tác AI') : isEnMode ? 'You' : 'Bạn'}
                </span>
                <span className="text-[11px] font-normal text-gray-400">{msg.time || '09:15'}</span>
              </div>

              {/* Bong bóng tin nhắn */}
              <div
                data-chat-bubble="true"
                data-sentence={msg.content}
                className={`max-w-[90%] sm:max-w-[78%] rounded-3xl p-4 sm:p-5 shadow-xs transition ${
                  isAi
                    ? 'bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 text-gray-900 dark:text-gray-100 rounded-tl-sm'
                    : 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-tr-sm shadow-md shadow-emerald-600/10'
                }`}
              >
                {/* Nội dung câu thoại tiếng Anh */}
                <p className="text-sm leading-relaxed font-normal whitespace-pre-wrap">
                  {msg.content}
                </p>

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
                        savedVocabs.has(msg.vocabulary.word)
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-emerald-500 hover:text-emerald-600'
                      }`}
                    >
                      {savedVocabs.has(msg.vocabulary.word) ? (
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
                <div className="flex items-center space-x-3 text-xs text-gray-500 dark:text-gray-400 pt-0.5 pr-2 justify-end">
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
          );
        })}

        {/* Hiệu ứng AI đang phản hồi */}
        {isSending && (
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-gray-400 pl-2">
              {scenario?.aiRole || 'AI'} {isEnMode ? 'is replying...' : 'đang trả lời...'}
            </div>
            <div className="bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 rounded-3xl p-4 w-28 shadow-xs">
              <div className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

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

        {/* Khung gợi ý phản hồi theo ngữ cảnh từ AI (Task 3.3) */}
        <HintPopover
          isOpen={showHints}
          loading={loadingHint}
          hintData={hintData}
          onClose={() => setShowHints(false)}
          onRefresh={() => fetchHint()}
          onUseSample={(sampleText) => {
            setInputValue(sampleText);
            setInputMode('text');
            setShowHints(false);
            setTimeout(() => inputRef.current?.focus(), 100);
          }}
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

        {/* THÔNG BÁO TỰ ĐỘNG KẾT THÚC KHI ĐẠT ĐỦ MỤC TIÊU / AI CHÀO TẠM BIỆT */}
        {completionSuggested && (
          <div className="mb-3 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-emerald-500/15 border-2 border-emerald-500/40 p-3.5 sm:p-4 shadow-xl backdrop-blur-md animate-fadeIn flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-black text-lg shadow-md shadow-emerald-600/30 shrink-0">
                🎉
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">
                    {isEnMode ? 'Conversation Completed!' : 'Cuộc hội thoại đã hoàn thành!'}
                  </h4>
                  {autoEndCountdown !== null && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-mono text-[11px] font-black animate-pulse">
                      {autoEndCountdown}s
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-300">
                  {isEnMode
                    ? 'All objectives achieved. Ready to view your comprehensive feedback report.'
                    : 'Đã hoàn thành các mục tiêu. Đang chuẩn bị chuyển sang bảng đánh giá & góp ý.'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 self-end sm:self-auto shrink-0">
              <button
                type="button"
                onClick={handleDismissAutoEnd}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 transition cursor-pointer"
              >
                {isEnMode ? 'Keep chatting' : 'Nói thêm'}
              </button>

              <button
                type="button"
                onClick={handleCompleteSession}
                disabled={isCompleting}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-extrabold shadow-md shadow-emerald-600/20 transition flex items-center space-x-1.5 cursor-pointer"
              >
                {isCompleting ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{isEnMode ? 'View Feedback' : 'Xem đánh giá ngay ➜'}</span>
              </button>
            </div>
          </div>
        )}

        {/* KHU VỰC ĐIỀU KHIỂN CHÍNH: VOICE-FIRST SPEAKING STATION */}
        {inputMode === 'voice' ? (
          <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 p-3 sm:p-4 shadow-lg flex flex-col items-center justify-center space-y-3 transition-all">
            {/* 1. KHUNG HIỂN THỊ TRANSCRIPT & SÓNG ÂM KHI ĐANG GHI ÂM */}
            {stt.isListening && (
              <div className="w-full max-w-xl px-3.5 py-2 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800/80 shadow-inner flex items-center justify-between gap-2.5 animate-fadeIn">
                <div className="flex items-center space-x-2 min-w-0 flex-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
                  <p className="text-xs sm:text-sm font-semibold text-emerald-950 dark:text-emerald-100 truncate italic">
                    {stt.fullTranscript ? `"${stt.fullTranscript}"` : (isEnMode ? 'Listening... Speak in English now' : 'Đang lắng nghe... Hãy nói câu tiếng Anh của bạn')}
                  </p>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  {/* Waveform sóng âm động */}
                  <div className="flex items-center space-x-0.5 h-5 px-1">
                    {(stt.audioWave || [12, 24, 18, 30, 20, 26]).slice(0, 5).map((h, idx) => (
                      <span
                        key={idx}
                        style={{ height: `${Math.max(4, Math.min(18, h * 0.55))}px` }}
                        className="w-1 rounded-full bg-emerald-500 dark:bg-emerald-400 transition-all duration-75"
                      />
                    ))}
                  </div>

                  {/* Đồng hồ đếm giây */}
                  <span className="text-xs font-mono font-extrabold text-emerald-800 dark:text-emerald-300">
                    {Math.floor(recordSeconds / 60)}:{String(recordSeconds % 60).padStart(2, '0')}
                  </span>

                  {/* Nút hủy bỏ ghi âm */}
                  <button
                    type="button"
                    onClick={() => stt.cancelListening()}
                    className="p-1 text-gray-400 hover:text-rose-500 rounded-lg transition"
                    title={isEnMode ? 'Cancel recording' : 'Hủy ghi âm'}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* 2. CỤM ĐIỀU KHIỂN TRUNG TÂM: NÚT MIC LỚN NỔI BẬT Ở GIỮA */}
            <div className="flex items-center justify-center space-x-6 sm:space-x-10 w-full max-w-sm">
              {/* Nút Xem gợi ý nhanh (Hint) bên trái */}
              <button
                type="button"
                onClick={() => setShowHints((prev) => !prev)}
                className={`p-2.5 sm:p-3 rounded-2xl border transition flex items-center justify-center ${
                  showHints
                    ? 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800 shadow-sm'
                    : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-amber-50/50 dark:hover:bg-gray-750'
                }`}
                title={isEnMode ? 'View hints (Key H)' : 'Xem gợi ý câu mẫu (Phím H)'}
              >
                <Lightbulb className="w-5 h-5 text-amber-500" />
              </button>

              {/* NÚT MICRO TRỌNG TÂM: CHỈ CHỨA BIỂU TƯỢNG MIC (Click 1 lần -> Ghi âm, Click lần nữa -> Gửi đi) */}
              <button
                type="button"
                onClick={toggleVoiceRecording}
                disabled={isSending}
                className={`w-16 h-16 sm:w-18 sm:h-18 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer shadow-lg active:scale-95 shrink-0 ${
                  stt.isListening
                    ? 'bg-gradient-to-tr from-rose-600 to-red-500 text-white ring-8 ring-rose-500/30 shadow-rose-600/40 animate-pulse scale-105'
                    : 'bg-gradient-to-tr from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white ring-4 ring-emerald-500/20 shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:scale-105'
                }`}
                title={
                  stt.isListening
                    ? (isEnMode ? 'Click again to Send voice' : 'Bấm lần nữa để Gửi câu nói')
                    : (isEnMode ? 'Click to record voice' : 'Bấm để ghi âm giọng nói')
                }
              >
                <Mic className="w-8 h-8 stroke-[2.2]" />
              </button>

              {/* Cụm công cụ bên phải: Tiện ích & Gõ phím */}
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setShowQuickMenu((prev) => !prev)}
                  className="p-2.5 sm:p-3 rounded-2xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750 transition flex items-center justify-center"
                  title={isEnMode ? 'Tools' : 'Tiện ích'}
                >
                  <SlidersHorizontal className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stt.cancelListening();
                    setInputMode('text');
                    setTimeout(() => inputRef.current?.focus(), 100);
                  }}
                  className="p-2.5 sm:p-3 rounded-2xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:text-emerald-600 hover:border-emerald-300 hover:bg-emerald-50/50 dark:hover:bg-gray-750 transition flex items-center justify-center"
                  title={isEnMode ? 'Switch to typing (Key K)' : 'Chuyển sang gõ chữ (Phím K)'}
                >
                  <Keyboard className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </button>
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
                onClick={() => navigate('/scenarios')}
                className="flex-1 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition"
              >
                {isEnMode ? 'Leave Room' : 'Rời phòng'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. MODAL BÁO CÁO ĐÁNH GIÁ SAU BUỔI HỌC (TASK 3.4 - GEMINI FEEDBACK) */}
      {false && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 sm:p-7 shadow-2xl space-y-5 my-auto">
            {/* Đầu trang: Điểm số & Thưởng XP */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-gray-700">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex flex-col items-center justify-center shadow-lg shadow-emerald-600/20 shrink-0">
                  <span className="text-xl font-black leading-none">
                    {feedbackReport?.overallScore ?? 85}
                  </span>
                  <span className="text-[10px] font-bold opacity-85 mt-0.5">/ 100</span>
                </div>

                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-extrabold text-lg text-gray-900 dark:text-white">
                      Đánh giá sau buổi luyện nói
                    </h3>
                    {xpEarned > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-300/80 dark:border-amber-800 text-xs font-black flex items-center space-x-1">
                        <Zap className="w-3 h-3 fill-amber-500 text-amber-500" />
                        <span>+{xpEarned} XP</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                    {feedbackReport?.summary ||
                      `Hoàn thành kịch bản đối thoại "${scenario?.title}".`}
                  </p>
                </div>
              </div>
            </div>

            {/* Khối Điểm mạnh & Điểm cần cải thiện */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/60 space-y-2">
                <div className="font-extrabold text-emerald-800 dark:text-emerald-300 flex items-center space-x-1.5">
                  <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Điểm mạnh ghi nhận</span>
                </div>
                <ul className="space-y-1.5 text-gray-700 dark:text-gray-300 list-disc list-inside leading-relaxed">
                  {(feedbackReport?.strengths?.length > 0
                    ? feedbackReport.strengths
                    : ['Phản hồi đúng ngữ cảnh giao tiếp và giữ đúng vai trò nhân vật.']
                  ).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/60 space-y-2">
                <div className="font-extrabold text-amber-800 dark:text-amber-300 flex items-center space-x-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Điểm cần cải thiện</span>
                </div>
                <ul className="space-y-1.5 text-gray-700 dark:text-gray-300 list-disc list-inside leading-relaxed">
                  {(feedbackReport?.areasForImprovement?.length > 0
                    ? feedbackReport.areasForImprovement
                    : ['Mở rộng câu trả lời bằng các cấu trúc lịch sự để tự nhiên hơn.']
                  ).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Khối Gợi ý nâng cấp câu nói (Sentence Corrections) */}
            {feedbackReport?.sentenceCorrections?.length > 0 && (
              <div className="space-y-2.5 text-xs">
                <h4 className="font-extrabold text-gray-900 dark:text-white uppercase tracking-wider text-[11px]">
                  Gợi ý diễn đạt tự nhiên hơn ({feedbackReport.sentenceCorrections.length} câu)
                </h4>
                <div className="space-y-2.5">
                  {feedbackReport.sentenceCorrections.map((corr, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 space-y-2"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="space-y-1">
                          <p className="text-gray-500 dark:text-gray-400 line-through">
                            "{corr.userSentence}"
                          </p>
                          <p className="font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                            ➜ "{corr.betterSentence}"
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            tts.speak({
                              id: `corr_${idx}`,
                              text: corr.betterSentence,
                              speakRate: tts.rate
                            })
                          }
                          className="self-start sm:self-center px-2.5 py-1.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:text-emerald-600 flex items-center space-x-1 shrink-0"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Nghe câu chuẩn</span>
                        </button>
                      </div>
                      <p className="text-[11px] text-gray-600 dark:text-gray-300 italic">
                        💡 {corr.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Khối Từ vựng hữu ích theo ngữ cảnh (Useful Vocabularies) */}
            {feedbackReport?.usefulVocabularies?.length > 0 && (
              <div className="space-y-2.5 text-xs">
                <h4 className="font-extrabold text-gray-900 dark:text-white uppercase tracking-wider text-[11px]">
                  Từ vựng & Cụm từ hữu ích trong phiên
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {feedbackReport.usefulVocabularies.map((voc, idx) => {
                    const wordKey = voc.wordOrPhrase || voc.word;
                    const isSaved = savedVocabs.has(wordKey);
                    return (
                      <div
                        key={idx}
                        className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center space-x-1.5">
                            <strong className="font-bold text-gray-900 dark:text-white truncate">
                              {wordKey}
                            </strong>
                            {voc.phonetic && (
                              <span className="text-[11px] font-mono text-gray-400">
                                {voc.phonetic}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-gray-600 dark:text-gray-300 mt-0.5">
                            {voc.meaning}
                          </p>
                        </div>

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
                          className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition flex items-center space-x-1 shrink-0 ${
                            isSaved
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-emerald-500 hover:text-emerald-600'
                          }`}
                        >
                          {isSaved ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{isSaved ? 'Đã lưu' : 'Lưu từ'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Nút điều hướng cuối Modal */}
            <div className="flex space-x-2.5 pt-2 border-t border-gray-100 dark:border-gray-700">
              <button
                type="button"
                onClick={() => navigate('/scenarios')}
                className="flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold shadow-md hover:from-emerald-700 hover:to-teal-700 transition"
              >
                Về danh mục chủ đề
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
