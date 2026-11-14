import React, { useMemo, useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import TextSelectionVocabPopover from '../chat/TextSelectionVocabPopover';
import {
  ArrowRight,
  RotateCcw,
  RefreshCw,
  Volume2,
  Bookmark,
  Languages,
  Bot,
  ThumbsUp,
  Target,
  BookOpen,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  X
} from 'lucide-react';

/**
 * Component: SessionReviewView
 * Giao diện xem lại và đánh giá sau buổi luyện nói:
 * - Màn hình chính: Bản ghi hội thoại rộng rãi, thoáng mắt, tự nhiên.
 * - Phần đánh giá: Tích hợp trọn vẹn vào NÚT NỔI SPARKLES (Đánh giá) ở góc dưới bên phải màn hình.
 * - Khi nhấn nút nổi Sparkles: Mở Modal Đánh giá tổng kết gồm đúng 4 nội dung cốt lõi:
 *   1. Điểm mạnh: Những điều người học đã làm tốt trong toàn bộ cuộc hội thoại.
 *   2. Cần cải thiện: Những vấn đề người học cần chú ý, không tạo lỗi giả.
 *   3. Từ vựng cần học: Từ/cụm từ, nghĩa tiếng Việt, ví dụ sử dụng và nút lưu từ.
 *   4. Câu giao tiếp cần ghi nhớ: Câu tiếng Anh, nghĩa tiếng Việt, ngữ cảnh sử dụng, nút nghe và lưu câu.
 */
export default function SessionReviewView({
  session,
  scenario,
  messages = [],
  feedbackReport,
  tts,
  savedSentences = new Set(),
  onToggleSaveSentence,
  savedVocabs = new Set(),
  onSaveVocab,
  onReplayScenario,
  isReplaying = false
}) {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isEnMode = language === 'en';

  // Quản lý Modal Đánh giá tổng kết (mở bằng nút nổi Sparkles)
  const [isEvaluationModalOpen, setIsEvaluationModalOpen] = useState(false);
  // Tab bên trong Modal: 'strengths' | 'improvements' | 'vocabulary' | 'sentences'
  const [activeModalTab, setActiveModalTab] = useState('strengths');

  const [translatedIds, setTranslatedIds] = useState(new Set());
  const [dynamicTranslations, setDynamicTranslations] = useState({});

  const transcriptContainerRef = useRef(null);

  const text = (vi, en) => (isEnMode ? en : vi);
  const aiRoleName = scenario?.aiRole || 'AI Partner';
  const cefrBadge = session?.cefrLevel || scenario?.cefrLevel || 'A1';
  const turnsCount = messages.length;

  // Đóng modal khi bấm phím ESC
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsEvaluationModalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 1. Điểm mạnh (strengths)
  const strengths = useMemo(() => {
    const source =
      feedbackReport?.strengths?.length
        ? feedbackReport.strengths
        : session?.feedback?.strengths || [];
    return source
      .map((item) => (typeof item === 'string' ? item : item?.text || item?.note || ''))
      .filter(Boolean);
  }, [feedbackReport, session]);

  // 2. Cần cải thiện (improvements)
  const improvements = useMemo(() => {
    const source =
      feedbackReport?.improvements?.length
        ? feedbackReport.improvements
        : feedbackReport?.areasForImprovement?.length
        ? feedbackReport.areasForImprovement
        : session?.feedback?.areasForImprovement || [];
    return source
      .map((item) => (typeof item === 'string' ? item : item?.text || item?.note || ''))
      .filter(Boolean);
  }, [feedbackReport, session]);

  // 3. Từ vựng cần học (vocabulary)
  const vocabulary = useMemo(() => {
    const source =
      feedbackReport?.vocabulary?.length
        ? feedbackReport.vocabulary
        : feedbackReport?.usefulVocabularies?.length
        ? feedbackReport.usefulVocabularies
        : session?.feedback?.usefulVocabularies || [];
    return source
      .map((item) => ({
        word: item?.word || item?.wordOrPhrase || item?.term || '',
        meaning: item?.meaning || '',
        example: item?.example || item?.exampleSentence || ''
      }))
      .filter((v) => v.word);
  }, [feedbackReport, session]);

  // 4. Câu giao tiếp cần ghi nhớ (useful_sentences)
  const usefulSentences = useMemo(() => {
    const source =
      feedbackReport?.useful_sentences?.length
        ? feedbackReport.useful_sentences
        : feedbackReport?.usefulSentences?.length
        ? feedbackReport.usefulSentences
        : session?.feedback?.usefulSentences || [];
    return source
      .map((item) => ({
        english: item?.english || item?.userSentence || item?.betterSentence || '',
        vietnamese: item?.vietnamese || item?.explanation || '',
        context: item?.context || ''
      }))
      .filter((s) => s.english);
  }, [feedbackReport, session]);

  const toggleTranslate = async (msgId, msgContent) => {
    const isCurrentlyOpen = translatedIds.has(msgId);
    setTranslatedIds((prev) => {
      const next = new Set(prev);
      if (next.has(msgId)) next.delete(msgId);
      else next.add(msgId);
      return next;
    });

    if (!isCurrentlyOpen && msgContent && !dynamicTranslations[msgId]) {
      try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=${encodeURIComponent(msgContent)}`;
        const response = await fetch(url);
        const data = await response.json();
        const translatedText = Array.isArray(data?.[0])
          ? data[0].map((part) => part[0]).join('')
          : '';
        if (translatedText) {
          setDynamicTranslations((prev) => ({ ...prev, [msgId]: translatedText }));
        }
      } catch {
        setDynamicTranslations((prev) => ({
          ...prev,
          [msgId]: text('Không thể tải bản dịch lúc này.', 'Translation is unavailable right now.')
        }));
      }
    }
  };

  const handleSaveVocabItem = (item) => {
    if (!onSaveVocab) return;
    const word = item?.word;
    if (!word) return;
    onSaveVocab({
      word,
      partOfSpeech: word.includes(' ') ? 'phrase' : 'n',
      phonetic: '',
      meaning: item?.meaning || '',
      exampleSentence: item?.example || ''
    });
  };

  const handleSaveAllVocabs = () => {
    vocabulary.forEach((item) => {
      if (item.word && !savedVocabs.has(item.word)) {
        handleSaveVocabItem(item);
      }
    });
  };

  const formatCleanTime = (timeStr) => {
    if (!timeStr) return '';
    const clean = String(timeStr).trim();
    if (clean.startsWith('#')) return '';
    return clean;
  };

  return (
    <div className="min-h-screen bg-slate-50/70 dark:bg-[#070b14] text-gray-900 dark:text-gray-100 py-5 px-3 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-5">
        {/* =========================================================================
            HEADER: Gọn gàng, thông tin buổi học và nút điều hướng
           ========================================================================= */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-200 dark:border-gray-800">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span className="uppercase tracking-wider">{text('KẾT QUẢ LUYỆN NÓI', 'SPEAKING SESSION RESULT')}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white truncate">
              {scenario?.titleVi || scenario?.title || text('Buổi luyện nói', 'Speaking session')}
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {text(`Trình độ ${cefrBadge} · ${turnsCount} lượt đối thoại`, `Level ${cefrBadge} · ${turnsCount} conversation turns`)}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onReplayScenario}
              disabled={isReplaying}
              className="px-3.5 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-emerald-500 text-gray-700 dark:text-gray-200 font-bold text-xs transition flex items-center gap-1.5 disabled:opacity-60 shadow-2xs"
            >
              {isReplaying ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
              <span>{text('Luyện tập lại', 'Practice again')}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/scenarios')}
              className="px-3.5 py-2 rounded-xl bg-gray-900 hover:bg-black dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center gap-1.5 shadow-2xs"
            >
              <span>{text('Chủ đề tiếp theo', 'Next topic')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* =========================================================================
            MÀN HÌNH CHÍNH: KHUNG CHAT BẢN GHI HỘI THOẠI RỘNG RÃI, THOÁNG MẮT
           ========================================================================= */}
        <main className="rounded-3xl bg-white dark:bg-gray-850 border border-gray-200 dark:border-gray-800 shadow-sm p-4 sm:p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
                <Bot className="w-4 h-4" />
              </span>
              <h2 className="text-sm font-black uppercase tracking-wide text-gray-800 dark:text-gray-200">
                {text('Nội dung hội thoại', 'Conversation Transcript')}
              </h2>
            </div>
            <span className="text-xs text-gray-400 font-medium">
              {turnsCount} {text('câu thoại', 'messages')}
            </span>
          </div>

          <div ref={transcriptContainerRef} className="space-y-4">
            <TextSelectionVocabPopover
              containerRef={transcriptContainerRef}
              onSaveVocab={onSaveVocab}
              onSpeak={(id, content) => tts?.speak({ id, text: content, speakRate: tts?.rate || 1 })}
              savedVocabs={savedVocabs}
            />

            {messages.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-400">
                {text('Chưa có câu thoại trong phiên này.', 'No conversation messages found.')}
              </div>
            ) : (
              messages.map((msg, originalIdx) => {
                const msgId = msg.id || msg._id || `msg_${originalIdx}`;
                const isAi = msg.sender === 'ai';
                const isTranslated = translatedIds.has(msgId);
                const isSaved = savedSentences.has(msgId);
                const isSpeakingThis = tts?.isSpeaking && tts?.currentSpeakingId === msgId;
                const cleanTime = formatCleanTime(msg.time);

                // 1. CÂU CỦA AI
                if (isAi) {
                  return (
                    <div
                      key={msgId}
                      className="max-w-[90%] sm:max-w-[80%] rounded-2xl bg-slate-50 dark:bg-gray-800/60 border border-slate-200/80 dark:border-gray-750 p-3.5 sm:p-4 space-y-2.5"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold text-gray-600 dark:text-gray-300">
                        <span className="p-1 rounded-md bg-blue-50 dark:bg-blue-950/50 text-blue-600">
                          <Bot className="w-3.5 h-3.5" />
                        </span>
                        <span>{aiRoleName}</span>
                        {cleanTime && <span className="text-gray-400 font-normal">· {cleanTime}</span>}
                      </div>
                      <p className="text-sm leading-relaxed font-medium text-gray-900 dark:text-gray-100">
                        {msg.content}
                      </p>
                      {isTranslated && (
                        <p className="pt-2 border-t border-gray-200 dark:border-gray-700 text-xs italic text-gray-500 dark:text-gray-400">
                          {msg.translation || dynamicTranslations[msgId] || text('Đang tải bản dịch...', 'Loading translation...')}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-200 dark:border-gray-700 text-xs">
                        <button
                          type="button"
                          onClick={() => tts?.speak({ id: msgId, text: msg.content, speakRate: tts?.rate || 1 })}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:border-emerald-500 transition"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{isSpeakingThis ? text('Đang phát', 'Playing') : text('Nghe', 'Listen')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const rate = tts?.rate === 0.75 ? 1 : 0.75;
                            tts?.setRate?.(rate);
                            tts?.speak({ id: msgId, text: msg.content, speakRate: rate });
                          }}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200"
                        >
                          {tts?.rate === 0.75 ? '0.75x' : '1.0x'}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleTranslate(msgId, msg.content)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:border-blue-500 transition"
                        >
                          <Languages className="w-3.5 h-3.5 text-blue-500" />
                          <span>{isTranslated ? text('Ẩn dịch', 'Hide') : text('Dịch', 'Translate')}</span>
                        </button>
                      </div>
                    </div>
                  );
                }

                // 2. CÂU CỦA NGƯỜI HỌC (YOU) - TỰ NHIÊN, KHÔNG BỊ CHÈN HỘP BẮT LỖI
                return (
                  <div key={msgId} className="ml-auto max-w-[92%] sm:max-w-[85%] space-y-2">
                    <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/25 border border-indigo-100/90 dark:border-indigo-900/60 p-3.5 sm:p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                          {text('Bạn', 'You')}
                          {cleanTime && <span className="font-normal text-gray-400"> · {cleanTime}</span>}
                        </span>
                      </div>
                      <p className="text-sm font-semibold leading-relaxed text-gray-900 dark:text-gray-100">
                        {msg.content}
                      </p>
                      {isTranslated && (
                        <p className="pt-2 border-t border-indigo-100 dark:border-indigo-900 text-xs italic text-gray-500 dark:text-gray-400">
                          {msg.translation || dynamicTranslations[msgId] || text('Đang tải bản dịch...', 'Loading translation...')}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-indigo-100 dark:border-indigo-900 text-xs">
                        <button
                          type="button"
                          onClick={() => toggleTranslate(msgId, msg.content)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/80 dark:bg-gray-900 border border-indigo-100 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:border-blue-500 transition"
                        >
                          <Languages className="w-3.5 h-3.5 text-blue-500" />
                          <span>{isTranslated ? text('Ẩn', 'Hide') : text('Dịch', 'Translate')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => tts?.speak({ id: msgId, text: msg.content, speakRate: tts?.rate || 1 })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/80 dark:bg-gray-900 border border-indigo-100 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:border-emerald-500 transition"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{isSpeakingThis ? text('Đang phát', 'Playing') : text('Nghe lại', 'Listen')}</span>
                        </button>
                        {onToggleSaveSentence && (
                          <button
                            type="button"
                            onClick={() => onToggleSaveSentence(msgId)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-bold transition ${
                              isSaved
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-white/80 dark:bg-gray-900 border-indigo-100 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-emerald-500'
                            }`}
                          >
                            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                            <span>{isSaved ? text('Đã lưu', 'Saved') : text('Lưu câu', 'Save')}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </main>
      </div>

      {/* =========================================================================
          NÚT NỔI SPARKLES (ĐÁNH GIÁ) CỐ ĐỊNH Ở GÓC DƯỚI BÊN PHẢI
         ========================================================================= */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setIsEvaluationModalOpen(true)}
          className="relative group w-14 h-14 rounded-full bg-primary-600 hover:from-[#c026d3] hover:to-[#e11d48] text-white shadow-xl shadow-pink-500/40 hover:shadow-pink-500/60 ring-2 ring-pink-300/40 hover:scale-110 active:scale-95 transition-all duration-200 flex items-center justify-center cursor-pointer"
          title={text('Xem Đánh giá tổng kết', 'View Overall Evaluation')}
        >
          <Sparkles className="w-6 h-6 animate-pulse" />
          <span className="sr-only">Evaluation</span>

          {/* Badge số lượng điểm tốt / lưu ý */}
          {(strengths.length > 0 || improvements.length > 0) && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white text-pink-600 text-[10px] font-black flex items-center justify-center shadow-md">
              {strengths.length + improvements.length}
            </span>
          )}

          {/* Tooltip khi hover */}
          <span className="pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-xl bg-gray-900/90 text-white text-xs font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
            {text('Đánh giá & Tổng kết', 'Evaluation & Summary')}
          </span>
        </button>
      </div>

      {/* =========================================================================
          MODAL ĐÁNH GIÁ TỔNG KẾT: CHỨA ĐẦY ĐỦ 4 NỘI DUNG CỐT LÕI
         ========================================================================= */}
      {isEvaluationModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150">
          <div
            className="bg-white dark:bg-gray-850 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
            role="dialog"
            aria-modal="true"
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-gray-800 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-gray-900 dark:text-white">
                    {text('Đánh giá tổng kết phiên học', 'Post-Session Evaluation')}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEvaluationModalOpen(false)}
                  className="p-2 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                  aria-label="Đóng modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tab Selector bên trong Modal (4 khu vực) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-2xl bg-gray-100 dark:bg-gray-800/90 text-xs">
                {/* 1. Điểm mạnh */}
                <button
                  type="button"
                  onClick={() => setActiveModalTab('strengths')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl font-bold transition ${
                    activeModalTab === 'strengths'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-gray-600 dark:text-gray-400 hover:text-emerald-600'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5 shrink-0" />
                  <span>{text('Điểm mạnh', 'Strengths')}</span>
                  <span className="text-[10px] font-mono px-1 rounded-full bg-black/10 dark:bg-white/10">
                    {strengths.length}
                  </span>
                </button>

                {/* 2. Cần cải thiện */}
                <button
                  type="button"
                  onClick={() => setActiveModalTab('improvements')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl font-bold transition ${
                    activeModalTab === 'improvements'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'text-gray-600 dark:text-gray-400 hover:text-amber-600'
                  }`}
                >
                  <Target className="w-3.5 h-3.5 shrink-0" />
                  <span>{text('Cần cải thiện', 'Improve')}</span>
                  <span className="text-[10px] font-mono px-1 rounded-full bg-black/10 dark:bg-white/10">
                    {improvements.length}
                  </span>
                </button>

                {/* 3. Từ vựng cần học */}
                <button
                  type="button"
                  onClick={() => setActiveModalTab('vocabulary')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl font-bold transition ${
                    activeModalTab === 'vocabulary'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-gray-600 dark:text-gray-400 hover:text-blue-600'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>{text('Từ vựng', 'Vocab')}</span>
                  <span className="text-[10px] font-mono px-1 rounded-full bg-black/10 dark:bg-white/10">
                    {vocabulary.length}
                  </span>
                </button>

                {/* 4. Câu giao tiếp */}
                <button
                  type="button"
                  onClick={() => setActiveModalTab('sentences')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl font-bold transition ${
                    activeModalTab === 'sentences'
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'text-gray-600 dark:text-gray-400 hover:text-purple-600'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{text('Mẫu câu', 'Sentences')}</span>
                  <span className="text-[10px] font-mono px-1 rounded-full bg-black/10 dark:bg-white/10">
                    {usefulSentences.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Modal Body: Hiển thị nội dung tương ứng theo từng Tab */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {/* TAB 1: ĐIỂM MẠNH */}
              {activeModalTab === 'strengths' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
                    <h4 className="text-sm font-black text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                      <ThumbsUp className="w-4 h-4" />
                      <span>{text('Những gì bạn đã làm tốt', 'What you did well')}</span>
                    </h4>
                    <span className="text-xs text-gray-400 font-medium">
                      {strengths.length} {text('điểm tốt', 'points')}
                    </span>
                  </div>

                  {strengths.length ? (
                    <ul className="space-y-2.5">
                      {strengths.map((item, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-gray-700 dark:text-gray-300 p-3 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/60 font-medium"
                        >
                          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-gray-400 italic py-6 text-center">
                      {text('Chưa có nhận xét về điểm mạnh.', 'No strengths feedback available.')}
                    </p>
                  )}
                </div>
              )}

              {/* TAB 2: CẦN CẢI THIỆN */}
              {activeModalTab === 'improvements' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
                    <h4 className="text-sm font-black text-amber-700 dark:text-amber-400 flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      <span>{text('Vấn đề cần chú ý cải thiện', 'Areas to improve')}</span>
                    </h4>
                    <span className="text-xs text-gray-400 font-medium">
                      {improvements.length} {text('lưu ý', 'notes')}
                    </span>
                  </div>

                  {improvements.length ? (
                    <ul className="space-y-2.5">
                      {improvements.map((item, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-gray-700 dark:text-gray-300 p-3 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/60 font-medium"
                        >
                          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-gray-400 italic py-6 text-center">
                      {text('Không có vấn đề cần cải thiện, bạn đã hoàn thành xuất sắc!', 'No major issues, excellent job!')}
                    </p>
                  )}
                </div>
              )}

              {/* TAB 3: TỪ VỰNG CẦN HỌC */}
              {activeModalTab === 'vocabulary' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
                    <h4 className="text-sm font-black text-blue-700 dark:text-blue-400 flex items-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      <span>{text('Từ vựng hữu ích trong ngữ cảnh', 'Contextual Key Vocabulary')}</span>
                    </h4>
                    {vocabulary.length > 0 && onSaveVocab && (
                      <button
                        type="button"
                        onClick={handleSaveAllVocabs}
                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700 transition"
                      >
                        {text('+ Lưu tất cả', '+ Save all')}
                      </button>
                    )}
                  </div>

                  {vocabulary.length ? (
                    <div className="space-y-2.5">
                      {vocabulary.map((v, index) => {
                        const isSaved = savedVocabs.has(v.word);
                        return (
                          <div
                            key={index}
                            className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-800/70 border border-gray-100 dark:border-gray-700 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-extrabold text-gray-900 dark:text-white">
                                {v.word}
                              </span>
                              {onSaveVocab && (
                                <button
                                  type="button"
                                  onClick={() => handleSaveVocabItem(v)}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                                    isSaved
                                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                      : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-emerald-500'
                                  }`}
                                >
                                  <Bookmark className={`inline w-3 h-3 mr-1 ${isSaved ? 'fill-current' : ''}`} />
                                  {isSaved ? text('Đã lưu', 'Saved') : text('Lưu từ', 'Save')}
                                </button>
                              )}
                            </div>
                            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed font-medium">
                              {v.meaning}
                            </p>
                            {v.example && (
                              <div className="pt-2 border-t border-gray-200/60 dark:border-gray-700/60 flex items-start justify-between gap-2">
                                <p className="text-xs italic text-gray-500 dark:text-gray-400 leading-relaxed">
                                  "{v.example}"
                                </p>
                                <button
                                  type="button"
                                  onClick={() => tts?.speak({ id: `voc_${index}`, text: v.example, speakRate: 0.95 })}
                                  className="text-gray-400 hover:text-emerald-600 p-1 shrink-0"
                                  title={text('Nghe ví dụ', 'Listen to example')}
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 italic py-6 text-center">
                      {text('Chưa có từ vựng đề xuất.', 'No vocabulary suggestions available.')}
                    </p>
                  )}
                </div>
              )}

              {/* TAB 4: CÂU GIAO TIẾP CẦN GHI NHỚ */}
              {activeModalTab === 'sentences' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
                    <h4 className="text-sm font-black text-purple-700 dark:text-purple-400 flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      <span>{text('Mẫu câu giao tiếp đắt giá', 'Useful Communication Sentences')}</span>
                    </h4>
                    <span className="text-xs text-gray-400 font-medium">
                      {usefulSentences.length} {text('mẫu câu', 'sentences')}
                    </span>
                  </div>

                  {usefulSentences.length ? (
                    <div className="space-y-3">
                      {usefulSentences.map((s, index) => {
                        const isSaved = savedSentences.has(`sent_${index}`);
                        return (
                          <div
                            key={index}
                            className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-800/70 border border-gray-100 dark:border-gray-700 space-y-2"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <p className="text-sm font-bold text-gray-900 dark:text-white leading-relaxed">
                                "{s.english}"
                              </p>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => tts?.speak({ id: `sent_${index}`, text: s.english, speakRate: 0.95 })}
                                  className="px-2 py-1 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:text-emerald-600 transition flex items-center gap-1"
                                >
                                  <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>{text('Nghe', 'Listen')}</span>
                                </button>
                                {onToggleSaveSentence && (
                                  <button
                                    type="button"
                                    onClick={() => onToggleSaveSentence(`sent_${index}`)}
                                    className={`px-2 py-1 rounded-lg border text-xs font-bold transition flex items-center gap-1 ${
                                      isSaved
                                        ? 'bg-emerald-600 text-white border-emerald-600'
                                        : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-emerald-500'
                                    }`}
                                  >
                                    <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                                    <span>{isSaved ? text('Đã lưu', 'Saved') : text('Lưu', 'Save')}</span>
                                  </button>
                                )}
                              </div>
                            </div>

                            {s.vietnamese && (
                              <p className="text-xs text-gray-600 dark:text-gray-300 font-medium">
                                {s.vietnamese}
                              </p>
                            )}

                            {s.context && (
                              <p className="text-[11px] text-gray-400 italic">
                                * {text('Ngữ cảnh:', 'Context:')} {s.context}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 italic py-6 text-center">
                      {text('Chưa có mẫu câu đề xuất.', 'No sentence suggestions available.')}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3.5 sm:p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 flex justify-end">
              <button
                type="button"
                onClick={() => setIsEvaluationModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-black dark:bg-gray-700 dark:hover:bg-gray-600 text-white text-xs font-bold transition"
              >
                {text('Đóng', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
