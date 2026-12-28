import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  Search,
  Plus,
  Play,
  ArrowRight,
  ArrowLeft,
  X,
  Trash2,
  Pencil,
  Sparkles,
  Loader2,
  MessageSquare,
  Mic,
  BookOpen,
  FolderOpen,
  Compass,
  Volume2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import {
  getVocabulariesApi,
  createVocabularyApi,
  getVocabCategoriesApi,
  createVocabCategoryApi,
  updateVocabCategoryApi,
  deleteVocabCategoryApi,
  getVocabTopicsApi,
  getFoundationStagesApi,
  getMispronouncedWordsApi,
  lookupDictionaryWordApi
} from '../services/vocabularyService';
import VocabularyReviewSetupModal from '../components/vocabulary/VocabularyReviewSetupModal';
import QuickPronunciationModal from '../components/vocabulary/QuickPronunciationModal';

const CEFR_BADGE_STYLES = {
  A1: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60',
  A2: 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200/80 dark:border-teal-800/60',
  B1: 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200/80 dark:border-sky-800/60',
  B2: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/60',
  C1: 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border-violet-200/80 dark:border-violet-800/60'
};

const INITIAL_STAGE_VISIBLE_COUNT = 24;

export default function VocabularyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user, updateUser } = useAuth();
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);

  // Chỉ giữ đúng 2 Tab chính: 'notebook' (Sổ từ của tôi - mặc định) | 'explore' (Khám phá bộ từ)
  const [activeTab, setActiveTab] = useState(() => {
    const tabParam = searchParams.get('tab');
    if (location.state?.tab === 'explore' || tabParam === 'explore') return 'explore';
    return 'notebook';
  });

  // Dữ liệu từ API
  const [vocabularies, setVocabularies] = useState([]);
  const [collections, setCollections] = useState([]);
  const [customCategories, setCustomCategories] = useState([]);
  const [topicsList, setTopicsList] = useState([]);
  const [foundationLevels, setFoundationLevels] = useState([]);
  const [mispronouncedData, setMispronouncedData] = useState({
    totalCount: 0,
    avgScore: null,
    words: []
  });
  const [stats, setStats] = useState({ total: 0, new: 0, learning: 0, mastered: 0, dueToday: 0 });
  const [loading, setLoading] = useState(true);
  const tts = useSpeechSynthesis({ defaultRate: 0.94 });
  const activeAudioRef = useRef(null);

  // Điều hướng xem tất cả & luyện nhanh tại Tab 1
  const [showAllAiConversations, setShowAllAiConversations] = useState(false);
  const [aiConvSearch, setAiConvSearch] = useState('');
  const [aiConvCefr, setAiConvCefr] = useState('');
  const [showAllFolders, setShowAllFolders] = useState(false);
  const [quickPronWord, setQuickPronWord] = useState(null);

  const playQuickWordAudio = (e, item) => {
    e.stopPropagation();
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    tts.cancel();
    if (item?.audioUrl) {
      const audio = new Audio(item.audioUrl);
      activeAudioRef.current = audio;
      audio.onerror = () => {
        if (activeAudioRef.current === audio) activeAudioRef.current = null;
        tts.speak({ id: `tile_${item.word}`, text: item.word, speakRate: 0.94 });
      };
      audio.play().catch(() => {
        if (activeAudioRef.current === audio) activeAudioRef.current = null;
        tts.speak({ id: `tile_${item.word}`, text: item.word, speakRate: 0.94 });
      });
      return;
    }
    tts.speak({ id: `tile_${item.word}`, text: item.word, speakRate: 0.94 });
  };

  useEffect(() => {
    return () => {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      tts.cancel();
    };
  }, []);

  // Drill-down trong Tab 2 (Khám phá bộ từ)
  const [selectedTopicCategory, setSelectedTopicCategory] = useState(
    () => location.state?.topicCategory || null
  );
  const [selectedCefrLevel, setSelectedCefrLevel] = useState(
    () => location.state?.cefrLevel || null
  );
  const [visibleStageLimit, setVisibleStageLimit] = useState(INITIAL_STAGE_VISIBLE_COUNT);

  // Tìm kiếm dùng chung
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Modal thiết lập ôn tập từ vựng
  const [reviewModalState, setReviewModalState] = useState({
    isOpen: false,
    defaultSourceKey: 'due'
  });

  const openReviewSetupModal = (sourceKey = 'due') => {
    setReviewModalState({ isOpen: true, defaultSourceKey: sourceKey });
  };

  // Modal Tạo / Sửa thư mục
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    description: '',
    firstWord: '',
    firstMeaning: '',
    firstDescription: ''
  });
  const [savingCategory, setSavingCategory] = useState(false);
  const [categoryError, setCategoryError] = useState('');

  // Modal Thêm từ vào thư mục
  const [isAddWordOpen, setIsAddWordOpen] = useState(false);
  const [wordForm, setWordForm] = useState({
    collectionName: '',
    word: '',
    meaning: '',
    description: '',
    phonetic: '',
    partOfSpeech: '',
    exampleSentence: '',
    exampleTranslation: '',
    audioUrl: ''
  });
  const [wordLookupLoading, setWordLookupLoading] = useState(false);
  const [wordLookupInfo, setWordLookupInfo] = useState('');
  const [addingWord, setAddingWord] = useState(false);
  const [addWordError, setAddWordError] = useState('');

  useEffect(() => {
    if (location.state?.tab) {
      setActiveTab(location.state.tab);
    }
    if (location.state?.topicCategory !== undefined) {
      setSelectedTopicCategory(location.state.topicCategory || null);
      if (location.state.topicCategory) setSelectedCefrLevel(null);
    }
    if (location.state?.cefrLevel !== undefined) {
      setSelectedCefrLevel(location.state.cefrLevel || null);
      if (location.state.cefrLevel) setSelectedTopicCategory(null);
    }
  }, [location.state]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [vocabRes, categoriesRes, topicsRes, stagesRes, mispronRes] = await Promise.all([
        getVocabulariesApi().catch(() => null),
        getVocabCategoriesApi().catch(() => null),
        getVocabTopicsApi().catch(() => null),
        getFoundationStagesApi().catch(() => null),
        getMispronouncedWordsApi().catch(() => null)
      ]);

      const fetchedVocabs = vocabRes?.data?.vocabularies || [];
      const fetchedCollections = vocabRes?.data?.collections || [];
      const fetchedCategories =
        categoriesRes?.data || vocabRes?.data?.customCategories || [];
      const fetchedTopics = topicsRes?.data?.topics || [];
      const fetchedLevels = stagesRes?.data?.levels || [];
      const fetchedMispron = mispronRes?.data || { totalCount: 0, avgScore: null, words: [] };

      if (vocabRes?.data) {
        setVocabularies(fetchedVocabs);
        setCollections(fetchedCollections);
        setStats(
          vocabRes.data.stats || { total: 0, new: 0, learning: 0, mastered: 0, dueToday: 0 }
        );
      }
      setCustomCategories(fetchedCategories);
      setTopicsList(fetchedTopics);
      setFoundationLevels(fetchedLevels);
      setMispronouncedData(fetchedMispron);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?._id]);

  // Thư mục mặc định 1: Từ lưu từ hội thoại AI (tách theo từng hội thoại + từ rời nếu có)
  const aiSavedStats = useMemo(() => {
    const aiVocabs = vocabularies.filter(
      (v) =>
        v.sourceType === 'scenario' ||
        Boolean(v.scenarioId) ||
        (Array.isArray(v.scenarioIds) && v.scenarioIds.length > 0) ||
        (Array.isArray(v.contexts) && v.contexts.length > 0) ||
        (!v.collectionName?.trim() && v.sourceType !== 'preset')
    );
    const total = aiVocabs.length;
    const mastered = aiVocabs.filter((v) => v.masteryStatus === 'mastered').length;
    return { total, mastered };
  }, [vocabularies]);

  const filteredScenarioCollections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const scenarioCols = collections.filter((c) => c.type === 'scenario' && (c.count || 0) > 0);
    if (!q) return scenarioCols;
    return scenarioCols.filter((c) => {
      if (
        c.title?.toLowerCase().includes(q) ||
        c.subtitle?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q) ||
        c.cefrLevel?.toLowerCase().includes(q)
      ) {
        return true;
      }
      const scId = String(c.scenarioId || '');
      return vocabularies.some((v) => {
        const s1 = String(v.scenarioId?._id || v.scenarioId || '');
        const inArr =
          Array.isArray(v.scenarioIds) &&
          v.scenarioIds.some((sc) => String(sc?._id || sc) === scId);
        if (s1 !== scId && !inArr) return false;
        return (
          v.word?.toLowerCase().includes(q) ||
          v.meaning?.toLowerCase().includes(q) ||
          v.description?.toLowerCase().includes(q)
        );
      });
    });
  }, [collections, searchQuery, vocabularies]);

  const looseAiStats = useMemo(() => {
    const loose = vocabularies.filter(
      (v) =>
        !v.scenarioId &&
        (!Array.isArray(v.scenarioIds) || v.scenarioIds.length === 0) &&
        (!v.collectionName || !v.collectionName.trim()) &&
        v.sourceType !== 'preset'
    );
    const q = searchQuery.trim().toLowerCase();
    const matched = q
      ? loose.filter(
          (v) =>
            v.word?.toLowerCase().includes(q) ||
            v.meaning?.toLowerCase().includes(q) ||
            v.description?.toLowerCase().includes(q)
        )
      : loose;
    const nowTs = Date.now();
    const due = matched.filter(
      (v) => v.masteryStatus !== 'mastered' || (v.nextReviewAt && new Date(v.nextReviewAt).getTime() <= nowTs)
    ).length;
    return {
      total: matched.length,
      dueCount: due,
      mastered: matched.filter((v) => v.masteryStatus === 'mastered').length
    };
  }, [vocabularies, searchQuery]);

  const allAiViewScenarios = useMemo(() => {
    const q = aiConvSearch.trim().toLowerCase();
    return filteredScenarioCollections.filter((sc) => {
      if (aiConvCefr && String(sc.cefrLevel || '').toUpperCase() !== aiConvCefr) return false;
      if (!q) return true;
      return (
        sc.title?.toLowerCase().includes(q) ||
        sc.subtitle?.toLowerCase().includes(q) ||
        sc.description?.toLowerCase().includes(q)
      );
    });
  }, [filteredScenarioCollections, aiConvSearch, aiConvCefr]);

  // Thư mục cá nhân lọc theo tìm kiếm
  const filteredCustomCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return customCategories;
    return customCategories.filter((cat) => {
      if (
        cat.name?.toLowerCase().includes(q) ||
        cat.description?.toLowerCase().includes(q)
      ) {
        return true;
      }
      return vocabularies.some(
        (v) =>
          v.collectionName?.trim().toLowerCase() === cat.name?.trim().toLowerCase() &&
          (v.word?.toLowerCase().includes(q) ||
            v.meaning?.toLowerCase().includes(q) ||
            v.description?.toLowerCase().includes(q))
      );
    });
  }, [customCategories, searchQuery, vocabularies]);

  // Tab 2: Chủ đề giao tiếp thực tế
  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return topicsList;
    return topicsList.filter((t) => {
      const name = isEnMode ? t.labelEn : t.labelVi;
      const desc = isEnMode ? t.descriptionEn : t.descriptionVi;
      if (name?.toLowerCase().includes(q) || desc?.toLowerCase().includes(q)) {
        return true;
      }
      return t.scenarios?.some(
        (sc) =>
          sc.title?.toLowerCase().includes(q) ||
          sc.titleVi?.toLowerCase().includes(q) ||
          sc.descriptionVi?.toLowerCase().includes(q)
      );
    });
  }, [topicsList, searchQuery, isEnMode]);

  const activeTopic = useMemo(
    () => topicsList.find((t) => t.category === selectedTopicCategory) || null,
    [topicsList, selectedTopicCategory]
  );

  const filteredActiveTopicScenarios = useMemo(() => {
    if (!activeTopic) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeTopic.scenarios || [];
    return (activeTopic.scenarios || []).filter(
      (sc) =>
        sc.title?.toLowerCase().includes(q) ||
        sc.titleVi?.toLowerCase().includes(q) ||
        sc.cefrLevel?.toLowerCase().includes(q) ||
        sc.descriptionVi?.toLowerCase().includes(q)
    );
  }, [activeTopic, searchQuery]);

  // Tab 2: Lộ trình từ vựng nền tảng (A1-C1, mỗi chặng 20 từ)
  const filteredFoundationLevels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return foundationLevels;
    return foundationLevels.filter((lvl) => {
      const title = isEnMode ? lvl.titleEn : lvl.titleVi;
      const desc = isEnMode ? lvl.descriptionEn : lvl.descriptionVi;
      return (
        lvl.level?.toLowerCase().includes(q) ||
        title?.toLowerCase().includes(q) ||
        desc?.toLowerCase().includes(q)
      );
    });
  }, [foundationLevels, searchQuery, isEnMode]);

  const activeLevel = useMemo(
    () => foundationLevels.find((l) => l.level === selectedCefrLevel) || null,
    [foundationLevels, selectedCefrLevel]
  );

  const filteredActiveStages = useMemo(() => {
    if (!activeLevel) return [];
    const allStages = activeLevel.stages || [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allStages;
    return allStages.filter((st) => `chặng ${st.stageNumber} stage ${st.stageNumber}`.includes(q));
  }, [activeLevel, searchQuery]);

  const categoryNames = useMemo(() => {
    return customCategories.map((c) => c.name).filter(Boolean);
  }, [customCategories]);

  // Mở modal Tạo / Sửa thư mục
  const openCreateCategoryModal = () => {
    setEditingCategory(null);
    setCategoryForm({
      name: '',
      description: '',
      firstWord: '',
      firstMeaning: '',
      firstDescription: ''
    });
    setCategoryError('');
    setIsCategoryModalOpen(true);
  };

  const openEditCategoryModal = (e, cat) => {
    e.stopPropagation();
    setEditingCategory(cat);
    setCategoryForm({
      name: cat.name || '',
      description: cat.description || '',
      firstWord: '',
      firstMeaning: '',
      firstDescription: ''
    });
    setCategoryError('');
    setIsCategoryModalOpen(true);
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    const cleanName = categoryForm.name.trim();
    if (!cleanName || savingCategory) return;

    setSavingCategory(true);
    setCategoryError('');
    try {
      if (editingCategory && editingCategory._id) {
        await updateVocabCategoryApi(editingCategory._id, {
          name: cleanName,
          description: categoryForm.description.trim()
        });
      } else {
        await createVocabCategoryApi({
          name: cleanName,
          description: categoryForm.description.trim()
        });

        if (categoryForm.firstWord.trim() && categoryForm.firstMeaning.trim()) {
          const res = await createVocabularyApi({
            word: categoryForm.firstWord.trim(),
            meaning: categoryForm.firstMeaning.trim(),
            description: categoryForm.firstDescription.trim(),
            collectionName: cleanName,
            sourceType: 'custom'
          });
          if (res?.xpAdded > 0 && updateUser && user) {
            updateUser({ xp: (user.xp || 0) + res.xpAdded });
          }
        }
      }

      setIsCategoryModalOpen(false);
      setActiveTab('notebook');
      await loadData();
    } catch (err) {
      setCategoryError(
        err?.response?.data?.message ||
          text('Không thể lưu thư mục.', 'Could not save folder.')
      );
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (e, cat) => {
    e.stopPropagation();
    if (!cat?._id) return;
    const confirmed = window.confirm(
      cat.count > 0
        ? text(
            `Xóa thư mục "${cat.name}"? Các từ bên trong sẽ được giữ lại trong sổ từ vựng của bạn.`,
            `Delete folder "${cat.name}"? Words inside will remain in your vocabulary.`
          )
        : text(`Xóa thư mục trống "${cat.name}"?`, `Delete empty folder "${cat.name}"?`)
    );
    if (!confirmed) return;

    try {
      await deleteVocabCategoryApi(cat._id, false);
      await loadData();
    } catch (err) {
      console.warn('Không thể xóa thư mục:', err.message);
    }
  };

  // Auto-lookup IPA & ví dụ trong modal Thêm từ
  const handleLookupInAddModal = async () => {
    const clean = wordForm.word.trim();
    if (!clean || wordLookupLoading) return;

    setWordLookupLoading(true);
    setWordLookupInfo('');
    try {
      const res = await lookupDictionaryWordApi(clean);
      const data = res?.data;
      if (!data) {
        setWordLookupInfo(text('Không tìm thấy dữ liệu từ điển.', 'No entry found.'));
        return;
      }

      const topEx = data.tatoebaExamples?.[0];
      const fallbackEx = data.definitions?.find((d) => d.example)?.example || '';

      setWordForm((prev) => ({
        ...prev,
        phonetic: data.phonetic || prev.phonetic,
        partOfSpeech: data.partOfSpeech || prev.partOfSpeech,
        audioUrl: data.audioUrl || prev.audioUrl,
        exampleSentence: topEx?.en || fallbackEx || prev.exampleSentence,
        exampleTranslation: topEx?.vi || prev.exampleTranslation,
        meaning: prev.meaning.trim() ? prev.meaning : data.meaningVi || prev.meaning,
        description: prev.description.trim()
          ? prev.description
          : data.definitions?.[0]?.definition || prev.description
      }));

      setWordLookupInfo(
        data.phonetic
          ? `${data.phonetic}${data.partOfSpeech ? ` · ${data.partOfSpeech}` : ''}${
              data.audioUrl ? ' · MP3' : ''
            }`
          : text('Đã tải gợi ý ví dụ', 'Loaded dictionary details')
      );
    } catch {
      setWordLookupInfo(text('Không tra được tự động.', 'Lookup unavailable.'));
    } finally {
      setWordLookupLoading(false);
    }
  };

  const handleAddWordSubmit = async (e) => {
    e.preventDefault();
    if (!wordForm.word.trim() || !wordForm.meaning.trim() || addingWord) return;

    setAddingWord(true);
    setAddWordError('');
    try {
      const targetCol = wordForm.collectionName.trim();
      const res = await createVocabularyApi({
        word: wordForm.word.trim(),
        meaning: wordForm.meaning.trim(),
        description: wordForm.description.trim(),
        phonetic: wordForm.phonetic.trim(),
        partOfSpeech: wordForm.partOfSpeech.trim(),
        exampleSentence: wordForm.exampleSentence.trim(),
        exampleTranslation: wordForm.exampleTranslation.trim(),
        audioUrl: wordForm.audioUrl.trim(),
        collectionName: targetCol,
        sourceType: 'custom'
      });
      if (res?.xpAdded > 0 && updateUser && user) {
        updateUser({ xp: (user.xp || 0) + res.xpAdded });
      }
      setWordForm({
        collectionName: '',
        word: '',
        meaning: '',
        description: '',
        phonetic: '',
        partOfSpeech: '',
        exampleSentence: '',
        exampleTranslation: '',
        audioUrl: ''
      });
      setWordLookupInfo('');
      setIsAddWordOpen(false);
      setActiveTab('notebook');
      await loadData();
    } catch (err) {
      setAddWordError(
        err?.response?.data?.message || text('Không thể lưu từ mới.', 'Could not save word.')
      );
    } finally {
      setAddingWord(false);
    }
  };

  const learningCount = stats.new + stats.learning;

  return (
    <div className="max-w-6xl mx-auto space-y-5 animate-fadeIn pb-12">
      {/* 1. HEADER GỌN (ĐƯA + THÊM TỪ LÊN ĐẦU TRANG CẠNH TÌM KIẾM) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
          {text('Sổ từ vựng', 'Vocabulary Notebook')}
        </h1>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setAddWordError('');
              setWordLookupInfo('');
              setWordForm((prev) => ({
                ...prev,
                collectionName: prev.collectionName || categoryNames[0] || ''
              }));
              setIsAddWordOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{text('Thêm từ', 'Add Word')}</span>
          </button>

          {isSearchOpen ? (
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={text('Tìm thư mục, chủ đề, từ vựng...', 'Search folders, topics, words...')}
                className="w-56 sm:w-64 pl-8 pr-7 py-2 rounded-xl bg-white dark:bg-gray-800 border border-emerald-500 text-xs text-gray-900 dark:text-white outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (searchQuery) {
                    setSearchQuery('');
                  } else {
                    setIsSearchOpen(false);
                  }
                }}
                className="p-1 text-gray-400 hover:text-gray-600 absolute right-1.5 top-1.5 cursor-pointer"
                title={text('Đóng tìm kiếm', 'Close search')}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-bold text-gray-600 dark:text-gray-300 hover:border-emerald-500 hover:text-emerald-600 transition cursor-pointer"
              title={text('Tìm kiếm', 'Search')}
            >
              <Search className="w-3.5 h-3.5" />
              <span>{text('Tìm kiếm', 'Search')}</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. THANH TAB CHÍNH (CHỈ GIỮ ĐÚNG 2 TAB: SỔ TỪ CỦA TÔI | KHÁM PHÁ BỘ TỪ) */}
      <div className="border-b border-gray-200 dark:border-gray-700 flex items-center gap-6 overflow-x-auto">
        <button
          type="button"
          onClick={() => {
            setActiveTab('notebook');
            setSelectedTopicCategory(null);
            setSelectedCefrLevel(null);
          }}
          className={`pb-3 text-sm font-extrabold border-b-2 transition flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'notebook'
              ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>{text('Sổ từ của tôi', 'My Vocabulary')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('explore');
            setShowAllAiConversations(false);
          }}
          className={`pb-3 text-sm font-extrabold border-b-2 transition flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'explore'
              ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>{text('Khám phá bộ từ', 'Explore Word Decks')}</span>
        </button>
      </div>

      {/* =====================================================================
          TAB 1: SỔ TỪ CỦA TÔI (MẶC ĐỊNH MỞ ĐẦU TIÊN)
         ===================================================================== */}
      {activeTab === 'notebook' && showAllAiConversations && (
        /* MÀN HÌNH XEM TẤT CẢ HỘI THOẠI AI (LƯỚI + TÌM KIẾM + LỌC CEFR) */
        <div className="space-y-5 animate-fadeIn">
          <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setShowAllAiConversations(false)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{text('Quay lại Sổ từ của tôi', 'Back to My Vocabulary')}</span>
                </button>
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <h2 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white">
                    {text('Tất cả hội thoại AI đã lưu từ', 'All Saved AI Conversations')}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate('/vocabularies/sets/ai-saved', {
                    state: { fromTab: 'notebook' }
                  })
                }
                className="px-3.5 py-2 rounded-xl border border-emerald-600/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>{text('Mở danh sách gộp tất cả từ', 'Browse All Words List')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="relative flex-1 sm:max-w-sm">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={aiConvSearch}
                  onChange={(e) => setAiConvSearch(e.target.value)}
                  placeholder={text('Tìm tên hội thoại hoặc chủ đề...', 'Search conversation title...')}
                  className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-xs text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                />
                {aiConvSearch && (
                  <button
                    type="button"
                    onClick={() => setAiConvSearch('')}
                    className="p-1 text-gray-400 hover:text-gray-600 absolute right-1.5 top-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {['', 'A1', 'A2', 'B1', 'B2', 'C1'].map((lvl) => (
                  <button
                    key={lvl || 'ALL'}
                    type="button"
                    onClick={() => setAiConvCefr(lvl)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      aiConvCefr === lvl
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {lvl || text('Tất cả trình độ', 'All Levels')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {allAiViewScenarios.length === 0 && (aiConvCefr || aiConvSearch || looseAiStats.total === 0) ? (
            <div className="p-10 text-center rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 text-xs text-gray-500">
              {text('Không tìm thấy hội thoại nào khớp bộ lọc hiện tại.', 'No conversations match your filter.')}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {allAiViewScenarios.map((sc) => {
                const pct =
                  sc.count > 0 ? Math.round((sc.strongCount / sc.count) * 100) : 0;
                return (
                  <div
                    key={sc.id}
                    onClick={() =>
                      navigate(`/vocabularies/sets/scenario:${sc.scenarioId}`, {
                        state: { fromTab: 'notebook' }
                      })
                    }
                    className="group rounded-2xl bg-white dark:bg-gray-800 border border-emerald-200/80 dark:border-emerald-800/50 hover:border-emerald-500 p-4 shadow-2xs hover:shadow-sm transition flex flex-col justify-between space-y-4 cursor-pointer"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold">
                          {sc.cefrLevel || 'A1'}
                        </span>
                        <span className="text-xs font-bold text-gray-600 dark:text-gray-300">
                          {sc.count} {text('từ', 'words')}
                          {(sc.dueCount || 0) > 0 && (
                            <span className="text-amber-600 dark:text-amber-400 font-extrabold ml-1">
                              · {sc.dueCount} {text('cần ôn', 'due')}
                            </span>
                          )}
                        </span>
                      </div>

                      <h3 className="font-extrabold text-sm sm:text-base text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
                        {isEnMode ? sc.subtitle || sc.title : sc.title}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                        {sc.description ||
                          text(
                            'Từ vựng bạn đã lưu và sử dụng trong hội thoại này.',
                            'Vocabulary saved and practiced in this conversation.'
                          )}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-gray-600 dark:text-gray-300">
                          {text('Đã thuộc', 'Mastered')} {sc.strongCount}/{sc.count}
                        </span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          {pct}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}

              {!aiConvCefr && !aiConvSearch && looseAiStats.total > 0 && (() => {
                const loosePct =
                  looseAiStats.total > 0
                    ? Math.round((looseAiStats.mastered / looseAiStats.total) * 100)
                    : 0;
                return (
                  <div
                    onClick={() =>
                      navigate('/vocabularies/sets/ai-saved', {
                        state: { fromTab: 'notebook' }
                      })
                    }
                    className="group rounded-2xl bg-white dark:bg-gray-800 border border-emerald-200/80 dark:border-emerald-800/50 hover:border-emerald-500 p-4 shadow-2xs hover:shadow-sm transition flex flex-col justify-between space-y-4 cursor-pointer"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                          {text('Hội thoại AI', 'AI Chat')}
                        </span>
                        <span className="text-xs font-bold text-gray-600 dark:text-gray-300">
                          {looseAiStats.total} {text('từ', 'words')}
                          {looseAiStats.dueCount > 0 && (
                            <span className="text-amber-600 dark:text-amber-400 font-extrabold ml-1">
                              · {looseAiStats.dueCount} {text('cần ôn', 'due')}
                            </span>
                          )}
                        </span>
                      </div>

                      <h3 className="font-extrabold text-sm sm:text-base text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
                        {text('Từ hội thoại AI khác', 'Other AI Chat Words')}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                        {text(
                          'Các từ vựng được lưu trực tiếp trong khung chat cùng AI.',
                          'Words saved directly from AI chat messages.'
                        )}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-gray-600 dark:text-gray-300">
                          {text('Đã thuộc', 'Mastered')} {looseAiStats.mastered}/{looseAiStats.total}
                        </span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          {loosePct}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                          style={{ width: `${loosePct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      )}

      {activeTab === 'notebook' && !showAllAiConversations && (
        <div className="space-y-6 animate-fadeIn">
          {/* Thanh thống kê nhỏ gọn trên cùng + Nút Ôn tập */}
          <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 p-4 sm:p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                  {text('Cần ôn hôm nay:', 'Due today:')}
                </span>
                <span
                  className={`text-lg font-black ${
                    stats.dueToday > 0
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {stats.dueToday} {text('từ', 'words')}
                </span>
              </div>

              <div className="hidden sm:block h-5 w-px bg-gray-200 dark:bg-gray-700" />

              <div className="flex items-baseline gap-2">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                  {text('Đang học:', 'Learning:')}
                </span>
                <span className="text-lg font-black text-gray-900 dark:text-white">
                  {learningCount}
                </span>
              </div>

              <div className="hidden sm:block h-5 w-px bg-gray-200 dark:bg-gray-700" />

              <div className="flex items-baseline gap-2">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                  {text('Đã thuộc:', 'Mastered:')}
                </span>
                <span className="text-lg font-black text-emerald-700 dark:text-emerald-400">
                  {stats.mastered}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openReviewSetupModal(stats.dueToday > 0 ? 'due' : 'random')}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold shadow-xs transition inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{text('Ôn tập', 'Review')}</span>
            </button>
          </div>

          {/* KHU VỰC 1: TỪ LƯU TỪ HỘI THOẠI AI (HIỂN THỊ 4 HỘI THOẠI GẦN NHẤT + XEM TẤT CẢ) */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <h2 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white">
                  {text('Từ lưu từ hội thoại AI', 'Saved from AI Conversations')}
                </h2>
              </div>

              {(filteredScenarioCollections.length > 0 || looseAiStats.total > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    if (filteredScenarioCollections.length > 0) {
                      setShowAllAiConversations(true);
                    } else {
                      navigate('/vocabularies/sets/ai-saved', {
                        state: { fromTab: 'notebook' }
                      });
                    }
                  }}
                  className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>
                    {filteredScenarioCollections.length > 4
                      ? text(
                          `Xem tất cả (${filteredScenarioCollections.length})`,
                          `View all (${filteredScenarioCollections.length})`
                        )
                      : text('Xem tất cả', 'View all')}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-36 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 animate-pulse"
                  />
                ))}
              </div>
            ) : filteredScenarioCollections.length === 0 && looseAiStats.total === 0 ? (
              <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {text(
                    'Chưa có từ vựng nào được lưu từ hội thoại AI. Khi lưu hoặc dùng từ trong buổi đóng vai, từng hội thoại sẽ hiển thị tại đây.',
                    'No vocabulary saved from AI conversations yet. Words saved or used during roleplay will appear here.'
                  )}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {filteredScenarioCollections.slice(0, 4).map((sc) => {
                  const pct =
                    sc.count > 0 ? Math.round((sc.strongCount / sc.count) * 100) : 0;
                  return (
                    <div
                      key={sc.id}
                      onClick={() =>
                        navigate(`/vocabularies/sets/scenario:${sc.scenarioId}`, {
                          state: { fromTab: 'notebook' }
                        })
                      }
                      className="group rounded-2xl bg-white dark:bg-gray-800 border border-emerald-200/85 dark:border-emerald-800/50 hover:border-emerald-500 p-4 shadow-2xs hover:shadow-sm transition flex flex-col justify-between space-y-3.5 cursor-pointer"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold shrink-0">
                            {sc.cefrLevel || 'A1'}
                          </span>
                          <span className="text-[11px] font-bold text-gray-600 dark:text-gray-300 truncate">
                            {sc.count} {text('từ', 'words')}
                            {(sc.dueCount || 0) > 0 && (
                              <span className="text-amber-600 dark:text-amber-400 font-extrabold">
                                {' '}
                                · {sc.dueCount} {text('cần ôn', 'due')}
                              </span>
                            )}
                          </span>
                        </div>

                        <h3 className="font-extrabold text-sm text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
                          {isEnMode ? sc.subtitle || sc.title : sc.title}
                        </h3>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-gray-500 dark:text-gray-400">
                            {text('Đã thuộc', 'Mastered')} {sc.strongCount}/{sc.count}
                          </span>
                          <span className="font-bold text-emerald-700 dark:text-emerald-400">
                            {pct}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* KHU VỰC 2 (PANEL NỀN AMBER DỊU RIÊNG BIỆT): TỪ PHÁT ÂM CHƯA CHUẨN (TỐI ĐA 6 TỪ + NGHE/LUYỆN TẠI CHỖ) */}
          <section className="rounded-2xl bg-amber-50/55 dark:bg-amber-950/15 border border-amber-200/80 dark:border-amber-900/40 p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <h2 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white">
                  {text('Từ phát âm chưa chuẩn', 'Mispronounced Words')}
                </h2>
                {mispronouncedData.totalCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 text-[11px] font-bold">
                    {mispronouncedData.totalCount} {text('từ', 'words')}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate('/vocabularies/sets/mispronounced', {
                    state: { fromTab: 'notebook' }
                  })
                }
                className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{text('Xem tất cả', 'View all')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {loading ? (
              <div className="h-20 rounded-xl bg-white/70 dark:bg-gray-800/70 animate-pulse" />
            ) : mispronouncedData.totalCount === 0 ? (
              <div
                onClick={() =>
                  navigate('/vocabularies/sets/mispronounced', {
                    state: { fromTab: 'notebook' }
                  })
                }
                className="p-3.5 rounded-xl bg-white/80 dark:bg-gray-800/80 border border-amber-200/70 dark:border-amber-800/40 hover:border-amber-500 transition flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
              >
                <p className="text-xs text-gray-600 dark:text-gray-300">
                  {text(
                    'Chưa có từ phát âm yếu — các từ đạt dưới 75 điểm khi nói cùng AI sẽ tự động xuất hiện tại đây.',
                    'No mispronounced words yet — words scored under 75 during AI speaking will appear here automatically.'
                  )}
                </p>
                <span className="text-xs font-bold text-amber-700 dark:text-amber-400 inline-flex items-center gap-1 shrink-0">
                  <span>{text('Xem chi tiết', 'Details')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {(mispronouncedData.words || []).slice(0, 6).map((item, idx) => (
                  <div
                    key={`${item.word}_${idx}`}
                    onClick={() => setQuickPronWord(item)}
                    className="group p-3 rounded-xl bg-white dark:bg-gray-800 border border-amber-200/80 dark:border-amber-800/50 hover:border-amber-500 hover:shadow-xs transition flex items-center justify-between gap-2.5 cursor-pointer"
                    title={text('Bấm để luyện phát âm nhanh từ này', 'Click to practice pronunciation')}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={(e) => playQuickWordAudio(e, item)}
                        className="p-1.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition shrink-0 cursor-pointer"
                        title={text('Nghe phát âm chuẩn', 'Listen')}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>

                      <div className="min-w-0">
                        <p className="font-extrabold text-sm text-gray-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-300 truncate">
                          {item.word}
                        </p>
                        <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold truncate">
                          {item.meaningVi || item.savedDoc?.meaning || item.word}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-black ${
                          (item.accuracyScore ?? 0) >= 60
                            ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                            : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {item.accuracyScore ?? 0}/100
                      </span>
                      <Mic className="w-3.5 h-3.5 text-gray-400 group-hover:text-emerald-600 transition-colors" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* KHU VỰC 3 (SURFACE TRUNG TÍNH RIÊNG): THƯ MỤC CỦA TÔI (TỐI ĐA 6 THƯ MỤC + THU GỌN/MỞ RỘNG) */}
          <section className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <h2 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white">
                  {text('Thư mục của tôi', 'My Folders')}
                </h2>
                {filteredCustomCategories.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-[11px] font-bold">
                    {filteredCustomCategories.length}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={openCreateCategoryModal}
                className="px-3.5 py-2 rounded-xl border border-emerald-600/40 bg-white dark:bg-gray-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{text('Tạo thư mục', 'New Folder')}</span>
              </button>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-40 rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse"
                  />
                ))}
              </div>
            ) : filteredCustomCategories.length === 0 ? (
              <div className="p-6 text-center rounded-2xl bg-gray-50/80 dark:bg-gray-800/80 border border-gray-200/80 dark:border-gray-700/80 space-y-2.5">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {text(
                    'Bạn chưa có thư mục cá nhân nào. Hãy tạo thư mục để gom các từ vựng tự học theo chủ đề riêng.',
                    'You have no personal folders yet. Create one to organize custom vocabulary.'
                  )}
                </p>
                <button
                  type="button"
                  onClick={openCreateCategoryModal}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{text('Tạo thư mục đầu tiên', 'Create first folder')}</span>
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(showAllFolders
                    ? filteredCustomCategories
                    : filteredCustomCategories.slice(0, 6)
                  ).map((cat) => {
                    const masteryPercent =
                      cat.count > 0 ? Math.round((cat.strongCount / cat.count) * 100) : 0;

                    return (
                      <div
                        key={cat._id || cat.name}
                        onClick={() =>
                          navigate(`/vocabularies/sets/custom:${encodeURIComponent(cat.name)}`, {
                            state: { fromTab: 'notebook' }
                          })
                        }
                        className="group rounded-2xl bg-gray-50/80 dark:bg-gray-800/90 border border-gray-200/90 dark:border-gray-700 hover:bg-white dark:hover:bg-gray-800 hover:border-emerald-400 dark:hover:border-emerald-600 p-4 transition flex flex-col justify-between space-y-3.5 cursor-pointer"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-gray-600 dark:text-gray-300">
                              <FolderOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>{cat.count} {text('từ', 'words')}</span>
                              {(cat.dueCount || 0) > 0 && (
                                <span className="text-amber-600 dark:text-amber-400 font-extrabold">
                                  · {cat.dueCount} {text('cần ôn', 'due')}
                                </span>
                              )}
                            </span>

                            {cat._id && (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={(e) => openEditCategoryModal(e, cat)}
                                  className="p-1 text-gray-400 hover:text-emerald-600 rounded cursor-pointer"
                                  title={text('Sửa thư mục', 'Edit folder')}
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => handleDeleteCategory(e, cat)}
                                  className="p-1 text-gray-400 hover:text-rose-500 rounded cursor-pointer"
                                  title={text('Xóa thư mục', 'Delete folder')}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>

                          <h3 className="font-extrabold text-base text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
                            {cat.name}
                          </h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                            {cat.description ||
                              text('Thư mục từ vựng tự sắp xếp của bạn.', 'Your custom vocabulary folder.')}
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-gray-600 dark:text-gray-300">
                              {text('Đã thuộc', 'Mastered')} {cat.strongCount}/{cat.count}
                            </span>
                            <span className="font-bold text-emerald-700 dark:text-emerald-400">
                              {masteryPercent}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-gray-200/80 dark:bg-gray-700 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                              style={{ width: `${masteryPercent}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {filteredCustomCategories.length > 6 && (
                  <div className="flex justify-center pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAllFolders((prev) => !prev)}
                      className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-emerald-500 text-xs font-bold text-gray-700 dark:text-gray-200 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>
                        {showAllFolders
                          ? text('Thu gọn danh sách thư mục', 'Show fewer folders')
                          : text(
                              `Xem tất cả ${filteredCustomCategories.length} thư mục`,
                              `Show all ${filteredCustomCategories.length} folders`
                            )}
                      </span>
                      {showAllFolders ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}

      {/* =====================================================================
          TAB 2: KHÁM PHÁ BỘ TỪ (CHỦ ĐỀ GIAO TIẾP THỰC TẾ + LỘ TRÌNH NỀN TẢNG)
         ===================================================================== */}
      {activeTab === 'explore' && (
        <div className="space-y-7 animate-fadeIn">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-44 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 animate-pulse"
                />
              ))}
            </div>
          ) : activeTopic ? (
            /* CHI TIẾT CÁC BÀI HỌC NGẮN TRONG 1 CHỦ ĐỀ */
            <div className="space-y-4">
              <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedTopicCategory(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{text('Quay lại Khám phá bộ từ', 'Back to Explore')}</span>
                  </button>
                  <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                    <span className="text-xl">{activeTopic.icon}</span>
                    <h2 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white">
                      {isEnMode ? activeTopic.labelEn : activeTopic.labelVi}
                    </h2>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                      {activeTopic.completedLessonCount || 0}/{activeTopic.scenarioCount}{' '}
                      {text('bài học', 'lessons')}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {isEnMode ? activeTopic.descriptionEn : activeTopic.descriptionVi}
                  </p>
                </div>
              </div>

              {filteredActiveTopicScenarios.length === 0 ? (
                <div className="py-10 text-center bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700 text-xs text-gray-500">
                  {text('Không tìm thấy bài học phù hợp.', 'No matching lessons found.')}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredActiveTopicScenarios.map((sc) => {
                    const totalCore = sc.coreCount || 0;
                    const masteredCore = sc.coreMasteredCount || 0;
                    const savedCore = sc.coreSavedCount || 0;
                    const pct =
                      totalCore > 0 ? Math.round((masteredCore / totalCore) * 100) : 0;

                    return (
                      <div
                        key={sc.scenarioId || sc.slug}
                        onClick={() =>
                          navigate(`/vocabularies/sets/scenario:${sc.scenarioId}`, {
                            state: {
                              fromTab: 'explore',
                              fromTopic: activeTopic.category
                            }
                          })
                        }
                        className="group rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 hover:border-emerald-400 dark:hover:border-emerald-600 p-4 shadow-2xs hover:shadow-sm transition flex flex-col justify-between space-y-4 cursor-pointer"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                              <span>{sc.icon}</span>
                              <span>{totalCore} {text('cụm từ', 'phrases')}</span>
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-[11px] font-extrabold">
                              {sc.cefrLevel}
                            </span>
                          </div>

                          <h3 className="font-extrabold text-base text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
                            {isEnMode ? sc.title : sc.titleVi || sc.title}
                          </h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 leading-relaxed">
                            {isEnMode ? sc.description : sc.descriptionVi}
                          </p>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-gray-600 dark:text-gray-300">
                              {text('Đã thuộc', 'Mastered')} {masteredCore}/{totalCore}{' '}
                              {text('cụm', 'items')}
                            </span>
                            <span className="font-bold text-emerald-700 dark:text-emerald-400">
                              {savedCore > 0
                                ? `${text('Đã lưu', 'Saved')} ${savedCore}`
                                : text('Học ngay →', 'Learn →')}
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : activeLevel ? (
            /* CHI TIẾT CÁC CHẶNG 20 TỪ TRONG 1 TRÌNH ĐỘ NỀN TẢNG */
            <div className="space-y-4">
              <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCefrLevel(null);
                      setVisibleStageLimit(INITIAL_STAGE_VISIBLE_COUNT);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{text('Quay lại Khám phá bộ từ', 'Back to Explore')}</span>
                  </button>
                  <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                    <span
                      className={`px-2 py-0.5 rounded-md border text-xs font-extrabold ${
                        CEFR_BADGE_STYLES[activeLevel.level] || CEFR_BADGE_STYLES.A1
                      }`}
                    >
                      {activeLevel.level}
                    </span>
                    <h2 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white">
                      {isEnMode ? activeLevel.titleEn : activeLevel.titleVi}
                    </h2>
                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                      · {activeLevel.stageCount} {text('chặng • 20 từ/chặng', 'stages • 20 words/stage')}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {isEnMode ? activeLevel.descriptionEn : activeLevel.descriptionVi}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredActiveStages.slice(0, visibleStageLimit).map((st) => {
                  const pct =
                    st.wordCount > 0 ? Math.round((st.masteredCount / st.wordCount) * 100) : 0;

                  return (
                    <div
                      key={st.stageNumber}
                      onClick={() =>
                        navigate(`/vocabularies/sets/stage:${activeLevel.level}:${st.stageNumber}`, {
                          state: {
                            fromTab: 'explore',
                            fromCefr: activeLevel.level
                          }
                        })
                      }
                      className="group rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 hover:border-emerald-400 dark:hover:border-emerald-600 p-4 shadow-2xs hover:shadow-sm transition flex flex-col justify-between space-y-3.5 cursor-pointer"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[11px] font-extrabold ${
                              CEFR_BADGE_STYLES[activeLevel.level] || CEFR_BADGE_STYLES.A1
                            }`}
                          >
                            {activeLevel.level} · {text(`Chặng ${st.stageNumber}`, `Stage ${st.stageNumber}`)}
                          </span>
                          <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                            {st.wordCount} {text('từ', 'words')}
                          </span>
                        </div>

                        <h3 className="font-extrabold text-base text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                          {text(
                            `Chặng ${st.stageNumber}: ${st.wordCount} từ trọng tâm`,
                            `Stage ${st.stageNumber}: ${st.wordCount} Core Words`
                          )}
                        </h3>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-gray-600 dark:text-gray-300">
                            {text('Đã thuộc', 'Mastered')} {st.masteredCount}/{st.wordCount}
                            {st.savedCount > 0 && (
                              <span className="text-emerald-700 dark:text-emerald-400 ml-1.5">
                                · {text('Đã lưu', 'Saved')} {st.savedCount}
                              </span>
                            )}
                          </span>
                          <span className="font-bold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                            <span>{text('Học', 'Study')}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredActiveStages.length > visibleStageLimit && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleStageLimit((n) => n + 24)}
                    className="px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-emerald-500 text-xs font-bold text-gray-700 dark:text-gray-200 transition cursor-pointer"
                  >
                    {text(
                      `Xem thêm chặng (${filteredActiveStages.length - visibleStageLimit} chặng nữa)`,
                      `Load more stages (${filteredActiveStages.length - visibleStageLimit} remaining)`
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* GỐC TAB 2: NHÓM 1 (CHỦ ĐỀ GIAO TIẾP THỰC TẾ) + NHÓM 2 (LỘ TRÌNH NỀN TẢNG) */
            <>
              {/* NHÓM 1 (ƯU TIÊN TRÊN CÙNG): CHỦ ĐỀ GIAO TIẾP THỰC TẾ */}
              <section className="space-y-3">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white">
                    {text('Chủ đề giao tiếp thực tế', 'Practical Communication Topics')}
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {text(
                      'Mỗi chủ đề được chia thành các bài học ngắn 8–12 cụm từ để học nhanh trong 3 phút.',
                      'Each topic is broken into bite-sized 8–12 phrase lessons you can finish in 3 minutes.'
                    )}
                  </p>
                </div>

                {filteredTopics.length === 0 ? (
                  <div className="py-10 text-center bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700 text-xs text-gray-500">
                    {text('Không tìm thấy chủ đề phù hợp.', 'No matching topics found.')}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredTopics.map((topic) => {
                      const totalCore = topic.coreWordCount || topic.wordCount || 0;
                      const masteredCore = topic.coreMasteredCount || 0;
                      const pct =
                        totalCore > 0 ? Math.round((masteredCore / totalCore) * 100) : 0;

                      return (
                        <div
                          key={topic.category}
                          onClick={() => {
                            setSelectedTopicCategory(topic.category);
                            setSelectedCefrLevel(null);
                          }}
                          className="group rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 hover:border-emerald-400 dark:hover:border-emerald-600 p-4 shadow-2xs hover:shadow-sm transition flex flex-col justify-between space-y-4 cursor-pointer"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-xl">
                                {topic.icon}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                                {topic.scenarioCount} {text('bài', 'lessons')} • {totalCore}{' '}
                                {text('cụm từ', 'phrases')}
                              </span>
                            </div>

                            <h3 className="font-extrabold text-base text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
                              {isEnMode ? topic.labelEn : topic.labelVi}
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 leading-relaxed">
                              {isEnMode ? topic.descriptionEn : topic.descriptionVi}
                            </p>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-gray-600 dark:text-gray-300">
                                {text('Đã thuộc', 'Mastered')} {masteredCore}/{totalCore}{' '}
                                {text('cụm', 'phrases')}
                              </span>
                              <span className="font-bold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                                <span>
                                  {topic.completedLessonCount || 0}/{topic.scenarioCount}{' '}
                                  {text('bài', 'done')}
                                </span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* NHÓM 2 (ĐẶT BÊN DƯỚI): LỘ TRÌNH TỪ VỰNG NỀN TẢNG (OXFORD / NGSL THEO CEFR, CHẶNG 20 TỪ) */}
              <section className="space-y-3 pt-2">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white">
                    {text('Lộ trình từ vựng nền tảng', 'Foundational Vocabulary Path')}
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {text(
                      'Từ điển chuẩn Oxford 3000/5000 & NGSL được đóng gói theo trình độ A1–C1, chia nhỏ 20 từ mỗi chặng.',
                      'Oxford 3000/5000 & NGSL packaged by CEFR A1–C1 into manageable 20-word stages.'
                    )}
                  </p>
                </div>

                {filteredFoundationLevels.length === 0 ? (
                  <div className="py-10 text-center bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700 text-xs text-gray-500">
                    {text('Không tìm thấy trình độ phù hợp.', 'No matching levels found.')}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredFoundationLevels.map((lvl) => {
                      const pct =
                        lvl.totalWords > 0
                          ? Math.round((lvl.savedCount / lvl.totalWords) * 100)
                          : 0;

                      return (
                        <div
                          key={lvl.level}
                          onClick={() => {
                            setSelectedCefrLevel(lvl.level);
                            setSelectedTopicCategory(null);
                            setVisibleStageLimit(INITIAL_STAGE_VISIBLE_COUNT);
                          }}
                          className="group rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 hover:border-emerald-400 dark:hover:border-emerald-600 p-4 shadow-2xs hover:shadow-sm transition flex flex-col justify-between space-y-4 cursor-pointer"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`px-2.5 py-0.5 rounded-md border text-[11px] font-extrabold ${
                                  CEFR_BADGE_STYLES[lvl.level] || CEFR_BADGE_STYLES.A1
                                }`}
                              >
                                {lvl.level}
                              </span>
                              <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                                {lvl.stageCount} {text('chặng', 'stages')} • 20{' '}
                                {text('từ/chặng', 'words/stage')}
                              </span>
                            </div>

                            <h3 className="font-extrabold text-base text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
                              {isEnMode ? lvl.titleEn : lvl.titleVi}
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 leading-relaxed">
                              {isEnMode ? lvl.descriptionEn : lvl.descriptionVi}
                            </p>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-gray-600 dark:text-gray-300">
                                {text('Đã lưu', 'Saved')} {lvl.savedCount}/{lvl.totalWords}{' '}
                                {text('từ', 'words')}
                              </span>
                              <span className="font-bold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                                <span>{text('Mở lộ trình', 'Open Path')}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      )}

      {/* =====================================================================
          MODAL TẠO / SỬA THƯ MỤC
         ===================================================================== */}
      {isCategoryModalOpen && (
        <div
          onClick={() => setIsCategoryModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-5 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
                {editingCategory
                  ? text('Chỉnh sửa thư mục', 'Edit Folder')
                  : text('Tạo thư mục từ vựng', 'Create Vocabulary Folder')}
              </h3>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCategorySubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                  {text('Tên thư mục *', 'Folder Name *')}
                </label>
                <input
                  type="text"
                  required
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  placeholder={text('Ví dụ: Phỏng vấn IT, Du lịch Nhật Bản', 'e.g. Tech Interview')}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                  {text('Mô tả', 'Description')}
                </label>
                <textarea
                  rows={2}
                  value={categoryForm.description}
                  onChange={(e) =>
                    setCategoryForm({ ...categoryForm, description: e.target.value })
                  }
                  placeholder={text('Mô tả ngắn gọn về thư mục này...', 'Short description...')}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              {!editingCategory && (
                <div className="pt-2 border-t border-gray-100 dark:border-gray-700 space-y-2.5">
                  <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400">
                    {text('Thêm ngay từ đầu tiên (không bắt buộc)', 'Add first word (optional)')}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={categoryForm.firstWord}
                      onChange={(e) =>
                        setCategoryForm({ ...categoryForm, firstWord: e.target.value })
                      }
                      placeholder={text('Từ tiếng Anh', 'English word')}
                      className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                    />
                    <input
                      type="text"
                      value={categoryForm.firstMeaning}
                      onChange={(e) =>
                        setCategoryForm({ ...categoryForm, firstMeaning: e.target.value })
                      }
                      placeholder={text('Nghĩa tiếng Việt', 'Vietnamese meaning')}
                      className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                    />
                  </div>
                  <input
                    type="text"
                    value={categoryForm.firstDescription}
                    onChange={(e) =>
                      setCategoryForm({ ...categoryForm, firstDescription: e.target.value })
                    }
                    placeholder={text('Ghi chú cho từ (tùy chọn)', 'Word note (optional)')}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                  />
                </div>
              )}

              {categoryError && (
                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {categoryError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 font-bold text-gray-600 dark:text-gray-300 cursor-pointer"
                >
                  {text('Hủy', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={savingCategory}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {savingCategory
                    ? text('Đang lưu...', 'Saving...')
                    : editingCategory
                    ? text('Cập nhật', 'Update')
                    : text('Tạo thư mục', 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL THÊM TỪ VÀO THƯ MỤC
         ===================================================================== */}
      {isAddWordOpen && (
        <div
          onClick={() => setIsAddWordOpen(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-5 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
                {text('Thêm từ vào thư mục', 'Add Word to Folder')}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddWordOpen(false)}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddWordSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                  {text('Tên thư mục *', 'Folder Name *')}
                </label>
                <input
                  type="text"
                  required
                  list="hnb-custom-category-names"
                  value={wordForm.collectionName}
                  onChange={(e) => setWordForm({ ...wordForm, collectionName: e.target.value })}
                  placeholder={text('Chọn hoặc nhập tên thư mục...', 'Select or enter folder...')}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                />
                <datalist id="hnb-custom-category-names">
                  {categoryNames.map((n) => (
                    <option key={n} value={n} />
                  ))}
                </datalist>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-gray-700 dark:text-gray-300">
                    {text('Từ tiếng Anh *', 'English Word *')}
                  </label>
                  <button
                    type="button"
                    disabled={!wordForm.word.trim() || wordLookupLoading}
                    onClick={handleLookupInAddModal}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer disabled:opacity-40"
                  >
                    {wordLookupLoading ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Sparkles className="w-3 h-3" />
                    )}
                    <span>{text('Tra IPA & ví dụ', 'Auto-lookup IPA')}</span>
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={wordForm.word}
                  onChange={(e) => setWordForm({ ...wordForm, word: e.target.value })}
                  placeholder="e.g. boarding pass"
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                />
                {wordLookupInfo && (
                  <p className="mt-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    {wordLookupInfo}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                  {text('Nghĩa tiếng Việt *', 'Vietnamese Meaning *')}
                </label>
                <input
                  type="text"
                  required
                  value={wordForm.meaning}
                  onChange={(e) => setWordForm({ ...wordForm, meaning: e.target.value })}
                  placeholder={text('Nghĩa tiếng Việt...', 'Vietnamese meaning...')}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                  {text('Ghi chú (tùy chọn)', 'Note (optional)')}
                </label>
                <textarea
                  rows={2}
                  value={wordForm.description}
                  onChange={(e) => setWordForm({ ...wordForm, description: e.target.value })}
                  placeholder={text(
                    'Ghi chú cách dùng, ngữ cảnh hoặc ví dụ...',
                    'Usage note, context or extra description...'
                  )}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              {addWordError && (
                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {addWordError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddWordOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 font-bold text-gray-600 dark:text-gray-300 cursor-pointer"
                >
                  {text('Hủy', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={addingWord}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {addingWord ? text('Đang lưu...', 'Saving...') : text('Lưu từ', 'Save Word')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <VocabularyReviewSetupModal
        isOpen={reviewModalState.isOpen}
        onClose={() => setReviewModalState((prev) => ({ ...prev, isOpen: false }))}
        vocabularies={vocabularies}
        collections={collections}
        customCategories={customCategories}
        dueCount={stats.dueToday || 0}
        defaultSourceKey={reviewModalState.defaultSourceKey}
      />

      <QuickPronunciationModal
        isOpen={Boolean(quickPronWord)}
        wordItem={quickPronWord}
        onClose={() => setQuickPronWord(null)}
        onSaved={loadData}
      />
    </div>
  );
}
