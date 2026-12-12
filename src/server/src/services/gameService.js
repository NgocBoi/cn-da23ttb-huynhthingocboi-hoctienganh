import GameRecord from '../models/GameRecord.js';
import Vocabulary from '../models/Vocabulary.js';
import Scenario from '../models/Scenario.js';
import User from '../models/User.js';
import * as gamificationService from './gamificationService.js';
import { getPresetSetDetailService } from './presetVocabService.js';

const GAME_TYPES = ['word_match', 'sentence_bridge', 'bubble_pop'];

const CURATED_SENTENCE_POOL = [
  {
    id: 'curated_1',
    keyword: 'beautiful',
    meaningVi: 'xinh đẹp',
    sentence: 'She is very beautiful today.',
    translationVi: 'Hôm nay cô ấy thật xinh đẹp.',
    audioUrl: ''
  },
  {
    id: 'curated_2',
    keyword: 'schedule',
    meaningVi: 'lịch trình',
    sentence: 'Let me check our schedule.',
    translationVi: 'Để tôi kiểm tra lịch trình của chúng ta.',
    audioUrl: ''
  },
  {
    id: 'curated_3',
    keyword: 'reservation',
    meaningVi: 'đặt bàn / đặt chỗ trước',
    sentence: 'I have a dinner reservation.',
    translationVi: 'Tôi có đặt bàn ăn tối trước.',
    audioUrl: ''
  },
  {
    id: 'curated_4',
    keyword: 'recommend',
    meaningVi: 'gợi ý / giới thiệu',
    sentence: 'Could you recommend a good dish?',
    translationVi: 'Bạn có thể gợi ý một món ngon không?',
    audioUrl: ''
  },
  {
    id: 'curated_5',
    keyword: 'boarding pass',
    meaningVi: 'thẻ lên máy bay',
    sentence: 'Here is my boarding pass.',
    translationVi: 'Đây là thẻ lên máy bay của tôi.',
    audioUrl: ''
  },
  {
    id: 'curated_6',
    keyword: 'deadline',
    meaningVi: 'hạn chót',
    sentence: 'We must finish before the deadline.',
    translationVi: 'Chúng ta phải hoàn thành trước hạn chót.',
    audioUrl: ''
  },
  {
    id: 'curated_7',
    keyword: 'receipt',
    meaningVi: 'hóa đơn',
    sentence: 'May I have the receipt please?',
    translationVi: 'Cho tôi xin hóa đơn được không?',
    audioUrl: ''
  },
  {
    id: 'curated_8',
    keyword: 'coffee',
    meaningVi: 'cà phê',
    sentence: 'I would like an iced coffee.',
    translationVi: 'Tôi muốn gọi một ly cà phê đá.',
    audioUrl: ''
  },
  {
    id: 'curated_9',
    keyword: 'comfortable',
    meaningVi: 'thoải mái',
    sentence: 'This room feels very comfortable.',
    translationVi: 'Căn phòng này mang lại cảm giác rất thoải mái.',
    audioUrl: ''
  },
  {
    id: 'curated_10',
    keyword: 'experience',
    meaningVi: 'kinh nghiệm',
    sentence: 'She has strong teamwork experience.',
    translationVi: 'Cô ấy có kinh nghiệm làm việc nhóm vững vàng.',
    audioUrl: ''
  },
  {
    id: 'curated_11',
    keyword: 'assignment',
    meaningVi: 'bài tập được giao',
    sentence: 'We have a group assignment today.',
    translationVi: 'Hôm nay chúng tôi có một bài tập nhóm.',
    audioUrl: ''
  }
];

