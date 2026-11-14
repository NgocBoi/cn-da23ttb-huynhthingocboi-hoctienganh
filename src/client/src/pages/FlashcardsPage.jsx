import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Volume2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Sparkles,
  Zap,
  Award,
  Layers,
  HelpCircle,
  Edit3,
  Headphones,
  ArrowRight,
  Shuffle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  getDailyReviewApi,
  getVocabulariesApi,
  updateVocabularyStatusApi,
  deductHintXpApi
} from '../services/vocabularyService';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';

const FALLBACK_DISTRACTORS = [
  { word: 'itinerary', meaning: 'lịch trình chuyến đi' },
  { word: 'complimentary', meaning: 'miễn phí đi kèm dịch vụ' },
  { word: 'boarding pass', meaning: 'thẻ lên máy bay' },
  { word: 'sweetener', meaning: 'chất tạo ngọt, đường ăn kiêng' },
  { word: 'reservation', meaning: 'đặt chỗ / đặt phòng trước' },
  { word: 'aisle seat', meaning: 'ghế ngồi sát lối đi' }
];

const EXERCISE_MODES = [
  { id: 'smart_mix', label: 'Kết hợp 4 dạng', labelEn: 'Smart Mix (All 4)', icon: Sparkles },
  { id: 'flip', label: '1. Lật thẻ 2 mặt', labelEn: '1. Flip Cards', icon: Layers },
  { id: 'multiple_choice', label: '2. Chọn nghĩa', labelEn: '2. Multiple Choice', icon: HelpCircle },
  { id: 'cloze', label: '3. Điền từ ngữ cảnh', labelEn: '3. Context Cloze', icon: Edit3 },
  { id: 'listen', label: '4. Nghe chọn từ', labelEn: '4. Listen & Select', icon: Headphones }
];

