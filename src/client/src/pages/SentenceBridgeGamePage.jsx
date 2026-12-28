import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Flame,
  Trophy,
  RotateCcw,
  ArrowRight,
  Zap,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  getGameRecordsApi,
  submitGameResultApi
} from '../services/gameService';
import { loadGameWordsWithFallback } from '../utils/gameVocabLoader';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import GameExitConfirmModal from '../components/games/GameExitConfirmModal';

function shuffleTokens(words) {
  const arr = [...words];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildScrambledTokens(sentence) {
  const cleaned = String(sentence || '').trim().replace(/[.]+$/, '');
  const parts = cleaned.split(/\s+/).filter(Boolean);
  let scrambled = shuffleTokens(parts);
  if (parts.length >= 2 && scrambled.join(' ') === parts.join(' ')) {
    scrambled = [...parts.slice(1), parts[0]];
  }
  return scrambled.map((word, idx) => ({ id: `tok_${idx}_${word}`, text: word }));
}

function normalizeForCompare(str) {
  return String(str || '')
    .trim()
    .replace(/[.!?]+$/g, '')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export default function SentenceBridgeGamePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user, updateUser } = useAuth();
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);
  const tts = useSpeechSynthesis({ defaultRate: 0.94 });
  const { cancel: cancelSpeech, speak: speakText } = tts;

  const source = searchParams.get('source') || 'personal';
  const sourceTitle = location.state?.sourceTitle || '';
  const customItems = location.state?.customItems || null;

  const [phase, setPhase] = useState('loading'); // 'loading' | 'playing' | 'ended'
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [completedSpans, setCompletedSpans] = useState(0);

  const [bankTokens, setBankTokens] = useState([]);
  const [placedTokens, setPlacedTokens] = useState([]);
  const [spanStatus, setSpanStatus] = useState('idle'); // 'idle' | 'correct' | 'wrong'
  const [shakePlank, setShakePlank] = useState(false);
  const [firstTryOnSpan, setFirstTryOnSpan] = useState(true);
  const [firstTryCount, setFirstTryCount] = useState(0);

  const [score, setScore] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [usingFallback, setUsingFallback] = useState(false);
  const [mascotCrossed, setMascotCrossed] = useState(false);
  const [isMascotRunning, setIsMascotRunning] = useState(false);
  const [autoNextSeconds, setAutoNextSeconds] = useState(0);
  const [speechDone, setSpeechDone] = useState(true);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const submittedRef = useRef(false);
  const speechFinishedRef = useRef(true);
  const loadRequestIdRef = useRef(0);
  const animTimersRef = useRef([]);

  const clearAnimTimers = useCallback(() => {
    animTimersRef.current.forEach(clearTimeout);
    animTimersRef.current = [];
  }, []);

  const prepareQuestion = useCallback(
    (item) => {
      clearAnimTimers();
      setPlacedTokens([]);
      setBankTokens(buildScrambledTokens(item.sentence));
      setSpanStatus('idle');
      setShakePlank(false);
      setFirstTryOnSpan(true);
      setMascotCrossed(false);
      setIsMascotRunning(false);
      setAutoNextSeconds(0);
      speechFinishedRef.current = true;
      setSpeechDone(true);
    },
    [clearAnimTimers]
  );

  const startNewGame = useCallback(async () => {
    const reqId = ++loadRequestIdRef.current;
    clearAnimTimers();
    cancelSpeech();
    submittedRef.current = false;
    speechFinishedRef.current = true;
    setPhase('loading');
    setCurrentIdx(0);
    setCompletedSpans(0);
    setMascotCrossed(false);
    setIsMascotRunning(false);
    setAutoNextSeconds(0);
    setSpeechDone(true);
    setScore(0);
    setFirstTryCount(0);
    setXpEarned(0);

    try {
      const [wordsRes, recRes] = await Promise.all([
        loadGameWordsWithFallback({ gameType: 'sentence_bridge', source, count: 5, customItems }),
        getGameRecordsApi().catch(() => null)
      ]);
      if (reqId !== loadRequestIdRef.current) return;
      const items = (wordsRes?.items || []).slice(0, 5);
      setUsingFallback(Boolean(wordsRes?.usedOfflineFallback));
      if (recRes?.data?.sentence_bridge) {
        setBestStreak(recRes.data.sentence_bridge.bestStreak || 0);
        setCurrentStreak(recRes.data.sentence_bridge.currentStreak || 0);
      }
      setQuestions(items);
      if (items.length > 0) {
        prepareQuestion(items[0]);
        setPhase('playing');
      } else {
        setPhase('ended');
      }
    } catch (err) {
      if (reqId !== loadRequestIdRef.current) return;
      console.warn('Không thể tải câu hỏi Xây cầu:', err.message);
      setPhase('ended');
    }
  }, [source, prepareQuestion, cancelSpeech, clearAnimTimers]);

  useEffect(() => {
    startNewGame();
    return () => {
      loadRequestIdRef.current += 1;
      clearAnimTimers();
      cancelSpeech();
    };
  }, [startNewGame, cancelSpeech, clearAnimTimers]);

  const currentQuestion = questions[currentIdx] || null;
  const totalSpans = questions.length || 5;

  const handlePickFromBank = (token) => {
    if (spanStatus === 'correct') return;
    if (spanStatus === 'wrong') setSpanStatus('idle');
    setBankTokens((prev) => prev.filter((t) => t.id !== token.id));
    setPlacedTokens((prev) => [...prev, token]);
  };

  const handleReturnFromPlank = (token) => {
    if (spanStatus === 'correct') return;
    if (spanStatus === 'wrong') setSpanStatus('idle');
    setPlacedTokens((prev) => prev.filter((t) => t.id !== token.id));
    setBankTokens((prev) => [...prev, token]);
  };

  const handleResetCurrent = () => {
    if (!currentQuestion || spanStatus === 'correct') return;
    prepareQuestion(currentQuestion);
  };

  // Hỗ trợ kéo thả HTML5 giữa khay từ và ván gỗ
  const handleDragStart = (e, token, origin) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ token, origin }));
  };

  const handleDropOnPlank = (e) => {
    e.preventDefault();
    if (spanStatus === 'correct') return;
    try {
      const parsed = JSON.parse(e.dataTransfer.getData('application/json'));
      if (parsed?.origin === 'bank' && parsed?.token) {
        handlePickFromBank(parsed.token);
      }
    } catch {
      // ignore invalid drag payload
    }
  };

  const handleDropOnBank = (e) => {
    e.preventDefault();
    if (spanStatus === 'correct') return;
    try {
      const parsed = JSON.parse(e.dataTransfer.getData('application/json'));
      if (parsed?.origin === 'plank' && parsed?.token) {
        handleReturnFromPlank(parsed.token);
      }
    } catch {
      // ignore invalid drag payload
    }
  };

  const handleCheckSentence = async () => {
    if (!currentQuestion || placedTokens.length === 0 || bankTokens.length > 0 || spanStatus === 'correct') {
      return;
    }

    const assembled = normalizeForCompare(placedTokens.map((t) => t.text).join(' '));
    const expected = normalizeForCompare(currentQuestion.sentence);

    if (assembled === expected) {
      const nextCompleted = completedSpans + 1;
      const earned = firstTryOnSpan ? 120 : 80;
      const nextScore = score + earned;
      const nextFirstTryCount = firstTryOnSpan ? firstTryCount + 1 : firstTryCount;

      setSpanStatus('correct');
      setCompletedSpans(nextCompleted);
      setMascotCrossed(true);
      setIsMascotRunning(true);
      setAutoNextSeconds(3);
      speechFinishedRef.current = false;
      setSpeechDone(false);
      setScore(nextScore);
      setFirstTryCount(nextFirstTryCount);

      clearAnimTimers();
      const settleTimer = setTimeout(() => {
        setIsMascotRunning(false);
      }, 900);
      const speechSafetyTimer = setTimeout(() => {
        speechFinishedRef.current = true;
        setSpeechDone(true);
      }, 5000);
      animTimersRef.current = [settleTimer, speechSafetyTimer];

      speakText({
        id: `sb_ok_${currentIdx}`,
        text: currentQuestion.sentence,
        speakRate: 0.94,
        onEnd: () => {
          speechFinishedRef.current = true;
          setSpeechDone(true);
        },
        onError: () => {
          speechFinishedRef.current = true;
          setSpeechDone(true);
        }
      });

      if (nextCompleted >= totalSpans && !submittedRef.current) {
        submittedRef.current = true;
        try {
          const res = await submitGameResultApi({
            gameType: 'sentence_bridge',
            score: nextScore,
            won: true,
            maxCombo: nextFirstTryCount,
            correctCount: totalSpans,
            totalCount: totalSpans
          });
          const data = res?.data;
          if (data?.record) {
            setBestStreak(data.record.bestStreak || 1);
            setCurrentStreak(data.record.currentStreak || 1);
          }
          setXpEarned(data?.xpAdded || 0);
          if (data?.userStats && updateUser && user) {
            updateUser({
              xp: data.userStats.xp,
              streakDays: data.userStats.streakDays,
              lastActiveDate: data.userStats.lastActiveDate
            });
          }
        } catch (err) {
          console.warn('Không thể lưu kết quả Xây cầu:', err.message);
        }
      }
    } else {
      setSpanStatus('wrong');
      setFirstTryOnSpan(false);
      setShakePlank(true);
      clearAnimTimers();
      const shakeTimer = setTimeout(() => setShakePlank(false), 460);
      animTimersRef.current = [shakeTimer];
    }
  };

  const handleNextSpan = useCallback(() => {
    cancelSpeech();
    setAutoNextSeconds(0);
    if (currentIdx + 1 < questions.length) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      prepareQuestion(questions[nextIdx]);
    } else {
      setPhase('ended');
    }
  }, [cancelSpeech, currentIdx, questions, prepareQuestion]);

  useEffect(() => {
    if (spanStatus !== 'correct' || showExitConfirm) return undefined;
    if (autoNextSeconds > 0) {
      const timer = setTimeout(() => {
        setAutoNextSeconds((prev) => Math.max(0, prev - 1));
      }, 1000);
      return () => clearTimeout(timer);
    }
    if (speechDone) {
      handleNextSpan();
    }
    return undefined;
  }, [spanStatus, showExitConfirm, autoNextSeconds, speechDone, handleNextSpan]);

  // Vị trí mascot: đứng ở bờ trái (6.5%) và chạy qua bờ phải (93.5%) khi ghép đúng câu
  const mascotLeftPercent = mascotCrossed ? 93.5 : 6.5;
  const totalWordSlots = Math.max(1, placedTokens.length + bankTokens.length);
  const keywordMeaning = (currentQuestion?.meaningVi || '').trim();
  const rawSentenceVi = (currentQuestion?.translationVi || '').trim();
  const hasDistinctSentenceVi =
    Boolean(rawSentenceVi) &&
    rawSentenceVi.toLowerCase() !== keywordMeaning.toLowerCase();

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => (phase === 'playing' ? setShowExitConfirm(true) : navigate('/games'))}
            className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 transition cursor-pointer shrink-0"
            title={text('Quay lại Trò chơi', 'Back to Games')}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white truncate">
              {text('Xây cầu', 'Sentence Bridge')}
            </h1>
            {sourceTitle && (
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 truncate">
                {sourceTitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-extrabold text-gray-800 dark:text-gray-100">
            {text('Câu', 'Sentence')} {Math.min(currentIdx + 1, totalSpans)} / {totalSpans}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs font-extrabold flex items-center gap-1">
            <Flame className="w-3.5 h-3.5" />
            <span>{bestStreak}</span>
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" />
            <span>{score}</span>
          </span>
        </div>
      </div>

      {usingFallback && phase === 'playing' && (
        <div className="px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs font-semibold text-amber-800 dark:text-amber-300">
          {text(
            'Đang dùng bộ câu dự phòng — hãy khởi động lại máy chủ backend để đồng bộ điểm & XP mới nhất.',
            'Using fallback sentences — restart backend server to sync new scores & XP.'
          )}
        </div>
      )}
      {phase === 'loading' ? (
        <div className="h-80 rounded-3xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 animate-pulse" />
      ) : phase === 'ended' ? (
        <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 sm:p-8 text-center space-y-5 shadow-sm animate-fadeIn">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {text('Đã nối xong cây cầu qua sông!', 'Bridge Complete!')}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {text(
                `Bạn đã hoàn thành đủ ${totalSpans} nhịp cầu ngữ pháp.`,
                `You built all ${totalSpans} sentence bridge spans.`
              )}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200/70 dark:border-gray-700">
              <div className="text-xl font-black text-gray-900 dark:text-white">{score}</div>
              <p className="text-[11px] text-gray-500">{text('Điểm số', 'Score')}</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800">
              <div className="text-xl font-black text-amber-600 dark:text-amber-400">
                {currentStreak}
              </div>
              <p className="text-[11px] text-amber-700 dark:text-amber-400">
                {text('Chuỗi hiện tại', 'Streak')}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800">
              <div className="text-xl font-black text-emerald-700 dark:text-emerald-400">
                {bestStreak}
              </div>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                {text('Kỷ lục chuỗi', 'Best Streak')}
              </p>
            </div>
          </div>

          {xpEarned > 0 && (
            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
              <Zap className="w-3.5 h-3.5" />
              <span>+{xpEarned} XP</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={startNewGame}
              className="px-4 py-2 rounded-xl border border-emerald-600 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{text('Chơi lại', 'Play Again')}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/games')}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              {text('Về trang Trò chơi', 'Back to Games')}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* ĐỀ BÀI: TỪ KHÓA + NGHĨA TIẾNG VIỆT CỦA CẢ CÂU */}
          {currentQuestion && (
            <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 px-5 py-4 text-center space-y-1.5 shadow-2xs">
              {currentQuestion.keyword && (
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                  {text('Từ khóa:', 'Keyword:')}{' '}
                  <span className="font-extrabold text-gray-900 dark:text-white">
                    {currentQuestion.keyword}
                  </span>
                  {keywordMeaning && (
                    <span className="text-gray-500 dark:text-gray-400"> ({keywordMeaning})</span>
                  )}
                </p>
              )}

              {hasDistinctSentenceVi ? (
                <h2 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white leading-snug">
                  “{rawSentenceVi}”
                </h2>
              ) : (
                <p className="text-sm font-bold text-gray-700 dark:text-gray-200">
                  {text(
                    'Sắp xếp các từ bên dưới thành câu tiếng Anh hoàn chỉnh',
                    'Arrange the words below into a complete English sentence'
                  )}
                </p>
              )}
            </div>
          )}

          {/* BỐI CẢNH SÔNG & CÂY CẦU VÁN GỖ TRỰC TIẾP (1 HÀNG NGANG) */}
          <div className="relative h-56 sm:h-64 rounded-3xl overflow-hidden border border-sky-200/80 dark:border-gray-700 bg-gradient-to-b from-sky-200/85 via-sky-100 to-cyan-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 shadow-2xs select-none">
            {/* Đồi cây mềm phía xa */}
            <svg
              viewBox="0 0 800 180"
              preserveAspectRatio="none"
              className="pointer-events-none absolute bottom-12 inset-x-0 w-full h-28 opacity-80"
              aria-hidden="true"
            >
              <path
                d="M0 180 L0 115 Q130 55 270 110 T560 95 Q690 50 800 105 L800 180 Z"
                className="fill-emerald-500/25 dark:fill-emerald-900/35"
              />
              <path
                d="M0 180 L0 135 Q180 85 370 128 T720 115 L800 130 L800 180 Z"
                className="fill-emerald-600/25 dark:fill-emerald-800/35"
              />
            </svg>

            {/* Dòng sông bên dưới khe vực */}
            <div className="absolute bottom-0 left-[13%] right-[13%] h-12 bg-gradient-to-b from-sky-400 to-cyan-600 dark:from-sky-800 dark:to-cyan-950 opacity-90">
              <div className="w-full h-1.5 bg-white/30 mt-2" />
            </div>

            {/* Mỏm đá trái */}
            <div className="absolute bottom-0 left-0 w-[13%] h-24 bg-stone-600 dark:bg-stone-700 rounded-tr-xl">
              <div className="h-3 w-full bg-emerald-600 rounded-tr-xl" />
            </div>

            {/* Mỏm đá phải + Cờ đích */}
            <div className="absolute bottom-0 right-0 w-[13%] h-24 bg-stone-600 dark:bg-stone-700 rounded-tl-xl">
              <div className="h-3 w-full bg-emerald-600 rounded-tl-xl" />
              <div className="absolute -top-9 right-4">
                <div className="w-0.5 h-9 bg-stone-700 dark:bg-stone-200" />
                <div className="w-5 h-3.5 bg-rose-500 rounded-r-sm absolute top-0 left-0.5" />
              </div>
            </div>

            {/* Vùng lắp các tấm ván gỗ trực tiếp lên cầu (không hiện số hay ô trống sẵn) */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDropOnPlank}
              className="absolute bottom-[52px] left-[13%] right-[13%] px-1.5"
            >
              <div
                className={`grid gap-1.5 items-center ${shakePlank ? 'animate-shake' : ''}`}
                style={{ gridTemplateColumns: `repeat(${totalWordSlots}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: totalWordSlots }).map((_, idx) => {
                  const placedTok = placedTokens[idx];
                  if (!placedTok) {
                    return <div key={`empty_${idx}`} className="h-11" />;
                  }
                  return (
                    <button
                      key={placedTok.id}
                      type="button"
                      title={placedTok.text}
                      draggable={spanStatus !== 'correct'}
                      onDragStart={(e) => handleDragStart(e, placedTok, 'plank')}
                      onClick={() => handleReturnFromPlank(placedTok)}
                      className={`h-11 p-1 rounded-xl border-2 border-b-[5px] wood-plank-surface shadow-md animate-plankFlyIn transition cursor-pointer ${
                        shakePlank
                          ? 'border-rose-500 border-b-rose-700'
                          : spanStatus === 'correct'
                          ? 'border-emerald-500 border-b-emerald-700 ring-2 ring-emerald-400/50 cursor-default'
                          : 'border-amber-900/70 border-b-amber-950/80 hover:-translate-y-0.5'
                      }`}
                    >
                      <span className="w-full h-full rounded-lg bg-amber-50/95 dark:bg-gray-900/90 px-1.5 flex items-center justify-center text-[11px] sm:text-sm font-extrabold text-gray-900 dark:text-white truncate">
                        {placedTok.text}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Nhân vật Mascot chạy qua cầu sang bờ bên kia khi ghép đúng */}
            <div
              className={`absolute bottom-[94px] -translate-x-1/2 ${
                mascotCrossed ? 'transition-all duration-1000 ease-in-out' : ''
              }`}
              style={{ left: `${mascotLeftPercent}%` }}
            >
              <svg
                viewBox="0 0 44 48"
                className={`w-10 h-11 drop-shadow-sm ${isMascotRunning ? 'animate-mascotRunHop' : ''}`}
                aria-hidden="true"
              >
                <circle cx="22" cy="20" r="14" className="fill-emerald-500" />
                <circle cx="17.5" cy="17.5" r="2.3" fill="white" />
                <circle cx="26.5" cy="17.5" r="2.3" fill="white" />
                <circle cx="18" cy="17.5" r="1.1" fill="#111827" />
                <circle cx="27" cy="17.5" r="1.1" fill="#111827" />
                <path d="M17.5 23.5c2.5 2.5 6.5 2.5 9 0" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
                <rect x="15" y="33" width="4.5" height="8" rx="2.2" className="fill-emerald-700" />
                <rect x="24.5" y="33" width="4.5" height="8" rx="2.2" className="fill-emerald-700" />
              </svg>
            </div>
          </div>

          {/* KHAY TỪ XÁO TRỘN & NÚT ĐIỀU KHIỂN */}
          {currentQuestion && (
            <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 p-5 space-y-4 shadow-2xs">
              {/* Khay từ xáo trộn */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDropOnBank}
                className="min-h-[60px] flex flex-wrap items-center justify-center gap-2.5 p-3 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200/70 dark:border-gray-700"
              >
                {bankTokens.length === 0 ? (
                  <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                    {spanStatus === 'correct'
                      ? text('Cây cầu đã hoàn thiện!', 'Bridge completed!')
                      : text(
                          'Đã đặt đủ ván gỗ — bấm "Kiểm tra" để qua sông!',
                          'All planks placed — click "Check" to cross!'
                        )}
                  </span>
                ) : (
                  bankTokens.map((tok) => (
                    <button
                      key={tok.id}
                      type="button"
                      draggable={spanStatus !== 'correct'}
                      onDragStart={(e) => handleDragStart(e, tok, 'bank')}
                      onClick={() => handlePickFromBank(tok)}
                      className="px-4 py-2.5 rounded-xl bg-white dark:bg-gray-800 border-2 border-amber-700/35 border-b-4 border-b-amber-800/45 hover:border-emerald-500 hover:-translate-y-0.5 text-sm font-extrabold text-gray-900 dark:text-white shadow-xs transition cursor-pointer"
                    >
                      {tok.text}
                    </button>
                  ))
                )}
              </div>

              {/* Phản hồi & Nút kiểm tra / đi tiếp */}
              <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  {spanStatus === 'wrong' && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      {text(
                        'Thứ tự từ chưa khớp — bấm vào ván gỗ trên cầu để tháo ra hoặc bấm Đặt lại!',
                        'Order does not match — tap a bridge plank to remove it or click Reset!'
                      )}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  {spanStatus !== 'correct' ? (
                    <>
                      <button
                        type="button"
                        onClick={handleResetCurrent}
                        disabled={placedTokens.length === 0}
                        className="px-3.5 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
                      >
                        {text('Đặt lại', 'Reset')}
                      </button>
                      <button
                        type="button"
                        onClick={handleCheckSentence}
                        disabled={placedTokens.length === 0 || bankTokens.length > 0}
                        className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs disabled:opacity-40 cursor-pointer"
                      >
                        {text('Kiểm tra', 'Check')}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNextSpan}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>
                        {currentIdx + 1 < questions.length
                          ? text('Câu tiếp theo', 'Next Sentence')
                          : text('Xem kết quả', 'View Summary')}
                        {autoNextSeconds > 0 ? ` (${autoNextSeconds}s)` : ''}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <GameExitConfirmModal
        open={showExitConfirm}
        onCancel={() => setShowExitConfirm(false)}
        onConfirm={() => {
          clearAnimTimers();
          cancelSpeech();
          navigate('/games');
        }}
      />
    </div>
  );
}
