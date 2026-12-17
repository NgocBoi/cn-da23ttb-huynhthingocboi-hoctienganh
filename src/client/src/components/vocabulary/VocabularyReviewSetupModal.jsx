import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Layers, Sparkles, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { startVocabSpeakingSessionApi } from '../../services/sessionService';

const WORD_LIMIT_OPTIONS = [
  { id: 5, labelVi: '5 từ', labelEn: '5' },
  { id: 10, labelVi: '10 từ', labelEn: '10' },
  { id: 15, labelVi: '15 từ', labelEn: '15' },
  { id: 20, labelVi: '20 từ', labelEn: '20' },
  { id: 'all', labelVi: 'Tất cả', labelEn: 'All' }
];

function ModeIllustration({ type }) {
  if (type === 'multiple_choice') {
    return (
      <svg viewBox="0 0 180 86" className="w-full h-14" fill="none" aria-hidden="true">
        <rect x="18" y="10" width="144" height="22" rx="7" className="fill-white dark:fill-gray-800 stroke-gray-200 dark:stroke-gray-700" strokeWidth="1.5" />
        <rect x="28" y="18" width="52" height="6" rx="3" className="fill-gray-300 dark:fill-gray-600" />
        <circle cx="146" cy="21" r="5" className="fill-gray-200 dark:fill-gray-700" />

        <rect x="18" y="38" width="144" height="24" rx="7" className="fill-emerald-500/15 stroke-emerald-500" strokeWidth="1.8" />
        <rect x="28" y="47" width="70" height="6" rx="3" className="fill-emerald-600 dark:fill-emerald-400" />
        <circle cx="146" cy="50" r="7" className="fill-emerald-600" />
        <path d="M142.5 50l2.3 2.3 4.7-4.7" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

        <rect x="18" y="68" width="144" height="14" rx="5" className="fill-white/70 dark:fill-gray-800/70 stroke-gray-200 dark:stroke-gray-700" strokeWidth="1.2" />
      </svg>
    );
  }

  if (type === 'listen_type') {
    return (
      <svg viewBox="0 0 180 86" className="w-full h-14" fill="none" aria-hidden="true">
        <circle cx="48" cy="30" r="17" className="fill-emerald-600" />
        <path d="M43 26v8h4l5 4V22l-5 4h-4z" fill="white" />
        <path d="M72 22c3.5 4 3.5 12 0 16" className="stroke-emerald-500" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M80 17c5.5 7 5.5 19 0 26" className="stroke-emerald-400" strokeWidth="2.4" strokeLinecap="round" />

        <rect x="96" y="23" width="64" height="14" rx="7" className="fill-white dark:fill-gray-800 stroke-gray-200 dark:stroke-gray-700" strokeWidth="1.4" />
        <rect x="106" y="28" width="44" height="4" rx="2" className="fill-emerald-500/70" />

        <rect x="22" y="56" width="136" height="20" rx="8" className="fill-white dark:fill-gray-800 stroke-emerald-500" strokeWidth="1.6" />
        <rect x="34" y="64" width="48" height="4" rx="2" className="fill-gray-800 dark:fill-gray-200" />
        <line x1="86" y1="60" x2="86" y2="72" className="stroke-emerald-600" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'flashcard') {
    return (
      <svg viewBox="0 0 180 86" className="w-full h-14" fill="none" aria-hidden="true">
        <rect x="38" y="16" width="114" height="58" rx="10" transform="rotate(-4 38 16)" className="fill-emerald-500/15 stroke-emerald-400/70" strokeWidth="1.5" />
        <rect x="32" y="12" width="116" height="60" rx="10" className="fill-white dark:fill-gray-800 stroke-emerald-500" strokeWidth="1.8" />
        <rect x="58" y="30" width="64" height="8" rx="4" className="fill-gray-800 dark:fill-gray-100" />
        <rect x="68" y="45" width="44" height="5" rx="2.5" className="fill-emerald-500/70" />
        <circle cx="132" cy="24" r="6" className="fill-emerald-50 dark:fill-emerald-950" />
        <path d="M129.5 24a2.8 2.8 0 0 1 4.6-2.1m.4 2.1a2.8 2.8 0 0 1-4.6 2.1" className="stroke-emerald-600" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'ai_speaking') {
    return (
      <svg viewBox="0 0 180 86" className="w-full h-14" fill="none" aria-hidden="true">
        <rect x="16" y="10" width="96" height="26" rx="10" className="fill-white dark:fill-gray-800 stroke-gray-200 dark:stroke-gray-700" strokeWidth="1.5" />
        <rect x="26" y="19" width="52" height="5" rx="2.5" className="fill-gray-300 dark:fill-gray-600" />
        <rect x="82" y="18" width="22" height="7" rx="3.5" className="fill-emerald-500/20 stroke-emerald-500" strokeWidth="1.2" />

        <rect x="64" y="44" width="100" height="28" rx="10" className="fill-emerald-600" />
        <rect x="76" y="53" width="44" height="5" rx="2.5" fill="white" fillOpacity="0.9" />
        <rect x="76" y="62" width="64" height="4" rx="2" fill="white" fillOpacity="0.55" />

        <circle cx="34" cy="58" r="15" className="fill-emerald-500/15 stroke-emerald-500" strokeWidth="1.8" />
        <rect x="30.5" y="49" width="7" height="12" rx="3.5" className="fill-emerald-600" />
        <path d="M26.5 58a7.5 7.5 0 0 0 15 0M34 65.5v3" className="stroke-emerald-600" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  // make_sentence
  return (
    <svg viewBox="0 0 180 86" className="w-full h-14" fill="none" aria-hidden="true">
      <rect x="18" y="14" width="144" height="56" rx="12" className="fill-white dark:fill-gray-800 stroke-gray-200 dark:stroke-gray-700" strokeWidth="1.6" />
      <rect x="30" y="25" width="38" height="7" rx="3.5" className="fill-gray-300 dark:fill-gray-600" />
      <rect x="74" y="24" width="46" height="9" rx="4.5" className="fill-emerald-500/20 stroke-emerald-500" strokeWidth="1.3" />
      <rect x="80" y="27" width="34" height="3" rx="1.5" className="fill-emerald-700 dark:fill-emerald-400" />
      <rect x="126" y="25" width="24" height="7" rx="3.5" className="fill-gray-300 dark:fill-gray-600" />
      <rect x="30" y="42" width="92" height="6" rx="3" className="fill-gray-200 dark:fill-gray-700" />
      <circle cx="144" cy="54" r="11" className="fill-emerald-600" />
      <path d="M140 57l6.5-6.5 2 2L142 59h-2v-2z" fill="white" />
    </svg>
  );
}

const formatDatasetTitle = (slug) => {
  if (!slug) return '';
  return slug
    .replace(/^oxford-3000-/, 'Oxford 3000 · ')
    .replace(/^oxford-5000-/, 'Oxford 5000 · ')
    .replace(/^ngsl-band-/, 'NGSL Band ')
    .toUpperCase();
};

export default function VocabularyReviewSetupModal({
  isOpen,
  onClose,
  vocabularies = [],
  collections = [],
  customCategories = [],
  dueCount = 0,
  defaultSourceKey = 'random',
  previewSet = null
}) {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);

  const [selectedSource, setSelectedSource] = useState(defaultSourceKey || 'random');
  const [wordLimit, setWordLimit] = useState(10);
  const [startingSpeaking, setStartingSpeaking] = useState(false);
  const [speakingError, setSpeakingError] = useState('');
  const [showWordPreview, setShowWordPreview] = useState(false);

  // Build available collections cleanly from DB props
  const sourceGroups = useMemo(() => {
    const scenarioOptions = collections
      .filter((c) => c.type === 'scenario' && (c.count || 0) > 0)
      .map((c) => ({
        key: `scenario:${c.scenarioId}`,
        title: isEnMode ? c.subtitle || c.title : c.title,
        count: c.count || 0,
        type: 'scenario',
        scenarioId: c.scenarioId
      }));

    const customOptions = customCategories
      .filter((c) => (c.count || 0) > 0)
      .map((c) => ({
        key: `custom:${c.name}`,
        title: c.name,
        count: c.count || 0,
        type: 'custom',
        collectionName: c.name
      }));

    const presetCountMap = new Map();
    vocabularies.forEach((v) => {
      if (v.sourceDataset) {
        presetCountMap.set(v.sourceDataset, (presetCountMap.get(v.sourceDataset) || 0) + 1);
      }
    });
    const presetOptions = Array.from(presetCountMap.entries()).map(([slug, count]) => ({
      key: `preset:${slug}`,
      title: formatDatasetTitle(slug),
      count,
      type: 'preset',
      sourceDataset: slug
    }));

    return { scenarioOptions, customOptions, presetOptions };
  }, [collections, customCategories, vocabularies, isEnMode]);

  const hasPreviewFallbackOption = useMemo(() => {
    if (!previewSet?.key || !Array.isArray(previewSet.cards) || previewSet.cards.length === 0) {
      return false;
    }
    const allExistingKeys = new Set([
      ...sourceGroups.scenarioOptions.map((o) => o.key),
      ...sourceGroups.customOptions.map((o) => o.key),
      ...sourceGroups.presetOptions.map((o) => o.key)
    ]);
    return !allExistingKeys.has(previewSet.key);
  }, [previewSet, sourceGroups]);

  useEffect(() => {
    if (!isOpen) return;
    setSpeakingError('');
    let nextSource = 'random';
    if (defaultSourceKey) {
      const existsInExisting =
        defaultSourceKey === 'random' ||
        defaultSourceKey === 'due' ||
        sourceGroups.scenarioOptions.some((o) => o.key === defaultSourceKey) ||
        sourceGroups.customOptions.some((o) => o.key === defaultSourceKey) ||
        sourceGroups.presetOptions.some((o) => o.key === defaultSourceKey) ||
        (previewSet?.key === defaultSourceKey && previewSet?.cards?.length > 0);
      nextSource = existsInExisting ? defaultSourceKey : 'random';
    }
    setSelectedSource(nextSource);
    setShowWordPreview(nextSource === 'due');
  }, [isOpen, defaultSourceKey, sourceGroups, previewSet]);

  const selectedSourceInfo = useMemo(() => {
    if (selectedSource === 'random') {
      return {
        key: 'random',
        title: text('Ngẫu nhiên (Tất cả từ vựng)', 'Random (All Vocabulary)'),
        count: vocabularies.length,
        isRandom: true
      };
    }
    if (selectedSource === 'due') {
      return {
        key: 'due',
        title: text('Từ đến hạn ôn hôm nay (SRS)', 'SRS Due Today'),
        count: dueCount,
        isDueOnly: true
      };
    }

    const foundScenario = sourceGroups.scenarioOptions.find((o) => o.key === selectedSource);
    if (foundScenario) return foundScenario;

    const foundCustom = sourceGroups.customOptions.find((o) => o.key === selectedSource);
    if (foundCustom) return foundCustom;

    const foundPreset = sourceGroups.presetOptions.find((o) => o.key === selectedSource);
    if (foundPreset) return foundPreset;

    if (previewSet && previewSet.key === selectedSource) {
      return {
        key: previewSet.key,
        title: previewSet.title,
        count: previewSet.cards?.length || 0,
        isPreviewOnly: true
      };
    }

    return {
      key: 'random',
      title: text('Ngẫu nhiên (Tất cả từ vựng)', 'Random (All Vocabulary)'),
      count: vocabularies.length,
      isRandom: true
    };
  }, [selectedSource, vocabularies.length, dueCount, sourceGroups, previewSet, isEnMode]);

  const selectedSourceWords = useMemo(() => {
    const now = Date.now();
    if (selectedSourceInfo.isPreviewOnly && Array.isArray(previewSet?.cards)) {
      return previewSet.cards;
    }
    if (selectedSourceInfo.isDueOnly) {
      return vocabularies.filter(
        (v) =>
          v.masteryStatus !== 'mastered' ||
          (v.nextReviewAt && new Date(v.nextReviewAt).getTime() <= now)
      );
    }
    if (selectedSourceInfo.type === 'scenario') {
      const targetId = String(selectedSourceInfo.scenarioId || '');
      return vocabularies.filter((v) => {
        const s1 = String(v.scenarioId?._id || v.scenarioId || '');
        const s2 = String(v.sourceScenarioId?._id || v.sourceScenarioId || '');
        const inArr =
          Array.isArray(v.scenarioIds) &&
          v.scenarioIds.some((sc) => String(sc?._id || sc || '') === targetId);
        return s1 === targetId || s2 === targetId || inArr;
      });
    }
    if (selectedSourceInfo.type === 'custom') {
      const targetCol = String(selectedSourceInfo.collectionName || '').trim().toLowerCase();
      return vocabularies.filter(
        (v) => String(v.collectionName || '').trim().toLowerCase() === targetCol
      );
    }
    if (selectedSourceInfo.type === 'preset') {
      return vocabularies.filter((v) => v.sourceDataset === selectedSourceInfo.sourceDataset);
    }
    return vocabularies;
  }, [selectedSourceInfo, vocabularies, previewSet]);

  if (!isOpen) return null;

  const modes = [
    {
      id: 'multiple_choice',
      titleVi: 'Chọn từ đúng (Trắc nghiệm)',
      titleEn: 'Multiple Choice',
      descVi: 'Nhìn từ tiếng Anh và chọn nhanh nghĩa tiếng Việt chính xác',
      descEn: 'See the English word and pick the right meaning'
    },
    {
      id: 'listen_type',
      titleVi: 'Nghe và điền',
      titleEn: 'Listen & Type',
      descVi: 'Nghe phát âm chuẩn và nhập lại đúng từ vựng vào ô trống',
      descEn: 'Listen to pronunciation and type the matching word'
    },
    {
      id: 'flashcard',
      titleVi: 'Flashcard',
      titleEn: 'Flashcard',
      descVi: 'Lật thẻ xem nghĩa, IPA, ví dụ và tự đánh giá mức độ nhớ',
      descEn: 'Flip cards to review IPA, meaning, and examples'
    },
    {
      id: 'make_sentence',
      titleVi: 'Đặt câu với từ',
      titleEn: 'Make a Sentence',
      descVi: 'Đặt câu tiếng Anh thực tế với từ và nhận phản hồi AI',
      descEn: 'Write an English sentence with the word and get AI feedback'
    },
    {
      id: 'ai_speaking',
      titleVi: 'Luyện nói',
      titleEn: 'AI Speaking Practice',
      descVi: 'Hội thoại trực tiếp cùng AI — AI tự động dẫn dắt để bạn vận dụng đúng danh sách từ vựng này',
      descEn: 'Speak live with AI — AI steers the conversation so you actively use these vocabulary words'
    }
  ];

  const visibleModes = selectedSourceInfo.isRandom
    ? modes.filter((m) => m.id !== 'ai_speaking')
    : modes;

  const resolveSelectedWordsForSpeaking = (limitCount) => {
    const maxWords = Math.min(limitCount, 15);
    let pool = selectedSourceInfo.isRandom
      ? [...selectedSourceWords].sort(() => Math.random() - 0.5)
      : selectedSourceWords;

    if (selectedSourceInfo.isDueOnly && pool.length === 0) {
      pool = vocabularies;
    }

    if (pool.length === 0 && Array.isArray(previewSet?.cards) && previewSet.cards.length > 0) {
      pool = previewSet.cards;
    }

    return pool.slice(0, maxWords).map((v) => ({
      word: v.word || v.wordOrPhrase || '',
      phonetic: v.phonetic || '',
      meaning: v.meaning || v.meaningVi || '',
      exampleSentence: v.exampleSentence || v.contextSentence || ''
    })).filter((v) => v.word);
  };

  const handleStartMode = async (modeId) => {
    if (selectedSourceInfo.count === 0 || startingSpeaking) return;

    const effectiveLimit = wordLimit === 'all' ? 100 : Number(wordLimit) || 10;

    // Chế độ Luyện nói: khởi tạo phiên Hội thoại AI truyền sẵn danh sách từ vựng mục tiêu
    if (modeId === 'ai_speaking') {
      if (selectedSourceInfo.isRandom) return;
      const targetWords = resolveSelectedWordsForSpeaking(effectiveLimit);
      if (targetWords.length === 0) {
        setSpeakingError(text('Không tìm thấy từ vựng hợp lệ để luyện nói.', 'No valid vocabulary found for speaking.'));
        return;
      }

      try {
        setStartingSpeaking(true);
        setSpeakingError('');
        const res = await startVocabSpeakingSessionApi({
          setTitle: selectedSourceInfo.title,
          vocabularies: targetWords
        });
        const createdSession = res?.data?.session;
        const createdScenario = createdSession?.scenarioSnapshot || res?.data?.scenario;

        if (!createdSession?._id) {
          throw new Error(text('Không thể khởi tạo phiên hội thoại AI.', 'Could not start AI speaking session.'));
        }

        onClose();
        navigate(`/sessions/${createdSession._id}/chat`, {
          state: {
            scenario: createdScenario,
            forceRestart: true
          }
        });
      } catch (err) {
        setSpeakingError(
          err.message ||
            text('Không thể kết nối phòng hội thoại AI. Vui lòng thử lại.', 'Failed to start AI conversation. Please try again.')
        );
      } finally {
        setStartingSpeaking(false);
      }
      return;
    }

    const params = new URLSearchParams();
    params.set('mode', modeId);
    params.set('limit', String(effectiveLimit));

    if (selectedSourceInfo.isRandom) {
      params.set('random', 'true');
      params.set('dueOnly', 'false');
    } else if (selectedSourceInfo.isDueOnly) {
      params.set('dueOnly', 'true');
    } else if (selectedSourceInfo.type === 'scenario') {
      params.set('scenarioId', String(selectedSourceInfo.scenarioId));
      params.set('dueOnly', 'false');
    } else if (selectedSourceInfo.type === 'custom') {
      params.set('collectionName', selectedSourceInfo.collectionName);
      params.set('dueOnly', 'false');
    } else if (selectedSourceInfo.type === 'preset') {
      params.set('sourceDataset', selectedSourceInfo.sourceDataset);
      params.set('dueOnly', 'false');
    }

    const navState = {
      setTitle: selectedSourceInfo.title
    };

    if (previewSet && previewSet.key === selectedSourceInfo.key && Array.isArray(previewSet.cards)) {
      if (selectedSourceInfo.isPreviewOnly) {
        navState.customCards = previewSet.cards.slice(0, effectiveLimit);
      } else {
        navState.fallbackCards = previewSet.cards;
      }
    }

    onClose();
    navigate(`/vocabularies/review?${params.toString()}`, { state: navState });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-gray-900 dark:text-white leading-tight">
                {text('Thiết lập phiên ôn tập', 'Vocabulary Review Setup')}
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                {text(
                  'Chọn bộ từ, số lượng từ và hình thức luyện tập phù hợp',
                  'Choose a word source, count, and your review mode'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition cursor-pointer"
            aria-label={text('Đóng', 'Close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto">
          {/* DIV TRÊN: BỘ SƯU TẬP & SỐ LƯỢNG TỪ CẦN ÔN */}
          <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/70 border border-gray-200/80 dark:border-gray-700/80 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="review-source-select"
                  className="text-xs font-extrabold text-gray-700 dark:text-gray-200"
                >
                  {text('Bộ sưu tập / Nguồn từ vựng', 'Vocabulary Collection / Source')}
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    {text('Sẵn sàng:', 'Available:')} {selectedSourceInfo.count}{' '}
                    {text('từ', 'words')}
                  </span>
                  {selectedSourceWords.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowWordPreview((prev) => !prev)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-[11px] font-bold text-gray-600 dark:text-gray-300 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400 transition cursor-pointer"
                    >
                      <span>{showWordPreview ? text('Ẩn', 'Hide') : text('Xem từ', 'View words')}</span>
                      {showWordPreview ? (
                        <ChevronUp className="w-3 h-3" />
                      ) : (
                        <ChevronDown className="w-3 h-3" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              <select
                id="review-source-select"
                value={selectedSource}
                onChange={(e) => {
                  const nextVal = e.target.value;
                  setSelectedSource(nextVal);
                  setShowWordPreview(nextVal === 'due');
                  setSpeakingError('');
                }}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm font-semibold text-gray-900 dark:text-white outline-none focus:border-emerald-500"
              >
                <option value="random">
                  {text(
                    `Ngẫu nhiên (Tất cả từ của tôi · ${vocabularies.length} từ)`,
                    `Random (All my words · ${vocabularies.length})`
                  )}
                </option>
                <option value="due">
                  {text(
                    `Cần ôn hôm nay (SRS · ${dueCount} từ)`,
                    `Due Today (SRS · ${dueCount})`
                  )}
                </option>

                {hasPreviewFallbackOption && previewSet && (
                  <option value={previewSet.key}>{previewSet.title}</option>
                )}

                {sourceGroups.scenarioOptions.length > 0 && (
                  <optgroup label={text('Tình huống hội thoại AI', 'AI Conversation Scenarios')}>
                    {sourceGroups.scenarioOptions.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.title}
                      </option>
                    ))}
                  </optgroup>
                )}

                {sourceGroups.customOptions.length > 0 && (
                  <optgroup label={text('Danh mục của tôi', 'My Categories')}>
                    {sourceGroups.customOptions.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.title}
                      </option>
                    ))}
                  </optgroup>
                )}

                {sourceGroups.presetOptions.length > 0 && (
                  <optgroup label={text('Bộ từ có sẵn đã lưu', 'Saved Word Lists')}>
                    {sourceGroups.presetOptions.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.title}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>

              {showWordPreview && selectedSourceWords.length > 0 && (
                <div className="mt-2 p-2.5 rounded-xl bg-white dark:bg-gray-800/90 border border-gray-200/80 dark:border-gray-700 max-h-28 overflow-y-auto">
                  <div className="flex flex-wrap gap-1.5">
                    {selectedSourceWords.map((item, idx) => {
                      const wordText = item.word || item.wordOrPhrase || '';
                      const meaningText = item.meaning || item.meaningVi || '';
                      return (
                        <span
                          key={item._id || `${wordText}_${idx}`}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/60 text-[11px]"
                        >
                          <strong className="font-bold text-gray-900 dark:text-white">
                            {wordText}
                          </strong>
                          {meaningText && (
                            <span className="text-gray-500 dark:text-gray-400">
                              · {meaningText}
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-extrabold text-gray-700 dark:text-gray-200">
                {text('Số lượng từ cần ôn', 'Number of Words to Review')}
              </span>
              <div className="flex flex-wrap gap-2">
                {WORD_LIMIT_OPTIONS.map((opt) => {
                  const active = wordLimit === opt.id;
                  return (
                    <button
                      key={String(opt.id)}
                      type="button"
                      onClick={() => setWordLimit(opt.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        active
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                          : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-emerald-500'
                      }`}
                    >
                      {isEnMode ? opt.labelEn : opt.labelVi}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* DIV DƯỚI: 4 HÌNH THỨC ÔN TẬP VỚI HÌNH MINH HỌA & TIÊU ĐỀ */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                {text('Chọn hình thức ôn tập', 'Select Review Mode')}
              </span>
              {selectedSourceInfo.count === 0 && (
                <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  {text('Bộ này hiện chưa có từ nào để ôn', 'No words available in this source')}
                </span>
              )}
            </div>

            {speakingError && (
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-600 dark:text-rose-300">
                {speakingError}
              </div>
            )}

            <div className={`grid grid-cols-2 ${visibleModes.length > 4 ? 'sm:grid-cols-3' : ''} gap-2.5`}>
              {visibleModes.map((m) => {
                const isSpeakingCard = m.id === 'ai_speaking';
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={selectedSourceInfo.count === 0 || startingSpeaking}
                    onClick={() => handleStartMode(m.id)}
                    className="group text-left p-2.5 rounded-xl bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 hover:border-emerald-500 dark:hover:border-emerald-500 hover:shadow-md transition flex flex-col gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <div className="w-full rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100/80 dark:border-emerald-900/50 p-1.5 overflow-hidden">
                      <ModeIllustration type={m.id} />
                    </div>

                    <div className="space-y-0.5 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <h3 className="text-xs font-extrabold text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors flex items-center gap-1 leading-tight">
                          {isSpeakingCard && startingSpeaking && (
                            <Loader2 className="w-3 h-3 animate-spin text-emerald-600 shrink-0" />
                          )}
                          <span>
                            {isSpeakingCard && startingSpeaking
                              ? text('Đang mở...', 'Starting...')
                              : isEnMode
                              ? m.titleEn
                              : m.titleVi}
                          </span>
                        </h3>
                        {(m.id === 'make_sentence' || isSpeakingCard) && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[9px] font-extrabold shrink-0">
                            <Sparkles className="w-2.5 h-2.5" />
                            AI
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-snug line-clamp-2">
                        {isEnMode ? m.descEn : m.descVi}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
