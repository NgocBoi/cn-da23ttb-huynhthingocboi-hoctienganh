import React, { useEffect, useState } from 'react';
import { X, ArrowLeft } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

/**
 * Icon chú gà con dùng cho nút mở đánh giá / nhận xét
 */
export function ChickAvatarIcon({ className = 'w-8 h-8' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Mào nhỏ */}
      <path
        d="M29 12 C28 7, 34 6, 35 11 C37 8, 41 10, 38 14"
        fill="#f97316"
        stroke="#ea580c"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Thân & đầu gà con */}
      <ellipse cx="32" cy="38" rx="18" ry="17" fill="#facc15" stroke="#eab308" strokeWidth="2" />
      <circle cx="32" cy="24" r="14" fill="#fde047" stroke="#eab308" strokeWidth="2" />
      {/* Bụng sáng */}
      <ellipse cx="32" cy="41" rx="11" ry="10" fill="#fef08a" />
      {/* Cánh nhỏ hai bên */}
      <ellipse cx="14" cy="38" rx="4.5" ry="7.5" transform="rotate(-14 14 38)" fill="#facc15" stroke="#eab308" strokeWidth="1.8" />
      <ellipse cx="50" cy="38" rx="4.5" ry="7.5" transform="rotate(14 50 38)" fill="#facc15" stroke="#eab308" strokeWidth="1.8" />
      {/* Mắt */}
      <circle cx="26.5" cy="22" r="2.3" fill="#111827" />
      <circle cx="37.5" cy="22" r="2.3" fill="#111827" />
      <circle cx="25.8" cy="21.2" r="0.8" fill="#ffffff" />
      <circle cx="36.8" cy="21.2" r="0.8" fill="#ffffff" />
      {/* Má hồng */}
      <ellipse cx="22" cy="25.5" rx="2.6" ry="1.6" fill="#fb7185" opacity="0.7" />
      <ellipse cx="42" cy="25.5" rx="2.6" ry="1.6" fill="#fb7185" opacity="0.7" />
      {/* Mỏ */}
      <path d="M29 25.5 L35 25.5 L32 29.8 Z" fill="#f97316" stroke="#ea580c" strokeWidth="1.2" strokeLinejoin="round" />
      {/* Chân */}
      <path d="M26 54 V58 M23 58 H29 M38 54 V58 M35 58 H41" stroke="#ea580c" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Hoạt ảnh nhân vật chú gà con đang bước đi thay thế loading spinner đơn thuần
 */
