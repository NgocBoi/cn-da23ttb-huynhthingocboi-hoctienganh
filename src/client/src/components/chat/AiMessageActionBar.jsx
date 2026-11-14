import React from 'react';
import { Volume2, VolumeX, Languages, Bookmark } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

/**
 * Component: AiMessageActionBar
 * Thanh thao tác nhanh ngay dưới mỗi tin nhắn của AI:
 * - [🔊 Nghe lại / Listen (TTS)]
 * - [Tốc độ: 🐢 0.75x | 1.0x | 1.2x]
 * - [🌐 Dịch nghĩa / Translate] (Chủ động bật/tắt bản dịch tiếng Việt ở cả vi & en mode)
 * - [🔖 Lưu câu / Save]
 */
export default function AiMessageActionBar({
  msgId,
  content,
  isSpeaking,
  speechRate = 1.0,
  onSpeak,
  onRateChange,
  isTranslated,
  onToggleTranslate,
  isSaved,
  onToggleSave
}) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';

  const rates = [
    { value: 0.75, label: '🐢 0.75x' },
    { value: 1.0, label: '1.0x' },
    { value: 1.2, label: '1.2x' }
  ];

  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-gray-500 dark:text-gray-400 pl-2 pt-1">
      {/* Nút Nghe lại (TTS) */}
      <button
        type="button"
        onClick={() => onSpeak(msgId, content, speechRate)}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl transition font-medium ${
          isSpeaking
            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold'
            : 'hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-gray-100 dark:hover:bg-gray-700/60'
        }`}
        title={isEnMode ? 'Listen pronunciation' : 'Nghe câu thoại phát âm'}
      >
        {isSpeaking ? (
          <VolumeX className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 animate-pulse" />
        ) : (
          <Volume2 className="w-3.5 h-3.5" />
        )}
        <span>
          {isSpeaking
            ? isEnMode
              ? 'Speaking...'
              : 'Đang đọc...'
            : isEnMode
            ? 'Listen'
            : 'Nghe lại'}
        </span>
      </button>

      {/* Cụm chọn tốc độ đọc (0.75x / 1.0x / 1.2x) */}
      <div className="flex items-center bg-gray-100/90 dark:bg-gray-700/60 p-0.5 rounded-xl border border-gray-200/60 dark:border-gray-600/60">
        {rates.map((r) => {
          const isActive = Math.abs(speechRate - r.value) < 0.05;
          return (
            <button
              key={r.value}
              type="button"
              onClick={() => {
                onRateChange(r.value);
                onSpeak(msgId, content, r.value);
              }}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-medium transition ${
                isActive
                  ? 'bg-white dark:bg-gray-800 text-emerald-700 dark:text-emerald-300 font-bold shadow-xs'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
              title={isEnMode ? `Speed ${r.value}x` : `Nghe ở tốc độ ${r.value}x`}
            >
              {r.label}
            </button>
          );
        })}
      </div>

      {/* Nút chủ động xem bản dịch tiếng Việt - Chỉ hiển thị khi KHÔNG PHẢI English Mode */}
      {!isEnMode && (
        <button
          type="button"
          onClick={() => onToggleTranslate(msgId)}
          className={`flex items-center gap-1 px-2 py-1 rounded-xl transition ${
            isTranslated
              ? 'text-emerald-700 dark:text-emerald-300 font-semibold bg-emerald-50 dark:bg-emerald-950/60'
              : 'hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-gray-100 dark:hover:bg-gray-700/60'
          }`}
          title="Bật/tắt dịch nghĩa tiếng Việt"
        >
          <Languages className="w-3.5 h-3.5" />
          <span>{isTranslated ? 'Ẩn dịch' : 'Dịch nghĩa'}</span>
        </button>
      )}

      {/* Nút Lưu câu mẫu */}
      <button
        type="button"
        onClick={() => onToggleSave(msgId)}
        className={`flex items-center gap-1 px-2 py-1 rounded-xl transition ${
          isSaved
            ? 'text-emerald-700 dark:text-emerald-300 font-bold bg-emerald-50 dark:bg-emerald-950/60'
            : 'hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-gray-100 dark:hover:bg-gray-700/60'
        }`}
        title={isEnMode ? 'Save sentence' : 'Lưu câu vào sổ tay'}
      >
        <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-emerald-600' : ''}`} />
        <span>
          {isSaved ? (isEnMode ? 'Saved' : 'Đã lưu') : isEnMode ? 'Save' : 'Lưu câu'}
        </span>
      </button>
    </div>
  );
}