const CURATED_WORD_POOL = [
  { id: 'cw_1', word: 'picture', meaning: 'bức tranh / tấm ảnh', phonetic: '/ˈpɪktʃər/' },
  { id: 'cw_2', word: 'schedule', meaning: 'lịch trình / thời khóa biểu', phonetic: '/ˈskedʒuːl/' },
  { id: 'cw_3', word: 'deadline', meaning: 'hạn chót', phonetic: '/ˈdedlaɪn/' },
  { id: 'cw_4', word: 'reservation', meaning: 'đặt bàn / đặt phòng trước', phonetic: '/ˌrezərˈveɪʃən/' },
  { id: 'cw_5', word: 'receipt', meaning: 'hóa đơn thanh toán', phonetic: '/rɪˈsiːt/' },
  { id: 'cw_6', word: 'boarding pass', meaning: 'thẻ lên máy bay', phonetic: '/ˈbɔːrdɪŋ pæs/' },
  { id: 'cw_7', word: 'recommend', meaning: 'gợi ý / giới thiệu', phonetic: '/ˌrekəˈmend/' },
  { id: 'cw_8', word: 'comfortable', meaning: 'thoải mái / dễ chịu', phonetic: '/ˈkʌmftəbl/' },
  { id: 'cw_9', word: 'experience', meaning: 'kinh nghiệm / trải nghiệm', phonetic: '/ɪkˈspɪriəns/' },
  { id: 'cw_10', word: 'beautiful', meaning: 'xinh đẹp', phonetic: '/ˈbjuːtɪfl/' },
  { id: 'cw_11', word: 'departure', meaning: 'chuyến khởi hành', phonetic: '/dɪˈpɑːrtʃər/' },
  { id: 'cw_12', word: 'luggage', meaning: 'hành lý', phonetic: '/ˈlʌɡɪdʒ/' },
  { id: 'cw_13', word: 'discount', meaning: 'giảm giá', phonetic: '/ˈdɪskaʊnt/' },
  { id: 'cw_14', word: 'colleague', meaning: 'đồng nghiệp', phonetic: '/ˈkɑːliːɡ/' },
  { id: 'cw_15', word: 'appointment', meaning: 'cuộc hẹn', phonetic: '/əˈpɔɪntmənt/' },
  { id: 'cw_16', word: 'complimentary', meaning: 'miễn phí đi kèm', phonetic: '/ˌkɑːmplɪˈmentri/' }
];

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function prioritizeVocabsBySrs(vocabs) {
  const nowPlus24h = Date.now() + 24 * 60 * 60 * 1000;
  const priorityTier = [];
  const masteredTier = [];

  for (const v of vocabs) {
    const isDueSoon = v.nextReviewAt && new Date(v.nextReviewAt).getTime() <= nowPlus24h;
    if (v.masteryStatus === 'new' || v.masteryStatus === 'learning' || isDueSoon) {
      priorityTier.push(v);
    } else {
      masteredTier.push(v);
    }
  }

  return {
    ordered: [...shuffleArray(priorityTier), ...shuffleArray(masteredTier)],
    priorityCount: priorityTier.length,
    masteredCount: masteredTier.length
  };
}

function mapVocabToWordItem(v) {
  return {
    id: String(v._id || v.word),
    word: String(v.word || v.wordOrPhrase || '').trim(),
    meaning: String(v.meaning || '').trim(),
    phonetic: String(v.phonetic || '').trim(),
    audioUrl: String(v.audioUrl || '').trim(),
    exampleSentence: String(v.exampleSentence || '').trim(),
    exampleTranslation: String(v.exampleTranslation || '').trim(),
    masteryStatus: v.masteryStatus || 'new'
  };
}

function isSuitableBridgeSentence(sentence) {
  const clean = String(sentence || '').trim();
  if (!clean || /[—–:]/.test(clean)) return false;
  const tokens = clean.split(/\s+/).filter(Boolean);
  return tokens.length >= 4 && tokens.length <= 6;
}

export const getGameRecordsService = async (userId) => {
  const docs = await GameRecord.find({ userId }).lean();
  const byType = new Map(docs.map((d) => [d.gameType, d]));

  const buildEntry = (type) => {
    const rec = byType.get(type);
    return {
      gameType: type,
      bestScore: rec?.bestScore || 0,
      bestStreak: rec?.bestStreak || 0,
      currentStreak: rec?.currentStreak || 0,
      gamesPlayed: rec?.gamesPlayed || 0,
      totalXpEarned: rec?.totalXpEarned || 0,
      lastPlayedAt: rec?.lastPlayedAt || null
    };
  };

  return {
    word_match: buildEntry('word_match'),
    sentence_bridge: buildEntry('sentence_bridge'),
    bubble_pop: buildEntry('bubble_pop')
  };
};