export function WalkingChickLoader({ label, subLabel }) {
  return (
    <div className="flex flex-col items-center justify-center space-y-4 select-none">
      <style>{`
        @keyframes chickBounce {
          0%, 100% { transform: translateY(0px) rotate(-2deg); }
          50% { transform: translateY(-7px) rotate(2deg); }
        }
        @keyframes legLeft {
          0%, 100% { transform: rotate(-22deg); }
          50% { transform: rotate(22deg); }
        }
        @keyframes legRight {
          0%, 100% { transform: rotate(22deg); }
          50% { transform: rotate(-22deg); }
        }
        @keyframes wingFlap {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-14deg); }
        }
        @keyframes trackMove {
          0% { transform: translateX(0px); }
          100% { transform: translateX(-36px); }
        }
        @keyframes shadowPulse {
          0%, 100% { transform: scaleX(1); opacity: 0.25; }
          50% { transform: scaleX(0.8); opacity: 0.14; }
        }
      `}</style>

      <div className="relative w-32 h-28 flex flex-col items-center justify-end overflow-hidden">
        {/* SVG Chú gà con đang bước đi */}
        <svg
          viewBox="0 0 120 110"
          className="w-24 h-24 overflow-visible"
          style={{ animation: 'chickBounce 0.55s ease-in-out infinite' }}
        >
          {/* Chân trái */}
          <g style={{ transformOrigin: '52px 80px', animation: 'legLeft 0.55s ease-in-out infinite' }}>
            <line x1="52" y1="80" x2="50" y2="96" stroke="#ea580c" strokeWidth="4" strokeLinecap="round" />
            <line x1="50" y1="96" x2="59" y2="97" stroke="#ea580c" strokeWidth="3.5" strokeLinecap="round" />
          </g>

          {/* Chân phải */}
          <g style={{ transformOrigin: '67px 80px', animation: 'legRight 0.55s ease-in-out infinite' }}>
            <line x1="67" y1="80" x2="69" y2="96" stroke="#f97316" strokeWidth="4" strokeLinecap="round" />
            <line x1="69" y1="96" x2="78" y2="97" stroke="#f97316" strokeWidth="3.5" strokeLinecap="round" />
          </g>

          {/* Mào nhỏ trên đầu */}
          <path d="M55 24 C53 14, 62 15, 60 24 C63 16, 70 18, 65 26" fill="#f97316" />

          {/* Thân gà tròn */}
          <ellipse cx="58" cy="60" rx="26" ry="24" fill="#facc15" />
          {/* Bụng sáng */}
          <ellipse cx="63" cy="64" rx="17" ry="15" fill="#fef08a" />

          {/* Đầu gà */}
          <circle cx="63" cy="40" r="18" fill="#fde047" />

          {/* Cánh vẫy nhẹ */}
          <path
            d="M42 54 C32 60, 36 74, 52 70 C54 62, 50 54, 42 54 Z"
            fill="#eab308"
            style={{ transformOrigin: '48px 58px', animation: 'wingFlap 0.55s ease-in-out infinite' }}
          />

          {/* Mỏ hướng sang phải (hướng đi) */}
          <polygon points="79,39 91,43 79,48" fill="#ea580c" />

          {/* Mắt tròn + đốm sáng */}
          <circle cx="71" cy="36" r="3.4" fill="#111827" />
          <circle cx="72.2" cy="34.8" r="1.1" fill="#ffffff" />

          {/* Má hồng */}
          <ellipse cx="66" cy="44" rx="4" ry="2.5" fill="#fb7185" opacity="0.45" />
        </svg>

        {/* Bóng dưới chân gà */}
        <div
          className="w-14 h-2 rounded-full bg-gray-900 dark:bg-black -mt-2"
          style={{ animation: 'shadowPulse 0.55s ease-in-out infinite' }}
        />

        {/* Đường chạy chuyển động bên dưới */}
        <div className="w-full h-1.5 mt-1.5 overflow-hidden flex items-center">
          <div
            className="flex gap-3 shrink-0"
            style={{ animation: 'trackMove 0.6s linear infinite' }}
          >
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <span
                key={i}
                className="w-6 h-1 rounded-full bg-emerald-400/60 dark:bg-emerald-500/50 block"
              />
            ))}
          </div>
        </div>
      </div>

      {(label || subLabel) && (
        <div className="text-center space-y-1">
          {label && (
            <p className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
              {label}
            </p>
          )}
          {subLabel && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {subLabel}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function ConversationPreparingOverlay({ isOpen, scenario, onCancel }) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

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

  // Các bước hiển thị theo thời gian để người dùng biết hệ thống đang xử lý, không bị treo
  const statusStep =
    secondsElapsed < 2
      ? text('Đang khởi tạo từ vựng và hình ảnh...', 'Initializing vocabulary and visuals...')
      : secondsElapsed < 4
      ? text('Đang chuẩn bị mẫu câu giao tiếp...', 'Preparing sentence patterns...')
      : text('Đang kết nối ngữ cảnh hội thoại cùng AI...', 'Connecting AI conversation context...');

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative w-full max-w-md bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700/80 p-7 sm:p-8 shadow-2xl text-center space-y-5">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition cursor-pointer"
            title={text('Hủy và quay lại (ESC)', 'Cancel and exit (ESC)')}
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Nhân vật con gà đang bước đi */}
        <WalkingChickLoader
          label={text('Đang chuẩn bị bài học...', 'Preparing your lesson...')}
          subLabel={statusStep}
        />

        {/* Thanh tiến độ nhỏ phản hồi thao tác đã tiếp nhận */}
        <div className="w-full max-w-xs mx-auto space-y-1.5">
          <div className="w-full h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${Math.min(92, 28 + secondsElapsed * 15)}%` }}
            />
          </div>
          {secondsElapsed >= 5 && (
            <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold animate-fadeIn">
              {text(
                'Hệ thống đang hoàn tất dữ liệu bài học, vui lòng đợi thêm giây lát.',
                'Still finishing lesson setup, please wait a moment.'
              )}
            </p>
          )}
        </div>

        {/* Thẻ tóm tắt chủ đề đang tải */}
        {scenario && (
          <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200/70 dark:border-gray-700/70 text-left flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h4 className="font-bold text-xs text-gray-900 dark:text-white truncate">
                {scenario.title}
              </h4>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                {scenario.aiRole || 'AI Partner'} · {scenario.cefrLevel || 'A1'}
              </p>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold shrink-0">
              {text('Đang tạo', 'Loading')}
            </span>
          </div>
        )}

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="w-full py-2.5 px-4 rounded-full border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700/70 text-gray-700 dark:text-gray-300 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{text('Quay lại', 'Go back')}</span>
          </button>
        )}
      </div>
    </div>
  );
}
