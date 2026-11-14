import React, { useEffect, useState } from 'react';
import { Sparkles, Loader2, Bot, Mic, X, ArrowLeft } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function ConversationPreparingOverlay({ isOpen, scenario, onCancel }) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  // Đếm giây & lắng nghe phím ESC để hủy
  useEffect(() => {
    if (!isOpen) {
      setSecondsElapsed(0);
      return;
    }

    const timer = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onCancel) {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearInterval(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative w-full max-w-md bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700/80 p-7 sm:p-8 shadow-2xl text-center space-y-6">
        {/* Nút X đóng / thoát nhanh góc trên bên phải */}
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            title={isEnMode ? 'Cancel and exit (ESC)' : 'Hủy và thoát (ESC)'}
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Biểu tượng hoạt ảnh loading */}
        <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping" />
          <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary-600 to-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        </div>

        {/* Status Text */}
        <div className="space-y-1.5">
          <h3 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">
            {isEnMode ? 'Preparing your session...' : 'Đang chuẩn bị phòng hội thoại...'}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {isEnMode
              ? 'Initializing AI persona, scenario guidelines & voice engine.'
              : 'Đang thiết lập vai trò AI, mục tiêu bài học và kết nối giọng nói.'}
          </p>

          {secondsElapsed >= 5 && (
            <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold pt-1 animate-fadeIn">
              {isEnMode
                ? 'AI is taking a few moments to connect. You can wait or cancel below.'
                : 'Máy chủ AI đang phản hồi hơi lâu, bạn có thể chờ thêm hoặc bấm Hủy để thoát.'}
            </p>
          )}
        </div>

        {/* Scenario mini card */}
        {scenario && (
          <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200/70 dark:border-gray-700/70 text-left flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 flex items-center justify-center text-lg shrink-0">
              {scenario.icon || '💬'}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-extrabold text-xs text-gray-900 dark:text-white truncate">
                {scenario.title}
              </h4>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                {isEnMode ? 'AI Role:' : 'Vai trò AI:'}{' '}
                <strong className="text-gray-700 dark:text-gray-300">{scenario.aiRole || 'AI Partner'}</strong>
                {' • '}
                <span className="font-black text-emerald-600 dark:text-emerald-400">
                  {scenario.cefrLevel || 'A2'}
                </span>
              </p>
            </div>
          </div>
        )}

        {/* Nút Hủy / Thoát chủ động */}
        {onCancel && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="w-full py-2.5 px-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700/70 text-gray-700 dark:text-gray-300 text-xs font-bold transition flex items-center justify-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isEnMode ? 'Cancel and Return' : 'Hủy & Quay lại'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
