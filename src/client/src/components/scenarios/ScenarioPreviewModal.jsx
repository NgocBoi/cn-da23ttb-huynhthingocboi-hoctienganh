import React, { useState, useEffect } from 'react';
import {
  X,
  Target,
  Users,
  BookOpen,
  MessageSquareText,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  Play,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { getScenarioCategoryLabel } from '../../utils/scenarioCategories';
import { getScenarioJourneyContent, getScenarioCoverImage } from '../../utils/journeyContent';
import { getScenarioProgress, getPhaseLabel } from '../../utils/learningProgressStorage';
import { getScenarioMasterVocabApi } from '../../services/vocabularyService';

export default function ScenarioPreviewModal({
  scenario,
  isOpen = true,
  savedProgress: propSavedProgress = null,
  onClose,
  onStartPractice,
  onResumePractice,
  onStart
}) {
  const { user } = useAuth();
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);

  const [masterVocabInfo, setMasterVocabInfo] = useState(null);

  useEffect(() => {
    if (!isOpen || !scenario || !user?._id) {
      setMasterVocabInfo(null);
      return undefined;
    }
    let active = true;
    const targetKey = scenario.slug || scenario._id;
    if (!targetKey) return undefined;

    getScenarioMasterVocabApi(targetKey)
      .then((res) => {
        if (active && res?.data) {
          setMasterVocabInfo(res.data);
        }
      })
      .catch(() => {
        if (active) setMasterVocabInfo(null);
      });

    return () => {
      active = false;
    };
  }, [isOpen, scenario?._id, scenario?.slug, user?._id]);

  const startAction = onStartPractice || onStart;

  if (!scenario || isOpen === false) return null;

  const { vocabularies, patterns } = getScenarioJourneyContent(scenario);
  const coverImage = getScenarioCoverImage(scenario);
  const savedProgress = propSavedProgress || getScenarioProgress(user, scenario);

  const formatObjective = (obj, isEn) => {
    if (!obj) return '';
    if (typeof obj === 'object') {
      return isEn ? obj.en || obj.text || '' : obj.vi || obj.text || obj.en || '';
    }
    if (typeof obj === 'string') {
      const match = obj.match(/^(.*?)\s*\((.*?)\)\s*$/);
      if (match) {
        const enPart = match[1].trim();
        const viPart = match[2].trim();
        return isEn ? enPart : viPart || enPart;
      }
      return obj;
    }
    return String(obj);
  };

  const categoryName = getScenarioCategoryLabel(scenario.category, isEnMode);

  const cefrBadgeStyles = {
    A1: 'bg-emerald-500 text-white',
    A2: 'bg-teal-500 text-white',
    B1: 'bg-sky-500 text-white',
    B2: 'bg-indigo-500 text-white',
    C1: 'bg-purple-500 text-white',
    C2: 'bg-rose-500 text-white'
  };

  const currentCefrStyle = cefrBadgeStyles[scenario.cefrLevel] || cefrBadgeStyles.A1;
  const description = isEnMode
    ? scenario.contextDescription || scenario.contextDescriptionVi
    : scenario.contextDescriptionVi || scenario.contextDescription;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden transform transition-all my-6 max-h-[92vh] flex flex-col">
        {/* 1. HÌNH ẢNH ĐẠI DIỆN TÌNH HUỐNG */}
        <div className="relative h-44 sm:h-52 w-full bg-gray-100 dark:bg-gray-900 shrink-0 overflow-hidden">
          <img
            src={coverImage}
            alt={scenario.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />

          {/* Nút đóng góc trên */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center backdrop-blur-sm transition cursor-pointer"
            title={text('Quay lại', 'Back')}
          >
            <X className="w-4 h-4" />
          </button>

          {/* Badge trình độ & danh mục + Tên chủ đề trên ảnh */}
          <div className="absolute bottom-4 left-5 right-5 text-white space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${currentCefrStyle}`}>
                {scenario.cefrLevel || 'A1'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/20 backdrop-blur-sm">
                {categoryName}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold leading-tight drop-shadow-sm">
              {scenario.title}
            </h2>
            {scenario.titleVi && !isEnMode && (
              <p className="text-xs text-white/85 font-medium">{scenario.titleVi}</p>
            )}
          </div>
        </div>

        {/* 2. BODY MODAL */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
          {/* Mô tả ngắn về tình huống */}
          {description && (
            <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
              {description}
            </p>
          )}

          {/* Số lượng từ vựng và mẫu câu sẽ học */}
          {(() => {
            const coreWordsList = masterVocabInfo?.coreWords || [];
            const extendedCount = masterVocabInfo?.extendedWords?.length || 0;
            const totalCore = coreWordsList.length || vocabularies.length;
            const masteredCore = coreWordsList.filter(
              (w) => w.savedDoc?.masteryStatus === 'mastered'
            ).length;
            const savedCore = coreWordsList.filter((w) => Boolean(w.savedDoc)).length;

            const statusSubText =
              masteredCore > 0
                ? text(`Đã thuộc ${masteredCore}/${totalCore} từ khóa`, `Mastered ${masteredCore}/${totalCore}`)
                : savedCore > 0
                ? text(`Đã lưu ${savedCore}/${totalCore} từ khóa`, `Saved ${savedCore}/${totalCore}`)
                : extendedCount > 0
                ? text(`+${extendedCount} từ mở rộng Oxford/NGSL`, `+${extendedCount} Oxford/NGSL words`)
                : text('Thẻ Flashcard & phát âm', 'Flashcards & pronunciation');

            return (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-base font-extrabold text-gray-900 dark:text-white leading-none">
                        {vocabularies.length} {text('Từ vựng', 'Words')}
                      </div>
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold mt-1">
                        {statusSubText}
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/70 dark:border-sky-800/50 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                      <MessageSquareText className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-base font-extrabold text-gray-900 dark:text-white leading-none">
                        {patterns.length} {text('Mẫu câu', 'Patterns')}
                      </div>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                        {text('Cấu trúc & mục đích dùng', 'Structure & usage')}
                      </p>
                    </div>
                  </div>
                </div>

                {vocabularies.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {vocabularies.map((v, vIdx) => {
                      const matchedCore = coreWordsList.find(
                        (cw) => String(cw.word || '').trim().toLowerCase() === String(v.word || '').trim().toLowerCase()
                      );
                      const mStatus = matchedCore?.savedDoc?.masteryStatus || null;
                      const isSaved = Boolean(matchedCore?.savedDoc);
                      const chipCls =
                        mStatus === 'mastered'
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                          : mStatus === 'learning'
                          ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                          : isSaved
                          ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-200 dark:border-teal-700 text-teal-700 dark:text-teal-300'
                          : 'bg-gray-50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300';
                      const dotTitle =
                        mStatus === 'mastered'
                          ? text('Đã nhớ tốt', 'Mastered')
                          : mStatus === 'learning'
                          ? text('Đang ôn', 'Learning')
                          : isSaved
                          ? text('Đã lưu trong sổ từ', 'Saved in notebook')
                          : text('Chưa lưu', 'Not saved yet');

                      return (
                        <span
                          key={`${v.word}_${vIdx}`}
                          title={dotTitle}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${chipCls}`}
                        >
                          <span>{v.word}</span>
                          {mStatus === 'mastered' && <span>✓</span>}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Phân vai */}
          {(scenario.aiRole || scenario.userRole) && (
            <div className="flex flex-wrap items-center gap-4 px-4 py-2.5 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200/70 dark:border-gray-700/70 text-xs">
              <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                <Users className="w-3.5 h-3.5 text-emerald-600" />
                <span>{text('Vai AI:', 'AI Role:')}</span>
                <strong className="text-gray-900 dark:text-white">{scenario.aiRole || 'Partner'}</strong>
              </div>
              <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                <Users className="w-3.5 h-3.5 text-emerald-600" />
                <span>{text('Vai của bạn:', 'Your Role:')}</span>
                <strong className="text-gray-900 dark:text-white">{scenario.userRole || 'Learner'}</strong>
              </div>
            </div>
          )}

          {/* Mục tiêu giao tiếp */}
          {scenario.objectives && scenario.objectives.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-emerald-600" />
                <span>{text('Mục tiêu bài học', 'Lesson Objectives')}</span>
              </h4>
              <div className="space-y-1.5">
                {scenario.objectives.map((obj, idx) => (
                  <div
                    key={idx}
                    className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/40 border border-gray-200/60 dark:border-gray-700/60 flex items-start gap-2 text-xs text-gray-800 dark:text-gray-200"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{formatObjective(obj, isEnMode)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mẹo giao tiếp tự nhiên (nếu có) */}
          {Array.isArray(scenario.communicationTips) && scenario.communicationTips.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>{text('Mẹo nói tự nhiên', 'Natural Speaking Tips')}</span>
              </h4>
              <div className="space-y-2">
                {scenario.communicationTips.map((tip, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-800/40 space-y-1 text-xs"
                  >
                    {(tip.textbook || tip.natural) && (
                      <div className="flex flex-wrap items-center gap-1.5 leading-snug">
                        {tip.textbook && (
                          <span className="line-through text-gray-400 dark:text-gray-500">
                            {tip.textbook}
                          </span>
                        )}
                        {tip.textbook && tip.natural && (
                          <span className="text-gray-400">→</span>
                        )}
                        {tip.natural && (
                          <span className="font-bold text-emerald-700 dark:text-emerald-400">
                            {tip.natural}
                          </span>
                        )}
                      </div>
                    )}
                    {(tip.noteVi || tip.noteEn) && (
                      <p className="text-[11px] text-gray-600 dark:text-gray-300 leading-relaxed">
                        {isEnMode ? tip.noteEn || tip.noteVi : tip.noteVi || tip.noteEn}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Trạng thái tiến trình đang học dở */}
          {savedProgress && (
            <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <p className="font-bold text-amber-800 dark:text-amber-300">
                  {text('Bạn có tiến trình đang học dở', 'Saved progress available')}
                </p>
                <p className="text-[11px] text-amber-700/80 dark:text-amber-400/80">
                  {text('Đang ở bước:', 'Current stage:')}{' '}
                  <strong>{getPhaseLabel(savedProgress.currentPhase, isEnMode)}</strong>
                  {savedProgress.viewedVocabWords?.length > 0 && (
                    <> · {savedProgress.viewedVocabWords.length}/{vocabularies.length} {text('từ', 'words')}</>
                  )}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 3. FOOTER: HAI HÀNH ĐỘNG CHÍNH (QUAY LẠI & BẮT ĐẦU HỌC) */}
        <div className="p-4 sm:p-5 border-t border-gray-100 dark:border-gray-700/80 bg-gray-50/90 dark:bg-gray-850/90 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 sticky bottom-0 z-10">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{text('Quay lại', 'Back')}</span>
          </button>

          <div className="flex items-center gap-2">
            {savedProgress && (
              <button
                type="button"
                onClick={() => startAction && startAction(scenario, { forceRestart: true })}
                className="px-3.5 py-2.5 rounded-full text-xs font-semibold text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white hover:bg-gray-200/50 dark:hover:bg-gray-700/50 transition flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{text('Học lại từ đầu', 'Start over')}</span>
              </button>
            )}

            {savedProgress && onResumePractice ? (
              <button
                type="button"
                onClick={() => onResumePractice(scenario, savedProgress)}
                className="px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{text('Tiếp tục học', 'Continue learning')}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startAction && startAction(scenario)}
                className="px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition flex items-center gap-1.5 cursor-pointer"
              >
                <span>{text('Bắt đầu học', 'Start learning')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
