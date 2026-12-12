import React, { useMemo } from 'react';
import { Volume2, RefreshCw, X, Plus, Check } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { getScenarioJourneyContent } from '../../utils/journeyContent';

/**
 * Component: HintPopover
 * Chỉ gợi ý Từ vựng và Cấu trúc câu mẫu để người học tự ghép câu trả lời.
 */
export default function HintPopover({
  isOpen,
  loading,
  hintData,
  scenario,
  onClose,
  onRefresh,
  onSpeak,
  onSaveVocab,
  savedVocabs = new Set()
}) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);

  const scenarioContent = useMemo(() => getScenarioJourneyContent(scenario), [scenario]);

  if (!isOpen) return null;

  const keywords =
    Array.isArray(hintData?.keywords) && hintData.keywords.length > 0
      ? hintData.keywords.slice(0, 4)
      : scenarioContent.vocabularies.slice(0, 4).map((v) => ({
          phrase: v.word,
          meaning: v.meaning
        }));

  const patterns =
    Array.isArray(hintData?.patterns) && hintData.patterns.length > 0
      ? hintData.patterns.slice(0, 3)
      : scenarioContent.patterns.slice(0, 3).map((p) => ({
          structure: p.structure,
          purpose: isEnMode ? p.purposeEn || p.purpose : p.purpose
        }));

  const renderHighlightedStructure = (structure = '') => {
    const parts = String(structure).split(/(\[[^\]]+\])/g);
    return parts.map((part, idx) =>
      part.startsWith('[') && part.endsWith(']') ? (
        <span
          key={idx}
          className="mx-0.5 px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-sans font-bold text-xs"
        >
          {part}
        </span>
      ) : (
        <span key={idx}>{part}</span>
      )
    );
  };

  return (
    <div
      data-hint-popover="true"
      className="absolute bottom-full mb-3 left-0 right-0 sm:left-4 sm:right-auto sm:w-[460px] max-h-[70vh] overflow-y-auto rounded-3xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-2xl p-4 space-y-3.5 z-40 animate-fadeIn"
    >
      {/* Header tối giản */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-100 dark:border-gray-700/80">
        <h4 className="text-xs sm:text-sm font-extrabold text-gray-900 dark:text-white">
          {text('Gợi ý trả lời', 'Response Hints')}
        </h4>

        <div className="flex items-center gap-1.5 shrink-0">
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="p-1.5 rounded-full border border-gray-200 dark:border-gray-700 text-gray-500 hover:text-emerald-600 transition cursor-pointer"
              title={text('Làm mới gợi ý', 'Refresh hints')}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-emerald-500' : ''}`} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full border border-gray-200 dark:border-gray-700 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition cursor-pointer"
            title={text('Đóng', 'Close')}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-5 flex items-center justify-center space-x-2 text-xs font-semibold text-gray-500">
          <RefreshCw className="w-4 h-4 animate-spin text-emerald-500" />
          <span>{text('Đang tải gợi ý...', 'Loading hints...')}</span>
        </div>
      ) : (
        <div className="space-y-3.5">
          {/* 1. TỪ VỰNG GỢI Ý */}
          <div className="space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400 block">
              {text('Từ vựng gợi ý', 'Suggested Vocabulary')}
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {keywords.map((kw, idx) => {
                const isSaved = savedVocabs.has(kw.phrase);
                return (
                  <div
                    key={idx}
                    className="p-2.5 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200/70 dark:border-gray-700/70 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-gray-900 dark:text-white truncate">
                        {kw.phrase}
                      </p>
                      {!isEnMode && kw.meaning && (
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                          {kw.meaning}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {onSpeak && (
                        <button
                          type="button"
                          onClick={() => onSpeak(`hint_kw_${idx}`, kw.phrase)}
                          className="p-1.5 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 hover:text-emerald-600 cursor-pointer"
                          title={text('Nghe', 'Listen')}
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                      )}
                      {onSaveVocab && (
                        <button
                          type="button"
                          onClick={() =>
                            onSaveVocab({ word: kw.phrase, meaning: kw.meaning || '' })
                          }
                          className={`p-1.5 rounded-full border transition cursor-pointer ${
                            isSaved
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500 hover:text-emerald-600'
                          }`}
                          title={isSaved ? text('Đã lưu', 'Saved') : text('Lưu từ', 'Save word')}
                        >
                          {isSaved ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. CẤU TRÚC CÂU MẪU */}
          <div className="space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
              {text('Cấu trúc câu mẫu', 'Sentence Patterns')}
            </span>

            <div className="space-y-2">
              {patterns.map((p, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/50 space-y-1"
                >
                  <p className="text-xs sm:text-sm font-mono font-bold text-gray-900 dark:text-white leading-relaxed">
                    {renderHighlightedStructure(p.structure)}
                  </p>
                  {p.purpose && (
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      {p.purpose}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