export const getGameWordsService = async (
  userId,
  { gameType = 'word_match', source = 'personal', count } = {}
) => {
  const safeType = GAME_TYPES.includes(gameType) ? gameType : 'word_match';
  const defaultCount = safeType === 'word_match' ? 6 : safeType === 'sentence_bridge' ? 5 : 20;
  const targetCount = Math.min(40, Math.max(3, Number(count) || defaultCount));
  const cleanSource = String(source || 'personal').trim();

  let userDocs = [];
  let targetScenarioDoc = null;
  let cefrScenarios = null;
  let presetItems = [];

  if (cleanSource.startsWith('scenario:')) {
    const scenarioId = cleanSource.slice('scenario:'.length);
    const [matchedVocabs, scDoc] = await Promise.all([
      Vocabulary.find({
        userId,
        $or: [{ scenarioId }, { scenarioIds: scenarioId }]
      }).lean(),
      Scenario.findById(scenarioId)
        .select('sampleVocabularies sentencePatterns title titleVi cefrLevel')
        .lean()
        .catch(() => null)
    ]);
    userDocs = matchedVocabs;
    targetScenarioDoc = scDoc;
  } else if (cleanSource.startsWith('cefr:')) {
    const cefrLevel = cleanSource.slice('cefr:'.length).trim().toUpperCase();
    const matchedScenarios = await Scenario.find({ cefrLevel })
      .select('sampleVocabularies sentencePatterns title titleVi cefrLevel')
      .lean();
    cefrScenarios = matchedScenarios;
    const scenarioIds = matchedScenarios.map((s) => s._id);
    if (scenarioIds.length > 0) {
      userDocs = await Vocabulary.find({
        userId,
        $or: [{ scenarioId: { $in: scenarioIds } }, { scenarioIds: { $in: scenarioIds } }]
      }).lean();
    }
  } else if (cleanSource.startsWith('custom:')) {
    const colName = cleanSource.slice('custom:'.length).trim();
    userDocs = await Vocabulary.find({
      userId,
      collectionName: new RegExp(
        `^${colName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
        'i'
      )
    }).lean();
  } else if (cleanSource.startsWith('preset:')) {
    const slug = cleanSource.slice('preset:'.length);
    userDocs = await Vocabulary.find({ userId, sourceDataset: slug }).lean();
    const levelMatch = slug.match(/-(a1|a2|b1|b2|c1)$/i);
    if (levelMatch) {
      cefrScenarios = await Scenario.find({ cefrLevel: levelMatch[1].toUpperCase() })
        .select('sampleVocabularies sentencePatterns title titleVi cefrLevel')
        .lean()
        .catch(() => null);
    }
    try {
      const detail = await getPresetSetDetailService(userId, slug, { page: 1, limit: 60 });
      presetItems = (detail?.words || [])
        .filter((w) => w.meaningVi)
        .map((w) => ({
          id: `preset_${w.word}`,
          word: w.word,
          meaning: w.meaningVi,
          phonetic: w.phonetic || '',
          audioUrl: w.audioUrl || '',
          exampleSentence: w.example || '',
          exampleTranslation: w.exampleTranslation || '',
          masteryStatus: w.savedDoc?.masteryStatus || 'new'
        }));
    } catch {
      presetItems = [];
    }
  } else {
    // 'personal' — Sổ từ cá nhân (tất cả từ của người dùng)
    userDocs = await Vocabulary.find({ userId }).lean();
  }

  const { ordered: prioritizedUserDocs, priorityCount } = prioritizeVocabsBySrs(userDocs);
  const prioritizedItems = prioritizedUserDocs
    .map(mapVocabToWordItem)
    .filter((i) => i.word && i.meaning);

  // Tải thêm nguồn dự phòng từ Scenario nếu bộ nguồn chưa đủ số lượng cần thiết
  const scenarioSupplementScenarios = targetScenarioDoc
    ? [targetScenarioDoc]
    : cefrScenarios
    ? cefrScenarios
    : await Scenario.find()
        .limit(12)
        .select('sampleVocabularies sentencePatterns')
        .lean();

  if (safeType === 'sentence_bridge') {
    const seenSentence = new Set();
    const collected = [];

    const pushSentence = (entry) => {
      if (!entry || !isSuitableBridgeSentence(entry.sentence)) return false;
      const key = entry.sentence.trim().toLowerCase();
      if (seenSentence.has(key)) return false;
      seenSentence.add(key);
      collected.push({
        id: entry.id || `sb_${collected.length + 1}`,
        keyword: entry.keyword || '',
        meaningVi: entry.meaningVi || '',
        sentence: entry.sentence.trim(),
        translationVi: entry.translationVi || '',
        audioUrl: entry.audioUrl || ''
      });
      return true;
    };

    // 1. Ưu tiên câu từ các từ vựng đã lọc theo SRS
    for (const item of prioritizedItems) {
      if (collected.length >= targetCount) break;
      pushSentence({
        id: item.id,
        keyword: item.word,
        meaningVi: item.meaning,
        sentence: item.exampleSentence,
        translationVi: item.exampleTranslation || '',
        audioUrl: item.audioUrl
      });
    }

    // 2. Bổ sung từ mẫu câu & từ mẫu của kịch bản
    if (collected.length < targetCount) {
      const scenarioCandidates = [];
      for (const sc of scenarioSupplementScenarios) {
        (sc.sampleVocabularies || []).forEach((sv) => {
          if (sv.exampleSentence && sv.exampleTranslation) {
            scenarioCandidates.push({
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
          const sent = pat.sentence || pat.example;
          if (sent && pat.translation) {
            scenarioCandidates.push({
              id: `sc_pat_${sent.slice(0, 12)}`,
              keyword: pat.pattern || pat.changeablePart || '',
              meaningVi: pat.purposeVi || '',
              sentence: sent,
              translationVi: pat.translation,
              audioUrl: ''
            });
          }
        });
      }
      for (const cand of shuffleArray(scenarioCandidates)) {
        if (collected.length >= targetCount) break;
        pushSentence(cand);
      }
    }

    // 3. Bổ sung từ danh sách câu chuẩn nếu vẫn thiếu
    if (collected.length < targetCount) {
      for (const fallback of shuffleArray(CURATED_SENTENCE_POOL)) {
        if (collected.length >= targetCount) break;
        pushSentence(fallback);
      }
    }

    return {
      gameType: safeType,
      source: cleanSource,
      prioritizedCount: Math.min(priorityCount, collected.length),
      items: collected.slice(0, targetCount)
    };
  }

  // Word Match (6 cặp) & Bubble Pop (pool lên đến 20 từ, tối thiểu 8 từ)
  const minRequired = safeType === 'word_match' ? 6 : 8;
  const seenWords = new Set();
  const collected = [];

  const pushWord = (item) => {
    const cleanW = String(item?.word || '').trim();
    const cleanM = String(item?.meaning || '').trim();
    if (!cleanW || !cleanM) return false;
    const key = cleanW.toLowerCase();
    if (seenWords.has(key)) return false;
    seenWords.add(key);
    collected.push({
      id: item.id || `w_${collected.length + 1}`,
      word: cleanW,
      meaning: cleanM,
      phonetic: item.phonetic || '',
      audioUrl: item.audioUrl || '',
      exampleSentence: item.exampleSentence || '',
      exampleTranslation: item.exampleTranslation || '',
      masteryStatus: item.masteryStatus || 'new'
    });
    return true;
  };

  for (const item of prioritizedItems) {
    if (collected.length >= targetCount) break;
    pushWord(item);
  }

  for (const item of shuffleArray(presetItems)) {
    if (collected.length >= targetCount) break;
    pushWord(item);
  }

  // Bổ sung từ sampleVocabularies của các kịch bản liên quan (đều có nghĩa tiếng Việt chuẩn)
  if (collected.length < Math.max(minRequired, Math.min(targetCount, 14))) {
    const scenarioWords = [];
    for (const sc of scenarioSupplementScenarios) {
      (sc.sampleVocabularies || []).forEach((sv) => {
        scenarioWords.push({
          id: `sc_${sv.wordOrPhrase}`,
          word: sv.wordOrPhrase,
          meaning: sv.meaning,
          phonetic: sv.phonetic || '',
          audioUrl: '',
          exampleSentence: sv.exampleSentence || '',
          exampleTranslation: sv.exampleTranslation || '',
          masteryStatus: 'new'
        });
      });
    }
    const desiredCount = Math.max(minRequired, Math.min(targetCount, 16));
    for (const sw of shuffleArray(scenarioWords)) {
      if (collected.length >= desiredCount) break;
      pushWord(sw);
    }
  }

  // Đảm bảo luôn đủ số lượng tối thiểu bằng bộ từ giao tiếp Anh-Việt chuẩn
  if (collected.length < minRequired) {
    for (const cw of shuffleArray(CURATED_WORD_POOL)) {
      if (collected.length >= minRequired) break;
      pushWord(cw);
    }
  }

  return {
    gameType: safeType,
    source: cleanSource,
    prioritizedCount: Math.min(priorityCount, collected.length),
    items: collected.slice(0, targetCount)
  };
};

export const submitGameResultService = async (
  userId,
  { gameType, score = 0, won = false, maxCombo = 0, correctCount = 0, totalCount = 0 } = {}
) => {
  if (!GAME_TYPES.includes(gameType)) {
    const err = new Error('Loại trò chơi không hợp lệ');
    err.statusCode = 400;
    throw err;
  }

  const safeScore = Math.max(0, Math.round(Number(score) || 0));
  const safeCombo = Math.max(0, Math.round(Number(maxCombo) || 0));
  const safeCorrect = Math.max(0, Math.round(Number(correctCount) || 0));

  let record = await GameRecord.findOne({ userId, gameType });
  if (!record) {
    record = new GameRecord({ userId, gameType });
  }

  record.bestScore = Math.max(record.bestScore || 0, safeScore);
  record.currentStreak = won ? (record.currentStreak || 0) + 1 : 0;
  record.bestStreak = Math.max(record.bestStreak || 0, record.currentStreak);
  record.gamesPlayed = (record.gamesPlayed || 0) + 1;
  record.lastPlayedAt = new Date();

  const xpReward = Math.min(
    35,
    Math.max(0, Math.round(safeCorrect * 2 + safeCombo + (won ? 8 : 0)))
  );

  let xpAdded = 0;
  if (xpReward > 0) {
    const gameLabel =
      gameType === 'word_match'
        ? 'Nối từ'
        : gameType === 'sentence_bridge'
        ? 'Xây cầu'
        : 'Bắn bong bóng';

    try {
      const xpRes = await gamificationService.awardXpIdempotent({
        userId,
        eventKey: `game:${gameType}:${userId}:${Date.now()}:${Math.random().toString(36).slice(2, 7)}`,
        transactionType: 'game_reward',
        amount: xpReward,
        reason: `Hoàn thành trò chơi ${gameLabel} (${safeScore} điểm)`
      });
      xpAdded = xpRes?.amount || 0;
      if (xpAdded > 0) {
        record.totalXpEarned = (record.totalXpEarned || 0) + xpAdded;
      }
      await gamificationService.updateUserStreak(userId);
      await gamificationService.evaluateAndUnlockBadges({ userId });
    } catch (err) {
      console.warn('[submitGameResultService] Không thể ghi nhận XP:', err.message);
    }
  }

  await record.save();

  const updatedUser = await User.findById(userId).select('xp streakDays lastActiveDate').lean();

  return {
    record,
    xpAdded,
    totalCount: Math.max(0, Number(totalCount) || 0),
    userStats: updatedUser
      ? {
          xp: updatedUser.xp || 0,
          streakDays: updatedUser.streakDays || 0,
          lastActiveDate: updatedUser.lastActiveDate || null
        }
      : null
  };
};
