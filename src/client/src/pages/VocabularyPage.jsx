import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Layers
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  getVocabulariesApi,
  createVocabularyApi,
  getVocabCategoriesApi,
  createVocabCategoryApi,
  updateVocabCategoryApi,
  deleteVocabCategoryApi,
  getPresetVocabSetsApi,
  getVocabTopicsApi,
  lookupDictionaryWordApi
} from '../services/vocabularyService';
import VocabularyReviewSetupModal from '../components/vocabulary/VocabularyReviewSetupModal';

const PRESET_FILTERS = [
  { id: 'topics', labelVi: 'Theo chủ đề', labelEn: 'By Topic' },
  { id: 'all', labelVi: 'Tất cả bộ chuẩn', labelEn: 'All Standard Lists' },
  { id: 'oxford3000', labelVi: 'Oxford 3000', labelEn: 'Oxford 3000' },
  { id: 'oxford5000', labelVi: 'Oxford 5000', labelEn: 'Oxford 5000' },
  { id: 'ngsl', labelVi: 'NGSL', labelEn: 'NGSL' }
];

const SOURCE_BADGE_STYLES = {
  oxford3000: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300',
  oxford5000: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300',
  ngsl: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
};

export default function VocabularyPage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);

  // 2 nguồn chính: 'presets' (Bộ từ có sẵn) | 'custom' (Danh mục của tôi)
  const [activeTab, setActiveTab] = useState('presets');

  // Dữ liệu từ API
  const [vocabularies, setVocabularies] = useState([]);
  const [collections, setCollections] = useState([]);
  const [customCategories, setCustomCategories] = useState([]);
  const [presetSets, setPresetSets] = useState([]);
  const [topicsList, setTopicsList] = useState([]);
  const [selectedTopicCategory, setSelectedTopicCategory] = useState(null);
  const [stats, setStats] = useState({ total: 0, new: 0, learning: 0, mastered: 0, dueToday: 0 });
  const [loading, setLoading] = useState(true);

  // Tìm kiếm dùng chung trên header & lọc thư viện
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [presetSourceFilter, setPresetSourceFilter] = useState('topics');

  // Modal thiết lập ôn tập từ vựng
  const [reviewModalState, setReviewModalState] = useState({
    isOpen: false,
    defaultSourceKey: 'random'
  });

  const openReviewSetupModal = (sourceKey = 'random') => {
    setReviewModalState({ isOpen: true, defaultSourceKey: sourceKey });
  };

  // Modal Tạo / Sửa danh mục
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

  // Modal Thêm từ vào danh mục của tôi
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

  const loadData = async () => {
    setLoading(true);
    try {
      const [vocabRes, categoriesRes, presetsRes, topicsRes] = await Promise.all([
        getVocabulariesApi().catch(() => null),
        getVocabCategoriesApi().catch(() => null),
        getPresetVocabSetsApi().catch(() => null),
        getVocabTopicsApi().catch(() => null)
      ]);

      const fetchedVocabs = vocabRes?.data?.vocabularies || [];
      const fetchedCollections = vocabRes?.data?.collections || [];
      const fetchedCategories =
        categoriesRes?.data || vocabRes?.data?.customCategories || [];
      const fetchedPresets = presetsRes?.data || [];
      const fetchedTopics = topicsRes?.data?.topics || [];

      if (vocabRes?.data) {
        setVocabularies(fetchedVocabs);
        setCollections(fetchedCollections);
        setStats(
          vocabRes.data.stats || { total: 0, new: 0, learning: 0, mastered: 0, dueToday: 0 }
        );
      }
      setCustomCategories(fetchedCategories);
      setPresetSets(fetchedPresets);
      setTopicsList(fetchedTopics);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?._id]);

  // Chủ đề & Bài học (từ MasterVocabulary: Oxford 3000/5000 + NGSL + 32 Scenarios)
  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return topicsList;
    return topicsList.filter((t) => {
      const name = isEnMode ? t.labelEn : t.labelVi;
      const desc = isEnMode ? t.descriptionEn : t.descriptionVi;
      if (
        name?.toLowerCase().includes(q) ||
        desc?.toLowerCase().includes(q) ||
        t.previewWords?.some((w) => w.toLowerCase().includes(q))
      ) {
        return true;
      }
      return t.scenarios?.some(
        (sc) =>
          sc.title?.toLowerCase().includes(q) ||
          sc.titleVi?.toLowerCase().includes(q) ||
          sc.previewWords?.some((w) => w.toLowerCase().includes(q))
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
        sc.previewWords?.some((w) => w.toLowerCase().includes(q))
    );
  }, [activeTopic, searchQuery]);

  // 1. Nguồn 1: Bộ từ có sẵn (Oxford 3000, Oxford 5000, NGSL)
  const filteredPresetSets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return presetSets.filter((item) => {
      if (presetSourceFilter !== 'all' && item.source !== presetSourceFilter) {
        return false;
      }
      if (!q) return true;
      const title = isEnMode ? item.titleEn : item.titleVi;
      const desc = isEnMode ? item.descriptionEn : item.descriptionVi;
      return (
        title?.toLowerCase().includes(q) ||
        desc?.toLowerCase().includes(q) ||
        item.sourceBadge?.toLowerCase().includes(q) ||
        item.cefrLevel?.toLowerCase().includes(q) ||
        item.previewWords?.some((w) => w.toLowerCase().includes(q))
      );
    });
  }, [presetSets, presetSourceFilter, searchQuery, isEnMode]);

  // 3. Nguồn 3: Danh mục của tôi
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

  const categoryNames = useMemo(() => {
    return customCategories.map((c) => c.name).filter(Boolean);
  }, [customCategories]);

  // Mở modal Tạo / Sửa danh mục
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
      setActiveTab('custom');
      await loadData();
    } catch (err) {
      setCategoryError(
        err?.response?.data?.message ||
          text('Không thể lưu danh mục.', 'Could not save category.')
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
            `Xóa danh mục "${cat.name}"? Các từ bên trong sẽ được giữ lại trong sổ từ vựng của bạn.`,
            `Delete category "${cat.name}"? Words inside will remain in your vocabulary.`
          )
        : text(`Xóa danh mục trống "${cat.name}"?`, `Delete empty category "${cat.name}"?`)
    );
    if (!confirmed) return;

    try {
      await deleteVocabCategoryApi(cat._id, false);
      await loadData();
    } catch (err) {
      console.warn('Không thể xóa danh mục:', err.message);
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
      setActiveTab('custom');
      await loadData();
    } catch (err) {
      setAddWordError(
        err?.response?.data?.message || text('Không thể lưu từ mới.', 'Could not save word.')
      );
    } finally {
      setAddingWord(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5 animate-fadeIn pb-10">
      {/* 1. HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
          {text('Sổ từ vựng', 'Vocabulary Notebook')}
        </h1>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => openReviewSetupModal('random')}
            className="px-4 py-2 rounded-xl border border-emerald-600 text-emerald-700 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{text('Ôn tập từ vựng', 'Review Vocabulary')}</span>
            {stats.dueToday > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black leading-none">
                {stats.dueToday}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={openCreateCategoryModal}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{text('Tạo danh mục', 'Create Category')}</span>
          </button>

          {isSearchOpen ? (
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={text('Tìm bộ từ hoặc từ vựng...', 'Search sets or words...')}
                className="w-52 sm:w-64 pl-8 pr-7 py-2 rounded-xl bg-white dark:bg-gray-800 border border-emerald-500 text-xs text-gray-900 dark:text-white outline-none"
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
              className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:border-emerald-500 hover:text-emerald-600 transition cursor-pointer"
              title={text('Tìm kiếm bộ từ', 'Search sets')}
            >
              <Search className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 2. HAI TAB NGUỒN TỪ VỰNG: BỘ TỪ CÓ SẴN | DANH MỤC CỦA TÔI */}
      <div className="border-b border-gray-200 dark:border-gray-700 flex items-center justify-between gap-4 overflow-x-auto">
        <div className="flex items-center gap-6 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('presets')}
            className={`pb-3 text-sm font-extrabold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'presets'
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            <span>{text('Thư viện từ vựng', 'Vocabulary Library')}</span>
            {presetSets.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-[11px] font-bold">
                {presetSets.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('custom')}
            className={`pb-3 text-sm font-extrabold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'custom'
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            <span>{text('Danh mục của tôi', 'My Categories')}</span>
            {customCategories.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-[11px] font-bold">
                {customCategories.length}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'custom' && (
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
            className="mb-2 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-emerald-500 text-xs font-bold text-gray-700 dark:text-gray-200 transition flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-600" />
            <span>{text('Thêm từ', 'Add Word')}</span>
          </button>
        )}
      </div>

      {/* =====================================================================
          TAB 1: THƯ VIỆN TỪ VỰNG (THEO CHỦ ĐỀ · OXFORD 3000/5000 · NGSL)
         ===================================================================== */}
      {activeTab === 'presets' && (
        <div className="space-y-5">
          {/* Bộ lọc nguồn: Theo chủ đề | Tất cả bộ chuẩn | Oxford 3000 | Oxford 5000 | NGSL */}
          <div className="flex flex-wrap items-center gap-2">
            {PRESET_FILTERS.map((f) => {
              const active = presetSourceFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setPresetSourceFilter(f.id);
                    if (f.id !== 'topics') setSelectedTopicCategory(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                    active
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-emerald-500'
                  }`}
                >
                  {isEnMode ? f.labelEn : f.labelVi}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-48 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 animate-pulse"
                />
              ))}
            </div>
          ) : presetSourceFilter === 'topics' ? (
            activeTopic ? (
              /* Danh sách Bài học (Tình huống) bên trong Chủ đề đang chọn */
              <div className="space-y-4 animate-fadeIn">
                <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => setSelectedTopicCategory(null)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>{text('Tất cả 7 chủ đề', 'All 7 Topics')}</span>
                    </button>
                    <div className="flex items-center gap-2 pt-0.5">
                      <span className="text-xl">{activeTopic.icon}</span>
                      <h2 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white">
                        {isEnMode ? activeTopic.labelEn : activeTopic.labelVi}
                      </h2>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                        {activeTopic.scenarioCount} {text('bài học', 'lessons')}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {isEnMode ? activeTopic.descriptionEn : activeTopic.descriptionVi}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/vocabularies/sets/topic:${encodeURIComponent(activeTopic.category)}`)
                    }
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition inline-flex items-center gap-1.5 shrink-0 cursor-pointer self-start sm:self-center"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      {text(
                        `Xem toàn bộ ${activeTopic.wordCount} từ chủ đề này`,
                        `Browse all ${activeTopic.wordCount} topic words`
                      )}
                    </span>
                  </button>
                </div>

                {filteredActiveTopicScenarios.length === 0 ? (
                  <div className="py-10 text-center bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700 text-xs text-gray-500">
                    {text('Không tìm thấy bài học phù hợp.', 'No matching lessons found.')}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredActiveTopicScenarios.map((sc) => (
                      <div
                        key={sc.scenarioId || sc.slug}
                        onClick={() => navigate(`/vocabularies/sets/scenario:${sc.scenarioId}`)}
                        className="group rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 hover:border-emerald-400 dark:hover:border-emerald-600 p-4 shadow-2xs hover:shadow-sm transition flex flex-col justify-between space-y-3.5 cursor-pointer"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                              <span>{sc.icon}</span>
                              <span>{isEnMode ? activeTopic.labelEn : activeTopic.labelVi}</span>
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-[11px] font-extrabold">
                              {sc.cefrLevel}
                            </span>
                          </div>

                          <h3 className="font-extrabold text-base text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
                            {isEnMode ? sc.title : sc.titleVi || sc.title}
                          </h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                            {isEnMode ? sc.description : sc.descriptionVi}
                          </p>

                          {sc.previewWords?.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {sc.previewWords.slice(0, 5).map((pw) => (
                                <span
                                  key={pw}
                                  className="px-2 py-0.5 rounded-md bg-gray-50 dark:bg-gray-900 border border-gray-200/70 dark:border-gray-700 text-[11px] font-medium text-gray-600 dark:text-gray-300"
                                >
                                  {pw}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="pt-2.5 border-t border-gray-100 dark:border-gray-700/80 flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-gray-600 dark:text-gray-300">
                            {sc.coreCount} {text('cốt lõi', 'core')}
                            {sc.extendedCount > 0 && (
                              <span className="text-gray-400 dark:text-gray-500 font-medium">
                                {' '}
                                · +{sc.extendedCount} {text('mở rộng', 'ext')}
                              </span>
                            )}
                            {sc.savedCount > 0 && (
                              <span className="text-emerald-700 dark:text-emerald-400 font-bold ml-1.5">
                                · {text('Đã lưu', 'Saved')} {sc.savedCount}
                              </span>
                            )}
                          </span>
                          <span className="font-bold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 shrink-0">
                            <span>{text('Học bài', 'Study')}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : filteredTopics.length === 0 ? (
              <div className="py-12 text-center bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700 space-y-2">
                <p className="text-sm font-bold text-gray-700 dark:text-gray-200">
                  {text('Không tìm thấy chủ đề phù hợp', 'No matching topic found')}
                </p>
              </div>
            ) : (
              /* Lưới 7 Chủ đề từ vựng */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTopics.map((topic) => (
                  <div
                    key={topic.category}
                    onClick={() => setSelectedTopicCategory(topic.category)}
                    className="group rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 hover:border-emerald-400 dark:hover:border-emerald-600 p-4 shadow-2xs hover:shadow-sm transition flex flex-col justify-between space-y-3.5 cursor-pointer"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                          <span>{topic.icon}</span>
                          <span>{text('Chủ đề', 'Topic')}</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-[11px] font-extrabold">
                          {topic.scenarioCount} {text('bài học', 'lessons')}
                        </span>
                      </div>

                      <h3 className="font-extrabold text-base text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
                        {isEnMode ? topic.labelEn : topic.labelVi}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                        {isEnMode ? topic.descriptionEn : topic.descriptionVi}
                      </p>

                      {topic.previewWords?.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {topic.previewWords.slice(0, 5).map((pw) => (
                            <span
                              key={pw}
                              className="px-2 py-0.5 rounded-md bg-gray-50 dark:bg-gray-900 border border-gray-200/70 dark:border-gray-700 text-[11px] font-medium text-gray-600 dark:text-gray-300"
                            >
                              {pw}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-2.5 border-t border-gray-100 dark:border-gray-700/80 flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-gray-600 dark:text-gray-300">
                        {topic.wordCount.toLocaleString()} {text('từ', 'words')}
                        {topic.savedCount > 0 && (
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold ml-1.5">
                            · {text('Đã lưu', 'Saved')} {topic.savedCount}
                          </span>
                        )}
                      </span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                        <span>{text('Xem bài học', 'Open lessons')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : filteredPresetSets.length === 0 ? (
            <div className="py-12 text-center bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700 space-y-2">
              <p className="text-sm font-bold text-gray-700 dark:text-gray-200">
                {text('Không tìm thấy bộ từ phù hợp', 'No matching word list found')}
              </p>
            </div>
          ) : (
            /* Danh sách bộ từ Oxford 3000 / 5000 / NGSL */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPresetSets.map((item) => {
                const badgeStyle =
                  SOURCE_BADGE_STYLES[item.source] || SOURCE_BADGE_STYLES.oxford3000;
                const title = isEnMode ? item.titleEn : item.titleVi;
                const desc = isEnMode ? item.descriptionEn : item.descriptionVi;

                return (
                  <div
                    key={item.slug}
                    onClick={() => navigate(`/vocabularies/sets/preset:${item.slug}`)}
                    className="group rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 hover:border-emerald-400 dark:hover:border-emerald-600 p-4 shadow-2xs hover:shadow-sm transition flex flex-col justify-between space-y-3.5 cursor-pointer"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${badgeStyle}`}>
                          {item.sourceBadge}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-[11px] font-extrabold">
                          {item.cefrLevel}
                        </span>
                      </div>

                      <h3 className="font-extrabold text-base text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
                        {title}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                        {desc}
                      </p>

                      {item.previewWords?.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {item.previewWords.slice(0, 5).map((pw) => (
                            <span
                              key={pw}
                              className="px-2 py-0.5 rounded-md bg-gray-50 dark:bg-gray-900 border border-gray-200/70 dark:border-gray-700 text-[11px] font-medium text-gray-600 dark:text-gray-300"
                            >
                              {pw}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-2.5 border-t border-gray-100 dark:border-gray-700/80 flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-gray-600 dark:text-gray-300">
                        {item.wordCount.toLocaleString()} {text('từ', 'words')}
                        {item.savedCount > 0 && (
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold ml-1.5">
                            · {text('Đã lưu', 'Saved')} {item.savedCount}
                          </span>
                        )}
                      </span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                        <span>{text('Mở bộ từ', 'Open')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          TAB 3: TỰ SẮP XẾP THEO DANH MỤC CỦA TÔI
         ===================================================================== */}
      {activeTab === 'custom' && (
        <div className="space-y-4">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-48 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 animate-pulse"
                />
              ))}
            </div>
          ) : filteredCustomCategories.length === 0 ? (
            <div className="py-12 text-center bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700 space-y-3">
              <p className="text-sm font-bold text-gray-700 dark:text-gray-200">
                {text('Bạn chưa tạo danh mục từ vựng nào', 'You have no custom categories yet')}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                {text(
                  'Tạo danh mục riêng theo chủ đề bạn quan tâm, thêm từ tiếng Anh, nghĩa tiếng Việt và mô tả ghi chú cá nhân.',
                  'Create personal categories, add English words, Vietnamese meanings, and your own notes.'
                )}
              </p>
              <div className="flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={openCreateCategoryModal}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  {text('+ Tạo danh mục đầu tiên', '+ Create First Category')}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCustomCategories.map((cat) => {
                const masteryPercent =
                  cat.count > 0 ? Math.round((cat.strongCount / cat.count) * 100) : 0;

                return (
                  <div
                    key={cat._id || cat.name}
                    onClick={() =>
                      navigate(`/vocabularies/sets/custom:${encodeURIComponent(cat.name)}`)
                    }
                    className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 hover:border-emerald-400 dark:hover:border-emerald-600 p-4 shadow-2xs hover:shadow-sm transition flex flex-col justify-between space-y-4 cursor-pointer"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                          {text('Danh mục của tôi', 'My Category')}
                        </span>

                        {cat._id && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={(e) => openEditCategoryModal(e, cat)}
                              className="p-1 text-gray-400 hover:text-emerald-600 rounded cursor-pointer"
                              title={text('Sửa danh mục', 'Edit category')}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteCategory(e, cat)}
                              className="p-1 text-gray-400 hover:text-rose-500 rounded cursor-pointer"
                              title={text('Xóa danh mục', 'Delete category')}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <h3 className="font-bold text-base text-gray-900 dark:text-white line-clamp-1">
                        {cat.name}
                      </h3>
                      {cat.description && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                          {cat.description}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-gray-600 dark:text-gray-300">
                          {cat.count} {text('từ vựng', 'words')}
                        </span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          {masteryPercent}% {text('thuộc tốt', 'mastered')}
                        </span>
                      </div>

                      <div className="w-full h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                          style={{ width: `${masteryPercent}%` }}
                        />
                      </div>

                      <div className="text-[11px] text-gray-500 dark:text-gray-400 flex items-center justify-between gap-2">
                        <span>
                          {text('Yếu:', 'Weak:')} {cat.weakCount} · {text('TB:', 'Med:')} {cat.mediumCount} · {text('Tốt:', 'Good:')} {cat.strongCount}
                        </span>
                        {typeof cat.avgAccuracy === 'number' && (
                          <span className="font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                            {text('Chính xác:', 'Accuracy:')} {cat.avgAccuracy}%
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-gray-100 dark:border-gray-700/80 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-gray-600 dark:text-gray-300 inline-flex items-center gap-1">
                        <span>{text('Xem chi tiết', 'Details')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>

                      {cat.count > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openReviewSetupModal(`custom:${cat.name}`);
                          }}
                          className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>{text('Ôn tập', 'Review')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          MODAL TẠO / SỬA DANH MỤC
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
                  ? text('Chỉnh sửa danh mục', 'Edit Category')
                  : text('Tạo danh mục từ vựng', 'Create Vocabulary Category')}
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
                  {text('Tên danh mục *', 'Category Name *')}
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
                  placeholder={text('Mô tả ngắn gọn về danh mục này...', 'Short description...')}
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
                    placeholder={text('Mô tả cho từ (tùy chọn)', 'Word description (optional)')}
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
                    : text('Tạo danh mục', 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL THÊM TỪ VÀO DANH MỤC (TÊN DANH MỤC, TỪ TIẾNG ANH, NGHĨA TIẾNG VIỆT, MÔ TẢ)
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
                {text('Thêm từ vào danh mục', 'Add Word to Category')}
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
                  {text('Tên danh mục *', 'Category Name *')}
                </label>
                <input
                  type="text"
                  required
                  list="hnb-custom-category-names"
                  value={wordForm.collectionName}
                  onChange={(e) => setWordForm({ ...wordForm, collectionName: e.target.value })}
                  placeholder={text('Chọn hoặc nhập tên danh mục...', 'Select or enter category...')}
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
                  {text('Mô tả', 'Description')}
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
    </div>
  );
}
