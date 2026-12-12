import React, { useMemo, useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import TextSelectionVocabPopover from '../chat/TextSelectionVocabPopover';
import { getScenarioJourneyContent } from '../../utils/journeyContent';
import {
  ArrowRight,
  RotateCcw,
  RefreshCw,
  Volume2,
  Bookmark,
  Languages,
  Bot,
  ThumbsUp,
  BookOpen,
  AlertCircle,
  Mic,
  MessageSquare,
  Compass,
  Lightbulb
} from 'lucide-react';

/**
 * Component: SessionReviewView
 * Nhận phản hồi và tổng kết sau buổi luyện nói:
 * 1. Trả lời 3 câu hỏi cốt lõi:
 *    - Mình đã làm tốt điều gì?
 *    - Mình đang gặp khó khăn ở đâu?
 *    - Lần tiếp theo mình nên cải thiện điều gì?
 * 2. Hiển thị 5 nhóm đánh giá dựa trên dữ liệu thật (KHÔNG chấm phát âm giả):
 *    - Hoàn thành hội thoại (số lượt trao đổi, mức độ hoàn thành mục tiêu)
 *    - Từ vựng (từ đã sử dụng tốt, từ chưa sử dụng)
 *    - Ngữ pháp (lỗi đáng chú ý và cách sửa)
 *    - Giao tiếp (mức độ phù hợp và tự nhiên)
 *    - Đề xuất (kiến thức nên ôn tập và luyện lại)
 */
export default function SessionReviewView({
  session,
  scenario,
  messages = [],
  feedbackReport,
  stageResults = {},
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
  const text = (vi, en) => (isEnMode ? en : vi);

  const [translatedIds, setTranslatedIds] = useState(new Set());
  const [dynamicTranslations, setDynamicTranslations] = useState({});
  const [playingAudioId, setPlayingAudioId] = useState(null);
  const audioPlayerRef = useRef(null);
  const transcriptContainerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current = null;
      }
    };
  }, []);

  const handlePlayUserAudio = (msgId, audioUrl) => {
    if (!audioUrl) return;
    if (playingAudioId === msgId) {
      audioPlayerRef.current?.pause();
      audioPlayerRef.current = null;
      setPlayingAudioId(null);
      return;
    }
    audioPlayerRef.current?.pause();
    if (tts?.isSpeaking) tts?.stop?.();

    const sound = new Audio(audioUrl);
    audioPlayerRef.current = sound;
    setPlayingAudioId(msgId);
    sound.onended = () => {
      setPlayingAudioId(null);
      audioPlayerRef.current = null;
    };
    sound.onerror = () => {
      setPlayingAudioId(null);
      audioPlayerRef.current = null;
    };
    sound.play().catch(() => setPlayingAudioId(null));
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
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=${encodeURIComponent(msgContent)}`;
        const response = await fetch(url);
        const data = await response.json();
        const translatedText = Array.isArray(data?.[0])
          ? data[0].map((part) => part[0]).join('')
          : '';
        if (translatedText) {
          setDynamicTranslations((prev) => ({ ...prev, [msgId]: translatedText }));
        }
      } catch {
        setDynamicTranslations((prev) => ({
          ...prev,
          [msgId]: text('Không thể tải bản dịch lúc này.', 'Translation unavailable right now.')
        }));
      }
    }
  };

  // Tính toán dữ liệu thực tế dự phòng nếu backend chưa trả đủ
  const { vocabularies: scenarioVocabs, patterns: scenarioPatterns } = useMemo(
    () => getScenarioJourneyContent(scenario),
    [scenario]
  );

  const report = feedbackReport || session?.feedback || {};
  const userMessages = useMemo(() => messages.filter((m) => m.sender === 'user'), [messages]);
  const userTurns = report?.completionStats?.userTurns ?? userMessages.length;
  const totalTurns = report?.completionStats?.totalTurns ?? messages.length;

  // Nhóm Từ vựng: Đã sử dụng tốt vs Chưa sử dụng
  const { usedVocabs, unusedVocabs } = useMemo(() => {
    if (Array.isArray(report?.usedVocabularies) || Array.isArray(report?.unusedVocabularies)) {
      return {
        usedVocabs: report.usedVocabularies || [],
        unusedVocabs: report.unusedVocabularies || []
      };
    }

    const combined = userMessages
      .map((m) => (m.content || '').toLowerCase())
      .join(' ')
      .replace(/[.,/#!$%^&*;:{}=\-_`~()?"]/g, ' ');

    const used = [];
    const unused = [];
    scenarioVocabs.forEach((v) => {
      const target = (v.word || '').toLowerCase();
      const tokens = target.split(/\s+/).filter((t) => t.length > 2);
      const isHit =
        userTurns > 0 &&
        (combined.includes(target) || (tokens.length > 0 && tokens.every((tk) => combined.includes(tk))));
      if (isHit) used.push(v);
      else unused.push(v);
    });
    return { usedVocabs: used, unusedVocabs: unused };
  }, [report, userMessages, scenarioVocabs, userTurns]);

  // 3 Câu hỏi cốt lõi
  const threeQuestions = useMemo(() => {
    const tq = report?.threeQuestions;
    if (tq?.whatWentWell || tq?.whereStruggled || tq?.nextTimeImprove) {
      return tq;
    }

    const strengthsArr = report?.strengths || [];
    const impArr = report?.improvements || report?.areasForImprovement || [];

    return {
      whatWentWell:
        strengthsArr[0] ||
        (userTurns > 0
          ? text(
              `Bạn đã hoàn thành ${userTurns} lượt trao đổi và phản hồi đúng ngữ cảnh tình huống.`,
              `You completed ${userTurns} conversation turns and responded contextually.`
            )
          : text(
              'Bạn đã xem nội dung từ vựng và chuẩn bị sẵn sàng cho chủ đề.',
              'You reviewed the lesson content and prepared for the topic.'
            )),
      whereStruggled:
        impArr[0] ||
        (unusedVocabs.length > 0
          ? text(
              `Chưa sử dụng được ${unusedVocabs.length} từ vựng mục tiêu trong hội thoại (${unusedVocabs
                .slice(0, 3)
                .map((v) => v.word)
                .join(', ')}).`,
              `Haven't applied ${unusedVocabs.length} target word(s) yet (${unusedVocabs
                .slice(0, 3)
                .map((v) => v.word)
                .join(', ')}).`
            )
          : text(
              'Các câu trả lời còn ngắn gọn, có thể mở rộng thêm chi tiết.',
              'Replies were concise; you can try adding more details.'
            )),
      nextTimeImprove:
        report?.recommendationNote ||
        impArr[1] ||
        text(
          'Ôn tập các từ chưa dùng và luyện lại tình huống để phản xạ tự nhiên hơn.',
          'Review unused vocabulary and replay the scenario for smoother phrasing.'
        )
    };
  }, [report, userTurns, unusedVocabs, isEnMode]);

  // Nhóm Ngữ pháp (lỗi thực tế nếu có)
  const grammarItems = useMemo(() => {
    const raw =
      Array.isArray(report?.grammarCorrections) && report.grammarCorrections.length > 0
        ? report.grammarCorrections
        : Array.isArray(report?.sentenceCorrections)
        ? report.sentenceCorrections
        : [];
    return raw
      .map((g) => ({
        userSentence: g.userSentence,
        correctedSentence: g.correctedSentence || g.betterSentence,
        explanation: g.explanation || ''
      }))
      .filter((g) => g.userSentence && g.correctedSentence);
  }, [report]);

  const communicationNote =
    report?.communicationNote ||
    (userTurns === 0
      ? text(
          'Chưa có lượt hội thoại nào được gửi trong cuộc trò chuyện.',
          'No conversation turns have been sent yet.'
        )
      : text(
          `Câu trả lời phù hợp với ngữ cảnh ${scenario?.title || ''} và giữ sự lịch sự qua ${userTurns} lượt trao đổi.`,
          `Your responses fit the ${scenario?.title || ''} context politely across ${userTurns} turns.`
        ));

  const recommendationNote =
    report?.recommendationNote ||
    threeQuestions.nextTimeImprove;

  const handleSaveVocabItem = (item) => {
    if (!onSaveVocab || !item?.word) return;
    onSaveVocab({
      word: item.word,
      partOfSpeech: item.partOfSpeech || (item.word.includes(' ') ? 'phrase' : 'n'),
      phonetic: item.phonetic || '',
      meaning: item.meaning || '',
      exampleSentence: item.example || ''
    });
  };

  const aiRoleName = scenario?.aiRole || 'AI Partner';
  const cefrBadge = session?.cefrLevel || scenario?.cefrLevel || 'A1';

  return (
    <div className="min-h-screen bg-slate-50/70 dark:bg-[#070b14] text-gray-900 dark:text-gray-100 px-3 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* HEADER TỔNG KẾT */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-200 dark:border-gray-800">
          <div className="space-y-0.5 min-w-0">
            <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white truncate">
              {scenario?.title || text('Tổng kết hội thoại', 'Conversation Summary')}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onReplayScenario}
              disabled={isReplaying}
              className="px-4 py-2 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-emerald-500 text-gray-700 dark:text-gray-200 font-bold text-xs transition flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
            >
              {isReplaying ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
              <span>{text('Luyện lại', 'Practice again')}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/scenarios')}
              className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <span>{text('Chủ đề khác', 'Other topics')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* PHẦN 1: TRẢ LỜI 3 CÂU HỎI CỐT LÕI */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
              <ThumbsUp className="w-4 h-4 shrink-0" />
              <span>{text('1. Mình đã làm tốt điều gì?', '1. What went well?')}</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
              {threeQuestions.whatWentWell}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-700 dark:text-amber-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{text('2. Mình gặp khó khăn ở đâu?', '2. Where did I struggle?')}</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
              {threeQuestions.whereStruggled}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-800/60 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-sky-700 dark:text-sky-300">
              <Lightbulb className="w-4 h-4 shrink-0" />
              <span>{text('3. Lần tới cần cải thiện gì?', '3. What to improve next?')}</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
              {threeQuestions.nextTimeImprove}
            </p>
          </div>
        </section>

        {/* BẢN GHI HỘI THOẠI (TRANSCRIPT) KÈM CHỮA NGỮ PHÁP TRỰC TIẾP */}
        <main className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-700">
            <h2 className="text-sm font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <Bot className="w-4 h-4 text-emerald-600" />
              <span>{text('Lịch sử đoạn hội thoại', 'Conversation Transcript')}</span>
            </h2>
            <span className="text-xs text-gray-400 font-medium">
              {totalTurns} {text('câu thoại', 'messages')}
            </span>
          </div>

          <div ref={transcriptContainerRef} className="space-y-3.5">
            <TextSelectionVocabPopover
              containerRef={transcriptContainerRef}
              onSaveVocab={onSaveVocab}
              onSpeak={(id, content) => tts?.speak({ id, text: content, speakRate: tts?.rate || 1 })}
              savedVocabs={savedVocabs}
            />

            {messages.length === 0 ? (
              <p className="py-6 text-center text-xs text-gray-400">
                {text('Chưa có câu thoại nào được ghi nhận.', 'No conversation messages recorded.')}
              </p>
            ) : (
              messages.map((msg, idx) => {
                const msgId = msg.id || msg._id || `msg_${idx}`;
                const isAi = msg.sender === 'ai';
                const isTranslated = translatedIds.has(msgId);
                const isSaved = savedSentences.has(msgId);

                if (isAi) {
                  return (
                    <div
                      key={msgId}
                      className="max-w-[85%] rounded-2xl bg-slate-50 dark:bg-gray-900/60 border border-slate-200/80 dark:border-gray-700 p-3.5 space-y-2"
                    >
                      <div className="text-xs font-bold text-gray-500">{aiRoleName}</div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{msg.content}</p>
                      {isTranslated && (
                        <p className="pt-1.5 border-t border-gray-200 dark:border-gray-700 text-xs italic text-gray-500">
                          {msg.translation || dynamicTranslations[msgId] || text('Đang dịch...', 'Translating...')}
                        </p>
                      )}
                      <div className="flex items-center gap-2 pt-1 text-xs">
                        <button
                          type="button"
                          onClick={() => tts?.speak({ id: msgId, text: msg.content, speakRate: tts?.rate || 1 })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 font-semibold hover:border-emerald-500 cursor-pointer"
                        >
                          <Volume2 className="w-3 h-3 text-emerald-600" />
                          <span>{text('Nghe', 'Listen')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleTranslate(msgId, msg.content)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 font-semibold hover:border-blue-500 cursor-pointer"
                        >
                          <Languages className="w-3 h-3 text-blue-500" />
                          <span>{isTranslated ? text('Ẩn dịch', 'Hide') : text('Dịch', 'Translate')}</span>
                        </button>
                      </div>
                    </div>
                  );
                }

                const normalizeGrammarMatch = (str = '') =>
                  str
                    .toLowerCase()
                    .replace(/[.,/#!$%^&*;:{}=\-_`~()?'"]/g, ' ')
                    .replace(/\s+/g, ' ')
                    .trim();

                const msgNormalized = normalizeGrammarMatch(msg.content);
                const inlineCorrection = grammarItems.find((g) => {
                  const gNorm = normalizeGrammarMatch(g.userSentence);
                  if (!gNorm || !msgNormalized) return false;
                  if (msgNormalized === gNorm) return true;
                  const lenRatio =
                    Math.min(msgNormalized.length, gNorm.length) /
                    Math.max(msgNormalized.length, gNorm.length);
                  return (
                    lenRatio >= 0.7 &&
                    (msgNormalized.includes(gNorm) || gNorm.includes(msgNormalized))
                  );
                });

                return (
                  <div key={msgId} className="ml-auto max-w-[85%]">
                    <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/60 p-3.5 space-y-2.5">
                      <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        {text('Bạn', 'You')}
                      </div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{msg.content}</p>

                      {/* Chữa ngữ pháp trực tiếp ngay tại tin nhắn của người học */}
                      {inlineCorrection && (
                        <div className="p-3 rounded-xl bg-white/90 dark:bg-gray-900/70 border border-amber-200/80 dark:border-amber-800/60 space-y-1 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-bold text-emerald-700 dark:text-emerald-400">
                              → "{inlineCorrection.correctedSentence}"
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                tts?.speak({
                                  id: `inline_gram_${msgId}`,
                                  text: inlineCorrection.correctedSentence,
                                  speakRate: 0.92
                                })
                              }
                              className="p-1 rounded-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 hover:text-emerald-600 cursor-pointer shrink-0"
                              title={text('Nghe câu chuẩn', 'Listen corrected sentence')}
                            >
                              <Volume2 className="w-3 h-3" />
                            </button>
                          </div>
                          {inlineCorrection.explanation && (
                            <p className="text-[11px] text-gray-600 dark:text-gray-300 leading-relaxed">
                              {inlineCorrection.explanation}
                            </p>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-end gap-2 pt-1 text-xs">
                        {msg.audioUrl && (
                          <button
                            type="button"
                            onClick={() => handlePlayUserAudio(msgId, msg.audioUrl)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-semibold cursor-pointer ${
                              playingAudioId === msgId
                                ? 'bg-rose-500 text-white border-rose-500'
                                : 'bg-white dark:bg-gray-800 border-rose-200 text-rose-600'
                            }`}
                          >
                            <Mic className="w-3 h-3" />
                            <span>{text('Giọng bạn', 'Your voice')}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => tts?.speak({ id: msgId, text: msg.content, speakRate: tts?.rate || 1 })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 font-semibold hover:border-emerald-500 cursor-pointer"
                        >
                          <Volume2 className="w-3 h-3 text-emerald-600" />
                          <span>{text('Mẫu AI', 'AI model')}</span>
                        </button>
                        {onToggleSaveSentence && (
                          <button
                            type="button"
                            onClick={() => onToggleSaveSentence(msgId)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-semibold cursor-pointer ${
                              isSaved
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                            }`}
                          >
                            <Bookmark className={`w-3 h-3 ${isSaved ? 'fill-current' : ''}`} />
                            <span>{isSaved ? text('Đã lưu', 'Saved') : text('Lưu câu', 'Save')}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
