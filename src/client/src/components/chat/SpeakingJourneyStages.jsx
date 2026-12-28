import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Mic,
  Volume2,
  ArrowRight,
  ArrowLeft,
  Square,
  Bookmark,
  Check,
  RotateCw
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { getScenarioJourneyContent, getScenarioCoverImage } from '../../utils/journeyContent';
import { ChickAvatarIcon } from './ConversationPreparingOverlay';

export { getScenarioJourneyContent };

const cleanSpeechText = (str = '') =>
  str
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_'~()?']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * ============================================================================
 * THANH TIẾN TRÌNH HỌC TỐI GIẢN: SEGMENTED PROGRESS BAR
 * Chỉ hiển thị: Tiêu đề + Bước hiện tại + Các đoạn progress bar
 * ============================================================================
 */
export function JourneyStepperBar({
  title,
  activeStage,
  onSelectStage,
  onFinishToReport,
  onBack,
  isReviewMode,
  isCompleting = false
}) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);

  const stages = [
    { id: 'vocab', label: text('Học từ vựng', 'Learn Vocabulary') },
    { id: 'patterns', label: text('Học mẫu câu', 'Sentence Patterns') },
    { id: 'guided', label: text('Hội thoại với AI', 'AI Conversation') },
    { id: 'report', label: text('Nhận phản hồi', 'Summary & Feedback') }
  ];

  // Map tương thích tên giai đoạn cũ nếu có
  const normalizedStage =
    activeStage === 'preparation'
      ? 'vocab'
      : activeStage === 'warmup'
      ? 'patterns'
      : activeStage === 'surprise'
      ? 'guided'
      : activeStage === 'completed'
      ? 'report'
      : activeStage || 'vocab';

  const activeIdx = isReviewMode
    ? 3
    : Math.max(
        0,
        stages.findIndex((s) => s.id === normalizedStage)
      );

  const currentStage = stages[activeIdx] || stages[0];

  return (
    <div className="py-2 px-3.5 bg-white dark:bg-gray-800/95 rounded-xl border border-gray-200/80 dark:border-gray-700/80 space-y-1.5">
      {/* Tiêu đề & Bước hiện tại */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="w-7 h-7 rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300 transition cursor-pointer shrink-0"
              title={text('Lưu tiến trình & Quay lại', 'Save progress & exit')}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          )}
          <span className="font-bold text-gray-900 dark:text-white truncate">
            {title || text('Học hội thoại', 'Conversation Practice')}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {normalizedStage === 'guided' && !isReviewMode && onFinishToReport && (
            <button
              type="button"
              disabled={isCompleting}
              onClick={onFinishToReport}
              className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold transition cursor-pointer"
            >
              {isCompleting
                ? text('Đang tổng kết...', 'Evaluating...')
                : text('Kết thúc', 'Finish')}
            </button>
          )}
          <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
            {text(`Bước ${activeIdx + 1}/${stages.length}: ${currentStage.label}`, `Step ${activeIdx + 1}/${stages.length}: ${currentStage.label}`)}
          </span>
        </div>
      </div>

      {/* Segmented Progress Bar (4 đoạn) */}
      <div className="grid grid-cols-4 gap-1.5" role="progressbar" aria-valuenow={activeIdx + 1} aria-valuemax={4}>
        {stages.map((st, idx) => {
          const isFilled = idx <= activeIdx;
          const isInteractive = !isReviewMode || st.id === 'report';

          return (
            <button
              key={st.id}
              type="button"
              disabled={!isInteractive}
              onClick={() => {
                if (!isInteractive) return;
                if (st.id === 'report') {
                  onFinishToReport?.();
                } else {
                  onSelectStage?.(st.id);
                }
              }}
              title={st.label}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                isFilled
                  ? idx === activeIdx
                    ? 'bg-emerald-600 dark:bg-emerald-400'
                    : 'bg-emerald-500/75 dark:bg-emerald-500/70'
                  : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
              } ${isInteractive ? 'cursor-pointer' : 'cursor-default'}`}
            />
          );
        })}
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * BƯỚC 3: HỌC TỪ VỰNG — LEARNING FLASHCARD (HỌC TỪNG TỪ MỘT)
 * Yêu cầu 8 thành phần trên thẻ:
 *  1. Hình ảnh minh họa
 *  2. Từ tiếng Anh
 *  3. Phát âm (Nghe mẫu + Luyện nói kiểm tra phát âm)
 *  4. Loại từ (Part of speech)
 *  5. Phiên âm IPA
 *  6. Nghĩa tiếng Việt
 *  7. Ví dụ tiếng Anh
 *  8. Dịch nghĩa tiếng Việt của ví dụ
 * ============================================================================
 */
export function VocabularyStageView({
  scenario,
  tts,
  stt,
  savedVocabs = new Set(),
  vocabStatusMap = {},
  initialVocabIndex = 0,
  initialViewedWords = [],
  onSaveVocab,
  onProgressChange,
  onCompleteVocabStage,
  onSkipToChat
}) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);

  const { vocabularies } = useMemo(() => getScenarioJourneyContent(scenario), [scenario]);
  const fallbackCover = useMemo(() => getScenarioCoverImage(scenario), [scenario]);

  const [currentIdx, setCurrentIdx] = useState(() =>
    Math.min(Math.max(0, initialVocabIndex || 0), Math.max(0, vocabularies.length - 1))
  );
  const [viewedWords, setViewedWords] = useState(
    () => new Set(Array.isArray(initialViewedWords) ? initialViewedWords : [])
  );
  const [practicedWords, setPracticedWords] = useState(new Set());
  const [pronounceFeedback, setPronounceFeedback] = useState(null);
  const [imgError, setImgError] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  const ttsRef = useRef(tts);
  ttsRef.current = tts;

  const currentCard = vocabularies[currentIdx] || vocabularies[0];

  // Đánh dấu đã xem thẻ hiện tại và lưu tiến trình
  useEffect(() => {
    if (!currentCard?.word) return;
    setImgError(false);
    setPronounceFeedback(null);
    setIsFlipped(false);
    stt?.cancelListening?.();
    stt?.resetTranscript?.();

    setViewedWords((prev) => {
      const next = new Set(prev);
      next.add(currentCard.word);
      onProgressChange?.({
        currentVocabIndex: currentIdx,
        viewedVocabWords: Array.from(next)
      });
      return next;
    });
  }, [currentIdx, currentCard?.word]);

  // Tự động phát âm thanh word mỗi khi chuyển sang thẻ từ vựng mới
  useEffect(() => {
    if (!currentCard?.word) return undefined;
    const wordToSpeak = currentCard.word;
    const timer = setTimeout(() => {
      ttsRef.current?.cancel?.();
      ttsRef.current?.speak?.({
        id: `flash_auto_${currentIdx}_${wordToSpeak}`,
        text: wordToSpeak,
        speakRate: 0.9
      });
    }, 180);

    return () => {
      clearTimeout(timer);
      ttsRef.current?.cancel?.();
    };
  }, [currentIdx, currentCard?.word]);

  // Đánh giá giọng đọc khi người dùng luyện phát âm từ vựng trên thẻ
  useEffect(() => {
    if (!stt?.transcript || !currentCard?.word) return;
    const spoken = cleanSpeechText(stt.transcript);
    const target = cleanSpeechText(currentCard.word);
    if (!spoken) return;

    const targetTokens = target.split(' ').filter(Boolean);
    const matched = targetTokens.filter((tk) => spoken.includes(tk));

    if (spoken === target || matched.length >= Math.max(1, Math.ceil(targetTokens.length * 0.7))) {
      stt.cancelListening?.();
      setPracticedWords((prev) => new Set([...prev, currentCard.word]));
      setPronounceFeedback({
        type: 'success',
        spoken: stt.transcript,
        message: text('Rất tốt! Hệ thống nhận diện đúng từ vừa đọc.', 'Great! Word recognized clearly.')
      });
    } else {
      setPronounceFeedback({
        type: 'retry',
        spoken: stt.transcript,
        message: text(
          `Nghe được: "${stt.transcript}". Hãy bấm nghe lại và đọc rõ từ "${currentCard.word}".`,
          `Heard: "${stt.transcript}". Listen again and repeat "${currentCard.word}".`
        )
      });
    }
  }, [stt?.transcript]);

  const handleToggleMic = () => {
    if (!stt?.isSupported) {
      setPronounceFeedback({
        type: 'retry',
        message: text(
          'Trình duyệt không hỗ trợ micro. Bạn có thể bấm nghe và nhẩm theo.',
          'Microphone is not supported in this browser. Listen and practice aloud.'
        )
      });
      return;
    }
    if (stt.isListening) {
      stt.stopListening();
    } else {
      tts?.cancel?.();
      setPronounceFeedback(null);
      stt.resetTranscript?.();
      stt.startListening();
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setIsFlipped(false);
      setCurrentIdx((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    stt?.cancelListening?.();
    if (currentIdx + 1 < vocabularies.length) {
      setIsFlipped(false);
      setCurrentIdx((prev) => prev + 1);
    } else {
      onCompleteVocabStage?.({
        viewedVocabWords: Array.from(new Set([...viewedWords, currentCard?.word].filter(Boolean))),
        practicedVocabWords: Array.from(practicedWords)
      });
    }
  };

  if (!currentCard) return null;

  const prevCard = currentIdx > 0 ? vocabularies[currentIdx - 1] : null;
  const nextCard = currentIdx + 1 < vocabularies.length ? vocabularies[currentIdx + 1] : null;

  const currentWordLower = String(currentCard.word || '').trim().toLowerCase();
  const currentVocabEntry = vocabStatusMap?.[currentWordLower] || null;
  const currentMasteryStatus = currentVocabEntry?.masteryStatus || null;
  const isSaved =
    Boolean(currentVocabEntry) ||
    savedVocabs.has(currentCard.word) ||
    savedVocabs.has(currentWordLower);
  const isPracticed = practicedWords.has(currentCard.word);

  return (
    <div className="space-y-3 animate-fadeIn">
      {/* Thanh thông tin nhỏ phía trên thẻ */}
      <div className="flex items-center justify-between gap-2 text-xs px-1 max-w-md mx-auto">
        <span className="font-bold text-gray-500 dark:text-gray-400">
          {text(`Thẻ từ vựng ${currentIdx + 1} / ${vocabularies.length}`, `Flashcard ${currentIdx + 1} / ${vocabularies.length}`)}
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onSkipToChat}
            className="text-xs font-semibold text-gray-400 hover:text-emerald-600 underline cursor-pointer"
          >
            {text('Vào thẳng hội thoại', 'Skip to chat')}
          </button>
        </div>
      </div>

      {/* LEARNING FLASHCARD 3D (MẶT TRƯỚC / MẶT SAU) + THẺ TRƯỚC/SAU LẤP LÓ 2 BÊN */}
      <div className="relative w-full max-w-3xl mx-auto py-2 flex items-center justify-center">
        {/* Thẻ trước lấp ló bên trái */}
        {prevCard && (
          <button
            type="button"
            onClick={handlePrev}
            title={text(`Quay lại: ${prevCard.word}`, `Previous: ${prevCard.word}`)}
            aria-label={text(`Thẻ trước: ${prevCard.word}`, `Previous card: ${prevCard.word}`)}
            className="hidden md:flex flex-col justify-between absolute left-2 lg:left-4 z-0 w-[300px] lg:w-[340px] h-[340px] rounded-2xl bg-white/90 dark:bg-gray-800/80 border border-slate-200/80 dark:border-gray-700/80 shadow-md overflow-hidden opacity-55 blur-[1.2px] hover:opacity-80 hover:blur-[0.3px] transition-all duration-300 cursor-pointer text-left select-none"
            style={{
              transform: 'perspective(1100px) rotateY(14deg) scale(0.86)',
              transformOrigin: 'left center'
            }}
          >
            <div className="relative h-36 w-full bg-gray-100 dark:bg-gray-900 overflow-hidden shrink-0">
              <img
                src={prevCard.imageUrl || fallbackCover}
                alt={prevCard.word}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
              {prevCard.partOfSpeech && (
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/90 dark:bg-gray-900/90 text-[10px] font-bold text-gray-700 dark:text-gray-200">
                  {prevCard.partOfSpeech}
                </span>
              )}
            </div>
            <div className="flex-1 flex flex-col items-center justify-center p-4 text-center space-y-1">
              <p className="text-xl font-extrabold text-gray-800 dark:text-gray-100 truncate max-w-full">
                {prevCard.word}
              </p>
              {prevCard.phonetic && (
                <p className="text-xs font-mono text-gray-500 dark:text-gray-400">
                  {prevCard.phonetic}
                </p>
              )}
            </div>
            <div className="px-4 py-2 border-t border-gray-100 dark:border-gray-700/60 text-center text-[11px] font-medium text-gray-400">
              ← {text('Từ trước', 'Previous')}
            </div>
          </button>
        )}

        {/* Thẻ tiếp theo lấp ló bên phải */}
        {nextCard && (
          <button
            type="button"
            onClick={handleNext}
            title={text(`Tiếp theo: ${nextCard.word}`, `Next: ${nextCard.word}`)}
            aria-label={text(`Thẻ tiếp theo: ${nextCard.word}`, `Next card: ${nextCard.word}`)}
            className="hidden md:flex flex-col justify-between absolute right-2 lg:right-4 z-0 w-[300px] lg:w-[340px] h-[340px] rounded-2xl bg-white/90 dark:bg-gray-800/80 border border-slate-200/80 dark:border-gray-700/80 shadow-md overflow-hidden opacity-55 blur-[1.2px] hover:opacity-80 hover:blur-[0.3px] transition-all duration-300 cursor-pointer text-left select-none"
            style={{
              transform: 'perspective(1100px) rotateY(-14deg) scale(0.86)',
              transformOrigin: 'right center'
            }}
          >
            <div className="relative h-36 w-full bg-gray-100 dark:bg-gray-900 overflow-hidden shrink-0">
              <img
                src={nextCard.imageUrl || fallbackCover}
                alt={nextCard.word}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
              {nextCard.partOfSpeech && (
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/90 dark:bg-gray-900/90 text-[10px] font-bold text-gray-700 dark:text-gray-200">
                  {nextCard.partOfSpeech}
                </span>
              )}
            </div>
            <div className="flex-1 flex flex-col items-center justify-center p-4 text-center space-y-1">
              <p className="text-xl font-extrabold text-gray-800 dark:text-gray-100 truncate max-w-full">
                {nextCard.word}
              </p>
              {nextCard.phonetic && (
                <p className="text-xs font-mono text-gray-500 dark:text-gray-400">
                  {nextCard.phonetic}
                </p>
              )}
            </div>
            <div className="px-4 py-2 border-t border-gray-100 dark:border-gray-700/60 text-center text-[11px] font-medium text-gray-400">
              {text('Từ tiếp theo', 'Next')} →
            </div>
          </button>
        )}

        {/* THẺ CHÍNH Ở GIỮA */}
        <div
          className="relative z-20 w-full max-w-md mx-auto cursor-pointer select-none"
          style={{ perspective: '1200px' }}
          onClick={() => setIsFlipped((prev) => !prev)}
        >
          <div
            key={currentIdx}
            className="relative grid w-full transition-transform duration-500 ease-out"
            style={{
              transformStyle: 'preserve-3d',
              transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
            }}
          >
            {/* MẶT TRƯỚC: Ảnh minh họa + Từ tiếng Anh + Phát âm + IPA */}
            <div
              className={`col-start-1 row-start-1 flex flex-col justify-between min-h-[370px] rounded-2xl bg-white dark:bg-gray-800 border border-slate-200/90 dark:border-gray-700 shadow-lg shadow-slate-900/[0.06] overflow-hidden ${
                isFlipped ? 'pointer-events-none' : ''
              }`}
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden'
              }}
            >
              {/* 1. Hình ảnh minh họa */}
              <div className="relative h-40 sm:h-44 w-full bg-gray-100 dark:bg-gray-900 overflow-hidden shrink-0">
                <img
                  src={imgError ? fallbackCover : currentCard.imageUrl}
                  alt={currentCard.word}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

                {/* Badge Loại từ + Trạng thái Sổ từ/SRS + Nút Lưu từ */}
                <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm text-[11px] font-bold text-gray-800 dark:text-gray-100 shadow-xs">
                      {currentCard.partOfSpeech}
                    </span>
                    {currentMasteryStatus === 'mastered' && (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-600/95 text-white text-[11px] font-bold shadow-xs">
                        ✓ {text('Đã thuộc', 'Mastered')}
                      </span>
                    )}
                    {currentMasteryStatus === 'learning' && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/95 text-white text-[11px] font-bold shadow-xs">
                        {text('Đang ôn', 'Learning')}
                      </span>
                    )}
                  </div>

                  {onSaveVocab && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSaveVocab({
                          word: currentCard.word,
                          phonetic: currentCard.phonetic,
                          meaning: currentCard.meaning,
                          exampleSentence: currentCard.example
                        });
                      }}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold backdrop-blur-sm transition flex items-center gap-1 shadow-xs cursor-pointer ${
                        isSaved
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white/90 dark:bg-gray-900/90 text-gray-800 dark:text-gray-100 hover:bg-white'
                      }`}
                    >
                      {isSaved ? <Check className="w-3 h-3" /> : <Bookmark className="w-3 h-3" />}
                      <span>{isSaved ? text('Đã lưu', 'Saved') : text('Lưu từ', 'Save')}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Từ tiếng Anh + Loa phát âm + Phiên âm IPA */}
              <div className="flex-1 flex flex-col items-center justify-center p-5 text-center space-y-2">
                <div className="flex items-center justify-center gap-2.5 flex-wrap">
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                    {currentCard.word}
                  </h2>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      tts?.speak({ id: `flash_v_${currentIdx}`, text: currentCard.word, speakRate: 0.9 });
                    }}
                    className="w-9 h-9 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center transition cursor-pointer"
                    title={text('Nghe phát âm', 'Listen pronunciation')}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                {currentCard.phonetic && (
                  <p className="text-sm font-mono text-gray-500 dark:text-gray-400">
                    {currentCard.phonetic}
                  </p>
                )}
              </div>

            </div>

            {/* MẶT SAU: Nghĩa tiếng Việt + Câu ví dụ + Luyện đọc Mic */}
            <div
              className={`col-start-1 row-start-1 flex flex-col justify-between min-h-[370px] rounded-2xl bg-white dark:bg-gray-800 border border-slate-200/90 dark:border-gray-700 shadow-lg shadow-slate-900/[0.06] overflow-hidden p-4 sm:p-5 ${
                !isFlipped ? 'pointer-events-none' : ''
              }`}
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)'
              }}
            >
              {/* Header gọn: Loại từ + Từ vựng + Loa + Nút Lưu từ */}
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-gray-100 dark:border-gray-700/70">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-[11px] font-bold text-gray-700 dark:text-gray-200 shrink-0">
                    {currentCard.partOfSpeech}
                  </span>
              
                </div>

                {onSaveVocab && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSaveVocab({
                        word: currentCard.word,
                        phonetic: currentCard.phonetic,
                        meaning: currentCard.meaning,
                        exampleSentence: currentCard.example
                      });
                    }}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition flex items-center gap-1 shrink-0 cursor-pointer ${
                      isSaved
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200'
                    }`}
                  >
                    {isSaved ? <Check className="w-3 h-3" /> : <Bookmark className="w-3 h-3" />}
                    <span>{isSaved ? text('Đã lưu', 'Saved') : text('Lưu từ', 'Save')}</span>
                  </button>
                )}
              </div>

              {/* Nghĩa tiếng Việt & Ví dụ */}
              <div className="flex-1 flex flex-col justify-center space-y-3 py-3">
                <div className="text-center space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                    {text('Nghĩa tiếng Việt', 'Meaning')}
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-emerald-600 dark:text-emerald-400">
                    {currentCard.meaning}
                  </p>
                </div>

                {/* Ví dụ tiếng Anh & Dịch nghĩa tiếng Việt */}
                <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200/80 dark:border-gray-700/80 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white leading-snug">
                      "{currentCard.example}"
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        tts?.speak({
                          id: `flash_ex_${currentIdx}`,
                          text: currentCard.example,
                          speakRate: 0.92
                        });
                      }}
                      className="p-1.5 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:text-emerald-600 transition shrink-0 cursor-pointer"
                      title={text('Nghe câu ví dụ', 'Listen to example')}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-snug">
                    {currentCard.exampleTranslation}
                  </p>
                </div>
              </div>

              {/* Luyện phát âm & gợi ý lật lại mặt trước */}
              <div className="pt-2.5 border-t border-gray-100 dark:border-gray-700/70 flex flex-col items-center space-y-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleMic();
                  }}
                  title={
                    stt?.isListening
                      ? text('Đang nghe... Nhấn để dừng', 'Listening... Tap to stop')
                      : isPracticed
                      ? text('Đã đọc đúng • Nhấn để đọc lại', 'Recognized • Tap to practice again')
                      : text('Luyện đọc từ này', 'Practice speaking word')
                  }
                  aria-label={
                    stt?.isListening
                      ? text('Dừng thu âm', 'Stop recording')
                      : text('Luyện đọc từ này', 'Practice speaking word')
                  }
                  className={`w-10 h-10 rounded-full transition flex items-center justify-center cursor-pointer shadow-sm ${
                    stt?.isListening
                      ? 'bg-rose-600 text-white ring-4 ring-rose-300/60 animate-pulse'
                      : isPracticed
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-900 hover:bg-black dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900'
                  }`}
                >
                  {stt?.isListening ? <Square className="w-3.5 h-3.5 fill-current" /> : <Mic className="w-4 h-4" />}
                </button>

                {pronounceFeedback && (
                  <p
                    className={`text-xs font-semibold text-center ${
                      pronounceFeedback.type === 'success'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {pronounceFeedback.message}
                  </p>
                )}

               
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Điều hướng giữa các thẻ từ vựng */}
      <div className="max-w-md mx-auto flex items-center justify-between gap-2 pt-0.5">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentIdx === 0}
          className="px-4 py-2 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-bold text-gray-700 dark:text-gray-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{text('Từ trước', 'Previous')}</span>
        </button>

        {/* Chấm nhỏ biểu thị số thẻ */}
        <div className="flex items-center gap-1.5">
          {vocabularies.map((v, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setIsFlipped(false);
                setCurrentIdx(idx);
              }}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === currentIdx
                  ? 'w-5 bg-emerald-600'
                  : viewedWords.has(v.word)
                  ? 'w-2 bg-emerald-400/70'
                  : 'w-2 bg-gray-300 dark:bg-gray-600'
              }`}
              title={v.word}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition flex items-center gap-1.5 cursor-pointer"
        >
          <span>
            {currentIdx + 1 < vocabularies.length
              ? text('Từ tiếp theo', 'Next word')
              : text('Tiếp tục', 'Continue')} 
          </span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * BƯỚC 4: HỌC MẪU CÂU GIAO TIẾP (SENTENCE PATTERNS STAGE)
 * Giúp người học hiểu:
 *  - Câu này dùng trong tình huống nào? Khi nào sử dụng?
 *  - Mục đích giao tiếp là gì?
 *  - Cấu trúc câu & có thể thay đổi thành phần nào?
 *  - Các ví dụ thay thế kèm nút Nghe cho từng câu + luyện nói theo mẫu
 * ============================================================================
 */
export function SentencePatternsStageView({
  scenario,
  tts,
  stt,
  initialPatternIndex = 0,
  initialLearnedPatterns = [],
  onProgressChange,
  onCompletePatternStage,
  onBackToVocab
}) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);

  const { patterns } = useMemo(() => getScenarioJourneyContent(scenario), [scenario]);
  const [currentIdx, setCurrentIdx] = useState(() =>
    Math.min(Math.max(0, initialPatternIndex || 0), Math.max(0, patterns.length - 1))
  );
  const [learnedSet, setLearnedSet] = useState(
    () => new Set(Array.isArray(initialLearnedPatterns) ? initialLearnedPatterns : [])
  );
  const [practiceFeedback, setPracticeFeedback] = useState(null);
  const [showApplyHint, setShowApplyHint] = useState(false);

  const currentPattern = patterns[currentIdx] || patterns[0];

  useEffect(() => {
    if (!currentPattern) return;
    const key = currentPattern.structure || currentPattern.sentence;
    setPracticeFeedback(null);
    setShowApplyHint(false);
    stt?.cancelListening?.();
    stt?.resetTranscript?.();

    setLearnedSet((prev) => {
      const next = new Set(prev);
      next.add(key);
      onProgressChange?.({
        currentPatternIndex: currentIdx,
        learnedPatterns: Array.from(next)
      });
      return next;
    });
  }, [currentIdx, currentPattern?.sentence]);

  const checkPracticeAttempt = (spokenRaw) => {
    if (!spokenRaw || !currentPattern) return;
    const spoken = cleanSpeechText(spokenRaw);
    const candidates = Array.from(
      new Set(
        [
          currentPattern.applyTarget,
          currentPattern.sentence,
          ...(currentPattern.examples || []).map((ex) => ex.en)
        ].filter(Boolean)
      )
    );

    const isMatched = candidates.some((cand) => {
      const targetWords = cleanSpeechText(cand)
        .split(' ')
        .filter((w) => w.length > 2);
      if (targetWords.length === 0) return spoken.length > 0;
      const hits = targetWords.filter((w) => spoken.includes(w));
      return hits.length >= Math.max(1, Math.ceil(targetWords.length * 0.65));
    });

    if (isMatched) {
      stt?.cancelListening?.();
      setPracticeFeedback({
        type: 'success',
        text: text(`Rất tốt! Đã ghi nhận câu: "${spokenRaw}"`, `Great! Recorded: "${spokenRaw}"`)
      });
    } else {
      setPracticeFeedback({
        type: 'retry',
        text: text(
          `Nghe được: "${spokenRaw}". Bạn hãy thử nói lại theo tình huống áp dụng nhé.`,
          `Heard: "${spokenRaw}". Try speaking to match the prompt.`
        )
      });
    }
  };

  useEffect(() => {
    if (stt?.transcript) {
      checkPracticeAttempt(stt.transcript);
    }
  }, [stt?.transcript]);

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx((prev) => prev - 1);
    } else {
      onBackToVocab?.();
    }
  };

  const handleNext = () => {
    stt?.cancelListening?.();
    if (currentIdx + 1 < patterns.length) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      const allKeys = patterns.map((p) => p.structure || p.sentence);
      onCompletePatternStage?.({
        learnedPatterns: Array.from(new Set([...learnedSet, ...allKeys]))
      });
    }
  };

  if (!currentPattern) return null;

  const hintSentence = currentPattern.applyTarget || currentPattern.sentence;
  const situationText = isEnMode
    ? currentPattern.situationEn || currentPattern.applyPromptEn || currentPattern.situation
    : currentPattern.situation || currentPattern.applyPrompt;

  return (
    <div className="space-y-3 animate-fadeIn">
      {/* Header tiến độ mẫu câu (width bằng thanh tiến độ phía trên) */}
      <div className="w-full flex items-center justify-between gap-2 text-xs px-1">
        <span className="font-bold text-gray-500 dark:text-gray-400">
          {text(`Mẫu câu ${currentIdx + 1} / ${patterns.length}`, `Pattern ${currentIdx + 1} / ${patterns.length}`)}
        </span>
        <button
          type="button"
          onClick={() =>
            onCompletePatternStage?.({
              learnedPatterns: Array.from(learnedSet)
            })
          }
          className="text-xs font-semibold text-gray-400 hover:text-emerald-600 underline cursor-pointer"
        >
          {text('Vào hội thoại với AI', 'Go to AI chat')}
        </button>
      </div>

      {/* Thẻ Học Mẫu Câu (width bằng thanh tiến độ, chia 3 phần rõ ràng) */}
      <div className="w-full rounded-2xl bg-white dark:bg-gray-800 border border-slate-200/90 dark:border-gray-700 shadow-sm p-5 sm:p-6 space-y-4">
        {/* NỘI DUNG 1: Nhân vật - Câu mẫu - Nghĩa tiếng Việt (nhạt hơn) - Nghe */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-100/80 dark:border-amber-900/40 flex items-center justify-center shrink-0">
              <ChickAvatarIcon className="w-11 h-11" />
            </div>
            <div className="space-y-1 min-w-0">
              <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 dark:text-white leading-snug">
                {currentPattern.sentence}
              </h2>
              {!isEnMode && currentPattern.translation && (
                <p className="text-xs sm:text-sm font-normal text-gray-500 dark:text-gray-400">
                  {currentPattern.translation}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              tts?.speak({
                id: `pat_main_${currentIdx}`,
                text: currentPattern.sentence,
                speakRate: 0.9
              })
            }
            className="px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold hover:bg-emerald-100 transition flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{text('Nghe', 'Listen')}</span>
          </button>
        </div>

        {/* NỘI DUNG 2: Cấu trúc câu - Giải thích - Từ thay thế */}
        <div className="pt-4 border-t border-slate-100 dark:border-gray-700/80 space-y-2.5 text-xs sm:text-sm">
          {currentPattern.structure && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-gray-900 dark:text-white">
                {text('Cấu trúc câu:', 'Structure:')}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-gray-900/80 border border-slate-200/80 dark:border-gray-700 font-mono text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300">
                {currentPattern.structure}
              </span>
            </div>
          )}

          <p className="text-gray-700 dark:text-gray-200 leading-relaxed">
            <span className="font-bold text-gray-900 dark:text-white">
              {text('Giải thích:', 'Explanation:')}{' '}
            </span>
            {isEnMode
              ? currentPattern.explanationEn || currentPattern.explanation
              : currentPattern.explanation}
          </p>

          {Array.isArray(currentPattern.replaceableWords) &&
            currentPattern.replaceableWords.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-bold text-gray-900 dark:text-white mr-0.5">
                  {text('Từ thay thế:', 'Replaceable words:')}
                </span>
                {currentPattern.replaceableWords.map((word, wIdx) => (
                  <button
                    key={wIdx}
                    type="button"
                    onClick={() =>
                      tts?.speak({
                        id: `pat_word_${currentIdx}_${wIdx}`,
                        text: word,
                        speakRate: 0.9
                      })
                    }
                    title={text('Nhấn để nghe phát âm', 'Tap to listen')}
                    className="px-2.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-300 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition cursor-pointer"
                  >
                    {word}
                  </button>
                ))}
              </div>
            )}
        </div>

        {/* NỘI DUNG 3: Tình huống + Micro luyện nói */}
        <div className="rounded-xl bg-slate-50/90 dark:bg-gray-900/50 border border-slate-200/70 dark:border-gray-700/70 p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs sm:text-sm text-gray-800 dark:text-gray-100 leading-relaxed">
              <span className="font-extrabold text-emerald-700 dark:text-emerald-400">
                {text('Tình huống:', 'Situation:')}{' '}
              </span>
              {situationText}
            </p>

            {hintSentence && (
              <button
                type="button"
                onClick={() => setShowApplyHint((prev) => !prev)}
                className="text-[11px] font-semibold text-gray-400 hover:text-emerald-600 shrink-0 cursor-pointer underline"
              >
                {showApplyHint
                  ? text('Ẩn gợi ý', 'Hide hint')
                  : text('Xem gợi ý', 'Show hint')}
              </button>
            )}
          </div>

          {showApplyHint && hintSentence && (
            <p className="text-xs text-gray-600 dark:text-gray-300">
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                {text('Gợi ý:', 'Hint:')}{' '}
              </span>
              <span className="font-bold text-gray-900 dark:text-white">
                {hintSentence}
              </span>
              <button
                type="button"
                onClick={() =>
                  tts?.speak({
                    id: `pat_hint_${currentIdx}`,
                    text: hintSentence,
                    speakRate: 0.9
                  })
                }
                className="inline-flex align-middle ml-1.5 p-1 rounded-full text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 cursor-pointer"
                title={text('Nghe câu gợi ý', 'Listen to hint')}
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </p>
          )}

          <div className="flex flex-col items-center space-y-1.5 pt-1">
            <button
              type="button"
              onClick={() => {
                if (!stt?.isSupported) {
                  setPracticeFeedback({
                    type: 'retry',
                    text: text(
                      'Trình duyệt chưa hỗ trợ thu âm giọng nói. Vui lòng thử trên Chrome hoặc Edge.',
                      'Speech recognition is not supported in this browser.'
                    )
                  });
                  return;
                }
                if (stt.isListening) {
                  stt.stopListening();
                } else {
                  tts?.cancel?.();
                  setPracticeFeedback(null);
                  stt.resetTranscript?.();
                  stt.startListening();
                }
              }}
              title={
                stt?.isListening
                  ? text('Đang ghi âm... Nhấn dừng', 'Recording... Tap to stop')
                  : text('Nhấn micro để thử nói theo tình huống', 'Tap mic to practice the situation')
              }
              aria-label={
                stt?.isListening
                  ? text('Dừng ghi âm', 'Stop recording')
                  : text('Nhấn micro để thử nói theo tình huống', 'Tap mic to practice the situation')
              }
              className={`w-10 h-10 rounded-full transition flex items-center justify-center cursor-pointer shadow-sm ${
                stt?.isListening
                  ? 'bg-rose-600 text-white ring-4 ring-rose-300/60 animate-pulse'
                  : 'bg-gray-900 hover:bg-black dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900'
              }`}
            >
              {stt?.isListening ? <Square className="w-3.5 h-3.5 fill-current" /> : <Mic className="w-4 h-4" />}
            </button>

            {practiceFeedback && (
              <p
                className={`text-xs font-semibold text-center ${
                  practiceFeedback.type === 'success'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {practiceFeedback.text}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Điều hướng mẫu câu (width bằng thanh tiến độ) */}
      <div className="w-full flex items-center justify-between gap-3 pt-0.5">
        <button
          type="button"
          onClick={handlePrev}
          className="px-4 py-2 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 transition flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{currentIdx === 0 ? text('Về Từ vựng', 'Back to Vocab') : text('Mẫu trước', 'Previous')}</span>
        </button>

        <div className="flex items-center gap-1.5">
          {patterns.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentIdx(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === currentIdx
                  ? 'w-5 bg-emerald-600'
                  : learnedSet.has(p.structure || p.sentence)
                  ? 'w-2 bg-emerald-400/70'
                  : 'w-2 bg-gray-300 dark:bg-gray-600'
              }`}
              title={p.sentence}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition flex items-center gap-1.5 cursor-pointer"
        >
          <span>
            {currentIdx + 1 < patterns.length
              ? text('Tiếp theo', 'Next')
              : text('Bắt đầu', 'Start')}
          </span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
