import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, Flame, Zap, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { getGameRecordsApi } from '../services/gameService';
import { getVocabulariesApi, getVocabCategoriesApi, getPresetVocabSetsApi } from '../services/vocabularyService';
import { getScenariosApi } from '../services/scenarioService';
import { DEFAULT_SCENARIOS } from '../utils/defaultScenarios';

const GAME_SOURCE_STORAGE_KEY = 'speaking_ai_game_source';

function WordMatchIllustration() {
  return (
    <svg viewBox="0 0 260 130" className="w-full h-32" fill="none" aria-hidden="true">
      <rect width="260" height="130" rx="16" className="fill-sky-50 dark:fill-slate-900/80" />
      {/* Mảnh ghép xanh bên trái */}
      <path
        d="M52 38h44a8 8 0 0 1 8 8v9a9 9 0 1 0 0 18v11a8 8 0 0 1-8 8H52a8 8 0 0 1-8-8V46a8 8 0 0 1 8-8z"
        className="fill-blue-500"
      />
      <rect x="57" y="59" width="30" height="7" rx="3.5" fill="white" fillOpacity="0.9" />
      <rect x="57" y="70" width="20" height="5" rx="2.5" fill="white" fillOpacity="0.65" />

      {/* Mảnh ghép đỏ bên phải */}
      <path
        d="M148 38h46a8 8 0 0 1 8 8v38a8 8 0 0 1-8 8h-46a8 8 0 0 1-8-8V73a9 9 0 1 1 0-18v-9a8 8 0 0 1 8-8z"
        className="fill-rose-500"
      />
      <rect x="155" y="59" width="32" height="7" rx="3.5" fill="white" fillOpacity="0.9" />
      <rect x="155" y="70" width="22" height="5" rx="2.5" fill="white" fillOpacity="0.65" />

      {/* Tia sét ở giữa */}
      <circle cx="130" cy="64" r="18" className="fill-amber-400/25" />
      <path
        d="M134 39l-14 25h11l-4 24 15-26h-11l3-23z"
        className="fill-amber-400 stroke-amber-600"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SentenceBridgeIllustration() {
  return (
    <svg viewBox="0 0 260 130" className="w-full h-32" fill="none" aria-hidden="true">
      <rect width="260" height="130" rx="16" className="fill-emerald-50 dark:fill-slate-900/80" />
      {/* Sông phía dưới */}
      <path d="M68 106h124v24H68z" className="fill-sky-400/75 dark:fill-sky-700/70" />
      <path d="M78 116c12-4 24 4 36 0s24 4 36 0 24 4 34 0" stroke="white" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round" />

      {/* Mỏm đá trái & phải */}
      <path d="M0 78h74l10 52H0z" className="fill-stone-600 dark:fill-stone-700" />
      <path d="M0 78h74l4 8H0z" className="fill-emerald-600" />
      <path d="M186 78h74v52h-84z" className="fill-stone-600 dark:fill-stone-700" />
      <path d="M186 78h74v8h-78z" className="fill-emerald-600" />

      {/* Nhịp cầu gỗ ghép dở */}
      <rect x="76" y="79" width="28" height="8" rx="3" className="fill-amber-600 stroke-amber-800" strokeWidth="1.2" />
      <rect x="108" y="79" width="28" height="8" rx="3" className="fill-amber-600 stroke-amber-800" strokeWidth="1.2" />
      <rect x="142" y="79" width="38" height="8" rx="3" className="fill-amber-400/35 stroke-amber-600/60" strokeDasharray="4 3" strokeWidth="1.4" />

      {/* Tấm ván đang bay vào */}
      <rect x="122" y="42" width="44" height="14" rx="4" transform="rotate(-7 122 42)" className="fill-amber-500 stroke-amber-800" strokeWidth="1.3" />
      <rect x="131" y="47" width="24" height="4" rx="2" transform="rotate(-7 131 47)" fill="white" fillOpacity="0.9" />

      {/* Mascot bên bờ trái */}
      <circle cx="46" cy="60" r="14" className="fill-emerald-500" />
      <circle cx="42" cy="57" r="2.2" fill="white" />
      <circle cx="51" cy="57" r="2.2" fill="white" />
      <circle cx="42.4" cy="57" r="1" fill="#111827" />
      <circle cx="51.4" cy="57" r="1" fill="#111827" />
      <path d="M42 63c2.5 2.5 6.5 2.5 9 0" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="40" y="73" width="4" height="6" rx="2" className="fill-emerald-700" />
      <rect x="49" y="73" width="4" height="6" rx="2" className="fill-emerald-700" />

      {/* Cờ đích bên phải */}
      <line x1="224" y1="45" x2="224" y2="78" className="stroke-stone-700 dark:stroke-stone-300" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M225 46l18 7-18 7z" className="fill-rose-500" />
    </svg>
  );
}

function BubblePopIllustration() {
  return (
    <svg viewBox="0 0 260 130" className="w-full h-32" fill="none" aria-hidden="true">
      <rect width="260" height="130" rx="16" className="fill-cyan-50 dark:fill-slate-900/80" />
      {/* Bong bóng phụ */}
      <circle cx="56" cy="86" r="18" className="fill-sky-300/45 stroke-sky-400" strokeWidth="1.5" />
      <circle cx="50" cy="79" r="4" fill="white" fillOpacity="0.8" />

      <circle cx="206" cy="44" r="15" className="fill-cyan-300/45 stroke-cyan-400" strokeWidth="1.5" />
      <circle cx="201" cy="39" r="3" fill="white" fillOpacity="0.8" />

      <circle cx="196" cy="94" r="20" className="fill-sky-300/40 stroke-sky-400" strokeWidth="1.5" />
      <circle cx="189" cy="86" r="4.5" fill="white" fillOpacity="0.8" />

      {/* Bong bóng mục tiêu ở giữa */}
      <circle cx="130" cy="64" r="34" className="fill-emerald-400/25 stroke-emerald-500" strokeWidth="2.2" />
      <circle cx="116" cy="48" r="6" fill="white" fillOpacity="0.85" />
      <rect x="108" y="61" width="44" height="7" rx="3.5" className="fill-emerald-700 dark:fill-emerald-300" />

      {/* Hồng tâm ngắm */}
      <circle cx="130" cy="64" r="42" className="stroke-rose-500/80" strokeWidth="1.8" strokeDasharray="5 4" />
      <line x1="130" y1="14" x2="130" y2="27" className="stroke-rose-500" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="130" y1="101" x2="130" y2="114" className="stroke-rose-500" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="80" y1="64" x2="93" y2="64" className="stroke-rose-500" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="167" y1="64" x2="180" y2="64" className="stroke-rose-500" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export default function GamesPage() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);

  const [records, setRecords] = useState({
    word_match: { bestScore: 0, bestStreak: 0, gamesPlayed: 0 },
    sentence_bridge: { bestScore: 0, bestStreak: 0, gamesPlayed: 0 },
    bubble_pop: { bestScore: 0, bestStreak: 0, gamesPlayed: 0 }
  });
  const [vocabularies, setVocabularies] = useState([]);
  const [collections, setCollections] = useState([]);
  const [customCategories, setCustomCategories] = useState([]);
  const [presetSets, setPresetSets] = useState([]);
  const [scenariosList, setScenariosList] = useState(DEFAULT_SCENARIOS);
  const [loading, setLoading] = useState(true);

  // Nguồn từ vựng chọn sẵn trước khi bấm vào bất kỳ trò chơi nào
  const [selectedSource, setSelectedSource] = useState(() => {
    try {
      return localStorage.getItem(GAME_SOURCE_STORAGE_KEY) || 'personal';
    } catch {
      return 'personal';
    }
  });
  const [isDeckPickerOpen, setIsDeckPickerOpen] = useState(false);
  const [sourceTab, setSourceTab] = useState(() =>
    selectedSource.startsWith('scenario:') ? 'scenarios' : 'decks'
  ); // 'decks' | 'scenarios'

  useEffect(() => {
    let active = true;
    const loadHubData = async () => {
      setLoading(true);
      try {
        const [recRes, vocabRes, catRes, presetRes, scRes] = await Promise.all([
          getGameRecordsApi().catch(() => null),
          getVocabulariesApi().catch(() => null),
          getVocabCategoriesApi().catch(() => null),
          getPresetVocabSetsApi().catch(() => null),
          getScenariosApi().catch(() => null)
        ]);
        if (!active) return;

        if (recRes?.data) setRecords(recRes.data);
        if (vocabRes?.data) {
          setVocabularies(vocabRes.data.vocabularies || []);
          setCollections(vocabRes.data.collections || []);
        }
        setCustomCategories(catRes?.data || vocabRes?.data?.customCategories || []);
        setPresetSets(presetRes?.data || []);
        if (scRes?.data?.scenarios?.length > 0) {
          setScenariosList(scRes.data.scenarios);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHubData();
    return () => {
      active = false;
    };
  }, []);

  const srsPriorityCount = useMemo(() => {
    const nowPlus24h = Date.now() + 24 * 60 * 60 * 1000;
    return vocabularies.filter((v) => {
      const isDueSoon = v.nextReviewAt && new Date(v.nextReviewAt).getTime() <= nowPlus24h;
      return v.masteryStatus === 'new' || v.masteryStatus === 'learning' || isDueSoon;
    }).length;
  }, [vocabularies]);

  const cefrOptions = useMemo(() => {
    return ['A1', 'A2', 'B1', 'B2', 'C1'].map((lvl) => ({
      value: `cefr:${lvl}`,
      label: text(`Trình độ ${lvl} (Từ vựng hội thoại chuẩn)`, `CEFR ${lvl} Vocabulary`),
      title: text(`Trình độ ${lvl}`, `CEFR ${lvl}`)
    }));
  }, [isEnMode]);

  const scenarioOptions = useMemo(() => {
    const savedMap = new Map(
      collections
        .filter((c) => c.type === 'scenario')
        .map((c) => [String(c.scenarioId), c.count || 0])
    );

    const list = scenariosList.map((sc) => {
      const savedCnt = savedMap.get(String(sc._id)) || 0;
      const sampleCnt = Array.isArray(sc.sampleVocabularies) ? sc.sampleVocabularies.length : 0;
      const title = isEnMode ? sc.title : sc.titleVi || sc.title;
      return {
        value: `scenario:${sc._id}`,
        savedCnt,
        label:
          savedCnt > 0
            ? `${title} (${savedCnt} ${text('đã lưu', 'saved')})`
            : `${title}${sampleCnt > 0 ? ` (${sampleCnt} ${text('từ mẫu', 'words')})` : ''}`,
        title
      };
    });

    return list.sort((a, b) => b.savedCnt - a.savedCnt);
  }, [collections, scenariosList, isEnMode]);

  const customOptions = useMemo(() => {
    return customCategories
      .filter((c) => (c.count || 0) > 0)
      .map((c) => ({
        value: `custom:${c.name}`,
        label: `${c.name} (${c.count} ${text('từ', 'words')})`,
        title: c.name,
        count: c.count || 0
      }));
  }, [customCategories, isEnMode]);

  const presetOptions = useMemo(() => {
    return presetSets
      .filter((p) => p.savedCount > 0)
      .map((p) => ({
        value: `preset:${p.slug}`,
        label: `${isEnMode ? p.titleEn : p.titleVi} (${p.savedCount} ${text('đã lưu', 'saved')})`,
        title: isEnMode ? p.titleEn : p.titleVi,
        count: p.savedCount || 0
      }));
  }, [presetSets, isEnMode]);

  const selectedSourceTitle = useMemo(() => {
    if (selectedSource === 'personal') {
      return text('Sổ từ cá nhân', 'Personal Notebook');
    }
    const found =
      cefrOptions.find((o) => o.value === selectedSource) ||
      scenarioOptions.find((o) => o.value === selectedSource) ||
      customOptions.find((o) => o.value === selectedSource) ||
      presetOptions.find((o) => o.value === selectedSource);
    return found?.title || '';
  }, [selectedSource, cefrOptions, scenarioOptions, customOptions, presetOptions, isEnMode]);

  useEffect(() => {
    try {
      localStorage.setItem(GAME_SOURCE_STORAGE_KEY, selectedSource);
    } catch {
      // ignore storage errors
    }
  }, [selectedSource]);

  useEffect(() => {
    if (loading || selectedSource === 'personal') return;
    const isValid =
      cefrOptions.some((o) => o.value === selectedSource) ||
      customOptions.some((o) => o.value === selectedSource) ||
      presetOptions.some((o) => o.value === selectedSource) ||
      scenarioOptions.some((o) => o.value === selectedSource);
    if (!isValid) {
      setSelectedSource('personal');
    }
  }, [loading, selectedSource, cefrOptions, customOptions, presetOptions, scenarioOptions]);

  const games = [
    {
      id: 'word_match',
      slug: 'word-match',
      minWords: 6,
      title: text('Nối từ', 'Word Match'),
      description: text(
        'Ghép cặp thẻ Anh - Việt tương ứng trước khi hết giờ.',
        'Match English and Vietnamese card pairs before time runs out.'
      ),
      statLabel: text('Điểm cao nhất:', 'Best Score:'),
      statValue: records.word_match?.bestScore || 0,
      StatIcon: Trophy,
      Illustration: WordMatchIllustration
    },
    {
      id: 'sentence_bridge',
      slug: 'sentence-bridge',
      minWords: 5,
      title: text('Xây cầu', 'Sentence Bridge'),
      description: text(
        'Sắp xếp các từ bị xáo trộn thành câu hoàn chỉnh để nối nhịp cầu qua sông.',
        'Arrange scrambled words into a complete sentence to bridge the river.'
      ),
      statLabel: text('Chuỗi thắng:', 'Win Streak:'),
      statValue: records.sentence_bridge?.bestStreak || 0,
      StatIcon: Flame,
      Illustration: SentenceBridgeIllustration
    },
    {
      id: 'bubble_pop',
      slug: 'bubble-pop',
      minWords: 8,
      title: text('Bắn bong bóng', 'Bubble Pop'),
      description: text(
        'Nhắm bắn chính xác bong bóng chứa từ tiếng Anh khớp với nghĩa gợi ý.',
        'Aim and pop the rising English word bubble matching the Vietnamese meaning.'
      ),
      statLabel: text('Kỷ lục cá nhân:', 'Personal Best:'),
      statValue: records.bubble_pop?.bestScore || 0,
      StatIcon: Zap,
      Illustration: BubblePopIllustration
    }
  ];

  const handleSelectSource = (value) => {
    setSelectedSource(value);
    setIsDeckPickerOpen(false);
  };

  const handleStartGame = (game) => {
    if (!game) return;
    const params = new URLSearchParams();
    params.set('source', selectedSource);
    navigate(`/games/${game.slug}?${params.toString()}`, {
      state: { sourceTitle: selectedSourceTitle }
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-12 animate-fadeIn">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
          {text('Trò chơi', 'Games')}
        </h1>

        <button
          type="button"
          onClick={() => {
            setSourceTab(selectedSource.startsWith('scenario:') ? 'scenarios' : 'decks');
            setIsDeckPickerOpen(true);
          }}
          className="px-4 py-2 rounded-xl border border-emerald-600/40 bg-emerald-50/70 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-xs font-extrabold text-emerald-700 dark:text-emerald-300 transition cursor-pointer shrink-0"
        >
          {text('Đổi bộ từ', 'Change Deck')}
        </button>
      </div>

      {/* Modal chọn bộ từ: Bộ từ | Từ vựng theo tình huống */}
      {isDeckPickerOpen && (
        <div
          onClick={() => setIsDeckPickerOpen(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base sm:text-lg font-black text-gray-900 dark:text-white">
                {text('Chọn bộ từ vựng', 'Choose Vocabulary Deck')}
              </h3>
              <button
                type="button"
                onClick={() => setIsDeckPickerOpen(false)}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                aria-label={text('Đóng', 'Close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-gray-100 dark:bg-gray-900">
              <button
                type="button"
                onClick={() => setSourceTab('decks')}
                className={`py-2 px-3 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                  sourceTab === 'decks'
                    ? 'bg-white dark:bg-gray-800 text-emerald-700 dark:text-emerald-400 shadow-2xs'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                {text('Bộ từ', 'Word Decks')}
              </button>
              <button
                type="button"
                onClick={() => setSourceTab('scenarios')}
                className={`py-2 px-3 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                  sourceTab === 'scenarios'
                    ? 'bg-white dark:bg-gray-800 text-emerald-700 dark:text-emerald-400 shadow-2xs'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                {text('Từ vựng theo tình huống', 'Scenario Vocabulary')}
              </button>
            </div>

            {sourceTab === 'decks' ? (
              <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                <button
                  type="button"
                  onClick={() => handleSelectSource('personal')}
                  className={`w-full text-left p-3 rounded-xl border-2 transition cursor-pointer flex items-center justify-between gap-3 ${
                    selectedSource === 'personal'
                      ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/35'
                      : 'border-gray-200 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-900/50 hover:border-emerald-300'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-gray-900 dark:text-white">
                      {text('Sổ từ cá nhân (Ưu tiên SRS)', 'Personal Notebook (SRS Priority)')}
                    </p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                      {vocabularies.length > 0
                        ? text(
                            `Ưu tiên ${srsPriorityCount} từ "Mới học" hoặc "Sắp đến hạn ôn (SRS)"`,
                            `Prioritizes ${srsPriorityCount} new or SRS-due words`
                          )
                        : text(
                            'Sổ từ hiện trống — tự động dùng bộ từ gợi ý chuẩn.',
                            'Empty notebook — starter words loaded automatically.'
                          )}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                    {vocabularies.length} {text('từ', 'words')}
                  </span>
                </button>

                <div className="space-y-1.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 px-1">
                    {text('Theo trình độ CEFR', 'By CEFR Level')}
                  </p>
                  <div className="grid grid-cols-5 gap-1.5">
                    {cefrOptions.map((opt) => {
                      const lvl = opt.value.slice('cefr:'.length);
                      const isSelected = selectedSource === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleSelectSource(opt.value)}
                          className={`py-2 rounded-xl border text-xs font-extrabold transition cursor-pointer ${
                            isSelected
                              ? 'border-emerald-500 bg-emerald-600 text-white shadow-2xs'
                              : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-200 hover:border-emerald-400'
                          }`}
                        >
                          {lvl}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {customOptions.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 px-1">
                      {text('Danh mục của tôi', 'My Categories')}
                    </p>
                    <div className="space-y-1.5">
                      {customOptions.map((opt) => {
                        const isSelected = selectedSource === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => handleSelectSource(opt.value)}
                            className={`w-full text-left px-3 py-2 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                              isSelected
                                ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/35'
                                : 'border-gray-200/80 dark:border-gray-700 bg-white dark:bg-gray-900/40 hover:border-emerald-300'
                            }`}
                          >
                            <span className="text-xs font-bold text-gray-900 dark:text-white truncate">
                              {opt.title}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {opt.count < 6 && (
                                <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                                  {text('Tự bổ sung', 'Auto-fill')}
                                </span>
                              )}
                              <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-[11px] font-bold text-gray-600 dark:text-gray-300">
                                {opt.count} {text('từ', 'w')}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {presetOptions.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 px-1">
                      {text('Bộ từ chuẩn đã lưu', 'Saved Word Lists')}
                    </p>
                    <div className="space-y-1.5">
                      {presetOptions.map((opt) => {
                        const isSelected = selectedSource === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => handleSelectSource(opt.value)}
                            className={`w-full text-left px-3 py-2 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                              isSelected
                                ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/35'
                                : 'border-gray-200/80 dark:border-gray-700 bg-white dark:bg-gray-900/40 hover:border-emerald-300'
                            }`}
                          >
                            <span className="text-xs font-bold text-gray-900 dark:text-white truncate">
                              {opt.title}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {opt.count < 6 && (
                                <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                                  {text('Tự bổ sung', 'Auto-fill')}
                                </span>
                              )}
                              <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-[11px] font-bold text-gray-600 dark:text-gray-300">
                                {opt.count} {text('đã lưu', 'saved')}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-1">
                {scenarioOptions.map((opt) => {
                  const isSelected = selectedSource === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelectSource(opt.value)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/35'
                          : 'border-gray-200/80 dark:border-gray-700 bg-white dark:bg-gray-900/40 hover:border-emerald-300'
                      }`}
                    >
                      <span className="text-xs font-bold text-gray-900 dark:text-white truncate">
                        {opt.title}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-[11px] font-bold text-gray-600 dark:text-gray-300 shrink-0">
                        {opt.savedCnt > 0
                          ? `${opt.savedCnt} ${text('đã lưu', 'saved')}`
                          : text('Từ mẫu chuẩn', 'Standard')}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3 Thẻ trò chơi (nhấn là vào chơi ngay với bộ từ đã chọn) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {games.map((game) => {
          const { Illustration, StatIcon } = game;
          return (
            <div
              key={game.id}
              onClick={() => handleStartGame(game)}
              className="group rounded-3xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 hover:border-emerald-500 dark:hover:border-emerald-500 p-4 shadow-2xs hover:shadow-md transition space-y-3.5 cursor-pointer"
            >
              <div className="relative rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700/70">
                <Illustration />
                <div className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 dark:bg-gray-900/90 backdrop-blur-xs border border-gray-200/80 dark:border-gray-700 text-[11px] font-bold text-gray-700 dark:text-gray-200 shadow-2xs">
                  <StatIcon className="w-3 h-3 text-amber-500 shrink-0" />
                  <span>
                    {loading ? '...' : `${game.statLabel} ${game.statValue}`}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <h2 className="text-lg font-black text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                  {game.title}
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  {game.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
