import React, { useState, useEffect } from 'react';
import {
  X,
  Volume2,
  Target,
  Users,
  BookOpen,
  Mic,
  ArrowRight,
  CheckCircle2,
  Languages
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function ScenarioPreviewModal({
  scenario,
  isOpen = true,
  onClose,
  onStartPractice,
  onStart
}) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';

  const [playingWord, setPlayingWord] = useState(null);
  const [showAlternateContext, setShowAlternateContext] = useState(false);
  const startAction = onStartPractice || onStart;

  useEffect(() => {
    setShowAlternateContext(false);
  }, [scenario?._id, scenario?.slug]);

  if (!scenario || isOpen === false) return null;

  // Xử lý hiển thị mục tiêu theo ngôn ngữ: 
  // - English mode: "Greet the barista politely"
  // - Vietnamese mode: "Chào hỏi nhân viên lịch sự"
  const formatObjective = (obj, isEn) => {
    if (!obj) return '';
    if (typeof obj === 'object') {
      return isEn ? (obj.en || obj.text || '') : (obj.vi || obj.text || obj.en || '');
    }
    if (typeof obj === 'string') {
      const match = obj.match(/^(.*?)\s*\((.*?)\)\s*$/);
      if (match) {
        const enPart = match[1].trim();
        const viPart = match[2].trim();
        return isEn ? enPart : (viPart || enPart);
      }
      return obj;
    }
    return String(obj);
  };

  // Phát âm từ vựng bằng Web Speech Synthesis
  const handlePronounce = (text, wordId) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    utterance.onstart = () => setPlayingWord(wordId);
    utterance.onend = () => setPlayingWord(null);
    utterance.onerror = () => setPlayingWord(null);
    window.speechSynthesis.speak(utterance);
  };

  // Chuẩn hóa tên danh mục theo ngôn ngữ
  const categoryLabelMap = {
    'Daily Life': isEnMode ? 'Daily Life' : 'Đời sống',
    Travel: isEnMode ? 'Travel' : 'Du lịch',
    Work: isEnMode ? 'Work' : 'Công việc'
  };

  const categoryName =
    categoryLabelMap[scenario.category] ||
    scenario.category ||
    (isEnMode ? 'Conversation' : 'Giao tiếp');

  // Màu sắc badge CEFR đồng bộ với hệ thống
  const cefrBadgeStyles = {
    A1: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    A2: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
    B1: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    B2: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    C1: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30',
    C2: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
  };

  const currentCefrStyle = cefrBadgeStyles[scenario.cefrLevel] || cefrBadgeStyles.A1;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden transform transition-all my-8 max-h-[90vh] flex flex-col">
        {/* 1. HEADER MODAL */}
        <div className="p-6 pb-4 border-b border-gray-100 dark:border-gray-700/80 flex items-start justify-between gap-4 sticky top-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md z-10">
          <div className="flex items-start space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center text-2xl shadow-inner shrink-0">
              {scenario.icon || '💬'}
            </div>
            <div>
              <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                <span
                  className={`px-2.5 py-0.5 rounded-xl text-xs font-black border ${currentCefrStyle}`}
                >
                  {scenario.cefrLevel || 'A1'}
                </span>
                <span className="px-2.5 py-0.5 rounded-xl text-xs font-bold bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                  {categoryName}
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white mt-1.5 leading-snug">
                {scenario.title}
              </h2>
              {scenario.titleVi && !isEnMode && (
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">
                  {scenario.titleVi}
                </p>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            title={isEnMode ? 'Close' : 'Đóng cửa sổ'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2. BODY MODAL (CUỘN NỘI DUNG) */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Bối cảnh tình huống hiển thị chuẩn theo ngôn ngữ (VI mode: Tiếng Việt, EN mode: Tiếng Anh) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">
                {isEnMode ? 'Scenario Context' : 'Bối cảnh giao tiếp'}
              </h4>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200/80 dark:border-gray-700 text-sm leading-relaxed">
              <p className="font-semibold text-gray-900 dark:text-gray-100">
                {isEnMode
                  ? (showAlternateContext
                      ? scenario.contextDescriptionVi || scenario.contextDescription
                      : scenario.contextDescription || scenario.contextDescriptionVi)
                  : (showAlternateContext
                      ? scenario.contextDescription || scenario.contextDescriptionVi
                      : scenario.contextDescriptionVi || scenario.contextDescription)}
              </p>
            </div>
          </div>

          {/* Phân vai đàm thoại hai bên */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-primary-50/70 dark:bg-primary-950/40 border border-primary-200/80 dark:border-primary-800/50">
              <div className="flex items-center space-x-2 text-primary-700 dark:text-primary-300 text-xs font-bold mb-1">
                <Users className="w-4 h-4" />
                <span>{isEnMode ? 'AI Partner Role' : 'Vai trò của AI'}</span>
              </div>
              <p className="font-extrabold text-sm text-gray-900 dark:text-white">
                {scenario.aiRole}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/50">
              <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-1">
                <Users className="w-4 h-4" />
                <span>{isEnMode ? 'Your Role' : 'Vai trò của bạn'}</span>
              </div>
              <p className="font-extrabold text-sm text-gray-900 dark:text-white">
                {scenario.userRole}
              </p>
            </div>
          </div>

          {/* Mục tiêu giao tiếp cần đạt */}
          {scenario.objectives && scenario.objectives.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-[11px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center space-x-1.5">
                <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{isEnMode ? 'Conversation Objectives' : 'Mục tiêu cần hoàn thành'}</span>
              </h4>
              <div className="space-y-2">
                {scenario.objectives.map((obj, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/40 border border-gray-200/70 dark:border-gray-700/70 flex items-start space-x-2.5 text-xs text-gray-800 dark:text-gray-200"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="leading-relaxed font-medium">
                      {formatObjective(obj, isEnMode)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Từ vựng & Mẫu câu trọng tâm (Không cần nút translate ở English mode) */}
          {scenario.sampleVocabularies && scenario.sampleVocabularies.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-[11px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center space-x-1.5">
                  <BookOpen className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                  <span>
                    {isEnMode ? 'Sample Vocabularies & Phrases' : 'Từ vựng & Mẫu câu gợi ý'}
                  </span>
                </h4>

               
              </div>

              <div className="space-y-2">
                {scenario.sampleVocabularies.map((item, idx) => {
                  return (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-900/40 border border-gray-200/80 dark:border-gray-700/80 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                          <span className="font-extrabold text-sm text-gray-900 dark:text-white">
                            {item.wordOrPhrase}
                          </span>
                          {item.phonetic && (
                            <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
                              {item.phonetic}
                            </span>
                          )}
                          {!isEnMode && item.meaning && (
                            <span className="text-xs text-primary-600 dark:text-primary-400 font-bold">
                              • {item.meaning}
                            </span>
                          )}
                        </div>
                        {item.exampleSentence && (
                          <p className="text-xs text-gray-600 dark:text-gray-300 italic">
                            "{item.exampleSentence}"
                          </p>
                        )}
                      </div>

                      <div className="flex items-center space-x-1.5 shrink-0">
                        <button
                          onClick={() => handlePronounce(item.wordOrPhrase, idx)}
                          className={`p-2 rounded-xl transition shrink-0 ${
                            playingWord === idx
                              ? 'bg-primary-600 text-white shadow-sm'
                              : 'bg-white dark:bg-gray-800 text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 border border-gray-200 dark:border-gray-700 shadow-xs'
                          }`}
                          title={isEnMode ? 'Listen pronunciation' : 'Nghe phát âm từ này'}
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 3. FOOTER ACTIONS */}
        <div className="p-5 border-t border-gray-100 dark:border-gray-700/80 bg-gray-50/90 dark:bg-gray-850/90 backdrop-blur-md flex items-center justify-end space-x-3 sticky bottom-0 z-10">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-gray-700 transition"
          >
            {isEnMode ? 'Close' : 'Đóng'}
          </button>
          <button
            onClick={() => startAction && startAction(scenario)}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-emerald-600 hover:from-primary-700 hover:to-emerald-700 text-white font-extrabold text-xs shadow-md shadow-primary-600/20 transition flex items-center space-x-2"
          >
            <Mic className="w-4 h-4" />
            <span>{isEnMode ? 'Start Speaking Now' : 'Bắt đầu luyện nói ngay'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
