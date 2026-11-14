import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import TextSelectionVocabPopover from '../chat/TextSelectionVocabPopover';
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  RefreshCw,
  Volume2,
  Languages,
  Bookmark,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Check,
  X,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  MessageSquare
} from 'lucide-react';

/**
 * Component: SessionReviewView
 * Giao diện xem lại sau khi kết thúc hội thoại:
 * - Trọng tâm là toàn bộ khung chat của buổi học (Main Chat Stream)
 * - Từng câu thoại của Người học có avatar "You", các nút Phiên âm, Dịch và thẻ góp ý trực tiếp bên dưới
 * - Nút nổi (FAB) bên phải mở nhanh "Điểm cần chú ý" và "Từ vựng hữu ích"
 * - Nút "Quay lại kịch bản" và "Luyện tập lại" ở thanh đáy
 */
export default function SessionReviewView({
  session,
  scenario,
  messages = [],
  feedbackReport,
  tts,
  savedSentences = new Set(),
  onToggleSaveSentence,
  savedVocabs = new Set(),
  onSaveVocab,
  onReplayScenario,
  isReplaying = false
}) {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isEnMode = language === 'en';

  // Quản lý Drawer trượt từ bên phải: null | 'notes' (Điểm cần chú ý) | 'vocab' (Từ vựng)
  const [activeDrawer, setActiveDrawer] = useState(null);

  // Quản lý mở/thu gọn thẻ góp ý dưới từng tin nhắn của người học (mặc định mở tất cả)
  const [expandedMessageIds, setExpandedMessageIds] = useState(() => {
    const userMsgIds = (messages || [])
      .filter((m) => m?.sender === 'user')
      .map((m, idx) => m.id || m._id || `msg_u_${idx}`);
    return new Set(userMsgIds);
  });

  // Dịch câu thoại song ngữ
  const [translatedIds, setTranslatedIds] = useState(new Set());
  const [dynamicTranslations, setDynamicTranslations] = useState({});

  // Hiện phiên âm hướng dẫn phát âm cho từng câu
  const [phoneticIds, setPhoneticIds] = useState(new Set());

  // Ẩn/hiện nghĩa từ vựng tiếng Việt trong drawer
  const [showAllVocabVi, setShowAllVocabVi] = useState(false);
  const [revealedVocabIdxs, setRevealedVocabIdxs] = useState(new Set());

  const transcriptContainerRef = useRef(null);

  // Dữ liệu đánh giá từ Gemini hoặc fallback
  const strengths =
    feedbackReport?.strengths?.length > 0
      ? feedbackReport.strengths
      : session?.feedback?.strengths?.length > 0
      ? session.feedback.strengths
      : ['Phản hồi đúng trọng tâm ngữ cảnh và giữ đúng vai trò nhân vật.'];

  const areasForImprovement =
    feedbackReport?.areasForImprovement?.length > 0
      ? feedbackReport.areasForImprovement
      : session?.feedback?.areasForImprovement?.length > 0
      ? session.feedback.areasForImprovement
      : ['Sử dụng thêm các cấu trúc lịch sự (Could I get..., Would you mind...) khi đưa ra yêu cầu.'];

  const sentenceCorrections =
    feedbackReport?.sentenceCorrections?.length > 0
      ? feedbackReport.sentenceCorrections
      : session?.feedback?.sentenceCorrections?.length > 0
      ? session.feedback.sentenceCorrections
      : [];

  const usefulVocabularies =
    feedbackReport?.usefulVocabularies?.length > 0
      ? feedbackReport.usefulVocabularies
      : session?.feedback?.usefulVocabularies?.length > 0
      ? session.feedback.usefulVocabularies
      : Array.isArray(scenario?.sampleVocabularies)
      ? scenario.sampleVocabularies
      : [];

  // Khớp từng tin nhắn của người học với gợi ý sửa câu
  const getCorrectionForMessage = (msg, msgIdx) => {
    if (!msg || msg.sender !== 'user') return null;
    const contentClean = (msg.content || '').trim().toLowerCase();

    // 1. Tìm theo văn bản tương đồng
    const match = sentenceCorrections.find((c) => {
      const target = (c?.userSentence || c?.originalSentence || c?.sentence || '').trim().toLowerCase();
      if (!target) return false;
      return target === contentClean || contentClean.includes(target) || target.includes(contentClean);
    });
    if (match) return match;

    // 2. Fallback: Nếu không trùng chuỗi chính xác nhưng có gợi ý theo thứ tự câu của người học
    const userIndex = (messages || [])
      .filter((m) => m?.sender === 'user')
      .findIndex((m, i) => (m.id || m._id || `msg_u_${i}`) === (msg.id || msg._id || `msg_u_${msgIdx}`));

    if (userIndex >= 0 && sentenceCorrections[userIndex]) {
      return sentenceCorrections[userIndex];
    }

    return null;
  };

  // Trích xuất từ khóa mục tiêu cho từng tin nhắn (tối đa 2-3 từ liên quan như reference)
  const getTargetWordsForMessage = (msg) => {
    if (!msg || msg.sender !== 'user' || usefulVocabularies.length === 0) return [];
    const contentLower = (msg.content || '').toLowerCase();

    // Các từ người học đã sử dụng trong câu này
    const used = usefulVocabularies.filter((v) => {
      const rawWord = (v.wordOrPhrase || v.word || '').trim().toLowerCase();
      return rawWord && contentLower.includes(rawWord);
    });

    // Các từ chưa sử dụng để gợi ý
    const unused = usefulVocabularies.filter((v) => {
      const rawWord = (v.wordOrPhrase || v.word || '').trim().toLowerCase();
      return rawWord && !contentLower.includes(rawWord);
    });

    const result = [];
    used.forEach((v) => {
      result.push({ word: v.wordOrPhrase || v.word, used: true });
    });

    // Thêm từ gợi ý chưa dùng để tổng cộng đạt 2 từ (giống '1/2 từ' trong ảnh tham khảo)
    const needed = Math.max(0, 2 - result.length);
    unused.slice(0, needed).forEach((v) => {
      result.push({ word: v.wordOrPhrase || v.word, used: false });
    });

    return result;
  };

  const toggleExpand = (msgId) => {
    setExpandedMessageIds((prev) => {
      const next = new Set(prev);
      if (next.has(msgId)) next.delete(msgId);
      else next.add(msgId);
      return next;
    });
  };

  const togglePhonetic = (msgId) => {
    setPhoneticIds((prev) => {
      const next = new Set(prev);
      if (next.has(msgId)) next.delete(msgId);
      else next.add(msgId);
      return next;
    });
  };

  const toggleTranslate = async (msgId, msgContent) => {
    const isCurrentlyOpen = translatedIds.has(msgId);
    setTranslatedIds((prev) => {
      const next = new Set(prev);
      if (next.has(msgId)) next.delete(msgId);
      else next.add(msgId);
      return next;
    });

    if (!isCurrentlyOpen && msgContent && !dynamicTranslations[msgId]) {
      try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=${encodeURIComponent(
          msgContent
        )}`;
        const res = await fetch(url);
        const data = await res.json();
        const translatedText = Array.isArray(data?.[0])
          ? data[0].map((part) => part[0]).join('')
          : '';
        if (translatedText) {
          setDynamicTranslations((prev) => ({ ...prev, [msgId]: translatedText }));
        }
      } catch (err) {
        setDynamicTranslations((prev) => ({
          ...prev,
          [msgId]: 'Bản dịch tham khảo cho câu thoại tiếng Anh phía trên.'
        }));
      }
    }
  };

  // Lưu toàn bộ từ vựng hữu ích vào sổ từ (có fallback bắt buộc cho meaning)
  const handleSaveAllVocabs = () => {
    if (!onSaveVocab) return;
    usefulVocabularies.forEach((v) => {
      const wordKey = v.wordOrPhrase || v.word;
      if (wordKey && !savedVocabs.has(wordKey)) {
        onSaveVocab({
          word: wordKey,
          phonetic: v.phonetic || '',
          meaning: v.meaning || 'Từ vựng trong tình huống giao tiếp',
          exampleSentence: v.exampleSentence || ''
        });
      }
    });
  };

  const aiRoleName = scenario?.aiRole || 'AI Partner';
  const aiInitial = aiRoleName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-gray-50/50 dark:bg-[#070b14] text-gray-900 dark:text-gray-100 relative">
      {/* 1. TOP HEADER SECTION */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-200/80 dark:border-gray-800 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/scenarios')}
            className="p-2 rounded-xl text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            title={isEnMode ? 'Back to Scenarios' : 'Quay lại danh mục kịch bản'}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {/* AI Avatar & Title */}
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-black text-sm flex items-center justify-center shadow-md shadow-emerald-600/20 shrink-0">
              {aiInitial}
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-2">
                <h2 className="font-extrabold text-sm sm:text-base text-gray-900 dark:text-white truncate">
                  {aiRoleName}
                </h2>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[10px] font-black uppercase">
                  {session?.cefrLevel || scenario?.cefrLevel || 'A2'}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {scenario?.title || 'Cuộc hội thoại'}
              </p>
            </div>
          </div>
        </div>

        {/* Right actions: Hoàn thành badge & Luyện lại */}
        <div className="flex items-center space-x-2.5 shrink-0">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-xs font-black text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>{isEnMode ? 'Completed' : 'Hoàn thành'}</span>
          </div>

          <button
            type="button"
            onClick={onReplayScenario}
            disabled={isReplaying}
            className="p-2 sm:px-3 sm:py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-emerald-500 text-gray-600 dark:text-gray-300 hover:text-emerald-600 transition flex items-center space-x-1.5 text-xs font-bold"
            title={isEnMode ? 'Practice Again' : 'Luyện tập lại'}
          >
            {isReplaying ? (
              <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" />
            ) : (
              <RotateCcw className="w-4 h-4 text-gray-500" />
            )}
            <span className="hidden md:inline">{isEnMode ? 'Practice Again' : 'Luyện lại'}</span>
          </button>
        </div>
      </header>

      {/* 2. MAIN CHAT STREAM (SÂN KHẤU CHÍNH) */}
      <main
        ref={transcriptContainerRef}
        className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 space-y-6 pb-28"
      >
        <TextSelectionVocabPopover
          containerRef={transcriptContainerRef}
          onSaveVocab={onSaveVocab}
          onSpeak={(id, text) => tts?.speak({ id, text, speakRate: tts?.rate || 1.0 })}
          savedVocabs={savedVocabs}
        />

        {messages.length === 0 ? (
          <div className="py-20 text-center text-xs text-gray-400">
            {isEnMode ? 'No conversation transcript found.' : 'Chưa có bản ghi đối thoại nào.'}
          </div>
        ) : (
          messages.map((msg, idx) => {
            const msgId = msg.id || msg._id || `msg_${idx}`;
            const isAi = msg.sender === 'ai';
            const isSpeakingThis = tts?.isSpeaking && tts?.currentSpeakingId === msgId;
            const isTranslated = translatedIds.has(msgId);
            const isPhoneticShown = phoneticIds.has(msgId);
            const isSaved = savedSentences.has(msgId);
            const matchedCorrection = !isAi ? getCorrectionForMessage(msg, idx) : null;
            const targetWords = !isAi ? getTargetWordsForMessage(msg) : [];
            const isExpanded = expandedMessageIds.has(msgId);

            // BONG BÓNG THOẠI AI (Bên trái)
            if (isAi) {
              return (
                <div key={msgId} className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center text-xs font-black shadow-sm shrink-0">
                    {aiInitial}
                  </div>

                  <div className="max-w-[85%] sm:max-w-[80%] space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                        {aiRoleName}
                      </span>
                      {msg.time && (
                        <span className="text-[10px] text-gray-400">
                          {msg.time}
                        </span>
                      )}
                    </div>

                    <div className="rounded-2xl rounded-tl-xs bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 p-3.5 sm:p-4 shadow-2xs">
                      <p className="text-sm text-gray-800 dark:text-gray-100 leading-relaxed font-medium">
                        {msg.content}
                      </p>

                      {isTranslated && (
                        <p className="mt-2.5 pt-2.5 border-t border-gray-100 dark:border-gray-700/80 text-xs text-gray-500 dark:text-gray-400 italic">
                          {msg.translation || dynamicTranslations[msgId] || 'Đang tải bản dịch...'}
                        </p>
                      )}

                      {isPhoneticShown && (
                        <p className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-700/80 text-xs font-mono text-emerald-600 dark:text-emerald-400">
                          🗣️ Lắng nghe ngữ điệu và phát âm chuẩn từ người bản xứ qua nút "Nghe".
                        </p>
                      )}
                    </div>

                    {/* Dòng tiện ích dưới bong bóng AI (Nhấn vào từ để tra nghĩa, Phiên âm, Dịch, Nghe) */}
                    <div className="flex items-center flex-wrap gap-x-3.5 gap-y-1.5 pl-1 text-[11px] text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1 text-gray-400 dark:text-gray-500">
                        <BookOpen className="w-3 h-3 text-emerald-500" />
                        <span>Nhấn vào từ để tra nghĩa</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => togglePhonetic(msgId)}
                        className="hover:text-emerald-600 dark:hover:text-emerald-400 transition"
                      >
                        Phiên âm
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleTranslate(msgId, msg.content)}
                        className="hover:text-emerald-600 dark:hover:text-emerald-400 transition"
                      >
                        {isTranslated ? 'Ẩn dịch' : 'Dịch'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          tts?.speak({
                            id: msgId,
                            text: msg.content,
                            speakRate: tts?.rate || 1.0
                          })
                        }
                        className="flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>{isSpeakingThis ? 'Đang phát' : 'Nghe'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const nextRate = tts?.rate === 0.75 ? 1.0 : 0.75;
                          tts?.setRate?.(nextRate);
                          tts?.speak({
                            id: msgId,
                            text: msg.content,
                            speakRate: nextRate
                          });
                        }}
                        className="px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-[10px] font-bold hover:text-emerald-600"
                        title="Tốc độ đọc"
                      >
                        {tts?.rate === 0.75 ? '0.75x' : '1.0x'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            // BONG BÓNG THOẠI NGƯỜI HỌC (Bên phải với avatar 'You' & thẻ góp ý chuẩn reference)
            const usedCount = targetWords.filter((w) => w.used).length;
            const totalCount = targetWords.length;

            return (
              <div key={msgId} className="space-y-2.5">
                {/* Hàng thoại chính của User */}
                <div className="flex justify-end items-start gap-2.5 sm:gap-3">
                  <div className="max-w-[85%] sm:max-w-[80%] flex flex-col items-end space-y-1.5">
                    {/* Bong bóng câu của người học (Màu Emerald đặc trưng SpeakingAI) */}
                    <div className="rounded-2xl rounded-tr-xs bg-emerald-600 dark:bg-emerald-700 text-white px-4 py-3 shadow-md shadow-emerald-700/10">
                      <p className="text-sm font-medium leading-relaxed">
                        {msg.content}
                      </p>

                      {isTranslated && (
                        <p className="mt-2 pt-2 border-t border-emerald-500/40 text-xs text-emerald-100 italic">
                          {msg.translation || dynamicTranslations[msgId] || 'Đang tải bản dịch...'}
                        </p>
                      )}

                      {isPhoneticShown && (
                        <p className="mt-2 pt-2 border-t border-emerald-500/40 text-xs font-mono text-emerald-100">
                          🗣️ Bạn có thể bấm "Nghe phát âm" bên dưới để luyện chuẩn ngữ điệu câu này.
                        </p>
                      )}
                    </div>

                    {/* Tiện ích dưới câu User: Phiên âm, Dịch, Nghe lại, Lưu câu */}
                    <div className="flex items-center gap-3 pr-1 text-[11px] text-gray-500 dark:text-gray-400">
                      <button
                        type="button"
                        onClick={() => togglePhonetic(msgId)}
                        className="hover:text-emerald-600 dark:hover:text-emerald-400 transition"
                      >
                        Phiên âm
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleTranslate(msgId, msg.content)}
                        className="hover:text-emerald-600 dark:hover:text-emerald-400 transition"
                      >
                        {isTranslated ? 'Ẩn dịch' : 'Dịch'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          tts?.speak({
                            id: msgId,
                            text: msg.content,
                            speakRate: tts?.rate || 1.0
                          })
                        }
                        className="flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>{isSpeakingThis ? 'Đang phát' : 'Nghe lại'}</span>
                      </button>

                      {onToggleSaveSentence && (
                        <button
                          type="button"
                          onClick={() => onToggleSaveSentence(msgId)}
                          className={`flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400 transition ${
                            isSaved ? 'text-emerald-600 font-bold' : ''
                          }`}
                        >
                          <Bookmark className={`w-3 h-3 ${isSaved ? 'fill-current' : ''}`} />
                          <span>{isSaved ? 'Đã lưu' : 'Lưu câu'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Avatar You (Bên phải giống ảnh tham khảo) */}
                  <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-extrabold shadow-sm shrink-0">
                    {isEnMode ? 'You' : 'Bạn'}
                  </div>
                </div>

                {/* THẺ PHẢN HỒI GÓP Ý TRỰC TIẾP (INLINE FEEDBACK CARD THEO BỐ CỤC ẢNH THAM KHẢO) */}
                {(matchedCorrection || targetWords.length > 0) && (
                  <div className="w-full max-w-xl ml-auto rounded-2xl bg-white dark:bg-gray-850 border border-gray-200/90 dark:border-gray-800 shadow-sm overflow-hidden transition-all">
                    {/* Header Accordion: [ 💬 1/2 từ • Ngữ pháp OK  ^ ] */}
                    <button
                      type="button"
                      onClick={() => toggleExpand(msgId)}
                      className="w-full px-4 py-3 flex items-center justify-between bg-gray-50/70 dark:bg-gray-800/60 hover:bg-gray-100/70 dark:hover:bg-gray-800 transition text-left"
                    >
                      <div className="flex items-center space-x-2 text-xs font-extrabold text-gray-800 dark:text-gray-200">
                        <MessageSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>
                          {totalCount > 0 ? `${usedCount}/${totalCount} từ • ` : ''}
                          {matchedCorrection?.explanation ? 'Góp ý nâng cao' : 'Ngữ pháp OK'}
                        </span>
                      </div>

                      <div className="p-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </div>
                    </button>

                    {/* Nội dung chi tiết trong Card */}
                    {isExpanded && (
                      <div className="p-4 space-y-4 border-t border-gray-100 dark:border-gray-800 text-xs">
                        {/* 1. SỬ DỤNG TỪ (WORD USAGE) */}
                        {targetWords.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                              {isEnMode ? 'WORD USAGE' : 'SỬ DỤNG TỪ'}
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {targetWords.map((item, wIdx) => (
                                <div
                                  key={wIdx}
                                  className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${
                                    item.used
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/80'
                                      : 'bg-rose-50 text-rose-700 border border-rose-200/70 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60'
                                  }`}
                                >
                                  {item.used ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                  ) : (
                                    <X className="w-3.5 h-3.5 text-rose-500" />
                                  )}
                                  <span>{item.word}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 2. CÁCH NÓI TỐT HƠN (BETTER PHRASING) */}
                        {matchedCorrection && (
                          <div className="space-y-2">
                            <div className="flex items-center space-x-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>{isEnMode ? 'BETTER PHRASING' : 'CÁCH NÓI TỐT HƠN'}</span>
                            </div>

                            {/* Ô hiển thị câu mẫu */}
                            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200/80 dark:border-gray-750 space-y-2">
                              <p className="text-sm font-bold text-gray-900 dark:text-white leading-relaxed">
                                {matchedCorrection.betterSentence}
                              </p>

                              {matchedCorrection.explanation && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
                                  {matchedCorrection.explanation}
                                </p>
                              )}

                              {/* Nút nghe mẫu & lưu mẫu câu */}
                              <div className="flex items-center gap-3 pt-1 text-xs">
                                <button
                                  type="button"
                                  onClick={() =>
                                    tts?.speak({
                                      id: `better_${msgId}`,
                                      text: matchedCorrection.betterSentence,
                                      speakRate: tts?.rate || 1.0
                                    })
                                  }
                                  className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300 hover:text-emerald-600 font-bold transition"
                                >
                                  <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>{isEnMode ? 'Listen' : 'Nghe mẫu'}</span>
                                </button>

                                {onSaveVocab && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onSaveVocab({
                                        word: matchedCorrection.betterSentence,
                                        meaning: matchedCorrection.explanation || 'Mẫu câu nâng cao trong giao tiếp',
                                        exampleSentence: matchedCorrection.betterSentence
                                      })
                                    }
                                    className="flex items-center gap-1.5 text-emerald-600 hover:text-emerald-700 font-bold transition"
                                  >
                                    <Bookmark className="w-3.5 h-3.5" />
                                    <span>{isEnMode ? '+ Save phrase' : '+ Lưu mẫu câu'}</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </main>

      {/* 3. FLOATING ACTION BUTTONS (2 NÚT NỔI Ở GÓC PHẢI DƯỚI NHƯ REFERENCE) */}
      <div className="fixed bottom-20 right-5 sm:right-8 z-40 flex flex-col items-end space-y-3">
        {/* Nút FAB 1: Điểm cần chú ý */}
        <button
          type="button"
          onClick={() => setActiveDrawer((prev) => (prev === 'notes' ? null : 'notes'))}
          className={`group flex items-center space-x-2 px-4 py-3 rounded-full shadow-xl transition-all duration-300 ${
            activeDrawer === 'notes'
              ? 'bg-amber-500 text-white scale-105 ring-4 ring-amber-500/20'
              : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 hover:border-amber-500 hover:shadow-2xl'
          }`}
          title={isEnMode ? 'Points to Note' : 'Điểm cần chú ý'}
        >
          <Sparkles className="w-5 h-5 text-amber-500 group-hover:rotate-12 transition-transform" />
          <span className="text-xs font-black hidden sm:inline">
            {isEnMode ? 'Points to Note' : 'Điểm cần chú ý'}
          </span>
          <span className="px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[10px] font-black">
            {areasForImprovement.length + strengths.length}
          </span>
        </button>

        {/* Nút FAB 2: Từ vựng */}
        <button
          type="button"
          onClick={() => setActiveDrawer((prev) => (prev === 'vocab' ? null : 'vocab'))}
          className={`group flex items-center space-x-2 px-4 py-3 rounded-full shadow-xl transition-all duration-300 ${
            activeDrawer === 'vocab'
              ? 'bg-emerald-600 text-white scale-105 ring-4 ring-emerald-500/20'
              : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 hover:border-emerald-500 hover:shadow-2xl'
          }`}
          title={isEnMode ? 'Useful Vocabulary' : 'Từ vựng'}
        >
          <BookOpen className="w-5 h-5 text-emerald-500 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-black hidden sm:inline">
            {isEnMode ? 'Vocabulary' : 'Từ vựng'}
          </span>
          {usefulVocabularies.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-black">
              {usefulVocabularies.length}
            </span>
          )}
        </button>
      </div>

      {/* 4. SLIDE-OVER DRAWER (BẬT RA KHI NHẤN VÀO FAB) */}
      {activeDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end animate-fadeIn">
          {/* Backdrop mờ */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setActiveDrawer(null)}
          />

          {/* Drawer Sheet */}
          <div className="relative w-full sm:w-[440px] max-w-full bg-white dark:bg-gray-850 h-full shadow-2xl z-10 flex flex-col p-6 space-y-5 overflow-y-auto border-l border-gray-200 dark:border-gray-700 animate-slideInRight">
            {/* Header Drawer */}
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-700">
              <div className="flex items-center space-x-2">
                {activeDrawer === 'notes' ? (
                  <>
                    <AlertCircle className="w-5 h-5 text-amber-500" />
                    <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
                      {isEnMode ? 'Points to Note' : 'Điểm cần chú ý'}
                    </h3>
                  </>
                ) : (
                  <>
                    <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
                      {isEnMode ? 'Useful Vocabulary' : 'Từ vựng hữu ích'}
                    </h3>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveDrawer(null)}
                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Nội dung Drawer 1: ĐIỂM CẦN CHÚ Ý */}
            {activeDrawer === 'notes' && (
              <div className="space-y-4 flex-1">
                <div className="space-y-2.5">
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                    {isEnMode ? 'AREAS FOR IMPROVEMENT' : 'GÓP Ý CẢI THIỆN'}
                  </h4>
                  {areasForImprovement.map((item, idx) => (
                    <div
                      key={`imp_${idx}`}
                      className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-800/60 space-y-1 text-xs"
                    >
                      <div className="font-black text-amber-800 dark:text-amber-300 flex items-center space-x-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        <span>{isEnMode ? `Tip #${idx + 1}` : `Lưu ý #${idx + 1}`}</span>
                      </div>
                      <p className="text-gray-700 dark:text-gray-200 leading-relaxed font-medium">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>

                {strengths.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    <h4 className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                      {isEnMode ? 'STRENGTHS NOTED' : 'ĐIỂM MẠNH GHI NHẬN'}
                    </h4>
                    {strengths.map((item, idx) => (
                      <div
                        key={`str_${idx}`}
                        className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/50 space-y-1 text-xs"
                      >
                        <div className="font-black text-emerald-800 dark:text-emerald-300 flex items-center space-x-1.5">
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span>{isEnMode ? 'Well done' : 'Đạt chuẩn'}</span>
                        </div>
                        <p className="text-gray-700 dark:text-gray-200 leading-relaxed font-medium">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Nội dung Drawer 2: TỪ VỰNG HỮU ÍCH */}
            {activeDrawer === 'vocab' && (
              <div className="space-y-4 flex-1">
                <div className="flex items-center justify-between pb-1">
                  <span className="text-xs font-semibold text-gray-500">
                    {usefulVocabularies.length} {isEnMode ? 'keywords' : 'từ khóa'}
                  </span>
                  <div className="flex items-center space-x-2">
                    {isEnMode && (
                      <button
                        type="button"
                        onClick={() => setShowAllVocabVi((prev) => !prev)}
                        className="text-xs font-bold text-gray-500 hover:text-emerald-600 dark:text-gray-400 flex items-center space-x-1"
                      >
                        <Languages className="w-3.5 h-3.5" />
                        <span>{showAllVocabVi ? 'Hide' : 'Translate'}</span>
                      </button>
                    )}
                    {usefulVocabularies.length > 0 && (
                      <button
                        type="button"
                        onClick={handleSaveAllVocabs}
                        className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        {isEnMode ? '+ Save all' : '+ Lưu tất cả'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {usefulVocabularies.map((voc, idx) => {
                    const wordKey = voc.wordOrPhrase || voc.word;
                    const isSaved = savedVocabs.has(wordKey);
                    const isMeaningShown =
                      !isEnMode || showAllVocabVi || revealedVocabIdxs.has(idx);

                    return (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-800/80 border border-gray-200/80 dark:border-gray-700 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center space-x-1.5 flex-wrap">
                            <strong className="font-extrabold text-gray-900 dark:text-white truncate">
                              {wordKey}
                            </strong>
                            {voc.phonetic && (
                              <span className="text-[11px] font-mono text-gray-400">
                                {voc.phonetic}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                tts?.speak({
                                  id: `voc_${idx}`,
                                  text: wordKey,
                                  speakRate: 0.9
                                })
                              }
                              className="p-1 rounded-lg text-gray-400 hover:text-emerald-600 transition"
                              title="Nghe phát âm"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {isMeaningShown && voc.meaning && (
                            <p className="text-gray-500 dark:text-gray-400 mt-1">{voc.meaning}</p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onSaveVocab({
                              word: wordKey,
                              phonetic: voc.phonetic || '',
                              meaning: voc.meaning || 'Từ vựng trong tình huống giao tiếp',
                              exampleSentence: voc.exampleSentence || ''
                            })
                          }
                          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition shrink-0 ${
                            isSaved
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-emerald-500 hover:text-emerald-600'
                          }`}
                        >
                          {isSaved ? (isEnMode ? 'Saved' : 'Đã lưu') : (isEnMode ? 'Save' : 'Lưu')}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. BOTTOM BAR ĐIỀU HƯỚNG CHÍNH (NẰM DƯỚI CÙNG) */}
      <footer className="sticky bottom-0 z-30 py-3.5 px-4 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-t border-gray-200/80 dark:border-gray-800 flex items-center justify-center space-x-3 shadow-lg">
        <button
          type="button"
          onClick={onReplayScenario}
          disabled={isReplaying}
          className="px-5 py-2.5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-750 transition flex items-center space-x-2 shadow-2xs"
        >
          {isReplaying ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-600" />
          ) : (
            <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
          )}
          <span>{isEnMode ? 'Practice Again' : 'Luyện tập lại'}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/scenarios')}
          className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-black shadow-md shadow-emerald-600/20 transition flex items-center space-x-2"
        >
          <span>{isEnMode ? 'Back to Scenarios' : 'Quay lại kịch bản'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </footer>
    </div>
  );
}
