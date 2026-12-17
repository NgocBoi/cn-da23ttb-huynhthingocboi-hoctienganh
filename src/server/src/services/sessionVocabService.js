import MasterVocabulary from '../models/MasterVocabulary.js';
import Vocabulary from '../models/Vocabulary.js';
import DictionaryCache from '../models/DictionaryCache.js';

const CEFR_RANK = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };

const COMMON_STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'else', 'so', 'yet', 'nor', 'for',
  'of', 'in', 'on', 'at', 'to', 'from', 'by', 'with', 'about', 'as', 'into', 'like',
  'through', 'after', 'over', 'between', 'out', 'against', 'during', 'without', 'before',
  'under', 'around', 'among', 'i', 'me', 'my', 'mine', 'myself', 'you', 'your', 'yours',
  'yourself', 'he', 'him', 'his', 'himself', 'she', 'her', 'hers', 'herself', 'it', 'its',
  'itself', 'we', 'us', 'our', 'ours', 'ourselves', 'they', 'them', 'their', 'theirs',
  'this', 'that', 'these', 'those', 'who', 'whom', 'whose', 'which', 'what', 'where',
  'when', 'why', 'how', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'shall', 'should', 'can',
  'could', 'may', 'might', 'must', 'yes', 'no', 'not', 'ok', 'okay', 'hi', 'hello', 'hey',
  'bye', 'goodbye', 'please', 'thanks', 'thank', 'sorry', 'excuse', 'well', 'very', 'too',
  'also', 'just', 'only', 'even', 'more', 'most', 'some', 'any', 'all', 'both', 'each',
  'few', 'many', 'much', 'other', 'another', 'such', 'no', 'same', 'own', 'here', 'there',
  'now', 'today', 'tomorrow', 'yesterday', 'one', 'two', 'three', 'four', 'five', 'six',
  'seven', 'eight', 'nine', 'ten', 'first', 'second', 'third', 'good', 'great', 'nice',
  'fine', 'bad', 'big', 'small', 'new', 'old', 'want', 'need', 'like', 'know', 'think',
  'see', 'look', 'come', 'go', 'get', 'make', 'take', 'give', 'say', 'tell', 'ask',
  'use', 'find', 'feel', 'try', 'call', 'let', 'put', 'keep', 'mean', 'sure', 'right',
  'really', 'actually', 'maybe', 'perhaps', 'of course', 'something', 'anything', 'nothing',
  'everything', 'someone', 'anyone', 'everyone', 'thing', 'things', 'time', 'day', 'way'
]);

const IRREGULAR_FORMS = {
  went: 'go',
  gone: 'go',
  met: 'meet',
  paid: 'pay',
  bought: 'buy',
  brought: 'bring',
  thought: 'think',
  took: 'take',
  taken: 'take',
  gave: 'give',
  given: 'give',
  spoke: 'speak',
  spoken: 'speak',
  wrote: 'write',
  written: 'write',
  sent: 'send',
  spent: 'spend',
  left: 'leave',
  lost: 'lose',
  found: 'find',
  held: 'hold',
  kept: 'keep',
  made: 'make',
  got: 'get',
  gotten: 'get',
  said: 'say',
  told: 'tell',
  heard: 'hear',
  saw: 'see',
  seen: 'see',
  ate: 'eat',
  eaten: 'eat',
  drank: 'drink',
  drunk: 'drink',
  flew: 'fly',
  flown: 'fly',
  drove: 'drive',
  driven: 'drive',
  broke: 'break',
  broken: 'break',
  chose: 'choose',
  chosen: 'choose',
  felt: 'feel',
  slept: 'sleep',
  won: 'win',
  children: 'child',
  men: 'man',
  women: 'woman',
  people: 'person'
};

/**
 * Chuẩn hóa 1 token về các ứng viên dạng gốc có thể khớp trong MasterVocabulary.
 */
