import { getGameWordsApi } from '../services/gameService';
import { getVocabulariesApi } from '../services/vocabularyService';
import { getScenariosApi } from '../services/scenarioService';
import { DEFAULT_SCENARIOS } from './defaultScenarios';

const FALLBACK_WORDS = [
  { id: 'fw_1', word: 'picture', meaning: 'bức tranh / tấm ảnh', phonetic: '/ˈpɪktʃər/' },
  { id: 'fw_2', word: 'schedule', meaning: 'lịch trình / thời khóa biểu', phonetic: '/ˈskedʒuːl/' },
  { id: 'fw_3', word: 'deadline', meaning: 'hạn chót', phonetic: '/ˈdedlaɪn/' },
  { id: 'fw_4', word: 'reservation', meaning: 'đặt bàn / đặt phòng trước', phonetic: '/ˌrezərˈveɪʃən/' },
  { id: 'fw_5', word: 'receipt', meaning: 'hóa đơn thanh toán', phonetic: '/rɪˈsiːt/' },
  { id: 'fw_6', word: 'boarding pass', meaning: 'thẻ lên máy bay', phonetic: '/ˈbɔːrdɪŋ pæs/' },
  { id: 'fw_7', word: 'recommend', meaning: 'gợi ý / giới thiệu', phonetic: '/ˌrekəˈmend/' },
  { id: 'fw_8', word: 'comfortable', meaning: 'thoải mái / dễ chịu', phonetic: '/ˈkʌmftəbl/' },
  { id: 'fw_9', word: 'experience', meaning: 'kinh nghiệm / trải nghiệm', phonetic: '/ɪkˈspɪriəns/' },
  { id: 'fw_10', word: 'beautiful', meaning: 'xinh đẹp', phonetic: '/ˈbjuːtɪfl/' },
  { id: 'fw_11', word: 'departure', meaning: 'chuyến khởi hành', phonetic: '/dɪˈpɑːrtʃər/' },
  { id: 'fw_12', word: 'luggage', meaning: 'hành lý', phonetic: '/ˈlʌɡɪdʒ/' },
  { id: 'fw_13', word: 'discount', meaning: 'giảm giá', phonetic: '/ˈdɪskaʊnt/' },
  { id: 'fw_14', word: 'colleague', meaning: 'đồng nghiệp', phonetic: '/ˈkɑːliːɡ/' },
  { id: 'fw_15', word: 'appointment', meaning: 'cuộc hẹn', phonetic: '/əˈpɔɪntmənt/' },
  { id: 'fw_16', word: 'complimentary', meaning: 'miễn phí đi kèm', phonetic: '/ˌkɑːmplɪˈmentri/' }
];

const FALLBACK_SENTENCES = [
  {
    id: 'fs_1',
    keyword: 'beautiful',
    meaningVi: 'xinh đẹp',
    sentence: 'She is very beautiful today.',
    translationVi: 'Hôm nay cô ấy thật xinh đẹp.',
    audioUrl: ''
  },
  {
    id: 'fs_2',
    keyword: 'schedule',
    meaningVi: 'lịch trình',
    sentence: 'Let me check our schedule.',
    translationVi: 'Để tôi kiểm tra lịch trình của chúng ta.',
    audioUrl: ''
  },
  {
    id: 'fs_3',
    keyword: 'reservation',
    meaningVi: 'đặt bàn trước',
    sentence: 'I have a dinner reservation.',
    translationVi: 'Tôi có đặt bàn ăn tối trước.',
    audioUrl: ''
  },
  {
    id: 'fs_4',
    keyword: 'recommend',
    meaningVi: 'gợi ý',
    sentence: 'Could you recommend a good dish?',
    translationVi: 'Bạn có thể gợi ý một món ngon không?',
    audioUrl: ''
  },
  {
    id: 'fs_5',
    keyword: 'boarding pass',
    meaningVi: 'thẻ lên máy bay',
    sentence: 'Here is my boarding pass.',
    translationVi: 'Đây là thẻ lên máy bay của tôi.',
    audioUrl: ''
  },
  {
    id: 'fs_6',
    keyword: 'deadline',
    meaningVi: 'hạn chót',
    sentence: 'We must finish before the deadline.',
    translationVi: 'Chúng ta phải hoàn thành trước hạn chót.',
    audioUrl: ''
  },
  {
    id: 'fs_7',
    keyword: 'assignment',
    meaningVi: 'bài tập được giao',
    sentence: 'We have a group assignment today.',
    translationVi: 'Hôm nay chúng tôi có một bài tập nhóm.',
    audioUrl: ''
  }
];

