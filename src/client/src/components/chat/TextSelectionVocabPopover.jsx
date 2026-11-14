import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Plus, Check, BookMarked, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

// Từ điển gợi ý nghĩa nhanh cho các từ/cụm từ giao tiếp thông dụng
const QUICK_DICTIONARY = {
  'iced latte': 'cà phê latte đá',
  'oat milk': 'sữa yến mạch',
  'whole milk': 'sữa nguyên kem',
  'plant-based milk': 'sữa thực vật / sữa hạt',
  sweetener: 'chất tạo ngọt, đường ăn kiêng',
  'extra shot': 'thêm một phần cà phê espresso đậm đặc',
  espresso: 'cà phê pha máy đậm đặc',
  receipt: 'biên lai, hóa đơn thanh toán',
  reservation: 'đặt chỗ / đặt phòng trước',
  'boarding pass': 'thẻ lên máy bay',
  'aisle seat': 'ghế ngồi sát lối đi',
  'window seat': 'ghế ngồi cạnh cửa sổ',
  'carry-on': 'hành lý xách tay',
  luggage: 'hành lý ký gửi',
  'check-in': 'làm thủ tục nhận phòng / lên máy bay',
  'would like': 'muốn (cách diễn đạt lịch sự)',
  'could i get': 'tôi có thể gọi / lấy... được không',
  recommend: 'gợi ý, giới thiệu món',
  available: 'có sẵn, còn trống',
  schedule: 'lịch trình, thời gian biểu',
  experience: 'kinh nghiệm làm việc',
  strengths: 'điểm mạnh, thế mạnh cá nhân'
};

/**
 * Component: TextSelectionVocabPopover (Task 4.1)
 * Cho phép người học bôi đen bất kỳ từ hoặc cụm từ tiếng Anh nào trên bong bóng chat
 * để nghe phát âm và lưu nhanh vào Sổ từ vựng (kèm câu ngữ cảnh).
 */
export default function TextSelectionVocabPopover({
  containerRef,
  onSaveVocab,
  onSpeak,
  savedVocabs = new Set()
}) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const [selectionInfo, setSelectionInfo] = useState(null);
  const [customMeaning, setCustomMeaning] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const popoverRef = useRef(null);

  useEffect(() => {
    const handleMouseUp = (e) => {
      // Nếu đang bấm bên trong popover thì không đóng/reset
      if (popoverRef.current && popoverRef.current.contains(e.target)) {
        return;
      }

      setTimeout(() => {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed) {
          setSelectionInfo(null);
          return;
        }

        const rawText = sel.toString().trim();
        // Chỉ kích hoạt khi độ dài từ/cụm từ hợp lý (2 - 60 ký tự)
        if (!rawText || rawText.length < 2 || rawText.length > 60) {
          setSelectionInfo(null);
          return;
        }

        // Kiểm tra vùng bôi đen có nằm trong containerRef (khu vực tin nhắn chat) hay không
        if (containerRef?.current) {
          const anchorNode = sel.anchorNode;
          if (!anchorNode || !containerRef.current.contains(anchorNode)) {
            setSelectionInfo(null);
            return;
          }
        }

        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) {
          setSelectionInfo(null);
          return;
        }

        // Lấy câu chứa từ được bôi đen làm câu ví dụ ngữ cảnh
        const parentBlock =
          sel.anchorNode?.parentElement?.closest('[data-chat-bubble]') ||
          sel.anchorNode?.parentElement;
        const contextSentence = parentBlock?.getAttribute('data-sentence') || parentBlock?.innerText || '';

        const cleanWord = rawText.replace(/^[.,!?"'“”‘’()]+|[.,!?"'“”‘’()]+$/g, '').trim();
        if (!cleanWord) {
          setSelectionInfo(null);
          return;
        }

        const lower = cleanWord.toLowerCase();
        const suggestedMeaning =
          QUICK_DICTIONARY[lower] || 'Từ/cụm từ lưu từ đoạn hội thoại';

        setCustomMeaning(suggestedMeaning);
        setJustSaved(false);
        setSelectionInfo({
          word: cleanWord,
          exampleSentence: contextSentence.split('\n')[0]?.trim() || '',
          top: Math.max(12, rect.top - 12),
          left: Math.min(
            window.innerWidth - 170,
            Math.max(170, rect.left + rect.width / 2)
          )
        });
      }, 20);
    };

    document.addEventListener('mouseup', handleMouseUp);
    return () => document.removeEventListener('mouseup', handleMouseUp);
  }, [containerRef]);

  if (!selectionInfo) return null;

  const isAlreadySaved = justSaved || savedVocabs.has(selectionInfo.word);

  const handleSave = async () => {
    if (!onSaveVocab) return;
    await onSaveVocab({
      word: selectionInfo.word,
      meaning: customMeaning.trim() || 'Từ vựng trong hội thoại',
      exampleSentence: selectionInfo.exampleSentence
    });
    setJustSaved(true);
    setTimeout(() => {
      window.getSelection()?.removeAllRanges();
      setSelectionInfo(null);
    }, 850);
  };

  return (
    <div
      ref={popoverRef}
      style={{
        position: 'fixed',
        top: `${selectionInfo.top}px`,
        left: `${selectionInfo.left}px`,
        transform: 'translate(-50%, -100%)',
        zIndex: 60
      }}
      className="w-72 rounded-2xl bg-gray-900 dark:bg-gray-800 text-white border border-gray-700 p-3 shadow-2xl space-y-2.5 animate-fadeIn"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center space-x-1.5 min-w-0">
          <BookMarked className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="font-extrabold text-xs text-emerald-300 truncate">
            "{selectionInfo.word}"
          </span>
        </div>

        <div className="flex items-center space-x-1 shrink-0">
          <button
            type="button"
            onClick={() =>
              onSpeak?.(`sel_${selectionInfo.word}`, selectionInfo.word)
            }
            className="p-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 hover:text-emerald-400 transition"
            title="Nghe phát âm"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              window.getSelection()?.removeAllRanges();
              setSelectionInfo(null);
            }}
            className="p-1 rounded-lg text-gray-400 hover:text-white transition"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Ô nhập / chỉnh nghĩa tiếng Việt nhanh */}
      <div>
        <input
          type="text"
          value={customMeaning}
          onChange={(e) => setCustomMeaning(e.target.value)}
          placeholder={isEnMode ? 'Enter meaning / translation...' : 'Nhập nghĩa tiếng Việt...'}
          className="w-full px-2.5 py-1.5 rounded-xl bg-gray-800 dark:bg-gray-900 border border-gray-700 text-xs text-gray-100 placeholder-gray-400 focus:outline-none focus:border-emerald-500"
        />
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={isAlreadySaved}
        className={`w-full py-1.5 px-3 rounded-xl text-xs font-extrabold transition flex items-center justify-center space-x-1.5 ${
          isAlreadySaved
            ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40'
            : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
        }`}
      >
        {isAlreadySaved ? (
          <>
            <Check className="w-3.5 h-3.5" />
            <span>{isEnMode ? 'Saved to Notebook (+2 XP)' : 'Đã lưu vào Sổ từ (+2 XP)'}</span>
          </>
        ) : (
          <>
            <Plus className="w-3.5 h-3.5" />
            <span>{isEnMode ? 'Save to Vocabulary (+2 XP)' : 'Lưu vào Sổ từ vựng (+2 XP)'}</span>
          </>
        )}
      </button>
    </div>
  );
}