function expandWordCandidates(token) {
  const clean = String(token || '').trim().toLowerCase();
  if (!clean || clean.length < 3 || COMMON_STOP_WORDS.has(clean)) return [];

  const candidates = new Set([clean]);
  if (IRREGULAR_FORMS[clean]) candidates.add(IRREGULAR_FORMS[clean]);

  if (clean.endsWith('ies') && clean.length > 4) {
    candidates.add(`${clean.slice(0, -3)}y`);
  } else if (clean.endsWith('ied') && clean.length > 4) {
    candidates.add(`${clean.slice(0, -3)}y`);
  } else if (clean.endsWith('es') && clean.length > 4) {
    candidates.add(clean.slice(0, -2));
    candidates.add(clean.slice(0, -1));
  } else if (clean.endsWith('s') && !clean.endsWith('ss') && clean.length > 3) {
    candidates.add(clean.slice(0, -1));
  }

  if (clean.endsWith('ed') && clean.length > 4) {
    candidates.add(clean.slice(0, -2));
    candidates.add(clean.slice(0, -1));
  }
  if (clean.endsWith('ing') && clean.length > 5) {
    const stem = clean.slice(0, -3);
    candidates.add(stem);
    candidates.add(`${stem}e`);
  }

  return Array.from(candidates).filter((w) => w.length >= 3 && !COMMON_STOP_WORDS.has(w));
}

