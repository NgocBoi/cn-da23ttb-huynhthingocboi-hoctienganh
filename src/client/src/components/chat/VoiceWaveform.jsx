import React from 'react';
import { Mic, X, Pause, Play, Send, Keyboard } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function VoiceWaveform({
  isListening,
  isPaused,
  recordSeconds = 0,
  audioWave = [14, 22, 18, 28, 20, 24, 16, 20],
  audioLevel = 0,
  transcript = '',
  interimTranscript = '',
  onCancel,
  onPause,
  onResume,
  onSend,
  onSwitchToText
}) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainingSecs).padStart(2, '0')}`;
  };

  const currentText = (transcript + (interimTranscript ? ' ' + interimTranscript : '')).trim();

  return (
    <div className="w-full bg-white dark:bg-gray-800 rounded-2xl border border-emerald-100 dark:border-emerald-950/60 shadow-lg shadow-emerald-500/5 p-4 sm:p-5 transition-all">
      <div className="min-h-[46px] flex items-center justify-center text-center px-4 py-2 mb-3 bg-gray-50/80 dark:bg-gray-900/60 rounded-xl border border-gray-100 dark:border-gray-800">
        {currentText ? (
          <p className="text-sm sm:text-base font-medium text-gray-800 dark:text-gray-100 italic">
            "{currentText}"
          </p>
        ) : (
          <p className="text-xs sm:text-sm text-gray-400 dark:text-gray-500 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            {isPaused
              ? isEnMode
                ? 'Recording paused. Click Resume to continue speaking...'
                : 'Đang tạm dừng thu âm. Bấm Tiếp tục để nói tiếp...'
              : isEnMode
              ? 'Speak your English sentence now, microphone is listening...'
              : 'Hãy nói câu tiếng Anh của bạn, micro đang lắng nghe...'}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 py-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-all"
          title={isEnMode ? 'Cancel recording' : 'Hủy bỏ ghi âm (không gửi)'}
        >
          <X className="w-4 h-4" />
          <span>{isEnMode ? 'Cancel' : 'Hủy bỏ'}</span>
        </button>

        <div className="flex-1 flex items-center justify-center gap-1.5 sm:gap-2 px-3 py-1">
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-3 w-3">
              {isListening && !isPaused && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span
                className={`relative inline-flex rounded-full h-3 w-3 ${
                  isPaused ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
              ></span>
            </span>
            <span className="text-xs font-mono font-semibold text-gray-700 dark:text-gray-300">
              {formatTime(recordSeconds)}
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 h-10 px-2">
            {audioWave.map((h, idx) => {
              const barHeight = isPaused ? 6 : Math.max(6, Math.min(38, h));
              return (
                <span
                  key={idx}
                  style={{ height: `${barHeight}px` }}
                  className={`w-1 sm:w-1.5 rounded-full transition-all duration-75 ${
                    isPaused
                      ? 'bg-gray-300 dark:bg-gray-600'
                      : idx % 2 === 0
                      ? 'bg-emerald-500'
                      : 'bg-emerald-400 dark:bg-emerald-300'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isPaused ? (
            <button
              type="button"
              onClick={onResume}
              className="flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-xl transition-all"
              title={isEnMode ? 'Resume speaking' : 'Tiếp tục nói'}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{isEnMode ? 'Resume' : 'Tiếp tục'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onPause}
              className="flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all"
              title={isEnMode ? 'Pause speaking' : 'Tạm dừng nói'}
            >
              <Pause className="w-4 h-4" />
              <span>{isEnMode ? 'Pause' : 'Tạm dừng'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onSend}
            disabled={!currentText}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl text-white shadow-md transition-all ${
              currentText
                ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/25 cursor-pointer active:scale-95'
                : 'bg-gray-300 dark:bg-gray-700 opacity-60 cursor-not-allowed'
            }`}
            title={isEnMode ? 'Send message' : 'Gửi câu thoại'}
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{isEnMode ? 'Send' : 'Gửi câu'}</span>
          </button>
        </div>
      </div>

      <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-800/80 flex items-center justify-between text-xs text-gray-400">
        <span>
          {isEnMode ? 'Press [Space] to stop/resume' : 'Nhấn [Space] để dừng/nói tiếp'}
        </span>
        <button
          type="button"
          onClick={onSwitchToText}
          className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
        >
          <Keyboard className="w-3.5 h-3.5" />
          <span>
            {isEnMode ? 'Switch to Type Mode (K)' : 'Chuyển sang Chế độ Gõ chữ (K)'}
          </span>
        </button>
      </div>
    </div>
  );
}

