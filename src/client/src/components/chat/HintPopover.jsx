import React, { useState } from 'react';
import {
  Lightbulb,
  Volume2,
  RefreshCw,
  X,
  Sparkles,
  ArrowUpRight,
  Plus,
  Check,
  Languages
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

/**
 * Component: HintPopover (Task 3.3)
 * Hiển thị gợi ý từ khóa, mẹo giao tiếp và câu trả lời mẫu theo ngữ cảnh câu hỏi AI mới nhất.
 * Ở English Mode, ẩn nghĩa/bản dịch mặc định và cung cấp nút xem bản dịch chủ động.
 */
export default function HintPopover({
  isOpen,
  loading,
  hintData,
  onClose,
  onRefresh,
  onUseSample,
  onSpeak,
  onSaveVocab,
  savedVocabs = new Set()
}) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const [showTranslations, setShowTranslations] = useState(false);

  if (!isOpen) return null;

  const keywords = hintData?.keywords || [];
  const sampleResponses = hintData?.sampleResponses || [];
  const explanation = hintData?.explanation || '';
  const shouldShowMeaning = !isEnMode || showTranslations;

  return (
    <div className="absolute bottom-full mb-3 left-0 right-0 sm:left-4 sm:right-auto sm:w-[480px] max-h-[70vh] overflow-y-auto rounded-3xl bg-white dark:bg-gray-800 border border-amber-200/90 dark:border-amber-800/60 shadow-2xl p-4 sm:p-5 space-y-4 z-40 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-gray-100 dark:border-gray-700/80">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Lightbulb className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-extrabold text-gray-900 dark:text-white">
              {isEnMode ? 'Contextual Response Hints' : 'Gợi ý phản hồi theo ngữ cảnh'}
            </h4>
            {explanation && !loading && shouldShowMeaning && (
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 leading-snug">
                {explanation}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-1.5 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-gray-50 dark:hover:bg-gray-750 transition"
            title={isEnMode ? 'Refresh AI hints' : 'Làm mới gợi ý từ AI'}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-500' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-750 transition"
            title={isEnMode ? 'Close hints (Key H)' : 'Đóng gợi ý (Phím H)'}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-6 flex items-center justify-center space-x-2.5 text-xs font-semibold text-gray-500 dark:text-gray-400">
          <RefreshCw className="w-4 h-4 animate-spin text-amber-500" />
          <span>
            {isEnMode
              ? 'AI is analyzing context to generate helpful hints...'
              : 'AI đang phân tích ngữ cảnh để tạo gợi ý phù hợp...'}
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Cột 1: Từ khóa hữu ích (Keywords) */}
          <div className="md:col-span-5 space-y-2">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isEnMode ? 'Suggested Keywords' : 'Từ khóa gợi ý'}</span>
            </div>

            <div className="space-y-2">
              {keywords.map((kw, idx) => {
                const isSaved = savedVocabs.has(kw.phrase);
                return (
                  <div
                    key={idx}
                    className="p-2.5 rounded-2xl bg-amber-50/60 dark:bg-gray-900/60 border border-amber-200/60 dark:border-gray-700 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center space-x-1.5">
                        <strong className="font-bold text-gray-900 dark:text-white truncate">
                          {kw.phrase}
                        </strong>
                        <button
                          type="button"
                          onClick={() => onSpeak && onSpeak(`hint_kw_${idx}`, kw.phrase)}
                          className="p-1 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-amber-100/80 dark:hover:bg-gray-800 transition shrink-0"
                          title={isEnMode ? 'Listen pronunciation' : 'Nghe phát âm'}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {shouldShowMeaning && kw.meaning && (
                        <p className="text-[11px] text-gray-600 dark:text-gray-400 truncate mt-0.5">
                          {kw.meaning}
                        </p>
                      )}
                    </div>

                    {onSaveVocab && (
                      <button
                        type="button"
                        onClick={() =>
                          onSaveVocab({
                            word: kw.phrase,
                            meaning: kw.meaning
                          })
                        }
                        className={`px-2 py-1 rounded-xl border text-[11px] font-bold transition flex items-center space-x-1 shrink-0 ${
                          isSaved
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-emerald-500 hover:text-emerald-600'
                        }`}
                        title={isEnMode ? 'Save to vocabulary' : 'Lưu cụm từ này vào sổ từ vựng'}
                      >
                        {isSaved ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                        <span>{isSaved ? (isEnMode ? 'Saved' : 'Đã lưu') : isEnMode ? 'Save' : 'Lưu'}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cột 2: Câu trả lời mẫu (Sample Responses) */}
          <div className="md:col-span-7 space-y-2">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {isEnMode ? 'Natural Sample Responses' : 'Câu trả lời mẫu tự nhiên'}
            </div>

            <div className="space-y-2">
              {sampleResponses.map((sample, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200/80 dark:border-gray-700 flex items-center justify-between gap-3 text-xs group hover:border-emerald-400 transition"
                >
                  <p className="text-gray-800 dark:text-gray-200 font-medium leading-relaxed">
                    "{sample}"
                  </p>

                  <div className="flex items-center space-x-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSpeak && onSpeak(`hint_sample_${idx}`, sample)}
                      className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:text-emerald-600 hover:border-emerald-400 transition"
                      title={isEnMode ? 'Listen sample (TTS)' : 'Nghe câu mẫu (TTS)'}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onUseSample && onUseSample(sample)}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center space-x-1 shadow-xs transition"
                      title={isEnMode ? 'Use this response' : 'Điền câu mẫu này vào ô trả lời'}
                    >
                      <span>{isEnMode ? 'Use' : 'Dùng câu'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
