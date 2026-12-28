import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Volume2,
  Plus,
  Check,
  Trash2,
  Search,
  X,
  Pencil,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Mic,
  Gamepad2,
  Layers,
  BookOpen
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { getScenariosApi, getScenarioByIdApi } from '../services/scenarioService';
import {
  getVocabulariesApi,
  createVocabularyApi,
  bulkCreateVocabulariesApi,
  updateVocabularyApi,
  deleteVocabularyApi,
  getVocabCategoriesApi,
  updateVocabCategoryApi,
  getPresetVocabSetDetailApi,
  getVocabTopicDetailApi,
  getScenarioMasterVocabApi,
  getFoundationStageDetailApi,
  getMispronouncedWordsApi,
  lookupDictionaryWordApi
} from '../services/vocabularyService';
import { DEFAULT_SCENARIOS } from '../utils/defaultScenarios';
import { getScenarioJourneyContent } from '../utils/journeyContent';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import VocabularyReviewSetupModal from '../components/vocabulary/VocabularyReviewSetupModal';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function HighlightedPattern({ structure = '' }) {
  const parts = String(structure).split(/(\[[^\]]+\])/g);
  return (
    <span className="font-mono text-xs sm:text-sm font-bold text-gray-900 dark:text-white">
      {parts.map((part, idx) =>
        part.startsWith('[') && part.endsWith(']') ? (
          <span
            key={idx}
            className="mx-0.5 px-1.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
          >
            {part}
          </span>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </span>
  );
}

export default function VocabularySetDetailPage() {
  const { setKey = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, updateUser } = useAuth();
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);
  const tts = useSpeechSynthesis({ defaultRate: 0.92 });
  const activeAudioRef = useRef(null);
  const actionMenuRef = useRef(null);

  const decodedKey = decodeURIComponent(setKey);
  const passedScenario = location.state?.scenario || null;

  const [scenario, setScenario] = useState(passedScenario);
  const [userVocabs, setUserVocabs] = useState([]);
  const [vocabCollections, setVocabCollections] = useState([]);
  const [vocabDueCount, setVocabDueCount] = useState(0);
  const [customCategories, setCustomCategories] = useState([]);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [savingAll, setSavingAll] = useState(false);
  const [showFloatingBack, setShowFloatingBack] = useState(false);

  // Stage (20 từ CEFR) & Mispronounced states
  const [stageMeta, setStageMeta] = useState(null);
  const [stageWords, setStageWords] = useState([]);
  const [mispronouncedWords, setMispronouncedWords] = useState([]);
  const [mispronouncedStats, setMispronouncedStats] = useState({ totalCount: 0, avgScore: null });

  // Accordion Từ vựng mở rộng cùng chủ đề (mặc định thu gọn)
  const [isExtendedOpen, setIsExtendedOpen] = useState(false);
  const [extendedViLoaded, setExtendedViLoaded] = useState(false);
  const [loadingExtendedVi, setLoadingExtendedVi] = useState(false);
  const [scenarioExtendedWords, setScenarioExtendedWords] = useState([]);

  // Legacy Preset / Topic detail states (tương thích ngược URL cũ)
  const [presetMeta, setPresetMeta] = useState(null);
  const [presetWords, setPresetWords] = useState([]);
  const [presetPagination, setPresetPagination] = useState({
    page: 1,
    limit: 30,
    total: 0,
    totalPages: 1
  });
  const [presetPage, setPresetPage] = useState(1);
  const [presetLetter, setPresetLetter] = useState('');
  const [presetCefr, setPresetCefr] = useState('');
  const [debouncedPresetSearch, setDebouncedPresetSearch] = useState('');
  const [expandedLookupMap, setExpandedLookupMap] = useState({});
  const [lookupLoadingWord, setLookupLoadingWord] = useState('');
  const [saveTargetWord, setSaveTargetWord] = useState(null);
  const [saveTargetCategory, setSaveTargetCategory] = useState('');

  // Modal Thêm / Sửa từ cho thư mục cá nhân
  const [isWordModalOpen, setIsWordModalOpen] = useState(false);
  const [editingWordDoc, setEditingWordDoc] = useState(null);
  const [addingWord, setAddingWord] = useState(false);
  const [wordLookupLoading, setWordLookupLoading] = useState(false);
  const [wordLookupInfo, setWordLookupInfo] = useState('');
  const [wordFormError, setWordFormError] = useState('');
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

  // Modal Sửa thư mục
  const [isEditCatOpen, setIsEditCatOpen] = useState(false);
  const [catForm, setCatForm] = useState({ name: '', description: '' });
  const [savingCat, setSavingCat] = useState(false);

  const parsedKey = useMemo(() => {
    if (decodedKey.startsWith('stage:')) {
      const parts = decodedKey.split(':');
      return {
        type: 'stage',
        cefr: (parts[1] || 'A1').toUpperCase(),
        stageNumber: Math.max(1, Number.parseInt(parts[2] || '1', 10) || 1)
      };
    }
    if (decodedKey === 'mispronounced') {
      return { type: 'mispronounced', name: 'mispronounced' };
    }
    if (decodedKey.startsWith('preset:')) {
      return { type: 'preset', slug: decodedKey.slice('preset:'.length) };
    }
    if (decodedKey.startsWith('topic:')) {
      return { type: 'topic', category: decodedKey.slice('topic:'.length) };
    }
    if (decodedKey.startsWith('scenario:')) {
      return { type: 'scenario', id: decodedKey.slice('scenario:'.length) };
    }
    if (decodedKey.startsWith('custom:')) {
      return { type: 'custom', name: decodedKey.slice('custom:'.length) };
    }
    if (decodedKey === 'ai-saved') {
      return { type: 'ai', name: 'ai-saved' };
    }
    return { type: 'scenario', id: decodedKey };
  }, [decodedKey]);

  const stopAudio = () => {
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    tts.cancel();
  };

  const playWordAudio = (audioUrl, word, id) => {
    stopAudio();
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      activeAudioRef.current = audio;
      audio.onerror = () => {
        if (activeAudioRef.current === audio) activeAudioRef.current = null;
        tts.speak({ id, text: word, speakRate: tts.rate });
      };
      audio.play().catch(() => {
        if (activeAudioRef.current === audio) activeAudioRef.current = null;
        tts.speak({ id, text: word, speakRate: tts.rate });
      });
      return;
    }
    tts.speak({ id, text: word, speakRate: tts.rate });
  };

  useEffect(() => {
    return () => stopAudio();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowFloatingBack(window.scrollY > 120);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target)) {
        setIsActionMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setIsActionMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    if (parsedKey.type !== 'preset' && parsedKey.type !== 'topic') return;
    const timer = setTimeout(() => {
      setDebouncedPresetSearch(searchTerm.trim());
      setPresetPage(1);
    }, 280);
    return () => clearTimeout(timer);
  }, [searchTerm, parsedKey.type]);

  const loadDetail = async () => {
    setLoading(true);
    try {
      if (parsedKey.type === 'preset' || parsedKey.type === 'topic') {
        const detailPromise =
          parsedKey.type === 'topic'
            ? getVocabTopicDetailApi(parsedKey.category, {
                page: presetPage,
                limit: 30,
                search: debouncedPresetSearch,
                letter: presetLetter,
                cefr: presetCefr
              })
            : getPresetVocabSetDetailApi(parsedKey.slug, {
                page: presetPage,
                limit: 30,
                search: debouncedPresetSearch,
                letter: presetLetter
              });

        const [presetRes, catRes, vocabRes] = await Promise.all([
          detailPromise.catch(() => null),
          getVocabCategoriesApi().catch(() => null),
          getVocabulariesApi().catch(() => null)
        ]);

        setPresetMeta(presetRes?.data?.set || null);
        setPresetWords(presetRes?.data?.words || []);
        setPresetPagination(
          presetRes?.data?.pagination || { page: 1, limit: 30, total: 0, totalPages: 1 }
        );
        setCustomCategories(catRes?.data || []);
        setUserVocabs(vocabRes?.data?.vocabularies || []);
        setVocabCollections(vocabRes?.data?.collections || []);
        setVocabDueCount(vocabRes?.data?.stats?.dueToday || 0);
        return;
      }

      if (parsedKey.type === 'stage') {
        const [stageRes, catRes, vocabRes] = await Promise.all([
          getFoundationStageDetailApi(parsedKey.cefr, parsedKey.stageNumber).catch(() => null),
          getVocabCategoriesApi().catch(() => null),
          getVocabulariesApi().catch(() => null)
        ]);
        setStageMeta(stageRes?.data?.stage || null);
        setStageWords(stageRes?.data?.words || []);
        setCustomCategories(catRes?.data || vocabRes?.data?.customCategories || []);
        setUserVocabs(vocabRes?.data?.vocabularies || []);
        setVocabCollections(vocabRes?.data?.collections || []);
        setVocabDueCount(vocabRes?.data?.stats?.dueToday || 0);
        return;
      }

      if (parsedKey.type === 'mispronounced') {
        const [mispronRes, catRes, vocabRes] = await Promise.all([
          getMispronouncedWordsApi().catch(() => null),
          getVocabCategoriesApi().catch(() => null),
          getVocabulariesApi().catch(() => null)
        ]);
        setMispronouncedWords(mispronRes?.data?.words || []);
        setMispronouncedStats({
          totalCount: mispronRes?.data?.totalCount || 0,
          avgScore: mispronRes?.data?.avgScore ?? null
        });
        setCustomCategories(catRes?.data || vocabRes?.data?.customCategories || []);
        setUserVocabs(vocabRes?.data?.vocabularies || []);
        setVocabCollections(vocabRes?.data?.collections || []);
        setVocabDueCount(vocabRes?.data?.stats?.dueToday || 0);
        return;
      }

      const [vocabRes, scenarioRes, catRes, masterScRes] = await Promise.all([
        getVocabulariesApi().catch(() => null),
        parsedKey.type === 'scenario'
          ? getScenarioByIdApi(parsedKey.id).catch(() => null)
          : Promise.resolve(null),
        getVocabCategoriesApi().catch(() => null),
        parsedKey.type === 'scenario'
          ? getScenarioMasterVocabApi(parsedKey.id).catch(() => null)
          : Promise.resolve(null)
      ]);

      const allVocabs = vocabRes?.data?.vocabularies || [];
      setUserVocabs(allVocabs);
      setVocabCollections(vocabRes?.data?.collections || []);
      setVocabDueCount(vocabRes?.data?.stats?.dueToday || 0);
      setCustomCategories(catRes?.data || vocabRes?.data?.customCategories || []);
      setScenarioExtendedWords(masterScRes?.data?.extendedWords || []);

      if (parsedKey.type === 'scenario') {
        let foundSc = scenarioRes?.data?.scenario || passedScenario;
        if (!foundSc) {
          const listRes = await getScenariosApi().catch(() => null);
          const pool = listRes?.data?.scenarios?.length
            ? listRes.data.scenarios
            : DEFAULT_SCENARIOS;
          foundSc =
            pool.find(
              (s) =>
                String(s._id) === String(parsedKey.id) ||
                String(s.slug) === String(parsedKey.id)
            ) ||
            DEFAULT_SCENARIOS.find(
              (s) =>
                String(s._id) === String(parsedKey.id) ||
                String(s.slug) === String(parsedKey.id)
            ) ||
            null;
        }
        setScenario(foundSc);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setExpandedLookupMap({});
    setSaveTargetWord(null);
    setIsActionMenuOpen(false);
    setIsExtendedOpen(false);
    setExtendedViLoaded(false);
    loadDetail();
  }, [decodedKey, presetPage, presetLetter, presetCefr, debouncedPresetSearch]);

  const handleToggleExtendedAccordion = async () => {
    const nextOpen = !isExtendedOpen;
    setIsExtendedOpen(nextOpen);
    if (nextOpen && !extendedViLoaded && parsedKey.type === 'scenario' && !loadingExtendedVi) {
      setLoadingExtendedVi(true);
      try {
        const res = await getScenarioMasterVocabApi(parsedKey.id, { enrichVi: 1 });
        if (Array.isArray(res?.data?.extendedWords)) {
          setScenarioExtendedWords(res.data.extendedWords);
        }
        setExtendedViLoaded(true);
      } catch {
        // Keep current list on fallback
      } finally {
        setLoadingExtendedVi(false);
      }
    }
  };

  const savedByWordMap = useMemo(() => {
    const map = new Map();
    userVocabs.forEach((v) => {
      if (v.word) map.set(v.word.trim().toLowerCase(), v);
    });
    return map;
  }, [userVocabs]);

  const customCategoryMeta = useMemo(() => {
    if (parsedKey.type !== 'custom') return null;
    return (
      customCategories.find(
        (c) => c.name?.trim().toLowerCase() === parsedKey.name?.trim().toLowerCase()
      ) || null
    );
  }, [parsedKey, customCategories]);

  // Tổng hợp dữ liệu chuẩn hóa cho: scenario / stage / custom / ai / mispronounced
  const detailData = useMemo(() => {
    if (parsedKey.type === 'stage') {
      const words = (stageWords || []).map((w) => {
        const savedDoc = w.savedDoc || savedByWordMap.get(String(w.word || '').trim().toLowerCase()) || null;
        return {
          word: w.word,
          phonetic: savedDoc?.phonetic || w.phonetic || '',
          partOfSpeech: savedDoc?.partOfSpeech || w.pos || '',
          meaning: savedDoc?.meaning || w.meaningVi || w.word,
          cefr: w.cefr || stageMeta?.cefr || parsedKey.cefr,
          example: savedDoc?.exampleSentence || w.example || '',
          exampleTranslation: savedDoc?.exampleTranslation || w.exampleTranslation || '',
          audioUrl: savedDoc?.audioUrl || w.audioUrl || '',
          savedDoc
        };
      });

      return {
        title: stageMeta
          ? isEnMode
            ? stageMeta.titleEn
            : stageMeta.titleVi
          : `${parsedKey.cefr} · ${text(`Chặng ${parsedKey.stageNumber}`, `Stage ${parsedKey.stageNumber}`)}`,
        subtitle: stageMeta
          ? isEnMode
            ? stageMeta.levelTitleEn
            : stageMeta.levelTitleVi
          : parsedKey.cefr,
        description: stageMeta
          ? isEnMode
            ? stageMeta.descriptionEn
            : stageMeta.descriptionVi
          : '',
        categoryLabel: text('Lộ trình nền tảng', 'Foundation Path'),
        cefrLevel: stageMeta?.cefr || parsedKey.cefr,
        patterns: [],
        words
      };
    }

    if (parsedKey.type === 'mispronounced') {
      const words = (mispronouncedWords || []).map((w) => {
        const savedDoc = w.savedDoc || savedByWordMap.get(String(w.word || '').trim().toLowerCase()) || null;
        return {
          word: w.word,
          phonetic: savedDoc?.phonetic || w.phonetic || '',
          partOfSpeech: savedDoc?.partOfSpeech || w.pos || '',
          meaning: savedDoc?.meaning || w.meaningVi || w.word,
          cefr: w.cefr || '',
          example: savedDoc?.exampleSentence || w.example || w.spokenSentence || '',
          exampleTranslation: savedDoc?.exampleTranslation || w.exampleTranslation || '',
          audioUrl: savedDoc?.audioUrl || w.audioUrl || '',
          accuracyScore: w.accuracyScore,
          occurrences: w.occurrences,
          savedDoc
        };
      });

      return {
        title: text('Từ phát âm chưa chuẩn', 'Mispronounced Words'),
        subtitle: text('Luyện phát âm', 'Pronunciation Focus'),
        description: text(
          'Tổng hợp những từ bạn phát âm dưới 75 điểm khi nói chuyện cùng AI để nghe mẫu và chấm điểm lại.',
          'Words scored under 75 in your AI speaking sessions so you can listen and re-score with Azure.'
        ),
        categoryLabel: text('Thư mục hệ thống', 'System Folder'),
        cefrLevel: '',
        patterns: [],
        words
      };
    }

    if (parsedKey.type === 'scenario') {
      const journey = scenario
        ? getScenarioJourneyContent(scenario)
        : { vocabularies: [], patterns: [] };
      const scenarioIdStr = String(scenario?._id || parsedKey.id);

      const linkedSaved = userVocabs.filter((v) => {
        const sid = v.scenarioId?._id || v.scenarioId;
        if (sid && String(sid) === scenarioIdStr) return true;
        if (Array.isArray(v.scenarioIds)) {
          return v.scenarioIds.some((sc) => String(sc?._id || sc) === scenarioIdStr);
        }
        return false;
      });

      const mergedMap = new Map();
      (journey.vocabularies || []).forEach((w) => {
        const key = w.word.trim().toLowerCase();
        const savedDoc = savedByWordMap.get(key) || null;
        mergedMap.set(key, {
          word: w.word,
          phonetic: savedDoc?.phonetic || w.phonetic || '',
          partOfSpeech: savedDoc?.partOfSpeech || w.partOfSpeech || '',
          meaning: savedDoc?.meaning || w.meaning || '',
          cefr: scenario?.cefrLevel || '',
          example: savedDoc?.exampleSentence || w.example || '',
          exampleTranslation: savedDoc?.exampleTranslation || w.exampleTranslation || '',
          audioUrl: savedDoc?.audioUrl || '',
          savedDoc
        });
      });

      linkedSaved.forEach((v) => {
        const key = v.word.trim().toLowerCase();
        if (!mergedMap.has(key)) {
          mergedMap.set(key, {
            word: v.word,
            phonetic: v.phonetic || '',
            partOfSpeech: v.partOfSpeech || '',
            meaning: v.meaning || '',
            cefr: v.cefrLevel || scenario?.cefrLevel || '',
            example: v.exampleSentence || '',
            exampleTranslation: v.exampleTranslation || '',
            audioUrl: v.audioUrl || '',
            savedDoc: v
          });
        }
      });

      const words = Array.from(mergedMap.values());

      return {
        title: scenario
          ? isEnMode
            ? scenario.title
            : scenario.titleVi || scenario.title
          : text('Chi tiết bài học', 'Lesson Vocabulary'),
        subtitle: scenario?.title || '',
        description: scenario
          ? isEnMode
            ? scenario.contextDescription || scenario.contextDescriptionVi || ''
            : scenario.contextDescriptionVi || scenario.contextDescription || ''
          : '',
        categoryLabel: scenario?.category || '',
        cefrLevel: scenario?.cefrLevel || 'A1',
        patterns: journey.patterns || [],
        words
      };
    }

    if (parsedKey.type === 'custom') {
      const targetLower = parsedKey.name?.trim().toLowerCase();
      const matchingWords = userVocabs.filter(
        (v) => v.collectionName && v.collectionName.trim().toLowerCase() === targetLower
      );
      return {
        title: customCategoryMeta?.name || parsedKey.name,
        subtitle: text('Thư mục cá nhân', 'Personal Folder'),
        description: customCategoryMeta?.description || '',
        categoryLabel: text('Thư mục cá nhân', 'Personal Folder'),
        cefrLevel: '',
        patterns: [],
        words: matchingWords.map((v) => ({
          word: v.word,
          phonetic: v.phonetic || '',
          partOfSpeech: v.partOfSpeech || '',
          meaning: v.meaning || '',
          description: v.description || '',
          cefr: v.cefrLevel || '',
          example: v.exampleSentence || '',
          exampleTranslation: v.exampleTranslation || '',
          audioUrl: v.audioUrl || '',
          savedDoc: v
        }))
      };
    }

    // ai-saved (khớp logic với Tab 1 Sổ từ của tôi)
    const aiWords = userVocabs.filter(
      (v) =>
        v.sourceType === 'scenario' ||
        Boolean(v.scenarioId) ||
        (Array.isArray(v.scenarioIds) && v.scenarioIds.length > 0) ||
        (Array.isArray(v.contexts) && v.contexts.length > 0) ||
        (!v.collectionName?.trim() && v.sourceType !== 'preset')
    );
    return {
      title: text('Từ lưu từ hội thoại AI', 'Saved from AI Chats'),
      subtitle: text('Thư mục hệ thống', 'System Folder'),
      description: text(
        'Tổng hợp những từ vựng bạn đã lưu và thực hành trong các buổi trò chuyện cùng AI.',
        'Vocabulary saved and practiced during conversations with AI.'
      ),
      categoryLabel: text('Hội thoại AI', 'AI Chat'),
      cefrLevel: '',
      patterns: [],
      words: aiWords.map((v) => ({
        word: v.word,
        phonetic: v.phonetic || '',
        partOfSpeech: v.partOfSpeech || '',
        meaning: v.meaning || '',
        cefr: v.cefrLevel || '',
        example: v.exampleSentence || '',
        exampleTranslation: v.exampleTranslation || '',
        audioUrl: v.audioUrl || '',
        savedDoc: v
      }))
    };
  }, [
    parsedKey,
    stageWords,
    stageMeta,
    mispronouncedWords,
    scenario,
    userVocabs,
    savedByWordMap,
    customCategoryMeta,
    isEnMode
  ]);

  const filteredWords = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return detailData.words;
    return detailData.words.filter(
      (w) =>
        w.word?.toLowerCase().includes(q) ||
        w.meaning?.toLowerCase().includes(q) ||
        w.description?.toLowerCase().includes(q) ||
        w.example?.toLowerCase().includes(q)
    );
  }, [detailData.words, searchTerm]);

  const filteredExtendedWords = useMemo(() => {
    if (parsedKey.type !== 'scenario' || !Array.isArray(scenarioExtendedWords)) return [];
    const coreSet = new Set(detailData.words.map((w) => String(w.word || '').trim().toLowerCase()));
    const q = searchTerm.trim().toLowerCase();
    return scenarioExtendedWords.filter((w) => {
      const lower = String(w.word || '').trim().toLowerCase();
      if (!lower || coreSet.has(lower)) return false;
      if (!q) return true;
      return (
        lower.includes(q) ||
        w.meaningVi?.toLowerCase().includes(q) ||
        w.example?.toLowerCase().includes(q)
      );
    });
  }, [parsedKey.type, scenarioExtendedWords, detailData.words, searchTerm]);

  const savedWordsCount = detailData.words.filter((w) => Boolean(w.savedDoc)).length;
  const masteredCount = detailData.words.filter(
    (w) => w.savedDoc?.masteryStatus === 'mastered'
  ).length;
  const allSavedInDeck =
    detailData.words.length > 0 && savedWordsCount === detailData.words.length;

  const handleGoBack = () => {
    if (location.state?.fromTab) {
      navigate('/vocabularies', {
        state: {
          tab: location.state.fromTab,
          topicCategory: location.state.fromTopic || null,
          cefrLevel: location.state.fromCefr || null
        }
      });
      return;
    }
    if (parsedKey.type === 'stage') {
      navigate('/vocabularies', { state: { tab: 'explore', cefrLevel: parsedKey.cefr } });
      return;
    }
    if (parsedKey.type === 'scenario') {
      navigate('/vocabularies', {
        state: { tab: 'explore', topicCategory: scenario?.category || null }
      });
      return;
    }
    if (parsedKey.type === 'preset' || parsedKey.type === 'topic') {
      navigate('/vocabularies', { state: { tab: 'explore' } });
      return;
    }
    navigate('/vocabularies', { state: { tab: 'notebook' } });
  };

  const handleSaveAllWords = async () => {
    if (savingAll || detailData.words.length === 0) return;
    setSavingAll(true);
    const isMongoId = scenario?._id && /^[0-9a-fA-F]{24}$/.test(String(scenario._id));

    try {
      const itemsToSave = detailData.words
        .filter((w) => !w.savedDoc)
        .map((w) => ({
          word: w.word,
          phonetic: w.phonetic || '',
          partOfSpeech: w.partOfSpeech || '',
          meaning: w.meaning || w.word,
          exampleSentence: w.example || '',
          exampleTranslation: w.exampleTranslation || '',
          audioUrl: w.audioUrl || '',
          cefrLevel: w.cefr || detailData.cefrLevel || '',
          sourceType: parsedKey.type === 'scenario' ? 'scenario' : parsedKey.type === 'stage' ? 'preset' : 'custom'
        }));

      if (itemsToSave.length === 0) {
        setSavingAll(false);
        return;
      }

      const payload = {
        items: itemsToSave,
        scenarioId: parsedKey.type === 'scenario' && isMongoId ? scenario._id : null,
        collectionName:
          parsedKey.type === 'scenario' && !isMongoId
            ? detailData.title
            : parsedKey.type === 'mispronounced'
            ? ''
            : '',
        sourceType:
          parsedKey.type === 'scenario'
            ? 'scenario'
            : parsedKey.type === 'stage'
            ? 'preset'
            : 'custom',
        sourceDataset:
          parsedKey.type === 'stage'
            ? `stage-${parsedKey.cefr.toLowerCase()}-${parsedKey.stageNumber}`
            : ''
      };

      const res = await bulkCreateVocabulariesApi(payload);
      if (res?.xpAdded > 0 && updateUser && user) {
        updateUser({ xp: (user.xp || 0) + res.xpAdded });
      }
      await loadDetail();
    } catch (err) {
      console.warn('Không thể lưu toàn bộ từ:', err.message);
    } finally {
      setSavingAll(false);
    }
  };

  const handleSaveSingleWord = async (item) => {
    const isMongoId = scenario?._id && /^[0-9a-fA-F]{24}$/.test(String(scenario._id));
    try {
      const res = await createVocabularyApi({
        word: item.word,
        phonetic: item.phonetic || '',
        partOfSpeech: item.partOfSpeech || '',
        meaning: item.meaning || item.meaningVi || item.word,
        exampleSentence: item.example || '',
        exampleTranslation: item.exampleTranslation || '',
        audioUrl: item.audioUrl || '',
        scenarioId: parsedKey.type === 'scenario' && isMongoId ? scenario._id : null,
        collectionName: parsedKey.type === 'custom' ? parsedKey.name : '',
        sourceType:
          parsedKey.type === 'scenario'
            ? 'scenario'
            : parsedKey.type === 'stage'
            ? 'preset'
            : 'custom',
        sourceDataset:
          parsedKey.type === 'stage'
            ? `stage-${parsedKey.cefr.toLowerCase()}-${parsedKey.stageNumber}`
            : '',
        cefrLevel: item.cefr || detailData.cefrLevel || ''
      });
      if (res?.xpAdded > 0 && updateUser && user) {
        updateUser({ xp: (user.xp || 0) + res.xpAdded });
      }
      await loadDetail();
    } catch (err) {
      console.warn('Không thể lưu từ:', err.message);
    }
  };

  const handleTogglePresetDetail = async (word) => {
    const lower = word.toLowerCase();
    if (expandedLookupMap[lower]) {
      setExpandedLookupMap((prev) => {
        const next = { ...prev };
        delete next[lower];
        return next;
      });
      return;
    }

    setLookupLoadingWord(lower);
    try {
      const res = await lookupDictionaryWordApi(word);
      const data = res?.data || { word };
      setExpandedLookupMap((prev) => ({ ...prev, [lower]: data }));
    } catch {
      setExpandedLookupMap((prev) => ({
        ...prev,
        [lower]: { word, error: true }
      }));
    } finally {
      setLookupLoadingWord('');
    }
  };

  const handlePlayPresetWordAudio = async (item, idx) => {
    const lower = item.word.toLowerCase();
    const cachedLookup = expandedLookupMap[lower];
    const audioUrl = item.audioUrl || cachedLookup?.audioUrl || '';
    if (audioUrl) {
      playWordAudio(audioUrl, item.word, `preset_w_${idx}`);
      return;
    }

    try {
      const res = await lookupDictionaryWordApi(item.word);
      const fetched = res?.data;
      if (fetched) {
        setExpandedLookupMap((prev) => ({ ...prev, [lower]: fetched }));
      }
      playWordAudio(fetched?.audioUrl || '', item.word, `preset_w_${idx}`);
    } catch {
      playWordAudio('', item.word, `preset_w_${idx}`);
    }
  };

  const handleSavePresetWord = async (item, customCatName = '') => {
    const lower = item.word.toLowerCase();
    let enriched = expandedLookupMap[lower] || null;
    if (!enriched && !item.meaningVi) {
      try {
        const res = await lookupDictionaryWordApi(item.word);
        enriched = res?.data || null;
      } catch {
        // Fallback
      }
    }

    const topEx = enriched?.tatoebaExamples?.[0];
    const meaningToSave = item.meaningVi || enriched?.meaningVi || item.word;

    try {
      const res = await createVocabularyApi({
        word: item.word,
        phonetic: item.phonetic || enriched?.phonetic || '',
        partOfSpeech: item.pos || enriched?.partOfSpeech || '',
        meaning: meaningToSave,
        exampleSentence: item.example || topEx?.en || '',
        exampleTranslation: item.exampleTranslation || topEx?.vi || '',
        audioUrl: item.audioUrl || enriched?.audioUrl || '',
        collectionName: customCatName.trim(),
        sourceType: 'preset',
        sourceDataset: parsedKey.type === 'preset' ? parsedKey.slug : '',
        cefrLevel: item.cefr || ''
      });
      if (res?.xpAdded > 0 && updateUser && user) {
        updateUser({ xp: (user.xp || 0) + res.xpAdded });
      }
      setSaveTargetWord(null);
      setSaveTargetCategory('');
      await loadDetail();
    } catch (err) {
      console.warn('Không thể lưu từ từ bộ có sẵn:', err.message);
    }
  };

  const handleSaveExtendedScenarioWord = async (item) => {
    const lower = String(item.word || '').trim().toLowerCase();
    if (!lower) return;
    let enriched = expandedLookupMap[lower] || null;
    if (!enriched && !item.meaningVi) {
      try {
        const res = await lookupDictionaryWordApi(item.word);
        enriched = res?.data || null;
      } catch {
        // Fallback
      }
    }

    const topEx = enriched?.tatoebaExamples?.[0];
    const meaningToSave = item.meaningVi || enriched?.meaningVi || item.word;
    const isMongoId = scenario?._id && /^[0-9a-fA-F]{24}$/.test(String(scenario._id));

    try {
      const res = await createVocabularyApi({
        word: item.word,
        phonetic: item.phonetic || enriched?.phonetic || '',
        partOfSpeech: item.pos || enriched?.partOfSpeech || '',
        meaning: meaningToSave,
        exampleSentence: item.example || topEx?.en || '',
        exampleTranslation: item.exampleTranslation || topEx?.vi || '',
        audioUrl: item.audioUrl || enriched?.audioUrl || '',
        scenarioId: isMongoId ? scenario._id : null,
        sourceType: 'scenario',
        cefrLevel: item.cefr || scenario?.cefrLevel || ''
      });
      if (res?.xpAdded > 0 && updateUser && user) {
        updateUser({ xp: (user.xp || 0) + res.xpAdded });
      }
      await loadDetail();
    } catch (err) {
      console.warn('Không thể lưu từ mở rộng:', err.message);
    }
  };

  const handleDeleteWord = async (vocabDoc) => {
    if (!vocabDoc?._id) return;
    try {
      await deleteVocabularyApi(vocabDoc._id);
      await loadDetail();
    } catch (err) {
      console.warn('Không thể xóa từ:', err.message);
    }
  };

  const openAddWordModal = () => {
    setEditingWordDoc(null);
    setWordForm({
      collectionName: parsedKey.type === 'custom' ? customCategoryMeta?.name || parsedKey.name : '',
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
    setWordFormError('');
    setIsWordModalOpen(true);
  };

  const openEditWordModal = (doc) => {
    setEditingWordDoc(doc);
    setWordForm({
      collectionName: doc.collectionName || parsedKey.name || '',
      word: doc.word || '',
      meaning: doc.meaning || '',
      description: doc.description || '',
      phonetic: doc.phonetic || '',
      partOfSpeech: doc.partOfSpeech || '',
      exampleSentence: doc.exampleSentence || '',
      exampleTranslation: doc.exampleTranslation || '',
      audioUrl: doc.audioUrl || ''
    });
    setWordLookupInfo(doc.phonetic ? doc.phonetic : '');
    setWordFormError('');
    setIsWordModalOpen(true);
  };

  const handleAutoLookupInWordModal = async () => {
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
        meaning: prev.meaning.trim() ? prev.meaning : data.meaningVi || prev.meaning
      }));

      setWordLookupInfo(
        data.phonetic
          ? `${data.phonetic}${data.partOfSpeech ? ` · ${data.partOfSpeech}` : ''}${
              data.audioUrl ? ' · MP3' : ''
            }`
          : text('Đã tải gợi ý từ điển', 'Loaded dictionary details')
      );
    } catch {
      setWordLookupInfo(text('Không tra được tự động.', 'Lookup unavailable.'));
    } finally {
      setWordLookupLoading(false);
    }
  };

  const handleSaveWordModal = async (e) => {
    e.preventDefault();
    if (!wordForm.word.trim() || !wordForm.meaning.trim() || addingWord) return;
    setAddingWord(true);
    setWordFormError('');
    try {
      if (editingWordDoc?._id) {
        await updateVocabularyApi(editingWordDoc._id, {
          collectionName: wordForm.collectionName.trim(),
          word: wordForm.word.trim(),
          meaning: wordForm.meaning.trim(),
          description: wordForm.description.trim(),
          phonetic: wordForm.phonetic.trim(),
          partOfSpeech: wordForm.partOfSpeech.trim(),
          exampleSentence: wordForm.exampleSentence.trim(),
          exampleTranslation: wordForm.exampleTranslation.trim(),
          audioUrl: wordForm.audioUrl.trim()
        });
      } else {
        const res = await createVocabularyApi({
          word: wordForm.word.trim(),
          meaning: wordForm.meaning.trim(),
          description: wordForm.description.trim(),
          phonetic: wordForm.phonetic.trim(),
          partOfSpeech: wordForm.partOfSpeech.trim(),
          exampleSentence: wordForm.exampleSentence.trim(),
          exampleTranslation: wordForm.exampleTranslation.trim(),
          audioUrl: wordForm.audioUrl.trim(),
          collectionName: wordForm.collectionName.trim() || parsedKey.name,
          sourceType: 'custom'
        });
        if (res?.xpAdded > 0 && updateUser && user) {
          updateUser({ xp: (user.xp || 0) + res.xpAdded });
        }
      }

      setIsWordModalOpen(false);
      await loadDetail();
    } catch (err) {
      setWordFormError(
        err?.response?.data?.message || text('Không thể lưu từ vựng.', 'Could not save word.')
      );
    } finally {
      setAddingWord(false);
    }
  };

  const handleEditCategorySubmit = async (e) => {
    e.preventDefault();
    if (!customCategoryMeta?._id || !catForm.name.trim() || savingCat) return;
    setSavingCat(true);
    try {
      const updatedName = catForm.name.trim();
      await updateVocabCategoryApi(customCategoryMeta._id, {
        name: updatedName,
        description: catForm.description.trim()
      });
      setIsEditCatOpen(false);
      if (updatedName !== parsedKey.name) {
        navigate(`/vocabularies/sets/custom:${encodeURIComponent(updatedName)}`, {
          replace: true,
          state: location.state
        });
      } else {
        await loadDetail();
      }
    } catch (err) {
      console.warn('Không thể cập nhật thư mục:', err.message);
    } finally {
      setSavingCat(false);
    }
  };

  const modalDefaultSourceKey = useMemo(() => {
    if (parsedKey.type === 'stage') {
      return `stage:${parsedKey.cefr}:${parsedKey.stageNumber}`;
    }
    if (parsedKey.type === 'mispronounced') return 'mispronounced';
    if (parsedKey.type === 'preset') return `preset:${parsedKey.slug}`;
    if (parsedKey.type === 'scenario') return `scenario:${scenario?._id || parsedKey.id}`;
    if (parsedKey.type === 'custom') return `custom:${customCategoryMeta?.name || parsedKey.name}`;
    return 'ai-saved';
  }, [parsedKey, scenario?._id, customCategoryMeta?.name]);

  const activeDeckCards = useMemo(() => {
    const sourceList =
      parsedKey.type === 'preset' || parsedKey.type === 'topic' ? presetWords : detailData.words;
    return (sourceList || [])
      .map((w) =>
        w.savedDoc
          ? w.savedDoc
          : {
              _id: `preview_${w.word}`,
              word: w.word,
              phonetic: w.phonetic || '',
              partOfSpeech: w.partOfSpeech || w.pos || '',
              meaning: w.meaning || w.meaningVi || w.word,
              description: parsedKey.type === 'custom' ? w.description || '' : '',
              exampleSentence: w.example || '',
              exampleTranslation: w.exampleTranslation || '',
              audioUrl: w.audioUrl || '',
              masteryStatus: 'new'
            }
      )
      .filter((c) => c.word && c.meaning);
  }, [parsedKey.type, presetWords, detailData.words]);

  const activeGameItems = useMemo(
    () =>
      activeDeckCards.map((c, idx) => ({
        id: String(c._id || `deck_${idx}_${c.word}`),
        word: c.word,
        meaning: c.meaning,
        phonetic: c.phonetic || '',
        audioUrl: c.audioUrl || '',
        exampleSentence: c.exampleSentence || '',
        exampleTranslation: c.exampleTranslation || ''
      })),
    [activeDeckCards]
  );

  const deckTitle = useMemo(() => {
    if (parsedKey.type === 'preset' || parsedKey.type === 'topic') {
      return presetMeta
        ? isEnMode
          ? presetMeta.titleEn
          : presetMeta.titleVi
        : parsedKey.category || parsedKey.slug;
    }
    return detailData.title;
  }, [parsedKey, presetMeta, detailData.title, isEnMode]);

  const modalPreviewSet = useMemo(() => {
    if (activeDeckCards.length === 0) return null;
    return {
      key: modalDefaultSourceKey,
      title: deckTitle,
      cards: activeDeckCards
    };
  }, [activeDeckCards, modalDefaultSourceKey, deckTitle]);

  const handleOpenFlashcardWithPron = () => {
    if (activeDeckCards.length === 0) return;
    setIsActionMenuOpen(false);
    const limitCount = Math.min(30, Math.max(1, activeDeckCards.length));
    navigate(`/vocabularies/review?mode=flashcard&dueOnly=false&limit=${limitCount}`, {
      state: {
        customCards: activeDeckCards,
        setTitle: deckTitle,
        enablePronunciation: true,
        returnTo: location.pathname,
        returnState: location.state
      }
    });
  };

  const handleOpenSrsModal = () => {
    setIsActionMenuOpen(false);
    setIsReviewModalOpen(true);
  };

  const handleLaunchMiniGame = (gameSlug) => {
    if (activeGameItems.length === 0) return;
    setIsActionMenuOpen(false);
    const gameSourceKey = modalDefaultSourceKey;
    navigate(`/games/${gameSlug}?source=${encodeURIComponent(gameSourceKey)}`, {
      state: {
        sourceTitle: deckTitle,
        customItems: activeGameItems
      }
    });
  };

  const floatingBackButton = showFloatingBack ? (
    <button
      type="button"
      onClick={handleGoBack}
      title={text('Quay lại', 'Back')}
      aria-label={text('Quay lại', 'Back')}
      className="fixed bottom-6 right-6 z-30 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/95 dark:bg-gray-800/95 backdrop-blur-md border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-100 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold shadow-lg transition cursor-pointer animate-fadeIn"
    >
      <ArrowLeft className="w-4 h-4" />
      <span>{text('Quay lại', 'Back')}</span>
    </button>
  ) : null;

  // Component dropdown "Học & Ôn tập ▾" dùng chung cho mọi màn hình chi tiết
  const renderStudyDropdown = () => {
    if (activeDeckCards.length === 0) return null;
    return (
      <div className="relative" ref={actionMenuRef}>
        <button
          type="button"
          onClick={() => setIsActionMenuOpen((prev) => !prev)}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-xs transition inline-flex items-center gap-1.5 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>{text('Học & Ôn tập', 'Study & Review')}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${
              isActionMenuOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {isActionMenuOpen && (
          <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-2xl p-2 z-40 space-y-1 animate-fadeIn">
            <button
              type="button"
              onClick={handleOpenFlashcardWithPron}
              className="w-full text-left p-2.5 rounded-xl hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40 transition flex items-start gap-2.5 cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <Mic className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                  {text('Flashcard + Phát âm', 'Flashcard + Pronunciation')}
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-snug">
                  {text(
                    'Lật thẻ nghe đọc, chấm điểm phát âm Azure ngay tại thẻ',
                    'Flip cards, listen, and score pronunciation with Azure'
                  )}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={handleOpenSrsModal}
              className="w-full text-left p-2.5 rounded-xl hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40 transition flex items-start gap-2.5 cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 mt-0.5">
                <Layers className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                  {text('Ôn tập SRS', 'SRS Review')}
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-snug">
                  {text(
                    'Trắc nghiệm, nghe điền từ & đặt câu nhắc lại theo lịch SRS',
                    'Quiz, listening, and sentence practice scheduled by SRS'
                  )}
                </p>
              </div>
            </button>

            <div className="pt-1.5 mt-1 border-t border-gray-100 dark:border-gray-700/80 p-2 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Gamepad2 className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-extrabold text-gray-900 dark:text-white">
                  {text('Chơi Mini-game với bộ này', 'Play Mini-game with Set')}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleLaunchMiniGame('word-match')}
                  className="py-1.5 px-2 rounded-lg bg-gray-50 dark:bg-gray-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 border border-gray-200 dark:border-gray-700 hover:border-emerald-500 text-[11px] font-bold text-gray-700 dark:text-gray-200 text-center transition cursor-pointer"
                >
                  {text('Nối từ', 'Match')}
                </button>
                <button
                  type="button"
                  onClick={() => handleLaunchMiniGame('sentence-bridge')}
                  className="py-1.5 px-2 rounded-lg bg-gray-50 dark:bg-gray-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 border border-gray-200 dark:border-gray-700 hover:border-emerald-500 text-[11px] font-bold text-gray-700 dark:text-gray-200 text-center transition cursor-pointer"
                >
                  {text('Xây cầu', 'Bridge')}
                </button>
                <button
                  type="button"
                  onClick={() => handleLaunchMiniGame('bubble-pop')}
                  className="py-1.5 px-2 rounded-lg bg-gray-50 dark:bg-gray-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 border border-gray-200 dark:border-gray-700 hover:border-emerald-500 text-[11px] font-bold text-gray-700 dark:text-gray-200 text-center transition cursor-pointer"
                >
                  {text('Bong bóng', 'Bubble')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // =========================================================================
  // RENDER TƯƠNG THÍCH NGƯỢC CHO ROUTE CŨ (preset: / topic:) — ĐÃ ĐỒNG BỘ TIẾNG VIỆT
  // =========================================================================
  if (parsedKey.type === 'preset' || parsedKey.type === 'topic') {
    const categoryNames = customCategories.map((c) => c.name).filter(Boolean);

    return (
      <div className="max-w-5xl mx-auto space-y-5 animate-fadeIn pb-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleGoBack}
              title={text('Quay lại', 'Back')}
              aria-label={text('Quay lại', 'Back')}
              className="inline-flex items-center justify-center p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 transition cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                {presetMeta?.cefrLevel && (
                  <span className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-[11px] font-extrabold">
                    {presetMeta.cefrLevel}
                  </span>
                )}
                {presetMeta && (
                  <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                    {presetMeta.wordCount.toLocaleString()} {text('từ', 'words')} ·{' '}
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                      {text('Đã lưu', 'Saved')} {presetMeta.savedCount}
                    </span>
                  </span>
                )}
              </div>
              <h1 className="text-lg sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate mt-0.5">
                {deckTitle}
              </h1>
            </div>
          </div>

          {renderStudyDropdown()}
        </div>

        {/* Tìm kiếm & Lọc A-Z */}
        <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={text('Tìm từ trong bộ...', 'Search in word list...')}
                className="w-full pl-8 pr-8 py-1.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-xs text-gray-900 dark:text-white outline-none focus:border-emerald-500"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="p-1 text-gray-400 hover:text-gray-600 absolute right-1.5 top-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <span className="text-xs text-gray-500 dark:text-gray-400 font-semibold">
              {text(
                `Hiển thị ${presetWords.length} / ${presetPagination.total} từ (Trang ${presetPagination.page}/${presetPagination.totalPages})`,
                `Showing ${presetWords.length} / ${presetPagination.total} words (Page ${presetPagination.page}/${presetPagination.totalPages})`
              )}
            </span>
          </div>

          {parsedKey.type === 'topic' && (
            <div className="flex flex-wrap items-center gap-1.5">
              {['', 'A1', 'A2', 'B1', 'B2', 'C1'].map((lvl) => (
                <button
                  key={lvl || 'ALL'}
                  type="button"
                  onClick={() => {
                    setPresetCefr(lvl);
                    setPresetPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    presetCefr === lvl
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {lvl || text('Mọi CEFR', 'All CEFR')}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setPresetLetter('');
                setPresetPage(1);
              }}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                !presetLetter
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'
              }`}
            >
              {text('Tất cả', 'All')}
            </button>
            {ALPHABET.map((ltr) => (
              <button
                key={ltr}
                type="button"
                onClick={() => {
                  setPresetLetter(ltr);
                  setPresetPage(1);
                }}
                className={`w-6 h-6 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  presetLetter === ltr
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {ltr}
              </button>
            ))}
          </div>
        </div>

        {/* Danh sách từ */}
        {loading ? (
          <div className="p-8 text-center text-xs text-gray-400 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700">
            {text('Đang tải bộ từ vựng...', 'Loading word list...')}
          </div>
        ) : presetWords.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700 space-y-2">
            <p className="text-sm font-bold text-gray-700 dark:text-gray-200">
              {text('Không có từ nào khớp bộ lọc hiện tại', 'No words match your current filter')}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {presetWords.map((item, idx) => {
              const lower = item.word.toLowerCase();
              const lookupData = expandedLookupMap[lower];
              const isExpanded = Boolean(lookupData);
              const isLoadingLookup = lookupLoadingWord === lower;
              const isPickerOpen = saveTargetWord === lower;
              const viMeaning = item.savedDoc?.meaning || item.meaningVi || lookupData?.meaningVi;

              return (
                <div
                  key={`${item.word}_${idx}`}
                  className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-base font-extrabold text-gray-900 dark:text-white">
                          {item.word}
                        </span>
                        <button
                          type="button"
                          onClick={() => handlePlayPresetWordAudio(item, idx)}
                          className="p-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 transition cursor-pointer"
                          title={text('Nghe phát âm', 'Listen')}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        {(item.phonetic || lookupData?.phonetic) && (
                          <span className="text-xs font-mono text-gray-400">
                            {item.phonetic || lookupData?.phonetic}
                          </span>
                        )}
                        {(item.pos || lookupData?.partOfSpeech) && (
                          <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                            · {item.pos || lookupData?.partOfSpeech}
                          </span>
                        )}
                        {item.cefr && (
                          <span className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-[10px] font-extrabold text-gray-600 dark:text-gray-300">
                            {item.cefr}
                          </span>
                        )}
                      </div>

                      {viMeaning && (
                        <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                          {viMeaning}
                        </p>
                      )}

                      {item.example && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                          &ldquo;{item.example}&rdquo;
                          {item.exampleTranslation && (
                            <span className="block not-italic mt-0.5">{item.exampleTranslation}</span>
                          )}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 self-start flex-wrap">
                      <button
                        type="button"
                        onClick={() => handleTogglePresetDetail(item.word)}
                        className="px-2.5 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-600 dark:text-gray-300 hover:border-emerald-500 hover:text-emerald-600 transition flex items-center gap-1 cursor-pointer"
                      >
                        {isLoadingLookup ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                        <span>{text('Chi tiết', 'Details')}</span>
                      </button>

                      {item.savedDoc ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                          <Check className="w-3.5 h-3.5" />
                          <span>
                            {item.savedDoc.collectionName
                              ? item.savedDoc.collectionName
                              : text('Đã lưu', 'Saved')}
                          </span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            if (isPickerOpen) {
                              setSaveTargetWord(null);
                            } else {
                              setSaveTargetWord(lower);
                              setSaveTargetCategory(categoryNames[0] || '');
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl border border-emerald-600/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{text('Lưu', 'Save')}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {isPickerOpen && !item.savedDoc && (
                    <div className="pt-2.5 border-t border-gray-100 dark:border-gray-700/80 flex flex-wrap items-center gap-2 text-xs animate-fadeIn">
                      <span className="font-bold text-gray-600 dark:text-gray-300">
                        {text('Lưu vào:', 'Save to:')}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSavePresetWord(item, '')}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                      >
                        {text('Sổ từ của tôi', 'My Notebook')}
                      </button>

                      {categoryNames.length > 0 && (
                        <>
                          <select
                            value={saveTargetCategory}
                            onChange={(e) => setSaveTargetCategory(e.target.value)}
                            className="px-2.5 py-1 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-800 dark:text-gray-200 outline-none"
                          >
                            {categoryNames.map((n) => (
                              <option key={n} value={n}>
                                {n}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => handleSavePresetWord(item, saveTargetCategory)}
                            className="px-3 py-1 rounded-lg border border-emerald-600 text-emerald-700 dark:text-emerald-300 font-bold hover:bg-emerald-50 cursor-pointer"
                          >
                            {text('Lưu vào thư mục này', 'Save to Folder')}
                          </button>
                        </>
                      )}
                    </div>
                  )}

                  {isExpanded && lookupData && (
                    <div className="pt-3 border-t border-gray-100 dark:border-gray-700/80 space-y-2 text-xs animate-fadeIn">
                      {lookupData.tatoebaExamples?.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            {text('Câu ví dụ song ngữ', 'Bilingual Examples')}
                          </p>
                          {lookupData.tatoebaExamples.map((ex, ei) => (
                            <div
                              key={ei}
                              className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200/70 dark:border-gray-700"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-gray-800 dark:text-gray-200">
                                  &ldquo;{ex.en}&rdquo;
                                </span>
                                <button
                                  type="button"
                                  onClick={() => playWordAudio('', ex.en, `preset_tat_${idx}_${ei}`)}
                                  className="p-1 text-gray-400 hover:text-emerald-600 cursor-pointer shrink-0"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              {ex.vi && (
                                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                                  {ex.vi}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {presetPagination.totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 text-xs">
            <button
              type="button"
              disabled={presetPage <= 1}
              onClick={() => setPresetPage((p) => Math.max(1, p - 1))}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 font-bold text-gray-700 dark:text-gray-200 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{text('Trước', 'Previous')}</span>
            </button>

            <span className="font-bold text-gray-600 dark:text-gray-300">
              {text(
                `Trang ${presetPagination.page} / ${presetPagination.totalPages}`,
                `Page ${presetPagination.page} / ${presetPagination.totalPages}`
              )}
            </span>

            <button
              type="button"
              disabled={presetPage >= presetPagination.totalPages}
              onClick={() =>
                setPresetPage((p) => Math.min(presetPagination.totalPages, p + 1))
              }
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 font-bold text-gray-700 dark:text-gray-200 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
            >
              <span>{text('Sau', 'Next')}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
        {floatingBackButton}
        <VocabularyReviewSetupModal
          isOpen={isReviewModalOpen}
          onClose={() => setIsReviewModalOpen(false)}
          vocabularies={userVocabs}
          collections={vocabCollections}
          customCategories={customCategories}
          dueCount={vocabDueCount}
          defaultSourceKey={modalDefaultSourceKey}
          previewSet={modalPreviewSet}
        />
      </div>
    );
  }

  // =========================================================================
  // RENDER CHUẨN HÓA CHO MỌI BỘ TỪ: SCENARIO / STAGE (20 TỪ) / CUSTOM / AI / MISPRONOUNCED
  // =========================================================================
  const canSaveWholeDeck =
    (parsedKey.type === 'scenario' ||
      parsedKey.type === 'stage' ||
      parsedKey.type === 'mispronounced') &&
    detailData.words.length > 0 &&
    !allSavedInDeck;

  return (
    <div className="max-w-5xl mx-auto space-y-5 animate-fadeIn pb-20">
      {/* HEADER VỚI ĐÚNG 2 NÚT HÀNH ĐỘNG CHÍNH GÓC TRÊN PHẢI */}
      <div className="flex flex-wrap items-start sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={handleGoBack}
            title={text('Quay lại', 'Back')}
            aria-label={text('Quay lại', 'Back')}
            className="inline-flex items-center justify-center p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 transition cursor-pointer shrink-0 mt-0.5 sm:mt-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              {detailData.cefrLevel && (
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold">
                  {detailData.cefrLevel}
                </span>
              )}
              {detailData.categoryLabel && (
                <span className="text-[11px] font-bold text-gray-500 dark:text-gray-400">
                  {detailData.categoryLabel}
                </span>
              )}
              {detailData.words.length > 0 && (
                <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  · {detailData.words.length} {text('từ', 'words')}
                  {savedWordsCount > 0 && (
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold ml-1">
                      · {text('Đã thuộc', 'Mastered')} {masteredCount}/{detailData.words.length}
                    </span>
                  )}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate">
                {detailData.title}
              </h1>
              {parsedKey.type === 'custom' && customCategoryMeta?._id && (
                <button
                  type="button"
                  onClick={() => {
                    setCatForm({
                      name: customCategoryMeta.name || '',
                      description: customCategoryMeta.description || ''
                    });
                    setIsEditCatOpen(true);
                  }}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 cursor-pointer shrink-0"
                  title={text('Sửa thông tin thư mục', 'Edit folder')}
                >
                  <Pencil className="w-4 h-4" />
                </button>
              )}
            </div>

            {detailData.description && (
              <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                {detailData.description}
              </p>
            )}
          </div>
        </div>

        {/* CHỈ GIỮ ĐÚNG 2 NÚT HÀNH ĐỘNG CHÍNH */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {canSaveWholeDeck && (
            <button
              type="button"
              disabled={savingAll}
              onClick={handleSaveAllWords}
              className="px-3.5 py-2 rounded-xl border border-emerald-600/50 bg-white dark:bg-gray-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-xs font-bold transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {savingAll
                  ? text('Đang lưu...', 'Saving...')
                  : text('Lưu tất cả', 'Save All')}
              </span>
            </button>
          )}

          {parsedKey.type === 'custom' && (
            <button
              type="button"
              onClick={openAddWordModal}
              className="px-3.5 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-emerald-500 text-xs font-bold text-gray-700 dark:text-gray-200 transition flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-600" />
              <span>{text('Thêm từ', 'Add Word')}</span>
            </button>
          )}

          {renderStudyDropdown()}
        </div>
      </div>

      {/* DANH SÁCH TỪ VỰNG CỐT LÕI (100% TIẾNG VIỆT ĐỒNG NHẤT) */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white">
            {parsedKey.type === 'scenario'
              ? text(
                  `Từ & cụm từ cốt lõi (${detailData.words.length})`,
                  `Core Phrases (${detailData.words.length})`
                )
              : text(
                  `Danh sách từ vựng (${detailData.words.length})`,
                  `Vocabulary List (${detailData.words.length})`
                )}
          </h2>

          {detailData.words.length > 5 && (
            <div className="relative w-full sm:w-64 sm:ml-auto">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={text('Tìm từ trong bộ...', 'Search in set...')}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs text-gray-900 dark:text-white outline-none focus:border-emerald-500"
              />
            </div>
          )}
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-gray-400 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            <span>
              {parsedKey.type === 'stage'
                ? text('Đang tải và chuẩn hóa nghĩa tiếng Việt...', 'Loading stage vocabulary...')
                : text('Đang tải danh sách từ vựng...', 'Loading vocabulary...')}
            </span>
          </div>
        ) : filteredWords.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700 space-y-2">
            <p className="text-sm font-bold text-gray-700 dark:text-gray-200">
              {parsedKey.type === 'mispronounced'
                ? text(
                    'Tuyệt vời! Bạn chưa có từ nào phát âm dưới 75 điểm.',
                    'Great! You have no mispronounced words recorded yet.'
                  )
                : text('Chưa có từ vựng nào trong bộ này', 'No words in this folder yet')}
            </p>
            {parsedKey.type === 'custom' && (
              <button
                type="button"
                onClick={openAddWordModal}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
              >
                {text('+ Thêm từ đầu tiên', '+ Add first word')}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredWords.map((item, idx) => (
              <div
                key={item.savedDoc?._id || `${item.word}_${idx}`}
                className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-base font-extrabold text-gray-900 dark:text-white">
                      {item.word}
                    </span>
                    <button
                      type="button"
                      onClick={() => playWordAudio(item.audioUrl, item.word, `set_word_${idx}`)}
                      className="p-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 transition cursor-pointer"
                      title={text('Nghe phát âm', 'Listen')}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    {item.phonetic && (
                      <span className="text-xs font-mono text-gray-400">{item.phonetic}</span>
                    )}
                    {item.partOfSpeech && (
                      <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                        · {item.partOfSpeech}
                      </span>
                    )}
                    {parsedKey.type === 'mispronounced' &&
                      typeof item.accuracyScore === 'number' && (
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold ${
                            item.accuracyScore >= 60
                              ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {item.accuracyScore}/100
                        </span>
                      )}
                  </div>

                  {/* Nghĩa tiếng Việt đồng nhất */}
                  <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                    {item.meaning}
                  </p>

                  {/* Chỉ hiện ghi chú cá nhân nếu là thư mục custom */}
                  {parsedKey.type === 'custom' && item.description && (
                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                      {item.description}
                    </p>
                  )}

                  {item.example && (
                    <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                      <span className="font-medium">&ldquo;{item.example}&rdquo;</span>
                      <button
                        type="button"
                        onClick={() => playWordAudio('', item.example, `set_ex_${idx}`)}
                        className="inline-flex align-middle ml-1 p-1 rounded-full text-gray-400 hover:text-emerald-600 cursor-pointer"
                        title={text('Nghe ví dụ', 'Listen to example')}
                      >
                        <Volume2 className="w-3 h-3" />
                      </button>
                      {item.exampleTranslation && (
                        <span className="block text-gray-500 dark:text-gray-400 mt-0.5">
                          {item.exampleTranslation}
                        </span>
                      )}
                    </p>
                  )}
                </div>

                {/* Trạng thái ghi nhớ / Sửa / Lưu / Xóa */}
                <div className="flex items-center gap-1.5 shrink-0 self-start flex-wrap">
                  {item.savedDoc ? (
                    <>
                      {(() => {
                        const doc = item.savedDoc;
                        const hasReviewed =
                          (doc.reviewCount || 0) > 0 || typeof doc.lastReviewAccuracy === 'number';
                        const spokenBadge =
                          (doc.spokenCount || 0) > 0 ? (
                            <span
                              title={text(
                                'Số lần bạn đã chủ động dùng từ này trong hội thoại AI',
                                'Times actively spoken in AI conversations'
                              )}
                              className="px-2 py-1 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-[11px] font-bold text-teal-700 dark:text-teal-300"
                            >
                              {text(`Nói ${doc.spokenCount} lần`, `Spoken ${doc.spokenCount}x`)}
                            </span>
                          ) : null;
                        if (!hasReviewed) {
                          return (
                            <>
                              {spokenBadge}
                              <span className="px-2.5 py-1 rounded-xl bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-[11px] font-bold text-gray-500 dark:text-gray-400">
                                {text('Đã lưu', 'Saved')}
                              </span>
                            </>
                          );
                        }

                        const acc =
                          typeof doc.lastReviewAccuracy === 'number'
                            ? doc.lastReviewAccuracy
                            : doc.masteryStatus === 'mastered'
                            ? 100
                            : doc.masteryStatus === 'learning'
                            ? 60
                            : 0;

                        const badgeMeta =
                          doc.masteryStatus === 'mastered'
                            ? {
                                label: text(`Nhớ tốt · ${acc}%`, `Mastered · ${acc}%`),
                                cls: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                              }
                            : doc.masteryStatus === 'learning'
                            ? {
                                label: text(`Đang nhớ · ${acc}%`, `Learning · ${acc}%`),
                                cls: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                              }
                            : {
                                label: text(`Cần ôn lại · ${acc}%`, `Needs review · ${acc}%`),
                                cls: 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                              };

                        return (
                          <>
                            {spokenBadge}
                            <span className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold ${badgeMeta.cls}`}>
                              {badgeMeta.label}
                            </span>
                          </>
                        );
                      })()}

                      {parsedKey.type === 'custom' && (
                        <button
                          type="button"
                          onClick={() => openEditWordModal(item.savedDoc)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition cursor-pointer"
                          title={text('Sửa từ', 'Edit word')}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteWord(item.savedDoc)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
                        title={text('Xóa khỏi sổ tay', 'Delete word')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSaveSingleWord(item)}
                      className="px-3 py-1.5 rounded-xl border border-emerald-600/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{text('Lưu', 'Save')}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CHUYỂN CHẶNG TRƯỚC / SAU CHO LỘ TRÌNH NỀN TẢNG 20 TỪ */}
      {parsedKey.type === 'stage' && stageMeta && (
        <div className="flex items-center justify-between pt-2 text-xs">
          <button
            type="button"
            disabled={!stageMeta.hasPrev}
            onClick={() =>
              navigate(
                `/vocabularies/sets/stage:${stageMeta.cefr}:${stageMeta.stageNumber - 1}`,
                { state: location.state }
              )
            }
            className="px-4 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 font-bold text-gray-700 dark:text-gray-200 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{text('Chặng trước', 'Previous Stage')}</span>
          </button>

          <span className="font-bold text-gray-500 dark:text-gray-400">
            {text(
              `Chặng ${stageMeta.stageNumber} / ${stageMeta.stageCount}`,
              `Stage ${stageMeta.stageNumber} / ${stageMeta.stageCount}`
            )}
          </span>

          <button
            type="button"
            disabled={!stageMeta.hasNext}
            onClick={() =>
              navigate(
                `/vocabularies/sets/stage:${stageMeta.cefr}:${stageMeta.stageNumber + 1}`,
                { state: location.state }
              )
            }
            className="px-4 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 font-bold text-gray-700 dark:text-gray-200 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>{text('Chặng tiếp theo', 'Next Stage')}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TỪ VỰNG MỞ RỘNG CÙNG CHỦ ĐỀ — THU GỌN TRONG ACCORDION MẶC ĐỊNH */}
      {parsedKey.type === 'scenario' && filteredExtendedWords.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 overflow-hidden">
          <button
            type="button"
            onClick={handleToggleExtendedAccordion}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-gray-50/70 dark:hover:bg-gray-700/30 transition cursor-pointer"
          >
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-gray-900 dark:text-white">
                {text(
                  `Từ vựng mở rộng cùng chủ đề (${filteredExtendedWords.length})`,
                  `Extended Topic Vocabulary (${filteredExtendedWords.length})`
                )}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {text(
                  'Bấm để xem thêm từ vựng bổ trợ sát ngữ cảnh bài học này',
                  'Click to expand optional supporting words for this topic'
                )}
              </p>
            </div>
            <div className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 shrink-0">
              {isExtendedOpen ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </div>
          </button>

          {isExtendedOpen && (
            <div className="p-4 pt-2 border-t border-gray-100 dark:border-gray-700/80 space-y-2.5 animate-fadeIn">
              {loadingExtendedVi ? (
                <div className="py-6 text-center text-xs text-gray-500 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                  <span>{text('Đang chuẩn hóa nghĩa tiếng Việt...', 'Loading Vietnamese meanings...')}</span>
                </div>
              ) : (
                filteredExtendedWords.map((item, idx) => {
                  const lower = item.word.toLowerCase();
                  const lookupData = expandedLookupMap[lower];
                  const viMeaning = item.savedDoc?.meaning || item.meaningVi || lookupData?.meaningVi;

                  return (
                    <div
                      key={`ext_${item.word}_${idx}`}
                      className="p-3.5 rounded-xl bg-gray-50/70 dark:bg-gray-900/50 border border-gray-200/70 dark:border-gray-700/70 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm sm:text-base font-extrabold text-gray-900 dark:text-white">
                            {item.word}
                          </span>
                          <button
                            type="button"
                            onClick={() => handlePlayPresetWordAudio(item, `ext_${idx}`)}
                            className="p-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 transition cursor-pointer"
                            title={text('Nghe phát âm', 'Listen')}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                          {(item.phonetic || lookupData?.phonetic) && (
                            <span className="text-xs font-mono text-gray-400">
                              {item.phonetic || lookupData?.phonetic}
                            </span>
                          )}
                          {(item.pos || lookupData?.partOfSpeech) && (
                            <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                              · {item.pos || lookupData?.partOfSpeech}
                            </span>
                          )}
                          {item.cefr && (
                            <span className="px-1.5 py-0.5 rounded bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-[10px] font-extrabold text-gray-600 dark:text-gray-300">
                              {item.cefr}
                            </span>
                          )}
                        </div>

                        {viMeaning && (
                          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                            {viMeaning}
                          </p>
                        )}

                        {item.example && (
                          <p className="text-xs text-gray-600 dark:text-gray-300 italic">
                            &ldquo;{item.example}&rdquo;
                            {item.exampleTranslation && (
                              <span className="block not-italic text-gray-500 dark:text-gray-400 mt-0.5">
                                {item.exampleTranslation}
                              </span>
                            )}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 self-start">
                        {item.savedDoc ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                            <Check className="w-3.5 h-3.5" />
                            <span>{text('Đã lưu', 'Saved')}</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSaveExtendedScenarioWord(item)}
                            className="px-3 py-1.5 rounded-xl border border-emerald-600/40 bg-white dark:bg-gray-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>{text('Lưu', 'Save')}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </section>
      )}

      {/* MẪU CÂU GIAO TIẾP (NẾU LÀ BÀI HỌC TÌNH HUỐNG) */}
      {detailData.patterns.length > 0 && (
        <section className="space-y-3 pt-2">
          <h2 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white">
            {text('Mẫu câu giao tiếp thường dùng', 'Useful Sentence Patterns')}
          </h2>

          <div className="space-y-2.5">
            {detailData.patterns.map((pat, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-sm sm:text-base font-extrabold text-gray-900 dark:text-white">
                      {pat.sentence}
                    </p>
                    {pat.translation && (
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {pat.translation}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => playWordAudio('', pat.sentence, `set_pat_${idx}`)}
                    className="px-2.5 py-1 rounded-full border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:border-emerald-500 hover:text-emerald-600 transition flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{text('Nghe', 'Listen')}</span>
                  </button>
                </div>

                {pat.structure && (
                  <div className="p-2.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/50">
                    <HighlightedPattern structure={pat.structure} />
                    <p className="text-[11px] text-gray-600 dark:text-gray-300 mt-1">
                      {isEnMode ? pat.purposeEn || pat.purpose : pat.purpose}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modal Thêm / Sửa từ cho thư mục cá nhân */}
      {isWordModalOpen && (
        <div
          onClick={() => setIsWordModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-5 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
                {editingWordDoc
                  ? text('Chỉnh sửa từ vựng', 'Edit Word')
                  : text('Thêm từ vào thư mục', 'Add Word to Folder')}
              </h3>
              <button
                type="button"
                onClick={() => setIsWordModalOpen(false)}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveWordModal} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                  {text('Tên thư mục *', 'Folder Name *')}
                </label>
                <input
                  type="text"
                  required
                  list="detail-category-names"
                  value={wordForm.collectionName}
                  onChange={(e) => setWordForm({ ...wordForm, collectionName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                />
                <datalist id="detail-category-names">
                  {customCategories.map((c) => (
                    <option key={c.name} value={c.name} />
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
                    onClick={handleAutoLookupInWordModal}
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
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                  {text('Ghi chú', 'Note')}
                </label>
                <textarea
                  rows={2}
                  value={wordForm.description}
                  onChange={(e) => setWordForm({ ...wordForm, description: e.target.value })}
                  placeholder={text('Ghi chú cách dùng, ngữ cảnh...', 'Notes or usage context...')}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              {wordFormError && (
                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {wordFormError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsWordModalOpen(false)}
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

      {/* Modal Sửa tên / mô tả thư mục */}
      {isEditCatOpen && (
        <div
          onClick={() => setIsEditCatOpen(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-5 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
                {text('Chỉnh sửa thư mục', 'Edit Folder')}
              </h3>
              <button
                type="button"
                onClick={() => setIsEditCatOpen(false)}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditCategorySubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                  {text('Tên thư mục *', 'Folder Name *')}
                </label>
                <input
                  type="text"
                  required
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">
                  {text('Mô tả', 'Description')}
                </label>
                <textarea
                  rows={2}
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditCatOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 font-bold text-gray-600 dark:text-gray-300 cursor-pointer"
                >
                  {text('Hủy', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={savingCat}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {savingCat ? text('Đang lưu...', 'Saving...') : text('Cập nhật', 'Update')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {floatingBackButton}

      <VocabularyReviewSetupModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        vocabularies={userVocabs}
        collections={vocabCollections}
        customCategories={customCategories}
        dueCount={vocabDueCount}
        defaultSourceKey={modalDefaultSourceKey}
        previewSet={modalPreviewSet}
      />
    </div>
  );
}