function shuffleList(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prioritizeBySrs(vocabs) {
  const nowPlus24h = Date.now() + 24 * 60 * 60 * 1000;
  const priority = [];
  const mastered = [];
  for (const v of vocabs) {
    const isDueSoon = v.nextReviewAt && new Date(v.nextReviewAt).getTime() <= nowPlus24h;
    if (v.masteryStatus === 'new' || v.masteryStatus === 'learning' || isDueSoon) {
      priority.push(v);
    } else {
      mastered.push(v);
    }
  }
  return [...shuffleList(priority), ...shuffleList(mastered)];
}

function isSuitableSentence(sentence, maxTokens = 6) {
  const clean = String(sentence || '').trim();
  if (!clean || /[—–:]/.test(clean)) return false;
  const tokens = clean.split(/\s+/).filter(Boolean);
  return tokens.length >= 4 && tokens.length <= maxTokens;
}

export async function loadGameWordsWithFallback({
  gameType = 'word_match',
  source = 'personal',
  count,
  customItems = null
} = {}) {
  const defaultCount = gameType === 'word_match' ? 6 : gameType === 'sentence_bridge' ? 5 : 20;
  const targetCount = count || defaultCount;
  const minRequired = gameType === 'sentence_bridge' ? 5 : gameType === 'word_match' ? 6 : 8;

  if (Array.isArray(customItems) && customItems.length > 0) {
    if (gameType === 'sentence_bridge') {
      const seen = new Set();
      const out = [];
      for (const item of shuffleList(customItems)) {
        if (out.length >= targetCount) break;
        const sent = String(item?.exampleSentence || '').trim();
        if (!isSuitableSentence(sent, 10)) continue;
        const k = sent.toLowerCase();
        if (seen.has(k)) continue;
        seen.add(k);
        out.push({
          id: String(item.id || item._id || `ci_s_${out.length + 1}`),
          keyword: String(item.word || '').trim(),
          meaningVi: String(item.meaning || '').trim(),
          sentence: sent,
          translationVi: String(item.exampleTranslation || '').trim(),
          audioUrl: String(item.audioUrl || '').trim()
        });
      }
      const hadCustomSentences = out.length > 0;
      if (out.length < minRequired) {
        for (const fs of shuffleList(FALLBACK_SENTENCES)) {
          if (out.length >= minRequired) break;
          const k = fs.sentence.trim().toLowerCase();
          if (seen.has(k)) continue;
          seen.add(k);
          out.push(fs);
        }
      }
      return { items: out.slice(0, targetCount), usedOfflineFallback: !hadCustomSentences };
    }

    const seen = new Set();
    const out = [];
    for (const item of shuffleList(customItems)) {
      if (out.length >= targetCount) break;
      const cleanW = String(item?.word || '').trim();
      const cleanM = String(item?.meaning || '').trim();
      if (!cleanW || !cleanM) continue;
      const key = cleanW.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        id: String(item.id || item._id || `ci_w_${out.length + 1}`),
        word: cleanW,
        meaning: cleanM,
        phonetic: item.phonetic || '',
        audioUrl: item.audioUrl || '',
        exampleSentence: item.exampleSentence || '',
        exampleTranslation: item.exampleTranslation || ''
      });
    }
    const hadCustomWords = out.length > 0;
    if (out.length < minRequired) {
      for (const fw of shuffleList(FALLBACK_WORDS)) {
        if (out.length >= minRequired) break;
        const key = fw.word.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(fw);
      }
    }
    return { items: out.slice(0, targetCount), usedOfflineFallback: !hadCustomWords };
  }

  try {
    const res = await getGameWordsApi({ gameType, source, count: targetCount });
    const items = res?.data?.items || [];
    if (items.length >= minRequired) {
      return { items, usedOfflineFallback: false };
    }
  } catch {
    // Fallback below if /api/games/words failed or server needs restart
  }

  const [vocabRes, scenarioRes] = await Promise.all([
    getVocabulariesApi().catch(() => null),
    getScenariosApi().catch(() => null)
  ]);

  const userVocabs = vocabRes?.data?.vocabularies || [];
  const scenariosPool =
    scenarioRes?.data?.scenarios?.length > 0 ? scenarioRes.data.scenarios : DEFAULT_SCENARIOS;

  let filteredVocabs = userVocabs;
  let scopedScenarios = scenariosPool;

  if (source.startsWith('scenario:')) {
    const sid = source.slice('scenario:'.length);
    filteredVocabs = userVocabs.filter((v) => {
      const s1 = v.scenarioId?._id || v.scenarioId;
      const inArr =
        Array.isArray(v.scenarioIds) &&
        v.scenarioIds.some((sc) => String(sc?._id || sc) === sid);
      return String(s1) === sid || inArr;
    });
    const matchedSc = scenariosPool.filter(
      (s) => String(s._id) === sid || String(s.slug) === sid
    );
    if (matchedSc.length > 0) scopedScenarios = matchedSc;
  } else if (source.startsWith('cefr:')) {
    const lvl = source.slice('cefr:'.length).trim().toUpperCase();
    const matchedSc = scenariosPool.filter(
      (s) => String(s.cefrLevel || '').toUpperCase() === lvl
    );
    if (matchedSc.length > 0) scopedScenarios = matchedSc;
    const scIds = new Set(matchedSc.map((s) => String(s._id)));
    filteredVocabs = userVocabs.filter((v) => {
      const s1 = String(v.scenarioId?._id || v.scenarioId || '');
      if (scIds.has(s1)) return true;
      return (
        Array.isArray(v.scenarioIds) &&
        v.scenarioIds.some((sc) => scIds.has(String(sc?._id || sc)))
      );
    });
  } else if (source.startsWith('custom:')) {
    const colLower = source.slice('custom:'.length).trim().toLowerCase();
    filteredVocabs = userVocabs.filter(
      (v) => String(v.collectionName || '').trim().toLowerCase() === colLower
    );
  } else if (source.startsWith('preset:')) {
    const slug = source.slice('preset:'.length);
    filteredVocabs = userVocabs.filter((v) => v.sourceDataset === slug);
  }

  const prioritized = prioritizeBySrs(filteredVocabs);

  if (gameType === 'sentence_bridge') {
    const seen = new Set();
    const out = [];
    const pushSentence = (entry) => {
      if (!entry || !isSuitableSentence(entry.sentence)) return;
      const k = entry.sentence.trim().toLowerCase();
      if (seen.has(k)) return;
      seen.add(k);
      out.push(entry);
    };

    prioritized.forEach((v, idx) => {
      if (out.length < targetCount && v.exampleSentence) {
        pushSentence({
          id: String(v._id || `uv_${idx}`),
          keyword: v.word,
          meaningVi: v.meaning,
          sentence: v.exampleSentence,
          translationVi: v.exampleTranslation || '',
          audioUrl: v.audioUrl || ''
        });
      }
    });

    if (out.length < targetCount) {
      const cand = [];
      scopedScenarios.forEach((sc) => {
        (sc.sampleVocabularies || []).forEach((sv) => {
          if (sv.exampleSentence && sv.exampleTranslation) {
            cand.push({
              id: `sc_sv_${sv.wordOrPhrase}`,
              keyword: sv.wordOrPhrase,
              meaningVi: sv.meaning,
              sentence: sv.exampleSentence,
              translationVi: sv.exampleTranslation,
              audioUrl: ''
            });
          }
        });
        (sc.sentencePatterns || []).forEach((pat) => {
          const s = pat.sentence || pat.example;
          if (s && pat.translation) {
            cand.push({
              id: `sc_pat_${s.slice(0, 12)}`,
              keyword: pat.pattern || pat.changeablePart || '',
              meaningVi: pat.purposeVi || '',
              sentence: s,
              translationVi: pat.translation,
              audioUrl: ''
            });
          }
        });
      });
      shuffleList(cand).forEach((c) => {
        if (out.length < targetCount) pushSentence(c);
      });
    }

    shuffleList(FALLBACK_SENTENCES).forEach((fs) => {
      if (out.length < targetCount) pushSentence(fs);
    });

    return { items: out.slice(0, targetCount), usedOfflineFallback: true };
  }

  // word_match & bubble_pop
  const seen = new Set();
  const out = [];
  const pushWord = (w) => {
    const cleanW = String(w?.word || '').trim();
    const cleanM = String(w?.meaning || '').trim();
    if (!cleanW || !cleanM) return;
    const key = cleanW.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push({
      id: String(w.id || w._id || `gw_${out.length + 1}`),
      word: cleanW,
      meaning: cleanM,
      phonetic: w.phonetic || '',
      audioUrl: w.audioUrl || '',
      exampleSentence: w.exampleSentence || '',
      exampleTranslation: w.exampleTranslation || ''
    });
  };

  prioritized.forEach((v) => {
    if (out.length < targetCount) pushWord(v);
  });

  if (out.length < Math.max(minRequired, Math.min(targetCount, 14))) {
    const scWords = [];
    scopedScenarios.forEach((sc) => {
      (sc.sampleVocabularies || []).forEach((sv) => {
        scWords.push({
          id: `sc_${sv.wordOrPhrase}`,
          word: sv.wordOrPhrase,
          meaning: sv.meaning,
          phonetic: sv.phonetic || '',
          audioUrl: '',
          exampleSentence: sv.exampleSentence || '',
          exampleTranslation: sv.exampleTranslation || ''
        });
      });
    });
    shuffleList(scWords).forEach((sw) => {
      if (out.length < Math.max(minRequired, Math.min(targetCount, 16))) pushWord(sw);
    });
  }

  shuffleList(FALLBACK_WORDS).forEach((fw) => {
    if (out.length < minRequired) pushWord(fw);
  });

  return { items: out.slice(0, targetCount), usedOfflineFallback: true };
}
