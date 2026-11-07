import React, { useState } from 'react';
import { X, Volume2, Sparkles, Target, Users, History, Mic, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function ScenarioPreviewModal({ scenario, isOpen, onClose, onStartPractice, historyStats }) {
  const { language } = useLanguage();
  const [playingWord, setPlayingWord] = useState(null);

  if (!isOpen || !scenario) return null;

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

  const cefrColors = {
    A1: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800',
    A2: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/80 dark:text-sky-300 dark:border-sky-800',
    B1: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-800',
    B2: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-800',
    C1: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/80 dark:text-rose-300 dark:border-rose-800',
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden transform transition-all my-8 max-h-[90vh] flex flex-col">
        {/* Header Modal */}
        <div className="p-6 pb-4 border-b border-gray-100 dark:border-gray-700 flex items-start justify-between gap-4 sticky top-0 bg-white dark:bg-gray-800 z-10">
          <div className="flex items-start space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-50 to-primary-100/80 dark:from-primary-950 dark:to-gray-800 flex items-center justify-center text-2xl shadow-inner shrink-0">
              {scenario.icon || '💬'}
            </div>
            <div>
              <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${
                    cefrColors[scenario.cefrLevel] || cefrColors.A1
                  }`}
                >
                  {scenario.cefrLevel}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                  {scenario.category}
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white mt-1.5 leading-snug">
                {scenario.title}
              </h2>
              {scenario.titleVi && (
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                  {scenario.titleVi}
                </p>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-2xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Modal (Scrollable) */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Section 1: Bối cảnh tình huống */}
          <div className="space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              Bối cảnh giao tiếp
            </h4>
            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-750/70 border border-gray-100 dark:border-gray-700/80 text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
              <p className="font-medium">{scenario.contextDescription}</p>
              {scenario.contextDescriptionVi && (
                <p className="mt-2 pt-2 border-t border-gray-200/70 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400 italic">
                  💡 {scenario.contextDescriptionVi}
                </p>
              )}
            </div>
          </div>

          {/* Section 2: Vai trò hai bên */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-primary-50/50 dark:bg-primary-950/40 border border-primary-100 dark:border-primary-900/40">
              <div className="flex items-center space-x-2 text-primary-700 dark:text-primary-300 text-xs font-bold mb-1">
                <Users className="w-4 h-4" />
                <span>Vai trò AI (Đối tác giao tiếp)</span>
              </div>
              <p className="font-extrabold text-sm text-gray-900 dark:text-white">
                {scenario.aiRole}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40">
              <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-1">
                <Users className="w-4 h-4" />
                <span>Vai trò của bạn (Người học)</span>
              </div>
              <p className="font-extrabold text-sm text-gray-900 dark:text-white">
                {scenario.userRole}
              </p>
            </div>
          </div>

          {/* Section 3: Mục tiêu buổi luyện tập */}
          {scenario.objectives && scenario.objectives.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-400 dark:text-gray-500 flex items-center space-x-1.5">
                <Target className="w-4 h-4 text-primary-500" />
                <span>Mục tiêu bạn cần hoàn thành</span>
              </h4>
              <ul className="space-y-2">
                {scenario.objectives.map((obj, idx) => (
                  <li
                    key={idx}
                    className="flex items-start space-x-2.5 text-xs text-gray-700 dark:text-gray-300"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Section 4: 5 Từ vựng / Mẫu câu gợi ý */}
          {scenario.sampleVocabularies && scenario.sampleVocabularies.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-400 dark:text-gray-500 flex items-center space-x-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>5 Từ vựng & Mẫu câu trọng tâm</span>
                </h4>
                <span className="text-[11px] text-gray-400">Nhấn loa để nghe phát âm</span>
              </div>

              <div className="space-y-2">
                {scenario.sampleVocabularies.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-750 border border-gray-100 dark:border-gray-700/80 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center space-x-2 flex-wrap">
                        <span className="font-extrabold text-sm text-gray-900 dark:text-white">
                          {item.wordOrPhrase}
                        </span>
                        {item.phonetic && (
                          <span className="text-xs font-mono text-gray-400 dark:text-gray-500">
                            {item.phonetic}
                          </span>
                        )}
                        <span className="text-xs text-primary-600 dark:text-primary-400 font-medium">
                          • {item.meaning}
                        </span>
                      </div>
                      {item.exampleSentence && (
                        <p className="text-xs text-gray-600 dark:text-gray-300 italic">
                          "{item.exampleSentence}"
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => handlePronounce(item.wordOrPhrase, idx)}
                      className={`p-2 rounded-xl transition shrink-0 ${
                        playingWord === idx
                          ? 'bg-primary-600 text-white'
                          : 'bg-white dark:bg-gray-700 text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 shadow-sm'
                      }`}
                      title="Phát âm từ này"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 5: Lịch sử đã luyện tình huống này */}
          <div className="p-4 rounded-2xl bg-gray-50/70 dark:bg-gray-750/50 border border-gray-100 dark:border-gray-700 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
              <History className="w-4 h-4 text-gray-400" />
              <span>
                {historyStats?.count
                  ? `Đã luyện ${historyStats.count} lần • Điểm cao nhất: ${historyStats.maxScore || 85}/100`
                  : 'Chưa có lượt luyện tập nào. Bạn đã sẵn sàng bắt đầu cuộc trò chuyện?'}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions CTA */}
        <div className="p-6 pt-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/80 flex items-center justify-end space-x-3 sticky bottom-0">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-2xl text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-gray-700 transition"
          >
            Đóng
          </button>
          <button
            onClick={() => onStartPractice(scenario)}
            className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-primary-600 to-emerald-600 hover:from-primary-700 hover:to-emerald-700 text-white font-extrabold text-xs shadow-lg shadow-primary-600/30 transition flex items-center space-x-2"
          >
            <Mic className="w-4 h-4" />
            <span>🎙️ Bắt đầu luyện nói ngay</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

