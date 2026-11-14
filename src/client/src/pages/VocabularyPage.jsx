import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookMarked,
  Sparkles,
  Plus,
  Play,
  Search,
  Volume2,
  Trash2,
  CheckCircle2,
  Clock,
  FolderOpen,
  X,
  Zap,
  RefreshCw,
  Filter,
  Languages
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  getVocabulariesApi,
  createVocabularyApi,
  updateVocabularyStatusApi,
  deleteVocabularyApi
} from '../services/vocabularyService';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';

// Dữ liệu từ vựng khởi tạo mẫu khi người học muốn nạp nhanh để trải nghiệm
const STARTER_VOCABULARIES = [
  {
    word: 'sweetener',
    phonetic: "/'swi:t.nər/",
    meaning: 'chất tạo ngọt, đường ăn kiêng',
    exampleSentence: 'Would you like any sweetener or extra shot in your latte?',
    collectionName: 'Gọi đồ tại Quán Cà phê'
  },
  {
    word: 'plant-based milk',
    phonetic: '/plænt beɪst mɪlk/',
    meaning: 'sữa thực vật / sữa hạt',
    exampleSentence: 'Would you prefer whole milk or plant-based milk with that?',
    collectionName: 'Gọi đồ tại Quán Cà phê'
  },
  {
    word: 'boarding pass',
    phonetic: "/'bɔ:r.dɪŋ pæs/",
    meaning: 'thẻ lên máy bay',
    exampleSentence: 'Here is your boarding pass. Your gate is B12.',
    collectionName: 'Thủ tục Sân bay'
  },
  {
    word: 'aisle seat',
    phonetic: '/aɪl si:t/',
    meaning: 'ghế ngồi sát lối đi',
    exampleSentence: 'Could I get an aisle seat near the front, please?',
    collectionName: 'Thủ tục Sân bay'
  },
  {
    word: 'reservation',
    phonetic: '/ˌrez.ɚˈveɪ.ʃən/',
    meaning: 'đặt chỗ / đặt phòng trước',
    exampleSentence: 'Good afternoon! I have a reservation under the name Ngoc Boi.',
    collectionName: 'Khách sạn & Du lịch'
  }
];