export default function FlashcardsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, updateUser } = useAuth();
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const tts = useSpeechSynthesis({ defaultRate: 0.92 });

  const requestedLimit = Number(searchParams.get('limit')) || 10;

  const [cards, setCards] = useState([]);
  const [allVocabsPool, setAllVocabsPool] = useState([]);
  const [loading, setLoading] = useState(true);

  // Tiến trình trong phiên
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedMode, setSelectedMode] = useState('smart_mix');
  const [isFlipped, setIsFlipped] = useState(false);

  // Trạng thái trả lời bài tập tương tác
  const [selectedOption, setSelectedOption] = useState(null);
  const [clozeInput, setClozeInput] = useState('');
  const [answerFeedback, setAnswerFeedback] = useState(null); // 'correct' | 'wrong' | null
  const [isCompleted, setIsCompleted] = useState(false);

  // Quản lý các thẻ đã mở khóa xem gợi ý nhanh (bị trừ 7 điểm XP)
  const [unlockedHintCardIds, setUnlockedHintCardIds] = useState(new Set());
  const [isUnlockingHint, setIsUnlockingHint] = useState(false);

  // Thống kê kết quả phiên
  const [masteredCount, setMasteredCount] = useState(0);
  const [learningCount, setLearningCount] = useState(0);
  const [sessionXpEarned, setSessionXpEarned] = useState(0);

  const loadSessionCards = useCallback(async () => {
    setLoading(true);
    setIsCompleted(false);
    setCurrentIndex(0);
    setIsFlipped(false);
    setSelectedOption(null);
    setClozeInput('');
    setAnswerFeedback(null);
    setUnlockedHintCardIds(new Set());
    setMasteredCount(0);
    setLearningCount(0);
    setSessionXpEarned(0);

    try {
      const [dailyRes, allRes] = await Promise.all([
        getDailyReviewApi(requestedLimit),
        getVocabulariesApi()
      ]);

      const pool = allRes?.data?.vocabularies || [];
      setAllVocabsPool(pool);

      let reviewList = Array.isArray(dailyRes?.data) ? dailyRes.data : [];
      if (reviewList.length === 0 && pool.length > 0) {
        reviewList = pool.slice(0, requestedLimit);
      }

      setCards(reviewList.slice(0, requestedLimit));
    } catch (err) {
      console.warn('Không thể tải danh sách thẻ Flashcard:', err.message);
    } finally {
      setLoading(false);
    }
  }, [requestedLimit]);

  useEffect(() => {
    loadSessionCards();
    return () => tts.cancel();
  }, [loadSessionCards]);

  const currentCard = cards[currentIndex] || null;

  // Xác định dạng bài tập thực tế cho thẻ hiện tại
  const activeExerciseType = useMemo(() => {
    if (selectedMode !== 'smart_mix') return selectedMode;
    const cycle = ['flip', 'multiple_choice', 'cloze', 'listen'];
    return cycle[currentIndex % cycle.length];
  }, [selectedMode, currentIndex]);

  // Tự động đọc phát âm khi vào thẻ mới ở chế độ Nghe chọn từ hoặc Lật thẻ
  useEffect(() => {
    if (!currentCard || isCompleted) return;
    setIsFlipped(false);
    setSelectedOption(null);
    setClozeInput('');
    setAnswerFeedback(null);

    if (activeExerciseType === 'listen' || activeExerciseType === 'flip') {
      const timer = setTimeout(() => {
        tts.speak({
          id: `card_${currentCard._id}`,
          text: currentCard.word,
          speakRate: 0.9
        });
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, activeExerciseType, currentCard, isCompleted]);

  // Lắng nghe phím Space để lật thẻ khi ở chế độ Flip Card
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        activeExerciseType === 'flip' &&
        e.code === 'Space' &&
        document.activeElement?.tagName !== 'INPUT'
      ) {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeExerciseType]);

  // Sinh danh sách 4 lựa chọn cho bài tập Multiple Choice & Listen
  const optionsList = useMemo(() => {
    if (!currentCard) return [];
    const others = [
      ...allVocabsPool.filter(
        (v) => v.word.toLowerCase() !== currentCard.word.toLowerCase()
      ),
      ...FALLBACK_DISTRACTORS.filter(
        (d) => d.word.toLowerCase() !== currentCard.word.toLowerCase()
      )
    ];

    // Chọn 3 đáp án nhiễu duy nhất
    const distractors = [];
    const usedWords = new Set([currentCard.word.toLowerCase()]);
    for (const item of others) {
      const w = item.word.toLowerCase();
      if (!usedWords.has(w) && distractors.length < 3) {
        usedWords.add(w);
        distractors.push({
          word: item.word,
          meaning: item.meaning
        });
      }
    }

    const combined = [
      {
        word: currentCard.word,
        meaning: currentCard.meaning,
        isCorrect: true
      },
      ...distractors.map((d) => ({ ...d, isCorrect: false }))
    ];

    // Xáo trộn vị trí ổn định theo currentIndex + word.length
    return combined.sort((a, b) =>
      (a.word.charCodeAt(0) + currentIndex) % 2 === 0 ? -1 : 1
    );
  }, [currentCard, allVocabsPool, currentIndex]);

  // Tạo câu khuyết từ (Cloze sentence) cho dạng bài tập 3
  const clozeSentence = useMemo(() => {
    if (!currentCard) return '';
    const example =
      currentCard.exampleSentence ||
      `Could you tell me more about "${currentCard.word}" in this situation?`;
    const escaped = currentCard.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'gi');
    if (regex.test(example)) {
      return example.replace(regex, '_________');
    }
    return `${example} (Từ cần điền: _________)`;
  }, [currentCard]);

  // Ghi nhận kết quả thẻ hiện tại và chuyển sang thẻ tiếp theo
  const recordAndAdvance = async (status) => {
    if (!currentCard) return;

    if (status === 'mastered') {
      setMasteredCount((prev) => prev + 1);
    } else {
      setLearningCount((prev) => prev + 1);
    }

    try {
      const res = await updateVocabularyStatusApi(currentCard._id, status);
      const earned = res?.xpAdded || 0;
      if (earned > 0) {
        setSessionXpEarned((prev) => prev + earned);
        if (updateUser && user) {
          updateUser({ xp: (user.xp || 0) + earned });
        }
      }
    } catch (err) {
      console.warn('Không thể lưu trạng thái thẻ:', err.message);
    }

    if (currentIndex + 1 < cards.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsCompleted(true);
    }
  };

  // Điều hướng lùi lại thẻ trước đó (Pre)
  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setIsFlipped(false);
      setSelectedOption(null);
      setClozeInput('');
      setAnswerFeedback(null);
    }
  };

  // Điều hướng sang thẻ tiếp theo (Next)
  const handleNext = () => {
    if (currentIndex + 1 < cards.length) {
      setCurrentIndex((prev) => prev + 1);
      setIsFlipped(false);
      setSelectedOption(null);
      setClozeInput('');
      setAnswerFeedback(null);
    } else {
      setIsCompleted(true);
    }
  };

  // Xáo trộn thứ tự các thẻ trong phiên (Shuffle)
  const handleShuffle = () => {
    setCards((prev) => {
      const shuffled = [...prev];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    });
    setCurrentIndex(0);
    setIsFlipped(false);
    setSelectedOption(null);
    setClozeInput('');
    setAnswerFeedback(null);
    setUnlockedHintCardIds(new Set());
  };

  // Mở khóa xem 3 từ gợi ý nhanh trong bài tập điền từ ngữ cảnh (bị trừ 7 điểm XP)
  const handleUnlockHint = async () => {
    if (!currentCard || unlockedHintCardIds.has(currentCard._id) || isUnlockingHint) return;

    const currentXp = user?.xp || 0;
    const confirmMessage = isEnMode
      ? `Unlocking 3 quick hint words will deduct 7 XP (Your XP: ${currentXp}). Do you want to proceed?`
      : `Mở 3 từ gợi ý nhanh sẽ bị trừ 7 điểm XP (Số điểm hiện có: ${currentXp} XP). Bạn có muốn mở gợi ý không?`;

    if (!window.confirm(confirmMessage)) {
      return;
    }

    setIsUnlockingHint(true);
    try {
      const res = await deductHintXpApi(currentCard._id);
      const remaining = res?.data?.remainingXp ?? Math.max(0, currentXp - 7);

      if (updateUser && user) {
        updateUser({ xp: remaining });
      }
      setSessionXpEarned((prev) => prev - 7);
      setUnlockedHintCardIds((prev) => new Set([...prev, currentCard._id]));
    } catch (err) {
      console.warn('Không thể gọi API trừ XP gợi ý:', err.message);
      // Fallback trừ cục bộ
      if (updateUser && user) {
        updateUser({ xp: Math.max(0, currentXp - 7) });
      }
      setSessionXpEarned((prev) => prev - 7);
      setUnlockedHintCardIds((prev) => new Set([...prev, currentCard._id]));
    } finally {
      setIsUnlockingHint(false);
    }
  };

  // Kiểm tra đáp án trắc nghiệm (Multiple Choice / Listen)
  const handleSelectOption = (opt) => {
    if (answerFeedback) return;
    setSelectedOption(opt);
    if (opt.isCorrect) {
      setAnswerFeedback('correct');
      tts.speak({
        id: `ans_${currentCard._id}`,
        text: currentCard.word,
        speakRate: 0.95
      });
    } else {
      setAnswerFeedback('wrong');
    }
  };

  // Kiểm tra đáp án Điền từ vào chỗ trống (Cloze test)
  const handleCheckCloze = (e) => {
    if (e) e.preventDefault();
    if (!clozeInput.trim() || answerFeedback) return;
    const isMatch =
      clozeInput.trim().toLowerCase() === currentCard.word.trim().toLowerCase();
    setAnswerFeedback(isMatch ? 'correct' : 'wrong');
    if (isMatch) {
      tts.speak({
        id: `cloze_${currentCard._id}`,
        text: currentCard.exampleSentence || currentCard.word,
        speakRate: 0.95
      });
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-gray-500">
          {isEnMode
            ? 'Preparing interactive Flashcard deck...'
            : 'Đang chuẩn bị bộ thẻ Flashcard tương tác...'}
        </p>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center bg-white dark:bg-gray-800 rounded-3xl border border-gray-200 dark:border-gray-700 p-8 space-y-4">
        <h2 className="text-xl font-black text-gray-900 dark:text-white">
          {isEnMode ? 'No vocabulary words to review yet' : 'Chưa có từ vựng nào để ôn tập'}
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {isEnMode
            ? 'Add new words or save words during AI speaking sessions before starting Flashcards!'
            : 'Hãy thêm từ vựng mới hoặc lưu từ trong phòng hội thoại AI trước khi bắt đầu luyện Flashcard nhé!'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/vocabularies')}
          className="px-5 py-2.5 rounded-2xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700 transition"
        >
          {isEnMode ? 'Back to Vocabulary Notebook' : 'Quay lại Sổ từ vựng'}
        </button>
      </div>
    );
  }

  // MÀN HÌNH TỔNG KẾT PHIÊN ÔN TẬP (CHỦ ĐỘNG DỪNG HOẶC TIẾP TỤC THEO PRD)
  if (isCompleted) {
    return (
      <div className="max-w-xl mx-auto py-8 animate-fadeIn">
        <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 p-7 sm:p-8 shadow-lg text-center space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mx-auto">
            <Award className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 text-xs font-black">
              <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>
                {isEnMode
                  ? `Completed ${cards.length}-word review session`
                  : `Hoàn thành phiên ôn tập ${cards.length} từ`}
              </span>
            </div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">
              {isEnMode
                ? 'Awesome! You completed your review goal'
                : 'Tuyệt vời! Bạn đã hoàn thành mục tiêu ôn tập'}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 max-w-md mx-auto">
              {isEnMode
                ? 'Our Spaced Repetition algorithm has updated the next review schedule for each word to maximize long-term retention.'
                : 'Thuật toán Spaced Repetition đã cập nhật lịch ôn tập tiếp theo cho từng từ để bạn nhớ lâu mà không bị quá tải.'}
            </p>
          </div>

          {/* Bảng thống kê phiên */}
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/60">
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {masteredCount}
              </div>
              <div className="font-bold text-gray-600 dark:text-gray-300 mt-0.5">
                {isEnMode ? 'Mastered' : 'Đã nhớ tốt'}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-800/60">
              <div className="text-2xl font-black text-amber-500">{learningCount}</div>
              <div className="font-bold text-gray-600 dark:text-gray-300 mt-0.5">
                {isEnMode ? 'Review Again' : 'Hẹn ôn lại'}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700">
              <div className="text-2xl font-black text-gray-900 dark:text-white">
                +{sessionXpEarned}
              </div>
              <div className="font-bold text-gray-600 dark:text-gray-300 mt-0.5">
                {isEnMode ? 'Bonus XP' : 'Điểm thưởng XP'}
              </div>
            </div>
          </div>

          {/* 2 nút chủ động: Dừng nghỉ hoặc Ôn phiên tiếp theo */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/vocabularies')}
              className="flex-1 py-3 px-4 rounded-2xl border border-gray-200 dark:border-gray-700 text-xs font-extrabold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-750 transition"
            >
              {isEnMode ? 'Back to Notebook (Take a break)' : 'Về Sổ từ vựng (Dừng nghỉ)'}
            </button>
            <button
              type="button"
              onClick={loadSessionCards}
              className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-extrabold shadow-md transition flex items-center justify-center space-x-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>
                {isEnMode
                  ? `Start Next Session (${requestedLimit} words)`
                  : `Ôn tiếp phiên mới (${requestedLimit} từ)`}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const progressPercent = Math.round(((currentIndex + 1) / cards.length) * 100);

  // Trích xuất loại từ (partOfSpeech) và nghĩa tiếng Việt làm sạch cho mặt sau Flashcard
  const currentPartOfSpeech =
    currentCard?.partOfSpeech ||
    currentCard?.meaning?.match(/^\(([a-zA-Z\s]+)\)/)?.[1] ||
    (currentCard?.word?.includes(' ') ? 'phrase' : 'noun');

  const currentCleanMeaning =
    currentCard?.meaning?.replace(/^\([a-zA-Z\s]+\)\s*[-•:]?\s*/, '') ||
    currentCard?.meaning ||
    '';

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn">
      {/* 1. THANH TIẾN ĐỘ, XÁO TRỘN & CHỌN DẠNG BÀI TẬP */}
      <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between gap-3 sm:gap-4 flex-wrap">
          <button
            type="button"
            onClick={() => navigate('/vocabularies')}
            className="px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750 transition flex items-center space-x-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isEnMode ? 'End Session' : 'Dừng phiên'}</span>
          </button>

          {/* Tiến độ (Đã thuộc / Tổng số từ) & Thẻ hiện tại */}
          <div className="flex-1 min-w-[200px] max-w-sm mx-auto space-y-1.5">
            <div className="flex justify-between items-center text-[11px] font-extrabold text-gray-600 dark:text-gray-300">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>
                  {isEnMode ? 'Mastered' : 'Đã thuộc'}:{' '}
                  <strong className="text-emerald-600 dark:text-emerald-400">
                    {masteredCount} / {cards.length}
                  </strong>{' '}
                  {isEnMode ? 'words' : 'từ'}
                </span>
              </span>
              <span className="text-gray-500 dark:text-gray-400">
                {isEnMode ? 'Card' : 'Thẻ'} {currentIndex + 1}/{cards.length}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Nút Xáo trộn (Shuffle) & Điểm XP */}
          <div className="flex items-center space-x-2 shrink-0">
            <button
              type="button"
              onClick={handleShuffle}
              className="px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-emerald-500 text-xs font-bold text-gray-700 dark:text-gray-200 hover:text-emerald-600 transition flex items-center space-x-1.5"
              title={isEnMode ? 'Shuffle flashcards' : 'Xáo trộn thẻ từ vựng'}
            >
              <Shuffle className="w-3.5 h-3.5 text-emerald-500" />
              <span>{isEnMode ? 'Shuffle' : 'Xáo trộn'}</span>
            </button>

            <div className="text-xs font-extrabold text-amber-600 dark:text-amber-400 flex items-center space-x-1 px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800">
              <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>+{sessionXpEarned} XP</span>
            </div>
          </div>
        </div>

        {/* Bộ chuyển đổi nhanh 4 dạng bài tập & Smart Mix */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-gray-100 dark:border-gray-700/70">
          {EXERCISE_MODES.map((m) => {
            const Icon = m.icon;
            const isSelected = selectedMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMode(m.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 whitespace-nowrap ${
                  isSelected
                    ? 'bg-gray-900 text-white dark:bg-emerald-500 dark:text-gray-950'
                    : 'bg-gray-100 dark:bg-gray-700/70 text-gray-600 dark:text-gray-300 hover:bg-gray-200/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{isEnMode ? m.labelEn : m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. NỘI DUNG BÀI TẬP THEO DẠNG ĐANG KÍCH HOẠT */}
      {activeExerciseType === 'flip' && (
        /* DẠNG 1: FLASHCARD LẬT THẺ 2 MẶT (TỪ VỰNG, PHIÊN ÂM, LOẠI TỪ - NGHĨA, VÍ DỤ, PRE/NEXT, CHƯA THUỘC/ĐÃ THUỘC) */
        <div className="space-y-4">
          <div
            onClick={() => setIsFlipped((prev) => !prev)}
            className="cursor-pointer select-none rounded-3xl bg-white dark:bg-gray-800 border-2 border-gray-200/90 dark:border-gray-700 hover:border-emerald-500/70 p-8 sm:p-12 min-h-[320px] flex flex-col items-center justify-center text-center shadow-md transition-all relative overflow-hidden"
          >
            {/* Tag góc biểu thị mặt thẻ */}
            <div className="absolute top-4 right-4 text-[10px] font-bold text-gray-400">
              {isFlipped ? (isEnMode ? 'Back face' : 'Mặt sau') : (isEnMode ? 'Front face' : 'Mặt trước')}
            </div>

            {!isFlipped ? (
              <div className="space-y-4">
                <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
                  {currentCard.word}
                </h2>

                {currentCard.phonetic && (
                  <p className="text-sm font-mono text-gray-400">{currentCard.phonetic}</p>
                )}

                <div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      tts.speak({
                        id: `flip_${currentCard._id}`,
                        text: currentCard.word,
                        speakRate: 0.9
                      });
                    }}
                    className="px-4 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-extrabold inline-flex items-center space-x-2 hover:bg-emerald-100 transition"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{isEnMode ? 'Listen' : 'Nghe phát âm'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 max-w-lg">
             

                {/* Hiển thị rõ loại từ - nghĩa của từ */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-mono font-black uppercase">
                    ({currentPartOfSpeech})
                  </span>
                  <span className="text-gray-400 font-bold">•</span>
                  <h3 className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
                    {currentCleanMeaning}
                  </h3>
                </div>

                {/* Câu ví dụ ngữ cảnh */}
                {currentCard.exampleSentence && (
                  <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200/80 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-200 italic space-y-2 text-left">
                    <p className="text-xs font-bold text-gray-500 uppercase not-italic">
                      {isEnMode ? 'Example context:' : 'Câu ví dụ ngữ cảnh:'}
                    </p>
                    <p>"{currentCard.exampleSentence}"</p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        tts.speak({
                          id: `ex_${currentCard._id}`,
                          text: currentCard.exampleSentence,
                          speakRate: 0.95
                        });
                      }}
                      className="text-xs not-italic font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center space-x-1 hover:underline"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{isEnMode ? 'Listen to example' : 'Nghe câu ví dụ'}</span>
                    </button>
                  </div>
                )}

              
              </div>
            )}
          </div>

          {/* THANH ĐIỀU HƯỚNG PRE / NEXT & ĐÁNH GIÁ CHƯA THUỘC / ĐÃ THUỘC */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {/* Nút Trước (Pre) */}
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={handlePrev}
              className="py-3 px-3 rounded-2xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-extrabold text-xs hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center justify-center space-x-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{isEnMode ? 'Pre' : 'Trước'}</span>
            </button>

            {/* Nút Chưa thuộc */}
            <button
              type="button"
              onClick={() => recordAndAdvance('learning')}
              className="py-3 px-3 rounded-2xl bg-white dark:bg-gray-800 border-2 border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 font-extrabold text-xs hover:bg-amber-50/60 transition flex items-center justify-center space-x-1.5 shadow-2xs"
            >
              <RotateCcw className="w-4 h-4 text-amber-500" />
              <span>{isEnMode ? 'Still learning' : 'Chưa thuộc'}</span>
            </button>

            {/* Nút Đã thuộc (+5 XP) */}
            <button
              type="button"
              onClick={() => recordAndAdvance('mastered')}
              className="py-3 px-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-xs shadow-md shadow-emerald-600/20 transition flex items-center justify-center space-x-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isEnMode ? 'Mastered (+5 XP)' : 'Đã thuộc (+5 XP)'}</span>
            </button>

            {/* Nút Sau (Next) */}
            <button
              type="button"
              disabled={currentIndex === cards.length - 1}
              onClick={handleNext}
              className="py-3 px-3 rounded-2xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-extrabold text-xs hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center justify-center space-x-1.5"
            >
              <span>{isEnMode ? 'Next' : 'Sau'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {activeExerciseType === 'multiple_choice' && (
        /* DẠNG 2: CHỌN NGHĨA ĐÚNG (MULTIPLE CHOICE) */
        <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              {isEnMode ? 'Select the correct meaning' : 'Chọn nghĩa đúng của từ vựng'}
            </span>
            <div className="flex items-center justify-center space-x-2.5">
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">
                {currentCard.word}
              </h2>
              <button
                type="button"
                onClick={() =>
                  tts.speak({
                    id: `mc_${currentCard._id}`,
                    text: currentCard.word,
                    speakRate: 0.9
                  })
                }
                className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
            {currentCard.phonetic && (
              <p className="text-xs font-mono text-gray-400">{currentCard.phonetic}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {optionsList.map((opt, idx) => {
              const isChosen = selectedOption?.word === opt.word;
              let btnStyle =
                'bg-gray-50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 hover:border-emerald-500';

              if (answerFeedback) {
                if (opt.isCorrect) {
                  btnStyle =
                    'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200';
                } else if (isChosen) {
                  btnStyle =
                    'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-800 dark:text-rose-200';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(answerFeedback)}
                  onClick={() => handleSelectOption(opt)}
                  className={`p-4 rounded-2xl border-2 text-left text-xs sm:text-sm font-bold transition flex items-center justify-between ${btnStyle}`}
                >
                  <span>{opt.meaning}</span>
                  {answerFeedback && opt.isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  )}
                  {answerFeedback && isChosen && !opt.isCorrect && (
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {answerFeedback && (
            <div className="pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <span
                className={`text-xs font-extrabold ${
                  answerFeedback === 'correct' ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                {answerFeedback === 'correct'
                  ? isEnMode
                    ? '🎉 Correct! You know the meaning of this word.'
                    : '🎉 Chính xác! Bạn đã nắm vững nghĩa của từ này.'
                  : isEnMode
                  ? `💡 Correct meaning: "${currentCard.meaning}"`
                  : `💡 Đáp án đúng là: "${currentCard.meaning}"`}
              </span>

              <button
                type="button"
                onClick={() =>
                  recordAndAdvance(answerFeedback === 'correct' ? 'mastered' : 'learning')
                }
                className="px-5 py-2.5 rounded-xl bg-gray-900 dark:bg-emerald-600 text-white text-xs font-extrabold flex items-center space-x-1.5"
              >
                <span>{isEnMode ? 'Continue' : 'Tiếp tục'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {activeExerciseType === 'cloze' && (
        /* DẠNG 3: ĐIỀN TỪ VÀO CHỖ TRỐNG NGỮ CẢNH (CLOZE TEST CHUẨN WIREFRAME PRD) */
        <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              {isEnMode
                ? 'Fill in the blank in context'
                : 'Điền từ thích hợp vào câu ngữ cảnh'}
            </span>
           
          </div>

          <div className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-base sm:text-lg font-semibold text-gray-900 dark:text-white leading-relaxed">
            "{clozeSentence}"
          </div>

          <form onSubmit={handleCheckCloze} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={clozeInput}
              onChange={(e) => setClozeInput(e.target.value)}
              disabled={Boolean(answerFeedback)}
              placeholder={
                isEnMode
                  ? 'Type or select the English word below...'
                  : 'Nhập từ đúng....'
              }
              className="flex-1 px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {!answerFeedback && (
              <button
                type="submit"
                className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition"
              >
                {isEnMode ? 'Check' : 'Kiểm tra'}
              </button>
            )}
          </form>

          {/* GỢI Ý NHANH: MẶC ĐỊNH KHÓA, CHỈ HIỆN KHI NGƯỜI HỌC CHỦ ĐỘNG MỞ VÀ BỊ TRỪ 7 ĐIỂM XP */}
          {!unlockedHintCardIds.has(currentCard._id) ? (
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <button
                type="button"
                disabled={Boolean(answerFeedback) || isUnlockingHint}
                onClick={handleUnlockHint}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-black shadow-sm transition flex items-center space-x-1.5 shrink-0 self-start sm:self-auto active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isEnMode ? 'Hints' : 'Gợi ý'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2 p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/60 animate-fadeIn">
              <div className="flex items-center justify-between text-xs font-bold text-gray-600 dark:text-gray-300">
                <span className="flex items-center space-x-1.5 text-emerald-700 dark:text-emerald-300 font-extrabold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isEnMode ? 'Quick hints:' : 'Gợi ý nhanh:'}</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {optionsList.slice(0, 3).map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(answerFeedback)}
                    onClick={() => setClozeInput(opt.word)}
                    className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-gray-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/60 text-gray-800 dark:text-gray-100 font-bold border border-gray-200 dark:border-gray-700 hover:border-emerald-500 transition shadow-2xs"
                  >
                    {opt.word}
                  </button>
                ))}
              </div>
            </div>
          )}

          {answerFeedback && (
            <div className="pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <div className="text-xs">
                <p
                  className={`font-extrabold ${
                    answerFeedback === 'correct' ? 'text-emerald-600' : 'text-amber-600'
                  }`}
                >
                  {answerFeedback === 'correct'
                    ? isEnMode
                      ? `🎉 Correct! The missing word is "${currentCard.word}".`
                      : `🎉 Chính xác! Từ cần điền là "${currentCard.word}".`
                    : isEnMode
                    ? `💡 The correct word in context is "${currentCard.word}".`
                    : `💡 Từ chính xác trong ngữ cảnh là "${currentCard.word}".`}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  recordAndAdvance(answerFeedback === 'correct' ? 'mastered' : 'learning')
                }
                className="px-5 py-2.5 rounded-xl bg-gray-900 dark:bg-emerald-600 text-white text-xs font-extrabold flex items-center space-x-1.5"
              >
                <span>{isEnMode ? 'Continue' : 'Tiếp tục'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {activeExerciseType === 'listen' && (
        /* DẠNG 4: NGHE VÀ CHỌN TỪ (LISTEN & SELECT) */
        <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              {isEnMode
                ? 'Listen to the pronunciation and select the correct word'
                : 'Nghe phát âm và chọn đúng từ vựng'}
            </span>

            <div>
              <button
                type="button"
                onClick={() =>
                  tts.speak({
                    id: `listen_${currentCard._id}`,
                    text: currentCard.word,
                    speakRate: 0.88
                  })
                }
                className="w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg shadow-emerald-600/25 inline-flex flex-col items-center justify-center transition active:scale-95"
              >
                <Volume2 className="w-8 h-8" />
                
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {optionsList.map((opt, idx) => {
              const isChosen = selectedOption?.word === opt.word;
              let btnStyle =
                'bg-gray-50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 hover:border-emerald-500';

              if (answerFeedback) {
                if (opt.isCorrect) {
                  btnStyle =
                    'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200';
                } else if (isChosen) {
                  btnStyle =
                    'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-800 dark:text-rose-200';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(answerFeedback)}
                  onClick={() => handleSelectOption(opt)}
                  className={`p-4 rounded-2xl border-2 text-left transition flex items-center justify-between ${btnStyle}`}
                >
                  <div>
                    <div className="font-extrabold text-sm">{opt.word}</div>
                    {(!isEnMode || Boolean(answerFeedback)) && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {opt.meaning}
                      </div>
                    )}
                  </div>
                  {answerFeedback && opt.isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {answerFeedback && (
            <div className="pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <span
                className={`text-xs font-extrabold ${
                  answerFeedback === 'correct' ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                {answerFeedback === 'correct'
                  ? isEnMode
                    ? '🎉 Great listening!'
                    : '🎉 Nghe rất chuẩn xác!'
                  : isEnMode
                  ? `💡 The spoken word was: "${currentCard.word}" (${currentCard.meaning})`
                  : `💡 Từ vừa phát âm là: "${currentCard.word}" (${currentCard.meaning})`}
              </span>

              <button
                type="button"
                onClick={() =>
                  recordAndAdvance(answerFeedback === 'correct' ? 'mastered' : 'learning')
                }
                className="px-5 py-2.5 rounded-xl bg-gray-900 dark:bg-emerald-600 text-white text-xs font-extrabold flex items-center space-x-1.5"
              >
                <span>{isEnMode ? 'Continue' : 'Tiếp tục'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
