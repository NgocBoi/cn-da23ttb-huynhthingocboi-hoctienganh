import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { ArrowLeft, Heart, Timer, Trophy, Flame, RotateCcw, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  getGameRecordsApi,
  submitGameResultApi
} from '../services/gameService';
import { loadGameWordsWithFallback } from '../utils/gameVocabLoader';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';

const GAME_DURATION = 60;
const MAX_LIVES = 3;

function shuffleList(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function BubblePopGamePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user, updateUser } = useAuth();
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);
  const tts = useSpeechSynthesis({ defaultRate: 0.96 });
  const { cancel: cancelSpeech, speak: speakText, rate: ttsRate } = tts;
  const activeAudioRef = useRef(null);

  const source = searchParams.get('source') || 'personal';
  const sourceTitle = location.state?.sourceTitle || '';

  const [phase, setPhase] = useState('loading'); // 'loading' | 'playing' | 'ended'
  const [targetItem, setTargetItem] = useState(null);
  const [frameBubbles, setFrameBubbles] = useState([]);
  const [popEffects, setPopEffects] = useState([]);
  const [missNotice, setMissNotice] = useState('');
  const [wrongFlash, setWrongFlash] = useState(false);

  const [lives, setLives] = useState(MAX_LIVES);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [usingFallback, setUsingFallback] = useState(false);

  // Mutable refs cho vòng lặp animation 60fps để tránh stale closure
  const poolRef = useRef([]);
  const bubblesRef = useRef([]);
  const targetRef = useRef(null);
  const livesRef = useRef(MAX_LIVES);
  const timeLeftRef = useRef(GAME_DURATION);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const correctCountRef = useRef(0);
  const activeRef = useRef(false);
  const submittedRef = useRef(false);
  const waveIdRef = useRef(0);
  const loadRequestIdRef = useRef(0);
  const missTimerRef = useRef(null);
  const flashTimerRef = useRef(null);
  const burstTimersRef = useRef([]);

  const clearAllTimers = useCallback(() => {
    if (missTimerRef.current) {
      clearTimeout(missTimerRef.current);
      missTimerRef.current = null;
    }
    if (flashTimerRef.current) {
      clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    burstTimersRef.current.forEach(clearTimeout);
    burstTimersRef.current = [];
  }, []);

  const stopAudio = useCallback(() => {
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    cancelSpeech();
  }, [cancelSpeech]);

  const playWordAudio = useCallback(
    (audioUrl, word, id) => {
      stopAudio();
      if (audioUrl) {
        const audio = new Audio(audioUrl);
        activeAudioRef.current = audio;
        audio.onerror = () => {
          if (activeAudioRef.current === audio) activeAudioRef.current = null;
          speakText({ id, text: word, speakRate: ttsRate });
        };
        audio.play().catch(() => {
          if (activeAudioRef.current === audio) activeAudioRef.current = null;
          speakText({ id, text: word, speakRate: ttsRate });
        });
        return;
      }
      speakText({ id, text: word, speakRate: ttsRate });
    },
    [stopAudio, speakText, ttsRate]
  );

  const spawnBurst = useCallback((x, y, variant = 'success') => {
    const id = `pop_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setPopEffects((prev) => [...prev, { id, x, y, variant }]);
    const t = setTimeout(() => {
      setPopEffects((prev) => prev.filter((p) => p.id !== id));
    }, 450);
    burstTimersRef.current.push(t);
  }, []);

  const spawnNextWave = useCallback((excludeWord = '') => {
    const pool = poolRef.current;
    if (!pool || pool.length === 0) return;

    const candidates =
      pool.length > 1
        ? pool.filter((w) => w.word.toLowerCase() !== excludeWord.toLowerCase())
        : pool;
    const nextTarget = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
    targetRef.current = nextTarget;
    setTargetItem(nextTarget);

    const distractors = shuffleList(
      pool.filter((w) => w.word.toLowerCase() !== nextTarget.word.toLowerCase())
    ).slice(0, 4);

    const waveWords = shuffleList([nextTarget, ...distractors]).slice(0, Math.min(5, Math.max(4, pool.length)));
    waveIdRef.current += 1;
    const wId = waveIdRef.current;

    const lanes = shuffleList([18, 34, 50, 66, 82]);
    const nextBubbles = waveWords.map((item, idx) => {
      const baseX = lanes[idx % lanes.length] + (Math.random() * 4 - 2);
      return {
        id: `b_${wId}_${idx}_${item.word}`,
        word: item.word,
        audioUrl: item.audioUrl || '',
        isTarget: item.word.toLowerCase() === nextTarget.word.toLowerCase(),
        baseX,
        x: baseX,
        y: 96 + idx * 9 + Math.random() * 6,
        speed: 11.5 + Math.random() * 4.5, // % height per second
        amp: 2.0 + Math.random() * 1.6,
        freq: 1.5 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        age: 0
      };
    });

    bubblesRef.current = nextBubbles;
    setFrameBubbles(nextBubbles);
  }, []);

  const endGame = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    activeRef.current = false;
    bubblesRef.current = [];
    setFrameBubbles([]);
    setPhase('ended');

    const finalScore = scoreRef.current;
    const didWin = livesRef.current > 0 && correctCountRef.current >= 5;

    try {
      const res = await submitGameResultApi({
        gameType: 'bubble_pop',
        score: finalScore,
        won: didWin,
        maxCombo: maxComboRef.current,
        correctCount: correctCountRef.current,
        totalCount: correctCountRef.current + (MAX_LIVES - livesRef.current)
      });
      const data = res?.data;
      if (data?.record?.bestScore !== undefined) {
        setBestScore(data.record.bestScore);
      } else {
        setBestScore((prev) => Math.max(prev, finalScore));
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
      console.warn('Không thể lưu kết quả Bắn bong bóng:', err.message);
    }
  }, [updateUser, user]);

  const startNewGame = useCallback(async () => {
    const reqId = ++loadRequestIdRef.current;
    clearAllTimers();
    stopAudio();
    submittedRef.current = false;
    activeRef.current = false;
    livesRef.current = MAX_LIVES;
    timeLeftRef.current = GAME_DURATION;
    scoreRef.current = 0;
    comboRef.current = 0;
    maxComboRef.current = 0;
    correctCountRef.current = 0;

    setPhase('loading');
    setLives(MAX_LIVES);
    setTimeLeft(GAME_DURATION);
    setScore(0);
    setCombo(0);
    setXpEarned(0);
    setMissNotice('');
    setWrongFlash(false);

    try {
      const [wordsRes, recRes] = await Promise.all([
        loadGameWordsWithFallback({ gameType: 'bubble_pop', source, count: 20 }),
        getGameRecordsApi().catch(() => null)
      ]);
      if (reqId !== loadRequestIdRef.current) return;
      const items = wordsRes?.items || [];
      setUsingFallback(Boolean(wordsRes?.usedOfflineFallback));
      poolRef.current = items;
      if (recRes?.data?.bubble_pop) {
        setBestScore(recRes.data.bubble_pop.bestScore || 0);
      }

      if (items.length === 0) {
        setPhase('ended');
        return;
      }

      activeRef.current = true;
      setPhase('playing');
      spawnNextWave();
    } catch (err) {
      if (reqId !== loadRequestIdRef.current) return;
      console.warn('Không thể tải dữ liệu Bắn bong bóng:', err.message);
      setPhase('ended');
    }
  }, [source, spawnNextWave, stopAudio, clearAllTimers]);

  useEffect(() => {
    startNewGame();
    return () => {
      loadRequestIdRef.current += 1;
      activeRef.current = false;
      clearAllTimers();
      stopAudio();
    };
  }, [startNewGame, stopAudio, clearAllTimers]);

  // Đồng hồ đếm ngược 60 giây
  useEffect(() => {
    if (phase !== 'playing') return undefined;
    const interval = setInterval(() => {
      if (!activeRef.current) return;
      timeLeftRef.current -= 1;
      setTimeLeft(timeLeftRef.current);
      if (timeLeftRef.current <= 0) {
        clearInterval(interval);
        endGame();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, endGame]);

  // Vòng lặp quỹ đạo bong bóng bay lên (translateY + sin-wave X)
  useEffect(() => {
    if (phase !== 'playing') return undefined;
    let rafId = null;
    let lastTime = performance.now();

    const tick = (now) => {
      if (!activeRef.current) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      let targetEscaped = false;
      const surviving = [];

      for (const b of bubblesRef.current) {
        const nextAge = b.age + dt;
        const nextY = b.y - b.speed * dt;
        const nextX = Math.min(
          85,
          Math.max(15, b.baseX + Math.sin(nextAge * b.freq + b.phase) * b.amp)
        );

        if (nextY < -10) {
          if (b.isTarget) {
            targetEscaped = true;
          }
          continue;
        }

        surviving.push({
          ...b,
          age: nextAge,
          y: nextY,
          x: nextX
        });
      }

      if (targetEscaped) {
        const missedWord = targetRef.current?.word || '';
        livesRef.current = Math.max(0, livesRef.current - 1);
        comboRef.current = 0;
        setLives(livesRef.current);
        setCombo(0);
        setWrongFlash(true);
        setMissNotice(
          text(`Trượt mất đáp án: "${missedWord}"`, `Missed: "${missedWord}"`)
        );
        if (missTimerRef.current) clearTimeout(missTimerRef.current);
        missTimerRef.current = setTimeout(() => {
          setWrongFlash(false);
          setMissNotice('');
        }, 1200);

        if (livesRef.current <= 0) {
          endGame();
          return;
        }
        spawnNextWave(missedWord);
      } else {
        bubblesRef.current = surviving;
        setFrameBubbles(surviving);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [phase, endGame, spawnNextWave]);

  const handlePopBubble = (bubble) => {
    if (!activeRef.current || phase !== 'playing') return;

    if (bubble.isTarget) {
      spawnBurst(bubble.x, bubble.y, 'success');
      playWordAudio(bubble.audioUrl, bubble.word, `bp_${bubble.id}`);

      const nextCombo = comboRef.current + 1;
      comboRef.current = nextCombo;
      maxComboRef.current = Math.max(maxComboRef.current, nextCombo);
      correctCountRef.current += 1;
      scoreRef.current += 50 * nextCombo;

      setCombo(nextCombo);
      setScore(scoreRef.current);
      spawnNextWave(bubble.word);
    } else {
      spawnBurst(bubble.x, bubble.y, 'error');
      bubblesRef.current = bubblesRef.current.filter((b) => b.id !== bubble.id);
      setFrameBubbles(bubblesRef.current);

      livesRef.current = Math.max(0, livesRef.current - 1);
      comboRef.current = 0;
      setLives(livesRef.current);
      setCombo(0);
      setWrongFlash(true);
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
      flashTimerRef.current = setTimeout(() => setWrongFlash(false), 400);

      if (livesRef.current <= 0) {
        endGame();
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/games')}
            className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 transition cursor-pointer shrink-0"
            title={text('Quay lại Trò chơi', 'Back to Games')}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white truncate">
              {text('Bắn bong bóng', 'Bubble Pop')}
            </h1>
            {sourceTitle && (
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 truncate">
                {sourceTitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs font-extrabold flex items-center gap-1">
            <Flame className="w-3.5 h-3.5" />
            <span>x{Math.max(1, combo)}</span>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" />
            <span>{score}</span>
          </div>
        </div>
      </div>

      {usingFallback && phase === 'playing' && (
        <div className="px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs font-semibold text-amber-800 dark:text-amber-300">
          {text(
            'Đang dùng bộ từ dự phòng — hãy khởi động lại máy chủ backend để đồng bộ điểm & XP mới nhất.',
            'Using fallback word set — restart backend server to sync new scores & XP.'
          )}
        </div>
      )}
      {phase === 'loading' ? (
        <div className="h-[480px] rounded-3xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 animate-pulse" />
      ) : phase === 'playing' ? (
        <div className="space-y-3">
          {/* Thanh tiến trình thời gian */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>
                {text(
                  `Đã bắn trúng ${correctCountRef.current} từ`,
                  `Popped ${correctCountRef.current} words`
                )}
              </span>
              <span
                className={`inline-flex items-center gap-1 font-extrabold tabular-nums ${
                  timeLeft <= 10
                    ? 'text-rose-600 dark:text-rose-400 animate-pulse'
                    : timeLeft <= 20
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                <Timer className="w-3.5 h-3.5" />
                <span>{timeLeft}s</span>
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ease-linear ${
                  timeLeft <= 10
                    ? 'bg-rose-500'
                    : timeLeft <= 20
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, (timeLeft / GAME_DURATION) * 100))}%` }}
              />
            </div>
          </div>

          {/* Thanh mục tiêu phía trên */}
          <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
            <div className="space-y-0.5 min-w-0 flex-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
                {text('Bắn bong bóng khớp với nghĩa:', 'Pop the English word matching:')}
              </span>
              <p className="text-base sm:text-xl font-black text-emerald-700 dark:text-emerald-400 leading-snug break-words">
                {targetItem?.meaning || '...'}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {Array.from({ length: MAX_LIVES }).map((_, idx) => {
                const alive = idx < lives;
                return (
                  <Heart
                    key={idx}
                    className={`w-5 h-5 transition-transform ${
                      alive
                        ? 'text-rose-500 fill-rose-500 scale-100'
                        : 'text-gray-300 dark:text-gray-600 scale-90'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Khung chơi chính hình chữ nhật */}
          <div
            className={`relative h-[450px] sm:h-[500px] rounded-3xl overflow-hidden border-2 transition-colors select-none cursor-crosshair bg-gradient-to-b from-sky-100 via-cyan-50 to-sky-200 dark:from-slate-900 dark:via-cyan-950/50 dark:to-slate-950 ${
              wrongFlash
                ? 'border-rose-500 animate-shake'
                : 'border-cyan-200/90 dark:border-cyan-900/60'
            }`}
          >
            {/* Thông báo khi để sổng bong bóng mục tiêu */}
            {missNotice && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 rounded-full bg-rose-600 text-white text-xs font-bold shadow-md animate-fadeIn">
                {missNotice}
              </div>
            )}

            {/* Bong bóng bay lên */}
            {frameBubbles.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => handlePopBubble(b)}
                style={{
                  left: `${b.x}%`,
                  top: `${b.y}%`
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 max-w-[140px] sm:max-w-[176px] px-3 sm:px-4 py-2 sm:py-2.5 rounded-full bg-white/85 dark:bg-slate-800/85 backdrop-blur-xs border-2 border-cyan-400/80 dark:border-cyan-500/70 shadow-md hover:scale-110 hover:border-emerald-500 active:scale-95 transition-transform cursor-crosshair"
              >
                <span className="absolute top-1.5 left-3 w-2.5 h-1.5 rounded-full bg-white/90 -rotate-25 pointer-events-none" />
                <span className="block text-xs sm:text-sm font-black text-gray-900 dark:text-white leading-tight text-center break-words">
                  {b.word}
                </span>
              </button>
            ))}

            {/* Hiệu ứng vỡ bọt nước */}
            {popEffects.map((pop) => (
              <div
                key={pop.id}
                style={{ left: `${pop.x}%`, top: `${pop.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border-4 pointer-events-none animate-popBurst ${
                  pop.variant === 'success'
                    ? 'border-emerald-400 bg-emerald-300/30'
                    : 'border-rose-400 bg-rose-300/30'
                }`}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 sm:p-8 text-center space-y-5 shadow-sm animate-fadeIn">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {lives > 0
                ? text('Hết giờ! Phản xạ rất tốt!', 'Time up! Great reflexes!')
                : text('Hết mạng rồi!', 'Out of hearts!')}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {text(
                `Bạn đã bắn trúng ${correctCountRef.current} bong bóng từ vựng.`,
                `You popped ${correctCountRef.current} target bubbles.`
              )}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200/70 dark:border-gray-700">
              <div className="text-xl font-black text-gray-900 dark:text-white">{score}</div>
              <p className="text-[11px] text-gray-500">{text('Điểm số', 'Score')}</p>
            </div>
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200/70 dark:border-gray-700">
              <div className="text-xl font-black text-amber-600 dark:text-amber-400">
                x{Math.max(1, maxComboRef.current)}
              </div>
              <p className="text-[11px] text-gray-500">Max Combo</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800">
              <div className="text-xl font-black text-emerald-700 dark:text-emerald-400">
                {bestScore}
              </div>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                {text('Kỷ lục cá nhân', 'Personal Best')}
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
      )}
    </div>
  );
}
