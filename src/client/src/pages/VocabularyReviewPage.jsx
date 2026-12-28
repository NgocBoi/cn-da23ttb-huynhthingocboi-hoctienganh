import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Volume2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sparkles,
  Loader2,
  Lightbulb,
  Mic,
  Square
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  getDailyReviewApi,
  getVocabulariesApi,
  updateVocabularyStatusApi,
  evaluateVocabSentenceApi,
  assessVocabPronunciationApi
} from '../services/vocabularyService';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { convertBlobToWav16k } from '../utils/audioWavEncoder';

const FALLBACK_DISTRACTORS = [
  { word: 'itinerary', meaning: 'lịch trình chuyến đi' },
  { word: 'complimentary', meaning: 'miễn phí đi kèm dịch vụ' },
  { word: 'boarding pass', meaning: 'thẻ lên máy bay' },
  { word: 'reservation', meaning: 'đặt chỗ / đặt phòng trước' },
  { word: 'aisle seat', meaning: 'ghế ngồi sát lối đi' },
  { word: 'receipt', meaning: 'hóa đơn / biên lai' }
];

const normalizeReviewMode = (raw) => {
  if (raw === 'quiz') return 'multiple_choice';
  if (['multiple_choice', 'listen_type', 'flashcard', 'make_sentence'].includes(raw)) return raw;
  return 'flashcard';
};

const isRealMongoId = (id) => Boolean(id && /^[0-9a-fA-F]{24}$/.test(String(id)));

const shuffleArray = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const levenshteinDistance = (a, b) => {
  const s = String(a || '');
  const t = String(b || '');
  const m = s.length;
  const n = t.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
};

