import React, { useEffect } from 'react';
import { Spiral } from '../loading-ui/Spiral';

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

export default function ConversationPreparingOverlay({ isOpen, onCancel }) {
  useEffect(() => {
    if (!isOpen || !onCancel) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center animate-fadeIn">
      <Spiral className="w-16 h-16 text-emerald-500" />
    </div>
  );
}