export default function VocabularyPage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const { language, t } = useLanguage();
  const isEnMode = language === 'en';
  const tts = useSpeechSynthesis({ defaultRate: 0.95 });

  const [vocabularies, setVocabularies] = useState([]);
  const [showAllMeaningsEn, setShowAllMeaningsEn] = useState(false);
  const [revealedVocabIds, setRevealedVocabIds] = useState(new Set());
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    learning: 0,
    mastered: 0,
    dueToday: 0
  });
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);

  // Bộ lọc & Tìm kiếm
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all'); // 'all' | 'new' | 'learning' | 'mastered'
  const [selectedCollection, setSelectedCollection] = useState(null);
  const [sessionSize, setSessionSize] = useState(10); // 5 hoặc 10 từ mỗi phiên

  // Modal tạo từ vựng / bộ sưu tập mới
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSeedingStarter, setIsSeedingStarter] = useState(false);
  const [formData, setFormData] = useState({
    word: '',
    phonetic: '',
    meaning: '',
    exampleSentence: '',
    collectionName: ''
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await getVocabulariesApi();
      const data = res?.data;
      if (data) {
        setVocabularies(data.vocabularies || []);
        setStats(
          data.stats || {
            total: 0,
            new: 0,
            learning: 0,
            mastered: 0,
            dueToday: 0
          }
        );
        setCollections(data.collections || []);
      }
    } catch (err) {
      console.warn('Không thể tải sổ từ vựng:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    return () => tts.cancel();
  }, []);

  // Danh sách từ vựng sau khi lọc client-side mượt mà
  const filteredVocabs = useMemo(() => {
    return vocabularies.filter((v) => {
      if (selectedStatus !== 'all' && v.masteryStatus !== selectedStatus) {
        return false;
      }

      if (selectedCollection) {
        if (selectedCollection.type === 'scenario') {
          const vScenId = v.scenarioId?._id || v.scenarioId;
          if (String(vScenId) !== String(selectedCollection.scenarioId)) return false;
        } else if (selectedCollection.type === 'custom') {
          if (v.collectionName !== selectedCollection.collectionName) return false;
        }
      }

      if (searchTerm.trim()) {
        const q = searchTerm.trim().toLowerCase();
        const matchWord = v.word?.toLowerCase().includes(q);
        const matchMeaning = v.meaning?.toLowerCase().includes(q);
        const matchExample = v.exampleSentence?.toLowerCase().includes(q);
        if (!matchWord && !matchMeaning && !matchExample) return false;
      }

      return true;
    });
  }, [vocabularies, selectedStatus, selectedCollection, searchTerm]);

  // Thêm từ vựng / bộ sưu tập mới
  const handleCreateVocab = async (e) => {
    e.preventDefault();
    if (!formData.word.trim() || !formData.meaning.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await createVocabularyApi(formData);
      if (res?.xpAdded > 0 && updateUser && user) {
        updateUser({ xp: (user.xp || 0) + res.xpAdded });
      }
      setFormData({
        word: '',
        phonetic: '',
        meaning: '',
        exampleSentence: '',
        collectionName: ''
      });
      setIsAddModalOpen(false);
      await loadData();
    } catch (err) {
      console.warn('Lỗi tạo từ vựng:', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Nạp nhanh 5 từ vựng mẫu nếu sổ tay đang trống
  const handleLoadStarterPack = async () => {
    if (isSeedingStarter) return;
    setIsSeedingStarter(true);
    try {
      let totalXp = 0;
      for (const item of STARTER_VOCABULARIES) {
        const res = await createVocabularyApi(item);
        if (res?.xpAdded) totalXp += res.xpAdded;
      }
      if (totalXp > 0 && updateUser && user) {
        updateUser({ xp: (user.xp || 0) + totalXp });
      }
      await loadData();
    } catch (err) {
      console.warn('Không thể nạp bộ từ mẫu:', err.message);
    } finally {
      setIsSeedingStarter(false);
    }
  };

  // Đổi trạng thái ghi nhớ trực tiếp
  const handleStatusChange = async (vocab, newStatus) => {
    try {
      const res = await updateVocabularyStatusApi(vocab._id, newStatus);
      if (res?.xpAdded > 0 && updateUser && user) {
        updateUser({ xp: (user.xp || 0) + res.xpAdded });
      }
      await loadData();
    } catch (err) {
      console.warn('Không thể cập nhật trạng thái từ:', err.message);
    }
  };

  // Xóa từ vựng
  const handleDeleteVocab = async (id) => {
    try {
      await deleteVocabularyApi(id);
      await loadData();
    } catch (err) {
      console.warn('Không thể xóa từ vựng:', err.message);
    }
  };

  const reviewCountToday = Math.min(
    sessionSize,
    stats.dueToday > 0 ? stats.dueToday : stats.total
  );
  const estimatedMinutes = Math.max(2, Math.ceil(reviewCountToday * 0.4));

  const translateCollectionTitle = (rawTitle) => {
    if (!rawTitle) return isEnMode ? 'Conversation Vocab' : 'Từ vựng hội thoại';
    if (!isEnMode) return rawTitle;
    const mapEn = {
      'Gọi đồ tại Quán Cà phê': 'Ordering at a Coffee Shop',
      'Thủ tục Sân bay': 'Airport Check-in',
      'Khách sạn & Du lịch': 'Hotel & Travel',
      'Từ vựng hội thoại': 'Conversation Vocab'
    };
    return mapEn[rawTitle] || rawTitle;
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 1. HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight flex items-center space-x-2.5">
            <BookMarked className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
            <span>{isEnMode ? 'Vocabulary & Flashcards' : 'Từ vựng & Flashcard'}</span>
          </h1>
        </div>

        <div className="flex items-center space-x-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() =>
              navigate('/flashcards', {
                state: { size: sessionSize, collection: selectedCollection }
              })
            }
            className="px-4 py-2.5 rounded-2xl bg-gray-900 hover:bg-gray-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md transition flex items-center space-x-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{isEnMode ? 'Practice Flashcards' : 'Luyện Flashcard'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-xs shadow-md shadow-emerald-600/20 transition flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>{isEnMode ? 'Add Word / Collection' : 'Thêm từ / Bộ sưu tập'}</span>
          </button>
        </div>
      </div>

      {/* 2. THỐNG KÊ TỔNG QUAN 3 TRẠNG THÁI */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setSelectedStatus(selectedStatus === 'new' ? 'all' : 'new')}
          className={`p-5 rounded-3xl bg-white dark:bg-gray-800 border text-left transition shadow-2xs flex items-center justify-between ${
            selectedStatus === 'new'
              ? 'border-gray-900 dark:border-emerald-500 ring-2 ring-gray-900/10'
              : 'border-gray-200/80 dark:border-gray-700/80 hover:border-gray-300'
          }`}
        >
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">
              {isEnMode ? 'New Words' : 'Chưa ôn tập'}
            </p>
            <div className="text-3xl font-black text-gray-900 dark:text-white mt-1">
              {stats.new}
            </div>
            <p className="text-[11px] text-gray-400 mt-1">
              {isEnMode ? 'Saved from conversation sessions' : 'Từ mới vừa lưu từ hội thoại'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-sky-50 dark:bg-sky-950/60 flex items-center justify-center text-sky-600 dark:text-sky-400 font-black text-xs shrink-0">
            NEW
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSelectedStatus(selectedStatus === 'learning' ? 'all' : 'learning')}
          className={`p-5 rounded-3xl bg-white dark:bg-gray-800 border text-left transition shadow-2xs flex items-center justify-between ${
            selectedStatus === 'learning'
              ? 'border-amber-500 ring-2 ring-amber-500/15'
              : 'border-gray-200/80 dark:border-gray-700/80 hover:border-gray-300'
          }`}
        >
          <div>
            <p className="text-xs text-amber-600 dark:text-amber-400 font-bold uppercase tracking-wider">
              {isEnMode ? 'To Review' : 'Cần ôn lại'}
            </p>
            <div className="text-3xl font-black text-amber-500 mt-1">{stats.learning}</div>
            <p className="text-[11px] text-gray-400 mt-1">
              {isEnMode ? 'Memorizing with Spaced Repetition' : 'Đang ghi nhớ theo Spaced Repetition'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
            <RefreshCw className="w-5 h-5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSelectedStatus(selectedStatus === 'mastered' ? 'all' : 'mastered')}
          className={`p-5 rounded-3xl bg-white dark:bg-gray-800 border text-left transition shadow-2xs flex items-center justify-between ${
            selectedStatus === 'mastered'
              ? 'border-emerald-600 ring-2 ring-emerald-500/15'
              : 'border-gray-200/80 dark:border-gray-700/80 hover:border-gray-300'
          }`}
        >
          <div>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider">
              {isEnMode ? 'Mastered' : 'Đã nhớ tốt'}
            </p>
            <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
              {stats.mastered}
            </div>
            <p className="text-[11px] text-gray-400 mt-1">
              {isEnMode ? 'Earn +5 XP per mastered word' : 'Nhận +5 XP mỗi từ thuộc lòng'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </button>
      </div>

      {/* 4. BỘ SƯU TẬP THEO TÌNH HUỐNG & CÁ NHÂN */}
      {collections.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-700 dark:text-gray-200 flex items-center space-x-2">
              <FolderOpen className="w-4 h-4 text-emerald-600" />
              <span>
                {isEnMode
                  ? `Vocabulary Collections (${collections.length})`
                  : `Bộ sưu tập từ vựng (${collections.length})`}
              </span>
            </h3>
            {selectedCollection && (
              <button
                type="button"
                onClick={() => setSelectedCollection(null)}
                className="text-xs font-bold text-emerald-600 hover:underline"
              >
                {isEnMode ? 'View all collections' : 'Xem tất cả bộ sưu tập'}
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            {collections.map((col) => {
              const isSelected = selectedCollection?.id === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setSelectedCollection(isSelected ? null : col)}
                  className={`px-4 py-2.5 rounded-2xl border text-xs font-bold transition flex items-center space-x-2 ${
                    isSelected
                      ? 'bg-gray-900 text-white border-gray-900 dark:bg-emerald-600 dark:border-emerald-600 shadow-xs'
                      : 'bg-white dark:bg-gray-800 border-gray-200/80 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-emerald-500'
                  }`}
                >
                  <span>{col.icon}</span>
                  <span>{translateCollectionTitle(col.title)}</span>
                  <span
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                    }`}
                  >
                    {col.count} {isEnMode ? (col.count === 1 ? 'word' : 'words') : 'từ'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. THANH TÌM KIẾM & DANH SÁCH TỪ VỰNG */}
      <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-2xs overflow-hidden">
        {/* Thanh công cụ tìm kiếm & lọc */}
        <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-gray-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                isEnMode
                  ? 'Search English words, meanings, or example sentences...'
                  : 'Tìm từ tiếng Anh, nghĩa tiếng Việt hoặc câu ví dụ...'
              }
              className="w-full pl-10 pr-4 py-2 rounded-2xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center space-x-1.5 overflow-x-auto">
            {isEnMode && (
              <button
                type="button"
                onClick={() => setShowAllMeaningsEn((prev) => !prev)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center space-x-1 border ${
                  showAllMeaningsEn
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-emerald-500'
                }`}
              >
                <Languages className="w-3.5 h-3.5" />
                <span>{showAllMeaningsEn ? 'Hide translations' : 'Show translations'}</span>
              </button>
            )}
            {[
              { id: 'all', label: isEnMode ? `All (${stats.total})` : `Tất cả (${stats.total})` },
              { id: 'new', label: isEnMode ? `New (${stats.new})` : `Chưa ôn (${stats.new})` },
              {
                id: 'learning',
                label: isEnMode ? `Learning (${stats.learning})` : `Đang học (${stats.learning})`
              },
              {
                id: 'mastered',
                label: isEnMode ? `Mastered (${stats.mastered})` : `Đã thuộc (${stats.mastered})`
              }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedStatus(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  selectedStatus === tab.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700/70 text-gray-600 dark:text-gray-300 hover:bg-gray-200/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Danh sách thẻ từ vựng */}
        {loading ? (
          <div className="py-16 text-center text-xs text-gray-400">
            {isEnMode ? 'Loading vocabulary notebook...' : 'Đang tải sổ từ vựng...'}
          </div>
        ) : filteredVocabs.length === 0 ? (
          <div className="py-16 px-4 text-center space-y-3">
            <p className="text-sm font-bold text-gray-700 dark:text-gray-300">
              {stats.total === 0
                ? isEnMode
                  ? 'You have no words in your vocabulary notebook yet.'
                  : 'Bạn chưa có từ vựng nào trong sổ tay.'
                : isEnMode
                ? 'No words found matching the current filter.'
                : 'Không tìm thấy từ vựng phù hợp với bộ lọc hiện tại.'}
            </p>
            {stats.total === 0 && (
              <button
                type="button"
                onClick={handleLoadStarterPack}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
              >
                {isEnMode ? 'Load 5 starter words now' : 'Nạp 5 từ vựng mẫu ngay'}
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700/70">
            {filteredVocabs.map((voc) => {
              const rawCollectionLabel =
                voc.collectionName ||
                (isEnMode
                  ? voc.scenarioId?.title || voc.scenarioId?.titleVi
                  : voc.scenarioId?.titleVi || voc.scenarioId?.title) ||
                (isEnMode ? 'Conversation Vocab' : 'Từ vựng hội thoại');
              const collectionLabel = translateCollectionTitle(rawCollectionLabel);

              const isMeaningVisible =
                !isEnMode || showAllMeaningsEn || revealedVocabIds.has(voc._id);

              return (
                <div
                  key={voc._id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50/50 dark:hover:bg-gray-750/30 transition"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          tts.speak({
                            id: voc._id,
                            text: voc.word,
                            speakRate: 0.9
                          })
                        }
                        className="p-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 transition"
                        title={isEnMode ? 'Listen to pronunciation' : 'Nghe phát âm'}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>

                      <h4 className="font-extrabold text-base text-gray-900 dark:text-white">
                        {voc.word}
                      </h4>

                      {voc.phonetic && (
                        <span className="text-xs font-mono text-gray-400">{voc.phonetic}</span>
                      )}

                      <span className="px-2.5 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-[11px] font-semibold">
                        {collectionLabel}
                      </span>

                      {isEnMode && !showAllMeaningsEn && voc.meaning && (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedVocabIds((prev) => {
                              const next = new Set(prev);
                              if (next.has(voc._id)) next.delete(voc._id);
                              else next.add(voc._id);
                              return next;
                            })
                          }
                          className="px-2 py-0.5 rounded-lg border border-gray-200 dark:border-gray-700 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:border-emerald-500 flex items-center space-x-1 transition"
                        >
                          <Languages className="w-3 h-3" />
                          <span>
                            {revealedVocabIds.has(voc._id) ? 'Hide translation' : 'Show translation'}
                          </span>
                        </button>
                      )}
                    </div>

                    {isMeaningVisible && voc.meaning && (
                      <p className="text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                        {voc.meaning}
                      </p>
                    )}

                    {voc.exampleSentence && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        "{voc.exampleSentence}"
                      </p>
                    )}
                  </div>

                  {/* Cụm nút đổi trạng thái nhanh & Xóa */}
                  <div className="flex items-center space-x-2 self-end sm:self-auto shrink-0">
                    <select
                      value={voc.masteryStatus || 'new'}
                      onChange={(e) => handleStatusChange(voc, e.target.value)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border focus:outline-none cursor-pointer ${
                        voc.masteryStatus === 'mastered'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                          : voc.masteryStatus === 'learning'
                          ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                          : 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600'
                      }`}
                    >
                      <option value="new">{isEnMode ? 'New' : 'Chưa ôn'}</option>
                      <option value="learning">{isEnMode ? 'Learning' : 'Đang học'}</option>
                      <option value="mastered">
                        {isEnMode ? 'Mastered (+5 XP)' : 'Đã thuộc (+5 XP)'}
                      </option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleDeleteVocab(voc._id)}
                      className="p-2 rounded-xl text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                      title={isEnMode ? 'Delete this word' : 'Xóa từ vựng này'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 6. MODAL THÊM TỪ VỰNG / BỘ SƯU TẬP CÁ NHÂN */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
                {isEnMode ? 'Add New Word & Collection' : 'Thêm từ vựng & Bộ sưu tập mới'}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateVocab} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                  {isEnMode ? 'English Word or Phrase *' : 'Từ hoặc cụm từ tiếng Anh *'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.word}
                  onChange={(e) => setFormData({ ...formData, word: e.target.value })}
                  placeholder="e.g. itinerary, check-in, oat milk..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                    {isEnMode ? 'IPA Phonetic (Optional)' : 'Phiên âm IPA (Tùy chọn)'}
                  </label>
                  <input
                    type="text"
                    value={formData.phonetic}
                    onChange={(e) => setFormData({ ...formData, phonetic: e.target.value })}
                    placeholder="e.g. /aɪˈtɪn.ə.rer.i/"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                    {isEnMode ? 'Personal Collection Name' : 'Tên Bộ sưu tập cá nhân'}
                  </label>
                  <input
                    type="text"
                    value={formData.collectionName}
                    onChange={(e) => setFormData({ ...formData, collectionName: e.target.value })}
                    placeholder={isEnMode ? 'e.g. IT Interview, Travel...' : 'VD: Phỏng vấn IT, Du lịch...'}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                  {isEnMode ? 'Meaning / Translation *' : 'Nghĩa tiếng Việt / Giải thích *'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.meaning}
                  onChange={(e) => setFormData({ ...formData, meaning: e.target.value })}
                  placeholder={isEnMode ? 'e.g. travel schedule / lịch trình chuyến đi' : 'VD: lịch trình chuyến đi'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                  {isEnMode
                    ? 'Context Example Sentence (Used for Cloze quiz)'
                    : 'Câu ví dụ ngữ cảnh (Dùng cho bài tập Điền từ)'}
                </label>
                <textarea
                  rows={2}
                  value={formData.exampleSentence}
                  onChange={(e) => setFormData({ ...formData, exampleSentence: e.target.value })}
                  placeholder="e.g. Could you send me our travel itinerary for tomorrow?"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex space-x-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 font-bold text-gray-600 dark:text-gray-300"
                >
                  {isEnMode ? 'Cancel' : 'Hủy'}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold shadow-md transition"
                >
                  {isSubmitting
                    ? isEnMode
                      ? 'Saving...'
                      : 'Đang lưu...'
                    : isEnMode
                    ? 'Save Word (+2 XP)'
                    : 'Lưu từ vựng (+2 XP)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