export default function VocabularyReviewPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user, updateUser } = useAuth();
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);
  const tts = useSpeechSynthesis({ defaultRate: 0.92 });
  const { cancel: cancelSpeech, speak: speakText, rate: ttsRate } = tts;
  const activeAudioRef = useRef(null);

  const stopAudio = useCallback(() => {
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    cancelSpeech();
  }, [cancelSpeech]);

  const playWordAudio = useCallback(
    (audioUrl, word, id, speakRate = ttsRate) => {
      stopAudio();
      if (audioUrl) {
        const audio = new Audio(audioUrl);
        activeAudioRef.current = audio;
        audio.onerror = () => {
          if (activeAudioRef.current === audio) activeAudioRef.current = null;
          speakText({ id, text: word, speakRate });
        };
        audio.play().catch(() => {
          if (activeAudioRef.current === audio) activeAudioRef.current = null;
          speakText({ id, text: word, speakRate });
        });
        return;
      }
      speakText({ id, text: word, speakRate });
    },
    [stopAudio, speakText, ttsRate]
  );

  const initialScenarioId = searchParams.get('scenarioId') || '';
  const initialCollectionName = searchParams.get('collectionName') || '';
  const initialSourceDataset = searchParams.get('sourceDataset') || '';
  const initialStatus = searchParams.get('status') || 'all';
  const initialMode = normalizeReviewMode(searchParams.get('mode'));
  const initialLimit = Math.min(100, Math.max(1, Number(searchParams.get('limit')) || 15));
  const initialRandom = searchParams.get('random') === 'true';
  const dueParam = searchParams.get('dueOnly');

  const customCardsFromState = location.state?.customCards || null;
  const fallbackCardsFromState = location.state?.fallbackCards || null;
  const scopedSetTitle = location.state?.setTitle || initialCollectionName || '';
  const returnToPath = location.state?.returnTo || '/vocabularies';
  const returnToState = location.state?.returnState || undefined;

  // Chế độ ôn: 'multiple_choice' | 'listen_type' | 'flashcard' | 'make_sentence'
  const [reviewMode] = useState(initialMode);
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [sessionLimit] = useState(initialLimit);
  const [isRandomMode] = useState(initialRandom);
  const [dueOnly, setDueOnly] = useState(() => {
    if (dueParam === 'true') return true;
    if (dueParam === 'false') return false;
    return (
      !initialScenarioId &&
      !initialCollectionName &&
      !initialSourceDataset &&
      !customCardsFromState &&
      !initialRandom &&
      initialStatus === 'all'
    );
  });
  const [selectedSetKey, setSelectedSetKey] = useState(() => {
    if (initialScenarioId) return `scenario:${initialScenarioId}`;
    if (initialCollectionName) return `custom:${initialCollectionName}`;
    if (initialSourceDataset) return `preset:${initialSourceDataset}`;
    return 'all';
  });

  const [allVocabs, setAllVocabs] = useState([]);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  // Trạng thái trong phiên ôn tập
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [listenInput, setListenInput] = useState('');
  const [showListenHint, setShowListenHint] = useState(false);
  const [sentenceInput, setSentenceInput] = useState('');
  const [sentenceChecking, setSentenceChecking] = useState(false);
  const [sentenceFeedback, setSentenceFeedback] = useState(null);
  const [quizFeedback, setQuizFeedback] = useState(null); // { isCorrect, message }
  const [isCompleted, setIsCompleted] = useState(false);

  // Thống kê kết quả phiên ôn tập
  const [resultsLog, setResultsLog] = useState([]);
  const [sessionXp, setSessionXp] = useState(0);

  // Chấm điểm phát âm Azure ngay trên Flashcard
  const [isRecordingPron, setIsRecordingPron] = useState(false);
  const [isAssessingPron, setIsAssessingPron] = useState(false);
  const [pronResult, setPronResult] = useState(null);
  const [pronError, setPronError] = useState('');
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const pronTimeoutRef = useRef(null);

  const cleanupPronunciationRecorder = useCallback(() => {
    if (pronTimeoutRef.current) {
      clearTimeout(pronTimeoutRef.current);
      pronTimeoutRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    mediaRecorderRef.current = null;
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    audioChunksRef.current = [];
    setIsRecordingPron(false);
  }, []);

  const loadPoolAndBuildSession = useCallback(async () => {
    setLoading(true);
    setIsCompleted(false);
    setCurrentIndex(0);
    setIsFlipped(false);
    setSelectedOption(null);
    setListenInput('');
    setShowListenHint(false);
    setSentenceInput('');
    setSentenceFeedback(null);
    setQuizFeedback(null);
    setResultsLog([]);
    setSessionXp(0);

    try {
      if (
        Array.isArray(customCardsFromState) &&
        customCardsFromState.length > 0 &&
        selectedSetKey === 'all'
      ) {
        const filteredCustom = customCardsFromState.filter((c) =>
          statusFilter === 'all' ? true : (c.masteryStatus || 'new') === statusFilter
        );
        const prepared = isRandomMode ? shuffleArray(filteredCustom) : filteredCustom;
        setAllVocabs(customCardsFromState);
        setCards(prepared.slice(0, sessionLimit));
        setLoading(false);
        return;
      }

      const [allRes, srsRes] = await Promise.all([
        getVocabulariesApi().catch(() => null),
        getDailyReviewApi({
          limit: sessionLimit,
          status: statusFilter,
          scenarioId: selectedSetKey.startsWith('scenario:')
            ? selectedSetKey.slice('scenario:'.length)
            : undefined,
          collectionName: selectedSetKey.startsWith('custom:')
            ? selectedSetKey.slice('custom:'.length)
            : undefined,
          sourceDataset: selectedSetKey.startsWith('preset:')
            ? selectedSetKey.slice('preset:'.length)
            : undefined,
          dueOnly,
          random: isRandomMode
        }).catch(() => null)
      ]);

      const pool = allRes?.data?.vocabularies || [];
      setAllVocabs(pool);

      let list = Array.isArray(srsRes?.data) ? srsRes.data : [];

      if (list.length === 0 && pool.length > 0) {
        const now = new Date();
        const filteredPool = pool.filter((v) => {
          if (statusFilter !== 'all' && v.masteryStatus !== statusFilter) return false;
          if (selectedSetKey.startsWith('scenario:')) {
            const targetScId = selectedSetKey.slice('scenario:'.length);
            const sid = v.scenarioId?._id || v.scenarioId;
            const inIds =
              Array.isArray(v.scenarioIds) &&
              v.scenarioIds.some((sc) => String(sc?._id || sc) === targetScId);
            if (String(sid) !== targetScId && !inIds) return false;
          } else if (selectedSetKey.startsWith('custom:')) {
            const targetName = selectedSetKey.slice('custom:'.length).trim().toLowerCase();
            if (String(v.collectionName || '').trim().toLowerCase() !== targetName) return false;
          } else if (selectedSetKey.startsWith('preset:')) {
            const targetDataset = selectedSetKey.slice('preset:'.length);
            if (v.sourceDataset !== targetDataset) return false;
          }
          if (dueOnly) {
            return (
              v.masteryStatus !== 'mastered' ||
              (v.nextReviewAt && new Date(v.nextReviewAt) <= now)
            );
          }
          return true;
        });
        const ordered = isRandomMode ? shuffleArray(filteredPool) : filteredPool;
        list = ordered.slice(0, sessionLimit);
      }

      if (list.length === 0 && Array.isArray(fallbackCardsFromState) && fallbackCardsFromState.length > 0) {
        const ordered = isRandomMode
          ? shuffleArray(fallbackCardsFromState)
          : fallbackCardsFromState;
        list = ordered.slice(0, sessionLimit);
      }

      setCards(list);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, dueOnly, selectedSetKey, sessionLimit, isRandomMode]);

  useEffect(() => {
    loadPoolAndBuildSession();
    return () => {
      stopAudio();
      cleanupPronunciationRecorder();
    };
  }, [loadPoolAndBuildSession, stopAudio, cleanupPronunciationRecorder]);

  const currentCard = cards[currentIndex] || null;

  useEffect(() => {
    if (!currentCard || isCompleted) return;
    setIsFlipped(false);
    setSelectedOption(null);
    setListenInput('');
    setShowListenHint(false);
    setSentenceInput('');
    setSentenceFeedback(null);
    setQuizFeedback(null);
    setPronResult(null);
    setPronError('');
    setIsAssessingPron(false);
    cleanupPronunciationRecorder();

    if (reviewMode === 'listen_type') {
      const timer = setTimeout(() => {
        playWordAudio(
          currentCard.audioUrl,
          currentCard.word,
          `rev_listen_${currentCard._id}`,
          0.9
        );
      }, 220);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, currentCard?._id, reviewMode, isCompleted, playWordAudio]);

  // 4 đáp án cho chế độ Chọn từ đúng (Trắc nghiệm)
  const multipleChoiceOptions = useMemo(() => {
    if (!currentCard) return [];
    const currentWordLower = currentCard.word?.trim().toLowerCase() || '';
    const currentMeaningLower = currentCard.meaning?.trim().toLowerCase() || '';
    const pool = [...allVocabs, ...FALLBACK_DISTRACTORS].filter(
      (item) => item.word && item.meaning && item.word.trim().toLowerCase() !== currentWordLower
    );
    const uniquePool = [];
    const seen = new Set();
    pool.forEach((p) => {
      const k = p.word.trim().toLowerCase();
      if (k && !seen.has(k)) {
        seen.add(k);
        uniquePool.push(p);
      }
    });

    const distinctMeaningPool = uniquePool.filter(
      (p) => p.meaning.trim().toLowerCase() !== currentMeaningLower
    );
    const candidatePool = distinctMeaningPool.length >= 3 ? distinctMeaningPool : uniquePool;
    const distractors = shuffleArray(candidatePool).slice(0, 3);

    const raw = [
      { word: currentCard.word, meaning: currentCard.meaning, isCorrect: true },
      ...distractors.map((d) => ({
        word: d.word,
        meaning: d.meaning,
        isCorrect: false
      }))
    ];

    return shuffleArray(raw);
  }, [currentCard, allVocabs, currentIndex]);

  const applySrsStatusUpdate = async (card, nextStatus, accuracy) => {
    const resolvedAccuracy =
      typeof accuracy === 'number' && !Number.isNaN(accuracy)
        ? Math.min(100, Math.max(0, Math.round(accuracy)))
        : nextStatus === 'mastered'
        ? 100
        : nextStatus === 'learning'
        ? 60
        : 0;
    const resolvedStatus =
      resolvedAccuracy >= 80 ? 'mastered' : resolvedAccuracy >= 50 ? 'learning' : 'new';

    let intervalDays = resolvedStatus === 'mastered' ? 7 : resolvedStatus === 'learning' ? 2 : 1;
    let xpAdded = 0;

    if (isRealMongoId(card?._id)) {
      try {
        const res = await updateVocabularyStatusApi(card._id, resolvedStatus, resolvedAccuracy);
        xpAdded = res?.xpAdded || 0;
        if (res?.data?.nextReviewAt) {
          const diffDays = Math.round(
            (new Date(res.data.nextReviewAt).getTime() - Date.now()) / (24 * 60 * 60 * 1000)
          );
          if (diffDays > 0) intervalDays = diffDays;
        }
        if (xpAdded > 0 && updateUser && user) {
          updateUser({ xp: (user.xp || 0) + xpAdded });
        }
      } catch (err) {
        console.warn('Không thể cập nhật tiến độ ôn tập:', err.message);
      }
    }

    if (xpAdded > 0) setSessionXp((prev) => prev + xpAdded);
    setResultsLog((prev) => [
      ...prev,
      { card, outcome: resolvedStatus, intervalDays, accuracy: resolvedAccuracy }
    ]);
  };

  const advanceNextCard = () => {
    stopAudio();
    if (currentIndex + 1 < cards.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsCompleted(true);
    }
  };

  const handleTogglePronunciationRecord = async (e) => {
    e.stopPropagation();
    if (!currentCard || isAssessingPron) return;

    if (isRecordingPron) {
      if (pronTimeoutRef.current) {
        clearTimeout(pronTimeoutRef.current);
        pronTimeoutRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setPronError(
        text('Trình duyệt của bạn chưa hỗ trợ ghi âm micro.', 'Your browser does not support recording.')
      );
      return;
    }

    stopAudio();
    setPronError('');
    setPronResult(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const rawBlob = new Blob(audioChunksRef.current, { type: mimeType });
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
        }
        mediaRecorderRef.current = null;
        audioChunksRef.current = [];
        setIsRecordingPron(false);

        if (!rawBlob || rawBlob.size < 200) {
          setPronError(
            text('Chưa thu được giọng nói, vui lòng thử lại gần micro hơn.', 'Audio too short, please try again.')
          );
          return;
        }

        setIsAssessingPron(true);
        try {
          const wavBlob = await convertBlobToWav16k(rawBlob);
          const res = await assessVocabPronunciationApi(wavBlob, currentCard.word);
          if (res?.azureConfigured === false) {
            setPronError(
              text(
                'Hệ thống chưa cấu hình Azure Speech key để chấm phát âm chi tiết.',
                'Azure Speech pronunciation scoring is not configured on the server.'
              )
            );
            return;
          }
          if (!res?.data) {
            setPronError(
              text(
                'Không nhận diện rõ phát âm. Hãy đọc to, rõ từ này và thử lại.',
                'Could not clearly recognize speech. Please pronounce clearly and try again.'
              )
            );
            return;
          }
          setPronResult(res.data);
        } catch (err) {
          setPronError(
            err?.response?.data?.message ||
              text('Không thể chấm điểm phát âm lúc này.', 'Could not assess pronunciation right now.')
          );
        } finally {
          setIsAssessingPron(false);
        }
      };

      recorder.start();
      setIsRecordingPron(true);

      pronTimeoutRef.current = setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
      }, 5000);
    } catch {
      setPronError(
        text('Không thể truy cập micro. Hãy cấp quyền micro cho trình duyệt.', 'Microphone access denied.')
      );
      cleanupPronunciationRecorder();
    }
  };

  // 1. Flashcard rating
  const handleFlashcardRate = async (status) => {
    if (!currentCard) return;
    const acc = status === 'mastered' ? 100 : status === 'learning' ? 60 : 0;
    await applySrsStatusUpdate(currentCard, status, acc);
    advanceNextCard();
  };

  // 2. Chọn từ đúng (Trắc nghiệm)
  const handleSelectQuizOption = async (opt) => {
    if (quizFeedback || !currentCard) return;
    setSelectedOption(opt);
    const isCorrect = Boolean(opt.isCorrect);
    const nextStatus = isCorrect ? 'mastered' : 'new';
    const accuracy = isCorrect ? 100 : 0;

    setQuizFeedback({
      isCorrect,
      message: isCorrect
        ? text(
            'Chính xác! Độ chính xác 100% · Đã cập nhật ghi nhớ.',
            'Correct! 100% accuracy · Mastery updated.'
          )
        : text(
            `Chưa đúng (0%). Đáp án đúng là: "${currentCard.word}" (${currentCard.meaning}).`,
            `Not quite (0%). Correct answer: "${currentCard.word}" (${currentCard.meaning}).`
          )
    });

    await applySrsStatusUpdate(currentCard, nextStatus, accuracy);
  };

  // 3. Nghe và điền
  const handleSubmitListenType = async (e) => {
    e.preventDefault();
    if (quizFeedback || !currentCard || !listenInput.trim()) return;
    const typed = listenInput.trim().toLowerCase();
    const target = currentCard.word.trim().toLowerCase();
    const isExact = typed === target;
    const dist = isExact ? 0 : levenshteinDistance(typed, target);
    const isNear = !isExact && target.length >= 5 && dist === 1;

    const nextStatus = isExact ? 'mastered' : isNear ? 'learning' : 'new';
    const accuracy = isExact ? 100 : isNear ? 60 : 0;

    setQuizFeedback({
      isCorrect: isExact,
      message: isExact
        ? text(`Chính xác! (100%) — "${currentCard.word}"`, `Correct! (100%) — "${currentCard.word}"`)
        : isNear
        ? text(
            `Gần đúng (60%) — Sai nhẹ 1 ký tự. Đáp án đúng: "${currentCard.word}"`,
            `Close (60%) — Minor typo. Correct spelling: "${currentCard.word}"`
          )
        : text(
            `Chưa đúng (0%). Đáp án đúng là: "${currentCard.word}" (${currentCard.meaning}).`,
            `Incorrect (0%). Correct answer: "${currentCard.word}" (${currentCard.meaning}).`
          )
    });

    await applySrsStatusUpdate(currentCard, nextStatus, accuracy);
  };

  // 4. Đặt câu với từ (AI chấm điểm & phản hồi)
  const handleSubmitMakeSentence = async (e) => {
    e.preventDefault();
    if (sentenceChecking || sentenceFeedback || !currentCard || !sentenceInput.trim()) return;

    setSentenceChecking(true);
    try {
      const res = await evaluateVocabSentenceApi({
        word: currentCard.word,
        meaning: currentCard.meaning,
        partOfSpeech: currentCard.partOfSpeech || '',
        sentence: sentenceInput.trim()
      });
      const evalData = res?.data || {
        isCorrect: true,
        accuracy: 80,
        feedbackVi: 'Đã ghi nhận câu ví dụ của bạn.',
        feedbackEn: 'Sentence recorded.',
        improvedSentence: ''
      };
      const acc = Math.min(100, Math.max(0, Math.round(Number(evalData.accuracy) ?? 0)));
      const nextStatus = acc >= 80 ? 'mastered' : acc >= 50 ? 'learning' : 'new';

      setSentenceFeedback({
        ...evalData,
        accuracy: acc
      });

      await applySrsStatusUpdate(currentCard, nextStatus, acc);
    } catch (err) {
      setSentenceFeedback({
        isError: true,
        isCorrect: false,
        accuracy: 0,
        feedbackVi:
          err?.response?.data?.message ||
          text('Không thể chấm câu lúc này. Vui lòng thử lại.', 'Could not check sentence now.'),
        feedbackEn: 'Could not evaluate sentence right now.',
        improvedSentence: ''
      });
    } finally {
      setSentenceChecking(false);
    }
  };

  // Thống kê kết quả phiên
  const summaryStats = useMemo(() => {
    const total = resultsLog.length;
    const good = resultsLog.filter((r) => r.outcome === 'mastered').length;
    const medium = resultsLog.filter((r) => r.outcome === 'learning').length;
    const weak = resultsLog.filter((r) => r.outcome === 'new').length;
    const accuracySum = resultsLog.reduce(
      (sum, r) =>
        sum +
        (typeof r.accuracy === 'number'
          ? r.accuracy
          : r.outcome === 'mastered'
          ? 100
          : r.outcome === 'learning'
          ? 60
          : 0),
      0
    );
    const accuracy = total > 0 ? Math.round(accuracySum / total) : 0;
    const weakCards = resultsLog.filter((r) => r.outcome === 'new').map((r) => r.card);
    return { total, good, medium, weak, accuracy, weakCards };
  }, [resultsLog]);

  const clozePromptSentence = useMemo(() => {
    if (!currentCard?.exampleSentence) return '';
    const escaped = currentCard.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'ig');
    if (regex.test(currentCard.exampleSentence)) {
      return currentCard.exampleSentence.replace(regex, '______');
    }
    return '';
  }, [currentCard]);

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fadeIn pb-12">
      {/* 1. HEADER GỌN */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => navigate(returnToPath, { state: returnToState })}
          className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 transition cursor-pointer shrink-0"
          title={text('Quay lại', 'Back')}
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate">
            {text('Ôn tập từ vựng', 'Vocabulary Review')}
          </h1>
          {scopedSetTitle && (
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 truncate">
              {scopedSetTitle}
            </p>
          )}
        </div>
      </div>

      {/* 2. NỘI DUNG ÔN TẬP */}
      {loading ? (
        <div className="p-12 text-center bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700 text-xs text-gray-400">
          {text('Đang chuẩn bị bài ôn tập...', 'Preparing review session...')}
        </div>
      ) : cards.length === 0 ? (
        <div className="p-10 text-center bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700 space-y-3">
          <p className="text-sm font-bold text-gray-800 dark:text-white">
            {text('Không có từ vựng nào phù hợp bộ lọc hiện tại', 'No vocabulary matches current filters')}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {text(
              'Bộ từ hiện tại chưa có từ cần ôn. Bạn có thể bấm "Xem tất cả từ" bên dưới hoặc quay lại chọn bộ từ khác.',
              'No words to review in this filter. Try "Show all words" below or pick another set.'
            )}
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            {(dueOnly || statusFilter !== 'all' || selectedSetKey !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setDueOnly(false);
                  setStatusFilter('all');
                  setSelectedSetKey('all');
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
              >
                {text('Xem tất cả từ', 'Show all words')}
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/vocabularies')}
              className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 cursor-pointer"
            >
              {text('Về thư viện từ vựng', 'Back to Vocabulary')}
            </button>
          </div>
        </div>
      ) : isCompleted ? (
        /* MÀN HÌNH THỐNG KÊ KẾT QUẢ ÔN TẬP */
        <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 p-6 space-y-5 animate-fadeIn">
          <div className="text-center space-y-1.5">
            <h2 className="text-xl font-black text-gray-900 dark:text-white">
              {text('Hoàn thành phiên ôn tập!', 'Review Session Complete!')}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {text(
                `Bạn đã ôn ${summaryStats.total} từ vựng và cập nhật mức độ ghi nhớ theo kết quả thực tế.`,
                `You reviewed ${summaryStats.total} words and updated mastery from your accuracy.`
              )}
            </p>
            <div className="pt-1">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                {text('Độ chính xác phiên ôn:', 'Session Accuracy:')} {summaryStats.accuracy}%
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200/70 dark:border-gray-700">
              <div className="text-xl font-black text-gray-900 dark:text-white">
                {summaryStats.total}
              </div>
              <p className="text-[11px] text-gray-500">{text('Đã ôn tập', 'Reviewed')}</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800">
              <div className="text-xl font-black text-emerald-700 dark:text-emerald-400">
                {summaryStats.good}
              </div>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                {text('Tốt (7+ ngày)', 'Good (7+ days)')}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200/70 dark:border-gray-700">
              <div className="text-xl font-black text-gray-800 dark:text-gray-200">
                {summaryStats.medium}
              </div>
              <p className="text-[11px] text-gray-500">
                {text('Trung bình (2-3 ngày)', 'Medium (2-3d)')}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200/70 dark:border-gray-700">
              <div className="text-xl font-black text-amber-600 dark:text-amber-400">
                {summaryStats.weak}
              </div>
              <p className="text-[11px] text-gray-500">
                {text('Yếu (1 ngày)', 'Weak (1 day)')}
              </p>
            </div>
          </div>

          {sessionXp > 0 && (
            <p className="text-center text-xs font-bold text-emerald-700 dark:text-emerald-400">
              +{sessionXp} XP {text('đã được cộng vào tài khoản của bạn', 'earned in this session')}
            </p>
          )}

          {summaryStats.weakCards.length > 0 && (
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200/70 dark:border-gray-700 space-y-2">
              <p className="text-xs font-bold text-gray-800 dark:text-gray-200">
                {text('Từ cần ôn lại sớm:', 'Words to review soon:')}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {summaryStats.weakCards.map((wc, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-800 dark:text-gray-200"
                  >
                    {wc.word} — <span className="text-gray-500">{wc.meaning}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {summaryStats.weakCards.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setCards(summaryStats.weakCards);
                  setCurrentIndex(0);
                  setIsCompleted(false);
                  setResultsLog([]);
                  setIsFlipped(false);
                  setQuizFeedback(null);
                  setSentenceFeedback(null);
                }}
                className="px-4 py-2 rounded-xl border border-emerald-600 text-emerald-700 dark:text-emerald-300 text-xs font-bold cursor-pointer"
              >
                {text('Ôn lại các từ yếu', 'Retry weak words')}
              </button>
            )}
            <button
              type="button"
              onClick={loadPoolAndBuildSession}
              className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-bold text-gray-700 dark:text-gray-200 flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{text('Ôn lượt mới', 'New session')}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/vocabularies')}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              {text('Quay lại Từ vựng', 'Back to Vocabulary')}
            </button>
          </div>
        </div>
      ) : (
        /* GIAO DIỆN 4 HÌNH THỨC ÔN TẬP */
        <div className="space-y-4">
          {/* Thanh tiến trình */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <span className="font-bold">
                {text(`Thẻ ${currentIndex + 1} / ${cards.length}`, `Card ${currentIndex + 1} / ${cards.length}`)}
              </span>
              <span>
                {currentCard.masteryStatus === 'mastered'
                  ? text('Mức: Tốt', 'Level: Good')
                  : currentCard.masteryStatus === 'learning'
                  ? text('Mức: Trung bình', 'Level: Medium')
                  : text('Mức: Yếu', 'Level: Weak')}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${Math.round(((currentIndex + 1) / cards.length) * 100)}%` }}
              />
            </div>
          </div>

          {/* ---------------------------------------------------------------
              CHẾ ĐỘ 1: FLASHCARD
             --------------------------------------------------------------- */}
          {reviewMode === 'flashcard' && (
            <div className="space-y-4">
              <div
                onClick={() => setIsFlipped((prev) => !prev)}
                className="min-h-[250px] rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm p-6 flex flex-col items-center justify-center text-center space-y-3 cursor-pointer select-none transition hover:border-emerald-400"
              >
                {!isFlipped ? (
                  <>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">
                        {currentCard.word}
                      </h2>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          playWordAudio(
                            currentCard.audioUrl,
                            currentCard.word,
                            `fc_word_${currentCard._id}`,
                            tts.rate
                          );
                        }}
                        className="p-2 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 cursor-pointer"
                        title={text('Nghe phát âm', 'Listen')}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    {currentCard.phonetic && (
                      <p className="text-sm font-mono text-gray-400">{currentCard.phonetic}</p>
                    )}
                    {currentCard.partOfSpeech && (
                      <p className="text-xs text-gray-500">{currentCard.partOfSpeech}</p>
                    )}
                    <p className="text-xs text-gray-400 pt-1">
                      {text('Nhấn vào thẻ để xem nghĩa và ví dụ', 'Tap card to reveal meaning')}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-bold text-gray-400">{currentCard.word}</p>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                      {currentCard.meaning}
                    </h3>
                    {currentCard.description && (
                      <p className="max-w-md text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                        {currentCard.description}
                      </p>
                    )}
                    {currentCard.exampleSentence && (
                      <p className="max-w-md pt-1 text-sm text-gray-800 dark:text-gray-200 leading-relaxed">
                        <span>&ldquo;{currentCard.exampleSentence}&rdquo;</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            playWordAudio(
                              '',
                              currentCard.exampleSentence,
                              `fc_ex_${currentCard._id}`,
                              ttsRate
                            );
                          }}
                          className="inline-flex align-middle ml-1 p-1 text-gray-400 hover:text-emerald-600 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        {currentCard.exampleTranslation && (
                          <span className="block text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {currentCard.exampleTranslation}
                          </span>
                        )}
                      </p>
                    )}
                  </>
                )}

                {/* Chấm phát âm Azure ngay tại thẻ */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="pt-3 mt-2 border-t border-gray-100 dark:border-gray-700/80 w-full max-w-md flex flex-col items-center gap-2.5"
                >
                  <button
                    type="button"
                    disabled={isAssessingPron}
                    onClick={handleTogglePronunciationRecord}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold transition inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 ${
                      isRecordingPron
                        ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                        : 'bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {isAssessingPron ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>{text('Đang chấm phát âm Azure...', 'Scoring with Azure...')}</span>
                      </>
                    ) : isRecordingPron ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span>{text('Dừng ghi âm để chấm điểm', 'Stop & Score')}</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5" />
                        <span>{text('Đọc thử & chấm phát âm Azure', 'Speak & Score Pronunciation')}</span>
                      </>
                    )}
                  </button>

                  {pronError && (
                    <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                      {pronError}
                    </p>
                  )}

                  {pronResult && (
                    <div className="w-full p-3 rounded-xl bg-gray-50 dark:bg-gray-900/70 border border-gray-200/80 dark:border-gray-700 text-xs space-y-2 animate-fadeIn">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-gray-600 dark:text-gray-300">
                          {text('Độ chuẩn xác phát âm:', 'Pronunciation Accuracy:')}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-lg font-black ${
                            (pronResult.accuracyScore ?? pronResult.pronScore ?? 0) >= 80
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                              : (pronResult.accuracyScore ?? pronResult.pronScore ?? 0) >= 60
                              ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                              : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {pronResult.accuracyScore ?? pronResult.pronScore ?? 0}/100 ·{' '}
                          {(pronResult.accuracyScore ?? pronResult.pronScore ?? 0) >= 80
                            ? text('Phát âm chuẩn', 'Great!')
                            : (pronResult.accuracyScore ?? pronResult.pronScore ?? 0) >= 60
                            ? text('Khá tốt, đọc rõ hơn chút nữa', 'Good, keep practicing')
                            : text('Cần luyện thêm', 'Needs practice')}
                        </span>
                      </div>

                      {Array.isArray(pronResult.words) && pronResult.words.length > 0 && (
                        <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                          {pronResult.words.map((pw, pi) => {
                            const s = pw.accuracyScore ?? 0;
                            const badgeCls =
                              s >= 80
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                : s >= 60
                                ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                                : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';
                            return (
                              <span
                                key={`${pw.word}_${pi}`}
                                className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${badgeCls}`}
                              >
                                {pw.word} ({s})
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleFlashcardRate('new')}
                  className="py-3 px-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-rose-400 text-center transition cursor-pointer"
                >
                  <div className="text-xs font-extrabold text-rose-600 dark:text-rose-400">
                    {text('Chưa nhớ', 'Weak')}
                  </div>
                  <div className="text-[11px] text-gray-400 mt-0.5">
                    {text('Ôn sau 1 ngày', '1 day')}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleFlashcardRate('learning')}
                  className="py-3 px-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-amber-400 text-center transition cursor-pointer"
                >
                  <div className="text-xs font-extrabold text-amber-600 dark:text-amber-400">
                    {text('Nhớ mang máng', 'Medium')}
                  </div>
                  <div className="text-[11px] text-gray-400 mt-0.5">
                    {text('Ôn sau 2 ngày', '2 days')}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleFlashcardRate('mastered')}
                  className="py-3 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-center transition cursor-pointer shadow-xs"
                >
                  <div className="text-xs font-extrabold">{text('Đã nhớ', 'Good')}</div>
                  <div className="text-[11px] text-emerald-100 mt-0.5">
                    {text('Ôn sau 7+ ngày', '7+ days')}
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* ---------------------------------------------------------------
              CHẾ ĐỘ 2: CHỌN TỪ ĐÚNG (TRẮC NGHIỆM)
             --------------------------------------------------------------- */}
          {reviewMode === 'multiple_choice' && (
            <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm p-5 sm:p-6 space-y-5">
              <div className="text-center space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                  {text('Chọn nghĩa đúng của từ sau', 'Choose the correct meaning')}
                </span>
                <div className="flex items-center justify-center gap-2">
                  <h2 className="text-2xl font-black text-gray-900 dark:text-white">
                    {currentCard.word}
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      playWordAudio(
                        currentCard.audioUrl,
                        currentCard.word,
                        `qz_mc_${currentCard._id}`
                      )
                    }
                    className="p-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                {currentCard.phonetic && (
                  <p className="text-xs font-mono text-gray-400">{currentCard.phonetic}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {multipleChoiceOptions.map((opt, idx) => {
                  const isPicked = selectedOption?.word === opt.word;
                  let btnStyle =
                    'bg-gray-50 dark:bg-gray-900/60 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 hover:border-emerald-400';
                  if (quizFeedback) {
                    if (opt.isCorrect) {
                      btnStyle =
                        'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200';
                    } else if (isPicked && !opt.isCorrect) {
                      btnStyle =
                        'bg-rose-50 dark:bg-rose-950/40 border-rose-400 text-rose-700 dark:text-rose-300';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={Boolean(quizFeedback)}
                      onClick={() => handleSelectQuizOption(opt)}
                      className={`p-3.5 rounded-xl border text-left text-xs sm:text-sm font-bold transition cursor-pointer flex items-center justify-between gap-2 ${btnStyle}`}
                    >
                      <span>{opt.meaning}</span>
                      {quizFeedback && opt.isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : quizFeedback && isPicked && !opt.isCorrect ? (
                        <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-rose-500 dark:text-rose-400 shrink-0" />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {quizFeedback && (
                <div
                  className={`pt-3 border-t border-gray-100 dark:border-gray-700/80 flex flex-col sm:flex-row sm:items-center gap-3 ${
                    quizFeedback.isCorrect ? 'sm:justify-end' : 'justify-between'
                  }`}
                >
                  {!quizFeedback.isCorrect && (
                    <div className="flex items-center gap-2 text-xs font-bold text-rose-600 dark:text-rose-400">
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span>{quizFeedback.message}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={advanceNextCard}
                    className={`px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${
                      quizFeedback.isCorrect ? 'ml-auto' : ''
                    }`}
                  >
                    <span>
                      {currentIndex + 1 < cards.length
                        ? text('Câu tiếp theo', 'Next')
                        : text('Xem kết quả', 'View Summary')}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ---------------------------------------------------------------
              CHẾ ĐỘ 3: NGHE VÀ ĐIỀN (NGHE PHÁT ÂM -> NHẬP TỪ VÀO Ô TRỐNG)
             --------------------------------------------------------------- */}
          {reviewMode === 'listen_type' && (
            <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm p-5 sm:p-6 space-y-5">
              <div className="text-center space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">
                  {text('Nghe phát âm và nhập từ tiếng Anh', 'Listen and type the English word')}
                </span>

                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      playWordAudio(
                        currentCard.audioUrl,
                        currentCard.word,
                        `rev_lt_norm_${currentCard._id}`,
                        0.92
                      )
                    }
                    className="w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm inline-flex items-center justify-center transition cursor-pointer"
                    title={text('Nghe lại', 'Replay')}
                  >
                    <Volume2 className="w-6 h-6" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      playWordAudio(
                        '',
                        currentCard.word,
                        `rev_lt_slow_${currentCard._id}`,
                        0.68
                      )
                    }
                    className="px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-xs font-bold text-gray-700 dark:text-gray-200 hover:border-emerald-500 transition cursor-pointer"
                  >
                    {text('Nghe chậm (0.7x)', 'Slow (0.7x)')}
                  </button>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setShowListenHint((p) => !p)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>
                      {showListenHint
                        ? text('Ẩn gợi ý', 'Hide hint')
                        : text('Xem gợi ý nghĩa & ngữ cảnh', 'Show meaning hint')}
                    </span>
                  </button>
                </div>

                {showListenHint && (
                  <div className="max-w-md mx-auto p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/50 space-y-1 text-xs animate-fadeIn">
                    <p className="font-bold text-emerald-800 dark:text-emerald-300">
                      {text('Nghĩa:', 'Meaning:')} {currentCard.meaning}
                    </p>
                    {clozePromptSentence && (
                      <p className="text-gray-700 dark:text-gray-300 italic">
                        &ldquo;{clozePromptSentence}&rdquo;
                      </p>
                    )}
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmitListenType} className="flex gap-2 max-w-md mx-auto">
                <input
                  type="text"
                  value={listenInput}
                  disabled={Boolean(quizFeedback)}
                  onChange={(e) => setListenInput(e.target.value)}
                  placeholder={text('Nhập từ bạn nghe được...', 'Type what you heard...')}
                  autoFocus
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  disabled={Boolean(quizFeedback) || !listenInput.trim()}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {text('Kiểm tra', 'Check')}
                </button>
              </form>

              {quizFeedback && (
                <div className="pt-3 border-t border-gray-100 dark:border-gray-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div
                    className={`flex items-center gap-2 text-xs font-bold ${
                      quizFeedback.isCorrect
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {quizFeedback.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{quizFeedback.message}</span>
                  </div>

                  <button
                    type="button"
                    onClick={advanceNextCard}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <span>
                      {currentIndex + 1 < cards.length
                        ? text('Câu tiếp theo', 'Next')
                        : text('Xem kết quả', 'View Summary')}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ---------------------------------------------------------------
              CHẾ ĐỘ 4: ĐẶT CÂU VỚI TỪ (AI CHẤM ĐIỂM & GỢI Ý SỬA)
             --------------------------------------------------------------- */}
          {reviewMode === 'make_sentence' && (
            <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm p-5 sm:p-6 space-y-5">
              <div className="space-y-1.5 text-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                  {text('Đặt một câu tiếng Anh có sử dụng từ sau', 'Write an English sentence using this word')}
                </span>
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <h2 className="text-2xl font-black text-gray-900 dark:text-white">
                    {currentCard.word}
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      playWordAudio(
                        currentCard.audioUrl,
                        currentCard.word,
                        `rev_sent_${currentCard._id}`
                      )
                    }
                    className="p-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                  {currentCard.phonetic && (
                    <span className="font-mono text-gray-400">{currentCard.phonetic}</span>
                  )}
                  {currentCard.partOfSpeech && <span>· {currentCard.partOfSpeech}</span>}
                </div>
                <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                  {currentCard.meaning}
                </p>
              </div>

              <form onSubmit={handleSubmitMakeSentence} className="space-y-3">
                <textarea
                  rows={3}
                  value={sentenceInput}
                  disabled={Boolean(sentenceFeedback) || sentenceChecking}
                  onChange={(e) => setSentenceInput(e.target.value)}
                  placeholder={text(
                    `Ví dụ: Đặt một câu hoàn chỉnh với "${currentCard.word}"...`,
                    `Write a complete English sentence using "${currentCard.word}"...`
                  )}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500 resize-none"
                />

                {!sentenceFeedback && (
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={sentenceChecking || !sentenceInput.trim()}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {sentenceChecking ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {sentenceChecking
                          ? text('Đang chấm câu...', 'Checking...')
                          : text('Kiểm tra câu', 'Check Sentence')}
                      </span>
                    </button>
                  </div>
                )}
              </form>

              {sentenceFeedback && (
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/70 border border-gray-200 dark:border-gray-700 space-y-3 animate-fadeIn">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div
                      className={`flex items-center gap-2 text-xs font-extrabold ${
                        sentenceFeedback.isError
                          ? 'text-rose-600 dark:text-rose-400'
                          : sentenceFeedback.accuracy >= 80
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : sentenceFeedback.accuracy >= 50
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {sentenceFeedback.isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0" />
                      )}
                      <span>
                        {sentenceFeedback.isError
                          ? text('Lỗi kết nối chấm câu', 'Grading unavailable')
                          : `${text('Độ chính xác:', 'Accuracy:')} ${sentenceFeedback.accuracy}%`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {sentenceFeedback.isError && (
                        <button
                          type="button"
                          onClick={() => setSentenceFeedback(null)}
                          className="px-3.5 py-1.5 rounded-xl border border-emerald-600 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{text('Thử lại', 'Try Again')}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={advanceNextCard}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>
                          {currentIndex + 1 < cards.length
                            ? text('Câu tiếp theo', 'Next')
                            : text('Xem kết quả', 'View Summary')}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-gray-700 dark:text-gray-200 leading-relaxed">
                    {isEnMode
                      ? sentenceFeedback.feedbackEn || sentenceFeedback.feedbackVi
                      : sentenceFeedback.feedbackVi || sentenceFeedback.feedbackEn}
                  </p>

                  {sentenceFeedback.improvedSentence && (
                    <div className="p-2.5 rounded-lg bg-white dark:bg-gray-800 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                          {text('Gợi ý câu tự nhiên hơn', 'Suggested sentence')}
                        </span>
                        <span className="font-semibold text-gray-800 dark:text-gray-200">
                          &ldquo;{sentenceFeedback.improvedSentence}&rdquo;
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          playWordAudio(
                            '',
                            sentenceFeedback.improvedSentence,
                            `rev_sugg_${currentCard._id}`
                          )
                        }
                        className="p-1.5 rounded-full text-emerald-600 hover:bg-emerald-50 cursor-pointer shrink-0"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
