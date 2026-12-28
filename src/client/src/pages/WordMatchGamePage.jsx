import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { ArrowLeft, Timer, Flame, Trophy, RotateCcw, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  getGameRecordsApi,
  submitGameResultApi
} from '../services/gameService';
import { loadGameWordsWithFallback } from '../utils/gameVocabLoader';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import GameExitConfirmModal from '../components/games/GameExitConfirmModal';

const GAME_DURATION = 45;

function shuffleList(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function WordMatchGamePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user, updateUser } = useAuth();
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);
  const tts = useSpeechSynthesis({ defaultRate: 0.95 });
  const { cancel: cancelSpeech, speak: speakText, rate: ttsRate } = tts;
  const activeAudioRef = useRef(null);

  const source = searchParams.get('source') || 'personal';
  const sourceTitle = location.state?.sourceTitle || '';
  const customItems = location.state?.customItems || null;

  const [phase, setPhase] = useState('loading'); // 'loading' | 'playing' | 'ended'
  const [tiles, setTiles] = useState([]);
  const [totalPairs, setTotalPairs] = useState(6);
  const [matchedPairs, setMatchedPairs] = useState([]);
  const [flashMatchedIds, setFlashMatchedIds] = useState([]);
  const [wrongTileIds, setWrongTileIds] = useState([]);
  const [selectedTile, setSelectedTile] = useState(null);
  const [isLocked, setIsLocked] = useState(false);

  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [wonGame, setWonGame] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const submittedRef = useRef(false);
  const wonPendingRef = useRef(false);
  const loadRequestIdRef = useRef(0);
  const timersRef = useRef([]);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const matchedCountRef = useRef(0);
  const timeLeftRef = useRef(GAME_DURATION);

  const clearGameTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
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

  const startNewGame = useCallback(async () => {
    const reqId = ++loadRequestIdRef.current;
    clearGameTimers();
    stopAudio();
    submittedRef.current = false;
    wonPendingRef.current = false;
    scoreRef.current = 0;
    comboRef.current = 0;
    maxComboRef.current = 0;
    matchedCountRef.current = 0;
    timeLeftRef.current = GAME_DURATION;

    setPhase('loading');
    setMatchedPairs([]);
    setFlashMatchedIds([]);
    setWrongTileIds([]);
    setSelectedTile(null);
    setIsLocked(false);
    setTimeLeft(GAME_DURATION);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setXpEarned(0);
    setWonGame(false);

    try {
      const [wordsRes, recRes] = await Promise.all([
        loadGameWordsWithFallback({ gameType: 'word_match', source, count: 6, customItems }),
        getGameRecordsApi().catch(() => null)
      ]);
      if (reqId !== loadRequestIdRef.current) return;

      const items = (wordsRes?.items || []).slice(0, 6);
      setUsingFallback(Boolean(wordsRes?.usedOfflineFallback));
      if (recRes?.data?.word_match) {
        setBestScore(recRes.data.word_match.bestScore || 0);
      }

      const rawTiles = [];
      items.forEach((item, idx) => {
        const pairId = `${item.word.toLowerCase()}_${idx}`;
        rawTiles.push({
          tileId: `en_${idx}`,
          pairId,
          side: 'en',
          label: item.word,
          word: item.word,
          audioUrl: item.audioUrl || ''
        });
        rawTiles.push({
          tileId: `vi_${idx}`,
          pairId,
          side: 'vi',
          label: item.meaning,
          word: item.word,
          audioUrl: item.audioUrl || ''
        });
      });

      setTotalPairs(items.length);
      setTiles(shuffleList(rawTiles));
      setPhase('playing');
    } catch (err) {
      if (reqId !== loadRequestIdRef.current) return;
      console.warn('Không thể tải dữ liệu Nối từ:', err.message);
      setPhase('ended');
    }
  }, [source, stopAudio, clearGameTimers]);

  useEffect(() => {
    startNewGame();
    return () => {
      loadRequestIdRef.current += 1;
      clearGameTimers();
      stopAudio();
    };
  }, [startNewGame, stopAudio, clearGameTimers]);

  const finishGame = useCallback(
    async ({ didWin, finalScore, pairsMatched }) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      clearGameTimers();
      setPhase('ended');
      setWonGame(didWin);
      setScore(finalScore);

      try {
        const res = await submitGameResultApi({
          gameType: 'word_match',
          score: finalScore,
          won: didWin,
          maxCombo: maxComboRef.current,
          correctCount: pairsMatched,
          totalCount: totalPairs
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
        console.warn('Không thể lưu kết quả Nối từ:', err.message);
      }
    },
    [totalPairs, updateUser, user, clearGameTimers]
  );

  // Đồng hồ đếm ngược 45 giây (tạm dừng khi mở xác nhận thoát)
  useEffect(() => {
    if (phase !== 'playing' || showExitConfirm) return undefined;
    const interval = setInterval(() => {
      if (wonPendingRef.current || submittedRef.current) return;
      timeLeftRef.current -= 1;
      setTimeLeft(timeLeftRef.current);
      if (timeLeftRef.current <= 0) {
        clearInterval(interval);
        finishGame({
          didWin: false,
          finalScore: scoreRef.current,
          pairsMatched: matchedCountRef.current
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, showExitConfirm, finishGame]);

  const handleTileClick = (tile) => {
    if (phase !== 'playing' || isLocked) return;
    if (matchedPairs.includes(tile.pairId) || flashMatchedIds.includes(tile.tileId)) return;

    if (!selectedTile) {
      setSelectedTile(tile);
      return;
    }

    if (selectedTile.tileId === tile.tileId) {
      setSelectedTile(null);
      return;
    }

    const first = selectedTile;
    setSelectedTile(null);

    if (first.pairId === tile.pairId && first.side !== tile.side) {
      // Khớp cặp đúng
      const nextCombo = comboRef.current + 1;
      comboRef.current = nextCombo;
      maxComboRef.current = Math.max(maxComboRef.current, nextCombo);
      const earned = 100 * nextCombo;
      scoreRef.current += earned;
      matchedCountRef.current += 1;

      setCombo(nextCombo);
      setMaxCombo(maxComboRef.current);
      setScore(scoreRef.current);
      setFlashMatchedIds((prev) => [...prev, first.tileId, tile.tileId]);

      playWordAudio(tile.audioUrl, tile.word, `wm_${tile.pairId}`);

      const currentMatchedCount = matchedCountRef.current;
      const isFinalMatch = currentMatchedCount >= totalPairs && totalPairs > 0;
      if (isFinalMatch) {
        wonPendingRef.current = true;
      }

      const matchTimer = setTimeout(() => {
        setMatchedPairs((prev) => [...prev, tile.pairId]);
        setFlashMatchedIds((prev) =>
          prev.filter((id) => id !== first.tileId && id !== tile.tileId)
        );
        if (isFinalMatch) {
          const timeBonus = Math.max(0, timeLeftRef.current) * 10;
          scoreRef.current += timeBonus;
          finishGame({
            didWin: true,
            finalScore: scoreRef.current,
            pairsMatched: currentMatchedCount
          });
        }
      }, 240);
      timersRef.current.push(matchTimer);
    } else {
      // Sai cặp -> rung lắc đỏ 0.5s và reset combo
      comboRef.current = 0;
      setCombo(0);
      setIsLocked(true);
      setWrongTileIds([first.tileId, tile.tileId]);
      const wrongTimer = setTimeout(() => {
        setWrongTileIds([]);
        setIsLocked(false);
      }, 500);
      timersRef.current.push(wrongTimer);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-12 animate-fadeIn">
      {/* Thanh thông tin trên cùng */}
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
              {text('Nối từ', 'Word Match')}
            </h1>
            {sourceTitle && (
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 truncate">
                {sourceTitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs font-extrabold flex items-center gap-1">
            <Flame className="w-3.5 h-3.5" />
            <span>Combo x{Math.max(1, combo)}</span>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" />
            <span>{score}</span>
          </div>
        </div>
      </div>

      {/* Bàn chơi 4x3 */}
      {usingFallback && phase === 'playing' && (
        <div className="px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs font-semibold text-amber-800 dark:text-amber-300">
          {text(
            'Đang dùng bộ từ dự phòng — hãy khởi động lại máy chủ backend để đồng bộ điểm & XP mới nhất.',
            'Using fallback word set — restart backend server to sync new scores & XP.'
          )}
        </div>
      )}
      {phase === 'loading' ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 animate-pulse"
            />
          ))}
        </div>
      ) : phase === 'playing' ? (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>
                {text(
                  `Đã ghép ${matchedPairs.length} / ${totalPairs} cặp`,
                  `Matched ${matchedPairs.length} / ${totalPairs} pairs`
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

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {tiles.map((tile) => {
              const isMatched = matchedPairs.includes(tile.pairId);
              const isFlashing = flashMatchedIds.includes(tile.tileId);
              const isWrong = wrongTileIds.includes(tile.tileId);
              const isSelected = selectedTile?.tileId === tile.tileId;

              let tileClass =
                tile.side === 'en'
                  ? 'bg-white dark:bg-gray-800 border-sky-200 dark:border-sky-800/70 text-gray-900 dark:text-white hover:border-sky-400'
                  : 'bg-white dark:bg-gray-800 border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-300 hover:border-emerald-400';

              if (isSelected) {
                tileClass =
                  'bg-amber-50 dark:bg-amber-950/40 border-amber-500 ring-2 ring-amber-400/50 text-gray-900 dark:text-white scale-[1.02]';
              }
              if (isFlashing) {
                tileClass =
                  'bg-emerald-500 border-emerald-600 text-white scale-105 shadow-md';
              }
              if (isWrong) {
                tileClass =
                  'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-700 dark:text-rose-300 animate-shake';
              }

              return (
                <button
                  key={tile.tileId}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handleTileClick(tile)}
                  className={`min-h-[92px] sm:min-h-[104px] p-3 rounded-2xl border-2 font-bold text-center flex flex-col items-center justify-center gap-1 transition-all duration-200 shadow-2xs select-none ${
                    isMatched
                      ? 'opacity-0 pointer-events-none scale-90'
                      : `cursor-pointer ${tileClass}`
                  }`}
                >
                  <span className="text-sm sm:text-base leading-snug line-clamp-3">
                    {tile.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* Màn hình kết thúc */
        <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 sm:p-8 text-center space-y-5 shadow-sm animate-fadeIn">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {wonGame
                ? text('Xuất sắc! Hoàn thành nối từ!', 'Awesome! All pairs matched!')
                : text('Hết giờ rồi!', 'Time is up!')}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {text(
                `Bạn đã ghép đúng ${matchedPairs.length}/${totalPairs} cặp từ.`,
                `You matched ${matchedPairs.length}/${totalPairs} pairs.`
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
                x{Math.max(1, maxCombo)}
              </div>
              <p className="text-[11px] text-gray-500">Max Combo</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800">
              <div className="text-xl font-black text-emerald-700 dark:text-emerald-400">
                {bestScore}
              </div>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                {text('Điểm cao nhất', 'Best Score')}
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

      <GameExitConfirmModal
        open={showExitConfirm}
        onCancel={() => setShowExitConfirm(false)}
        onConfirm={() => {
          clearGameTimers();
          stopAudio();
          navigate('/games');
        }}
      />
    </div>
  );
}