function escapeRegex(str = '') {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsWholePhrase(text, phrase) {
  if (!text || !phrase) return false;
  const regex = new RegExp(`(^|[^a-zA-Z])${escapeRegex(phrase)}([^a-zA-Z]|$)`, 'i');
  return regex.test(text);
}

/**
 * Bước 5: Trích xuất từ vựng hữu ích xuất hiện trong hội thoại AI & lời thoại người học
 * dựa trên MasterVocabulary (lọc nhiễu stop-words & khớp theo ranh giới từ).
 */
export const extractSessionVocabularies = async ({ userId, session, scenario }) => {
  const messages = Array.isArray(session?.messages) ? session.messages : [];
  if (messages.length === 0) {
    return { usedByLearner: [], encounteredFromAi: [] };
  }

  const scenarioSlug = String(scenario?.slug || '').trim();
  const scenarioCategory = String(scenario?.category || '').trim();
  const sessionCefrRank = CEFR_RANK[String(session?.cefrLevel || 'A2').toUpperCase()] || 2;

  const userMessages = messages.filter((m) => m?.sender === 'user' && m?.content);
  const aiMessages = messages.filter((m) => m?.sender === 'ai' && m?.content);

  // 1. Thu thập ứng viên từ đơn từ lời thoại người học & AI kèm câu ngữ cảnh đầu tiên
  const userCandidateSentences = new Map(); // candidateLower -> sentence
  const aiCandidateSentences = new Map();

  const scanMessagesIntoMap = (msgList, targetMap) => {
    for (const msg of msgList) {
      const sentence = String(msg.content || '').trim();
      const tokens = sentence.match(/[A-Za-z]+(?:-[A-Za-z]+)*/g) || [];
      for (const tk of tokens) {
        const cands = expandWordCandidates(tk);
        for (const c of cands) {
          if (!targetMap.has(c)) {
            targetMap.set(c, sentence);
          }
        }
      }
    }
  };

  scanMessagesIntoMap(userMessages, userCandidateSentences);
  scanMessagesIntoMap(aiMessages, aiCandidateSentences);

  const allSingleCandidates = Array.from(
    new Set([...userCandidateSentences.keys(), ...aiCandidateSentences.keys()])
  );

  // 2. Truy vấn MasterVocabulary cho cả từ đơn ứng viên và cụm từ thuộc scenario hiện tại
  const masterQueryList = [];
  if (allSingleCandidates.length > 0) {
    masterQueryList.push({ wordLower: { $in: allSingleCandidates } });
  }
  if (scenarioSlug) {
    masterQueryList.push({ scenarioSlugs: scenarioSlug, wordLower: / / });
  }

  if (masterQueryList.length === 0) {
    return { usedByLearner: [], encounteredFromAi: [] };
  }

  const [masterDocs, userVocabDocs] = await Promise.all([
    MasterVocabulary.find({
      status: 'published',
      $or: masterQueryList
    }).lean(),
    userId
      ? Vocabulary.find({ userId })
          .select('word masteryStatus reviewCount spokenCount scenarioIds contexts')
          .lean()
      : Promise.resolve([])
  ]);

  const userVocabByLower = new Map();
  for (const uv of userVocabDocs) {
    const wl = String(uv.word || '').trim().toLowerCase();
    if (wl) userVocabByLower.set(wl, uv);
  }

  // Kiểm tra thêm cụm từ nhiều từ của scenario xuất hiện trong userMessages hoặc aiMessages
  for (const doc of masterDocs) {
    if (!doc.wordLower.includes(' ')) continue;
    for (const msg of userMessages) {
      if (containsWholePhrase(msg.content, doc.wordLower)) {
        if (!userCandidateSentences.has(doc.wordLower)) {
          userCandidateSentences.set(doc.wordLower, String(msg.content || '').trim());
        }
        break;
      }
    }
    for (const msg of aiMessages) {
      if (containsWholePhrase(msg.content, doc.wordLower)) {
        if (!aiCandidateSentences.has(doc.wordLower)) {
          aiCandidateSentences.set(doc.wordLower, String(msg.content || '').trim());
        }
        break;
      }
    }
  }

  // Cache từ điển bổ sung nghĩa tiếng Việt cho các từ chưa có meaningVi trong MasterVocabulary
  const masterLowerList = masterDocs.map((d) => d.wordLower);
  const cacheDocs =
    masterLowerList.length > 0
      ? await DictionaryCache.find({ word: { $in: masterLowerList } }).lean()
      : [];
  const cacheByLower = new Map(cacheDocs.map((c) => [c.word.toLowerCase(), c]));

  const usedSet = new Set();
  const usedList = [];
  const aiCandidates = [];

  for (const doc of masterDocs) {
    const wl = doc.wordLower;
    if (COMMON_STOP_WORDS.has(wl)) continue;

    const uv = userVocabByLower.get(wl) || null;
    const cached = cacheByLower.get(wl) || null;
    const inScenario = scenarioSlug && Array.isArray(doc.scenarioSlugs) && doc.scenarioSlugs.includes(scenarioSlug);
    const inTopic = scenarioCategory && Array.isArray(doc.topics) && doc.topics.includes(scenarioCategory);
    const wordCefrRank = CEFR_RANK[doc.cefrLevel] || 0;

    const formattedBase = {
      masterVocabId: String(doc._id),
      word: doc.word,
      wordLower: wl,
      phonetic: uv?.phonetic || doc.phonetic || cached?.phonetic || '',
      partOfSpeech: doc.partOfSpeech || cached?.partOfSpeech || '',
      meaningVi: uv?.meaning || doc.meaningVi || cached?.meaningVi || '',
      definition: doc.definitionEn || cached?.definitions?.[0]?.definition || '',
      exampleSentence: doc.exampleEn || '',
      exampleTranslation: doc.exampleVi || '',
      audioUrl: doc.audioUrl || cached?.audioUrl || '',
      cefr: doc.cefrLevel || '',
      sources: doc.sources || [],
      topics: doc.topics || [],
      isSaved: Boolean(uv),
      masteryStatus: uv?.masteryStatus || null,
      inScenario,
      inTopic
    };

    if (userCandidateSentences.has(wl)) {
      usedSet.add(wl);
      const priorityScore = (inScenario ? 50 : 0) + (inTopic ? 20 : 0) + wordCefrRank * 4 + (uv ? 15 : 0);
      usedList.push({
        ...formattedBase,
        contextSentence: userCandidateSentences.get(wl),
        priorityScore
      });
    } else if (aiCandidateSentences.has(wl)) {
      // Lọc bớt từ quá dễ nếu không thuộc chủ đề/tình huống và cũng chưa lưu trong sổ
      const isUseful =
        inScenario ||
        inTopic ||
        wordCefrRank >= sessionCefrRank ||
        (Boolean(uv) && uv.masteryStatus !== 'mastered');
      if (!isUseful) continue;
      if (uv?.masteryStatus === 'mastered') continue;

      const priorityScore =
        (inScenario ? 60 : 0) +
        (inTopic ? 25 : 0) +
        (doc.meaningVi || cached?.meaningVi ? 12 : 0) +
        wordCefrRank * 3 +
        (!uv ? 10 : 0);

      aiCandidates.push({
        ...formattedBase,
        contextSentence: aiCandidateSentences.get(wl),
        priorityScore
      });
    }
  }

  usedList.sort((a, b) => b.priorityScore - a.priorityScore || a.wordLower.localeCompare(b.wordLower));
  aiCandidates.sort((a, b) => b.priorityScore - a.priorityScore || a.wordLower.localeCompare(b.wordLower));

  return {
    usedByLearner: usedList.slice(0, 12).map(({ priorityScore, ...rest }) => rest),
    encounteredFromAi: aiCandidates
      .filter((item) => !usedSet.has(item.wordLower))
      .slice(0, 10)
      .map(({ priorityScore, ...rest }) => rest)
  };
};

/**
 * Bước 6: Khi kết thúc phiên hội thoại, ghi nhận spokenCount, ngữ cảnh thực tế
 * và đồng bộ lịch ôn SRS cho các từ trong Sổ từ vựng mà người học đã vận dụng.
 */
export const syncSessionVocabularyAndSrs = async ({ userId, session, scenario }) => {
  const { usedByLearner, encounteredFromAi } = await extractSessionVocabularies({
    userId,
    session,
    scenario
  });

  if (!userId || usedByLearner.length === 0) {
    return {
      usedByLearner,
      encounteredFromAi,
      syncedSpokenWordsCount: 0
    };
  }

  const now = new Date();
  const twoDaysFromNow = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
  const scenarioId = session?.scenarioId?._id || session?.scenarioId || scenario?._id || null;
  const scenarioTitle = scenario?.titleVi || scenario?.title || '';
  const scenarioCategory = scenario?.category || '';

  const usedLowers = usedByLearner.map((u) => u.wordLower);
  const savedDocs = await Vocabulary.find({
    userId,
    word: {
      $in: usedLowers.map((w) => new RegExp(`^${escapeRegex(w)}$`, 'i'))
    }
  });

  const usedByLowerMap = new Map(usedByLearner.map((u) => [u.wordLower, u]));
  let syncedSpokenWordsCount = 0;

  for (const vocabDoc of savedDocs) {
    const wl = String(vocabDoc.word || '').trim().toLowerCase();
    const matchedInfo = usedByLowerMap.get(wl);
    if (!matchedInfo) continue;

    vocabDoc.spokenCount = (vocabDoc.spokenCount || 0) + 1;
    vocabDoc.lastSpokenAt = now;

    if (matchedInfo.masterVocabId && !vocabDoc.masterVocabId) {
      vocabDoc.masterVocabId = matchedInfo.masterVocabId;
    }

    const topicSet = new Set([
      ...(Array.isArray(vocabDoc.topics) ? vocabDoc.topics : []),
      ...(Array.isArray(matchedInfo.topics) ? matchedInfo.topics : []),
      ...(scenarioCategory ? [scenarioCategory] : [])
    ].filter(Boolean));
    if (topicSet.size > 1 && topicSet.has('General')) topicSet.delete('General');
    vocabDoc.topics = Array.from(topicSet);

    if (scenarioId) {
      if (!vocabDoc.scenarioId) vocabDoc.scenarioId = scenarioId;
      const existingIds = Array.isArray(vocabDoc.scenarioIds) ? vocabDoc.scenarioIds : [];
      if (!existingIds.some((id) => String(id) === String(scenarioId))) {
        vocabDoc.scenarioIds = [...existingIds, scenarioId];
      }
    }

    const ctxList = Array.isArray(vocabDoc.contexts) ? [...vocabDoc.contexts] : [];
    const ctxSentence = String(matchedInfo.contextSentence || '').trim();
    const hasSameCtx =
      ctxSentence &&
      ctxList.some((c) => String(c.sentence || '').trim().toLowerCase() === ctxSentence.toLowerCase());
    if (ctxSentence && !hasSameCtx) {
      ctxList.unshift({
        scenarioId: scenarioId || null,
        scenarioTitle,
        sessionId: session?._id || null,
        sentence: ctxSentence,
        savedAt: now
      });
      vocabDoc.contexts = ctxList.slice(0, 5);
    }

    // Nếu từ mới lưu chưa ôn mà người học đã chủ động dùng trong hội thoại -> nâng lên 'learning' & hẹn ôn 2 ngày
    if (vocabDoc.masteryStatus === 'new') {
      vocabDoc.masteryStatus = 'learning';
      vocabDoc.lastReviewedAt = now;
      vocabDoc.reviewCount = Math.max(vocabDoc.reviewCount || 0, 1);
      if (!vocabDoc.nextReviewAt || new Date(vocabDoc.nextReviewAt) < twoDaysFromNow) {
        vocabDoc.nextReviewAt = twoDaysFromNow;
      }
    }

    await vocabDoc.save();
    syncedSpokenWordsCount += 1;

    // Cập nhật lại trạng thái phản chiếu cho payload trả về
    matchedInfo.isSaved = true;
    matchedInfo.masteryStatus = vocabDoc.masteryStatus;
    matchedInfo.spokenSynced = true;
  }

  return {
    usedByLearner,
    encounteredFromAi,
    syncedSpokenWordsCount
  };
};
