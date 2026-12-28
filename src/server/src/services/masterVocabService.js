import mongoose from 'mongoose';
import MasterVocabulary from '../models/MasterVocabulary.js';
import Scenario from '../models/Scenario.js';
import Vocabulary from '../models/Vocabulary.js';
import DictionaryCache from '../models/DictionaryCache.js';
import ConversationSession from '../models/ConversationSession.js';
import { getGeminiModel } from '../config/gemini.js';
import { MASTER_TOPICS } from '../data/vocabTaxonomyRules.js';

const CEFR_ORDER = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };
const STAGE_SIZE = 20;

export const FOUNDATION_LEVELS = [
  {
    level: 'A1',
    titleVi: 'A1 - Sơ cấp',
    titleEn: 'A1 - Beginner',
    descriptionVi: 'Từ vựng nền tảng thông dụng nhất cho giao tiếp cơ bản hằng ngày.',
    descriptionEn: 'Most frequent foundational words for everyday basic communication.'
  },
  {
    level: 'A2',
    titleVi: 'A2 - Giao tiếp cơ bản',
    titleEn: 'A2 - Elementary',
    descriptionVi: 'Mở rộng vốn từ quen thuộc về đời sống, mua sắm, đi lại và công việc.',
    descriptionEn: 'Everyday vocabulary for routines, shopping, travel, and work.'
  },
  {
    level: 'B1',
    titleVi: 'B1 - Trung cấp',
    titleEn: 'B1 - Intermediate',
    descriptionVi: 'Diễn đạt quan điểm, kinh nghiệm, kế hoạch và giải quyết tình huống thực tế.',
    descriptionEn: 'Express opinions, experiences, plans, and practical situations.'
  },
  {
    level: 'B2',
    titleVi: 'B2 - Trung cao cấp',
    titleEn: 'B2 - Upper-Intermediate',
    descriptionVi: 'Thảo luận tự tin, mô tả chi tiết và giao tiếp chuyên nghiệp hơn.',
    descriptionEn: 'Discuss ideas fluently with nuance in work and social settings.'
  },
  {
    level: 'C1',
    titleVi: 'C1 - Nâng cao',
    titleEn: 'C1 - Advanced',
    descriptionVi: 'Từ vựng sắc thái sâu, diễn đạt tự nhiên và học thuật/chuyên ngành.',
    descriptionEn: 'Nuanced, idiomatic, and professional-level vocabulary.'
  }
];

const rankOfDoc = (d) =>
  typeof d?.ngslRank === 'number' && d.ngslRank > 0 ? d.ngslRank : 999999;

const sortFoundationDocs = (docs = []) =>
  [...docs].sort(
    (a, b) =>
      rankOfDoc(a) - rankOfDoc(b) ||
      String(a.wordLower || '').localeCompare(String(b.wordLower || ''))
  );

const parseGeminiJsonSafe = (rawText) => {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!cleaned) return null;
  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
};

/**
 * Tự động bổ sung nghĩa tiếng Việt ngắn gọn sát ngữ cảnh cho tối đa 25 từ thiếu meaningVi,
 * ưu tiên DictionaryCache rồi đến Gemini batch JSON và lưu vĩnh viễn vào MasterVocabulary.
 */
export const ensureVietnameseMeaningsBatch = async (
  docs = [],
  { userId = null, contextHint = '' } = {}
) => {
  if (!Array.isArray(docs) || docs.length === 0) return docs;

  const missingDocs = docs.filter((d) => d?.word && !String(d.meaningVi || '').trim());
  if (missingDocs.length === 0) return docs;

  const missingLowers = missingDocs
    .map((d) => String(d.wordLower || d.word || '').trim().toLowerCase())
    .filter(Boolean);

  const cachedDocs =
    missingLowers.length > 0
      ? await DictionaryCache.find({ word: { $in: missingLowers } }).lean()
      : [];
  const cacheByLower = new Map(
    cachedDocs.map((c) => [String(c.word || '').trim().toLowerCase(), c])
  );

  const bulkOps = [];
  const stillMissing = [];

  for (const doc of missingDocs) {
    const wl = String(doc.wordLower || doc.word || '').trim().toLowerCase();
    const cached = cacheByLower.get(wl);
    if (cached?.meaningVi && String(cached.meaningVi).trim()) {
      doc.meaningVi = String(cached.meaningVi).trim();
      if (!doc.exampleVi && cached.tatoebaExamples?.[0]?.vi) {
        doc.exampleVi = String(cached.tatoebaExamples[0].vi).trim();
      }
      if (doc._id && !doc.isCuratedByAdmin) {
        const hasEnMeta = Boolean(doc.phonetic || doc.definitionEn);
        bulkOps.push({
          updateOne: {
            filter: { _id: doc._id, isCuratedByAdmin: { $ne: true } },
            update: {
              $set: {
                meaningVi: doc.meaningVi,
                ...(doc.exampleVi ? { exampleVi: doc.exampleVi } : {}),
                metadataStatus: hasEnMeta ? 'complete' : 'needs_en_meta'
              }
            }
          }
        });
      }
    } else {
      stillMissing.push(doc);
    }
  }

  const batchToTranslate = stillMissing.slice(0, 25);
  if (batchToTranslate.length > 0) {
    try {
      const model = getGeminiModel(undefined, true, {
        userId,
        feature: 'vocab_vi_translate'
      });

      if (model) {
        const inputLines = batchToTranslate.map((d, idx) => ({
          i: idx + 1,
          word: d.word,
          pos: d.partOfSpeech || d.pos || '',
          definitionEn: d.definitionEn || d.definition || '',
          exampleEn: d.exampleEn || d.example || ''
        }));

        const prompt = [
          'Bạn là biên tập viên từ điển Anh–Việt cho người Việt học giao tiếp tiếng Anh.',
          contextHint ? `Ngữ cảnh bài học: ${contextHint}` : '',
          'Hãy dịch danh sách từ tiếng Anh sau sang nghĩa tiếng Việt ngắn gọn (2–7 từ), tự nhiên, sát nghĩa giao tiếp thông dụng nhất.',
          'Nếu từ có "exampleEn" khác rỗng, hãy dịch ngắn gọn câu ví dụ sang tiếng Việt trong "exampleVi"; nếu không có để chuỗi rỗng "".',
          'Trả về JSON đúng cấu trúc: { "items": [{ "word": "...", "meaningVi": "...", "exampleVi": "..." }] }.',
          `Danh sách cần dịch: ${JSON.stringify(inputLines)}`
        ]
          .filter(Boolean)
          .join('\n');

        const result = await model.generateContent(prompt);
        const raw = result?.response?.text?.() || '';
        const parsed = parseGeminiJsonSafe(raw);
        const translatedItems = Array.isArray(parsed?.items) ? parsed.items : [];

        const translatedMap = new Map();
        for (const item of translatedItems) {
          const wl = String(item?.word || '').trim().toLowerCase();
          const mVi = String(item?.meaningVi || '').trim();
          if (wl && mVi) {
            translatedMap.set(wl, {
              meaningVi: mVi,
              exampleVi: String(item?.exampleVi || '').trim()
            });
          }
        }

        for (const doc of batchToTranslate) {
          const wl = String(doc.wordLower || doc.word || '').trim().toLowerCase();
          const tr = translatedMap.get(wl);
          if (!tr) continue;

          doc.meaningVi = tr.meaningVi;
          if (!doc.exampleVi && tr.exampleVi) {
            doc.exampleVi = tr.exampleVi;
          }

          if (doc._id && !doc.isCuratedByAdmin) {
            const hasEnMeta = Boolean(doc.phonetic || doc.definitionEn);
            bulkOps.push({
              updateOne: {
                filter: { _id: doc._id, isCuratedByAdmin: { $ne: true } },
                update: {
                  $set: {
                    meaningVi: doc.meaningVi,
                    ...(doc.exampleVi ? { exampleVi: doc.exampleVi } : {}),
                    metadataStatus: hasEnMeta ? 'complete' : 'needs_en_meta'
                  }
                }
              }
            });
          }
        }
      }
    } catch (err) {
      console.warn('[MasterVocabulary] Batch Vietnamese translation skipped:', err.message);
    }
  }

  if (bulkOps.length > 0) {
    try {
      await MasterVocabulary.bulkWrite(bulkOps, { ordered: false });
    } catch (err) {
      console.warn('[MasterVocabulary] Could not persist meaningVi batch:', err.message);
    }
  }

  return docs;
};

const getTopicMeta = (category) => {
  return (
    MASTER_TOPICS.find((t) => t.category.toLowerCase() === String(category || '').trim().toLowerCase()) ||
    null
  );
};

const formatMasterWordResponse = (doc, savedDoc = null, cached = null) => {
  return {
    _id: doc._id,
    word: doc.word,
    cefr: doc.cefrLevel || '',
    rank: doc.ngslRank || null,
    sources: doc.sources || [],
    topics: doc.topics || [],
    scenarioSlugs: doc.scenarioSlugs || [],
    coreScenarioSlugs: doc.coreScenarioSlugs || [],
    pos: doc.partOfSpeech || cached?.partOfSpeech || '',
    phonetic: savedDoc?.phonetic || doc.phonetic || cached?.phonetic || '',
    audioUrl: savedDoc?.audioUrl || doc.audioUrl || cached?.audioUrl || '',
    meaningVi: savedDoc?.meaning || doc.meaningVi || cached?.meaningVi || '',
    definition: doc.definitionEn || cached?.definitions?.[0]?.definition || '',
    example:
      savedDoc?.exampleSentence ||
      doc.exampleEn ||
      cached?.tatoebaExamples?.[0]?.en ||
      cached?.definitions?.[0]?.example ||
      '',
    exampleTranslation:
      savedDoc?.exampleTranslation || doc.exampleVi || cached?.tatoebaExamples?.[0]?.vi || '',
    tatoebaExamples: cached?.tatoebaExamples || [],
    definitions: cached?.definitions || [],
    savedDoc
  };
};

/**
 * Thống kê 7 Chủ đề từ vựng cùng các Bài học (Tình huống) bên trong từ MasterVocabulary.
 */
export const listVocabTopicsService = async (userId) => {
  const [
    totalMasterCount,
    generalCount,
    scenarios,
    topicAgg,
    scenarioAgg,
    userVocabs
  ] = await Promise.all([
    MasterVocabulary.countDocuments({ status: 'published' }),
    MasterVocabulary.countDocuments({ status: 'published', topics: 'General' }),
    Scenario.find({
      isActive: true,
      isCustom: { $ne: true },
      slug: { $ne: 'vocab-speaking-practice' },
      $or: [{ status: 'published' }, { status: { $exists: false } }]
    })
      .select('slug title titleVi category cefrLevel icon contextDescription contextDescriptionVi sampleVocabularies')
      .lean(),
    MasterVocabulary.aggregate([
      { $match: { status: 'published' } },
      { $unwind: '$topics' },
      {
        $group: {
          _id: '$topics',
          count: { $sum: 1 },
          wordsLower: { $push: '$wordLower' },
          previewWords: { $push: '$word' }
        }
      }
    ]),
    MasterVocabulary.aggregate([
      { $match: { status: 'published' } },
      { $unwind: '$scenarioSlugs' },
      {
        $group: {
          _id: '$scenarioSlugs',
          totalCount: { $sum: 1 },
          allDocs: {
            $push: {
              word: '$word',
              wordLower: '$wordLower',
              coreScenarioSlugs: '$coreScenarioSlugs'
            }
          }
        }
      }
    ]),
    Vocabulary.find({ userId }).select('word masteryStatus').lean()
  ]);

  const userSavedSet = new Set();
  const userMasteredSet = new Set();
  for (const v of userVocabs) {
    const wl = String(v.word || '').trim().toLowerCase();
    if (!wl) continue;
    userSavedSet.add(wl);
    if (v.masteryStatus === 'mastered') userMasteredSet.add(wl);
  }

  const topicStatsMap = new Map();
  for (const row of topicAgg) {
    let savedCount = 0;
    let masteredCount = 0;
    for (const wl of row.wordsLower || []) {
      if (userSavedSet.has(wl)) savedCount += 1;
      if (userMasteredSet.has(wl)) masteredCount += 1;
    }
    topicStatsMap.set(row._id, {
      wordCount: row.count || 0,
      savedCount,
      masteredCount,
      previewWords: (row.previewWords || []).slice(0, 5)
    });
  }

  const scenarioStatsMap = new Map();
  for (const row of scenarioAgg) {
    const slug = row._id;
    let savedCount = 0;
    let masteredCount = 0;
    let coreCount = 0;
    let coreSavedCount = 0;
    let coreMasteredCount = 0;
    const previewWords = [];

    for (const doc of row.allDocs || []) {
      const isCore = Array.isArray(doc.coreScenarioSlugs) && doc.coreScenarioSlugs.includes(slug);
      const isSaved = userSavedSet.has(doc.wordLower);
      const isMastered = userMasteredSet.has(doc.wordLower);
      if (isCore) {
        coreCount += 1;
        if (isSaved) coreSavedCount += 1;
        if (isMastered) coreMasteredCount += 1;
      }
      if (isSaved) savedCount += 1;
      if (isMastered) masteredCount += 1;
      if (previewWords.length < 5) previewWords.push(doc.word);
    }

    const totalCount = row.totalCount || 0;
    scenarioStatsMap.set(slug, {
      totalWords: totalCount,
      coreCount,
      extendedCount: Math.max(0, totalCount - coreCount),
      savedCount,
      masteredCount,
      coreSavedCount,
      coreMasteredCount,
      previewWords
    });
  }

  const topics = MASTER_TOPICS.map((meta) => {
    const tStat = topicStatsMap.get(meta.category) || {
      wordCount: 0,
      savedCount: 0,
      masteredCount: 0,
      previewWords: []
    };

    const topicScenarios = scenarios
      .filter((sc) => sc.category === meta.category)
      .map((sc) => {
        const fallbackCoreWords = (sc.sampleVocabularies || [])
          .map((v) => String(v.wordOrPhrase || v.word || '').trim().toLowerCase())
          .filter(Boolean);
        const fallbackCoreCount = fallbackCoreWords.length;
        const fallbackCoreSaved = fallbackCoreWords.filter((w) => userSavedSet.has(w)).length;
        const fallbackCoreMastered = fallbackCoreWords.filter((w) => userMasteredSet.has(w)).length;

        const sStat = scenarioStatsMap.get(sc.slug) || {
          totalWords: fallbackCoreCount,
          coreCount: fallbackCoreCount,
          extendedCount: 0,
          savedCount: fallbackCoreSaved,
          masteredCount: fallbackCoreMastered,
          coreSavedCount: fallbackCoreSaved,
          coreMasteredCount: fallbackCoreMastered,
          previewWords: (sc.sampleVocabularies || []).slice(0, 5).map((v) => v.wordOrPhrase || v.word).filter(Boolean)
        };

        return {
          scenarioId: String(sc._id),
          slug: sc.slug,
          title: sc.title,
          titleVi: sc.titleVi || sc.title,
          cefrLevel: sc.cefrLevel || 'A1',
          icon: sc.icon || meta.icon,
          description: sc.contextDescription || '',
          descriptionVi: sc.contextDescriptionVi || sc.contextDescription || '',
          totalWords: sStat.totalWords,
          coreCount: sStat.coreCount,
          extendedCount: sStat.extendedCount,
          savedCount: sStat.savedCount,
          masteredCount: sStat.masteredCount,
          coreSavedCount: sStat.coreSavedCount,
          coreMasteredCount: sStat.coreMasteredCount,
          previewWords: sStat.previewWords
        };
      })
      .sort(
        (a, b) =>
          (CEFR_ORDER[a.cefrLevel] || 99) - (CEFR_ORDER[b.cefrLevel] || 99) ||
          a.title.localeCompare(b.title)
      );

    const coreWordCount = topicScenarios.reduce((sum, sc) => sum + (sc.coreCount || 0), 0);
    const coreSavedCount = topicScenarios.reduce((sum, sc) => sum + (sc.coreSavedCount || 0), 0);
    const coreMasteredCount = topicScenarios.reduce((sum, sc) => sum + (sc.coreMasteredCount || 0), 0);
    const completedLessonCount = topicScenarios.filter(
      (sc) =>
        sc.coreCount > 0 &&
        (sc.coreSavedCount >= Math.ceil(sc.coreCount * 0.5) ||
          sc.coreMasteredCount >= Math.ceil(sc.coreCount * 0.5))
    ).length;

    return {
      ...meta,
      scenarioCount: topicScenarios.length,
      wordCount: tStat.wordCount,
      savedCount: tStat.savedCount,
      masteredCount: tStat.masteredCount,
      coreWordCount,
      coreSavedCount,
      coreMasteredCount,
      completedLessonCount,
      previewWords: tStat.previewWords,
      scenarios: topicScenarios
    };
  });

  return {
    summary: {
      totalMasterWords: totalMasterCount,
      generalCoreWords: generalCount,
      topicCount: topics.length,
      scenarioCount: scenarios.length
    },
    topics
  };
};

/**
 * Chi tiết toàn bộ từ vựng MasterVocabulary thuộc một Chủ đề (có phân trang, lọc CEFR, A-Z, tìm kiếm).
 */
export const getTopicVocabDetailService = async (
  userId,
  rawCategory,
  { page = 1, limit = 30, search = '', letter = '', cefr = '', scenarioSlug = '' } = {}
) => {
  const meta = getTopicMeta(rawCategory);
  if (!meta) {
    const err = new Error('Không tìm thấy chủ đề từ vựng yêu cầu');
    err.statusCode = 404;
    throw err;
  }

  const query = {
    status: 'published',
    topics: meta.category
  };

  const cleanCefr = String(cefr || '').trim().toUpperCase();
  if (['A1', 'A2', 'B1', 'B2', 'C1'].includes(cleanCefr)) {
    query.cefrLevel = cleanCefr;
  }

  const cleanSlug = String(scenarioSlug || '').trim();
  if (cleanSlug) {
    query.scenarioSlugs = cleanSlug;
  }

  const cleanLetter = String(letter || '').trim().toLowerCase();
  if (cleanLetter && /^[a-z]$/.test(cleanLetter)) {
    query.wordLower = { $regex: `^${cleanLetter}` };
  }

  const cleanSearch = String(search || '').trim();
  if (cleanSearch) {
    const escaped = cleanSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    query.$or = [
      { word: regex },
      { meaningVi: regex },
      { definitionEn: regex },
      { partOfSpeech: regex }
    ];
  }

  const safeLimit = Math.min(100, Math.max(10, Number(limit) || 30));
  const total = await MasterVocabulary.countDocuments(query);
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(totalPages, Math.max(1, Number(page) || 1));
  const skip = (safePage - 1) * safeLimit;

  const [pageDocs, allTopicWordDocs, userVocabs] = await Promise.all([
    MasterVocabulary.find(query)
      .sort({ ngslRank: 1, wordLower: 1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    MasterVocabulary.find({ status: 'published', topics: meta.category })
      .select('wordLower')
      .lean(),
    Vocabulary.find({ userId }).lean()
  ]);

  const savedByLower = new Map();
  for (const doc of userVocabs) {
    const wl = String(doc.word || '').trim().toLowerCase();
    if (wl) savedByLower.set(wl, doc);
  }

  let totalSavedInTopic = 0;
  for (const d of allTopicWordDocs) {
    if (savedByLower.has(d.wordLower)) totalSavedInTopic += 1;
  }

  const lowerWords = pageDocs.map((d) => d.wordLower);
  const cachedDocs =
    lowerWords.length > 0 ? await DictionaryCache.find({ word: { $in: lowerWords } }).lean() : [];
  const cacheByLower = new Map(cachedDocs.map((c) => [c.word.toLowerCase(), c]));

  const words = pageDocs.map((doc) =>
    formatMasterWordResponse(doc, savedByLower.get(doc.wordLower) || null, cacheByLower.get(doc.wordLower) || null)
  );

  return {
    set: {
      slug: `topic:${meta.category}`,
      source: 'topic',
      sourceBadge: meta.icon,
      cefrLevel: meta.labelVi,
      titleVi: `Chủ đề: ${meta.labelVi}`,
      titleEn: `Topic: ${meta.labelEn}`,
      descriptionVi: meta.descriptionVi,
      descriptionEn: meta.descriptionEn,
      wordCount: allTopicWordDocs.length,
      savedCount: totalSavedInTopic
    },
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages
    },
    words
  };
};

/**
 * Lấy danh sách từ cốt lõi + từ mở rộng Oxford/NGSL liên kết với 1 tình huống cụ thể.
 */
export const getScenarioMasterVocabService = async (
  userId,
  slugOrId,
  { enrichVi = false } = {}
) => {
  const cleanKey = String(slugOrId || '').trim();
  const scenarioQuery = mongoose.Types.ObjectId.isValid(cleanKey)
    ? { _id: cleanKey }
    : { slug: cleanKey };

  const scenario = await Scenario.findOne(scenarioQuery)
    .select('_id slug title titleVi category cefrLevel')
    .lean();

  if (!scenario) {
    const err = new Error('Không tìm thấy tình huống yêu cầu');
    err.statusCode = 404;
    throw err;
  }

  const masterDocs = await MasterVocabulary.find({
    status: 'published',
    scenarioSlugs: scenario.slug
  })
    .sort({ ngslRank: 1, wordLower: 1 })
    .lean();

  const rawCoreDocs = [];
  const rawExtendedDocs = [];
  for (const doc of masterDocs) {
    const isCore =
      Array.isArray(doc.coreScenarioSlugs) && doc.coreScenarioSlugs.includes(scenario.slug);
    if (isCore) {
      rawCoreDocs.push(doc);
    } else {
      rawExtendedDocs.push(doc);
    }
  }

  if (enrichVi && rawExtendedDocs.length > 0) {
    await ensureVietnameseMeaningsBatch(rawExtendedDocs.slice(0, 25), {
      userId,
      contextHint: scenario.titleVi || scenario.title
    });
  }

  const lowerWords = masterDocs.map((d) => d.wordLower);
  const [userDocs, cachedDocs] = await Promise.all([
    lowerWords.length > 0
      ? Vocabulary.find({
          userId,
          word: {
            $in: lowerWords.map((w) => new RegExp(`^${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'))
          }
        }).lean()
      : Promise.resolve([]),
    lowerWords.length > 0
      ? DictionaryCache.find({ word: { $in: lowerWords } }).lean()
      : Promise.resolve([])
  ]);

  const savedByLower = new Map(
    userDocs.map((doc) => [String(doc.word || '').trim().toLowerCase(), doc])
  );
  const cacheByLower = new Map(
    cachedDocs.map((doc) => [String(doc.word || '').trim().toLowerCase(), doc])
  );

  const coreWords = rawCoreDocs.map((doc) =>
    formatMasterWordResponse(
      doc,
      savedByLower.get(doc.wordLower) || null,
      cacheByLower.get(doc.wordLower) || null
    )
  );
  const extendedWords = rawExtendedDocs.map((doc) =>
    formatMasterWordResponse(
      doc,
      savedByLower.get(doc.wordLower) || null,
      cacheByLower.get(doc.wordLower) || null
    )
  );

  return {
    scenario: {
      _id: String(scenario._id),
      slug: scenario.slug,
      title: scenario.title,
      titleVi: scenario.titleVi || scenario.title,
      category: scenario.category,
      cefrLevel: scenario.cefrLevel
    },
    coreWords,
    extendedWords
  };
};

/**
 * Đóng gói Oxford 3000/5000 & NGSL thành Lộ trình từ vựng nền tảng theo CEFR (A1–C1),
 * mỗi trình độ chia thành các chặng nhỏ 20 từ để học nhanh không bị ngộp.
 */
export const listFoundationStagesService = async (userId) => {
  const [allDocs, userVocabs] = await Promise.all([
    MasterVocabulary.find({
      status: 'published',
      cefrLevel: { $in: FOUNDATION_LEVELS.map((l) => l.level) }
    })
      .select('word wordLower cefrLevel ngslRank')
      .lean(),
    Vocabulary.find({ userId }).select('word masteryStatus').lean()
  ]);

  const userSavedSet = new Set();
  const userMasteredSet = new Set();
  for (const v of userVocabs) {
    const wl = String(v.word || '').trim().toLowerCase();
    if (!wl) continue;
    userSavedSet.add(wl);
    if (v.masteryStatus === 'mastered') userMasteredSet.add(wl);
  }

  const docsByLevel = new Map();
  for (const l of FOUNDATION_LEVELS) {
    docsByLevel.set(l.level, []);
  }
  for (const doc of allDocs) {
    const arr = docsByLevel.get(doc.cefrLevel);
    if (arr) arr.push(doc);
  }

  const levels = FOUNDATION_LEVELS.map((meta) => {
    const levelDocs = sortFoundationDocs(docsByLevel.get(meta.level) || []);
    const totalWords = levelDocs.length;
    const stageCount = Math.max(1, Math.ceil(totalWords / STAGE_SIZE));

    let savedCount = 0;
    let masteredCount = 0;
    let completedStagesCount = 0;
    const stages = [];

    for (let i = 0; i < totalWords; i += STAGE_SIZE) {
      const slice = levelDocs.slice(i, i + STAGE_SIZE);
      const stageNumber = Math.floor(i / STAGE_SIZE) + 1;
      let stageSaved = 0;
      let stageMastered = 0;

      for (const d of slice) {
        if (userSavedSet.has(d.wordLower)) stageSaved += 1;
        if (userMasteredSet.has(d.wordLower)) stageMastered += 1;
      }

      savedCount += stageSaved;
      masteredCount += stageMastered;
      if (
        slice.length > 0 &&
        (stageSaved >= slice.length || stageMastered >= Math.ceil(slice.length * 0.7))
      ) {
        completedStagesCount += 1;
      }

      stages.push({
        stageNumber,
        wordCount: slice.length,
        savedCount: stageSaved,
        masteredCount: stageMastered
      });
    }

    return {
      ...meta,
      totalWords,
      stageSize: STAGE_SIZE,
      stageCount: totalWords > 0 ? stageCount : 0,
      savedCount,
      masteredCount,
      completedStagesCount,
      stages
    };
  });

  return {
    stageSize: STAGE_SIZE,
    levels
  };
};

/**
 * Lấy chi tiết 20 từ trong 1 chặng cụ thể của Lộ trình nền tảng (tự động dịch nghĩa tiếng Việt chuẩn hóa).
 */
export const getFoundationStageDetailService = async (userId, rawCefr, rawStageNumber) => {
  const cefr = String(rawCefr || '').trim().toUpperCase();
  const meta = FOUNDATION_LEVELS.find((l) => l.level === cefr);
  if (!meta) {
    const err = new Error('Không tìm thấy trình độ CEFR hợp lệ');
    err.statusCode = 404;
    throw err;
  }

  const allLevelDocs = sortFoundationDocs(
    await MasterVocabulary.find({ status: 'published', cefrLevel: cefr }).lean()
  );
  const totalWordsInLevel = allLevelDocs.length;
  const stageCount = Math.max(1, Math.ceil(totalWordsInLevel / STAGE_SIZE));
  const parsedStage = Number.parseInt(String(rawStageNumber || '1'), 10);
  const safeStage = Number.isFinite(parsedStage)
    ? Math.min(stageCount, Math.max(1, parsedStage))
    : 1;

  const startIdx = (safeStage - 1) * STAGE_SIZE;
  const stageDocs = allLevelDocs.slice(startIdx, startIdx + STAGE_SIZE);

  await ensureVietnameseMeaningsBatch(stageDocs, {
    userId,
    contextHint: `Từ vựng tiếng Anh nền tảng trình độ ${cefr} (Chặng ${safeStage})`
  });

  const lowerWords = stageDocs.map((d) => d.wordLower);
  const [userDocs, cachedDocs] = await Promise.all([
    lowerWords.length > 0
      ? Vocabulary.find({
          userId,
          word: {
            $in: lowerWords.map((w) => new RegExp(`^${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'))
          }
        }).lean()
      : Promise.resolve([]),
    lowerWords.length > 0
      ? DictionaryCache.find({ word: { $in: lowerWords } }).lean()
      : Promise.resolve([])
  ]);

  const savedByLower = new Map(
    userDocs.map((doc) => [String(doc.word || '').trim().toLowerCase(), doc])
  );
  const cacheByLower = new Map(
    cachedDocs.map((doc) => [String(doc.word || '').trim().toLowerCase(), doc])
  );

  const words = stageDocs.map((doc) =>
    formatMasterWordResponse(
      doc,
      savedByLower.get(doc.wordLower) || null,
      cacheByLower.get(doc.wordLower) || null
    )
  );

  const savedCount = words.filter((w) => Boolean(w.savedDoc)).length;
  const masteredCount = words.filter((w) => w.savedDoc?.masteryStatus === 'mastered').length;

  return {
    stage: {
      cefr,
      stageNumber: safeStage,
      stageCount: totalWordsInLevel > 0 ? stageCount : 0,
      totalWordsInLevel,
      wordCount: words.length,
      savedCount,
      masteredCount,
      titleVi: `${meta.titleVi} · Chặng ${safeStage}`,
      titleEn: `${meta.titleEn} · Stage ${safeStage}`,
      levelTitleVi: meta.titleVi,
      levelTitleEn: meta.titleEn,
      descriptionVi: meta.descriptionVi,
      descriptionEn: meta.descriptionEn,
      hasPrev: safeStage > 1,
      hasNext: safeStage < stageCount
    },
    words
  };
};

/**
 * Thư mục hệ thống "Từ phát âm chưa chuẩn":
 * Gom các từ có accuracyScore < 75 hoặc errorType === 'Mispronunciation' từ các buổi nói cùng AI.
 */
export const getMispronouncedWordsService = async (userId) => {
  const sessions = await ConversationSession.find({
    userId,
    isDeleted: { $ne: true }
  })
    .sort({ updatedAt: -1 })
    .limit(40)
    .select(
      'messages.sender messages.content messages.audioUrl messages.speechMetadata.pronunciationAssessment messages.createdAt feedback.pronunciationSummary.mispronouncedWords updatedAt'
    )
    .lean();

  const weakMap = new Map();

  const recordWeakWord = ({ rawWord, score, errorType, sentence, audioUrl, seenAt }) => {
    const cleanWord = String(rawWord || '')
      .trim()
      .replace(/^[^a-zA-Z]+|[^a-zA-Z']+$/g, '');
    if (!cleanWord || !/^[a-zA-Z][a-zA-Z'-]{1,}$/.test(cleanWord)) return;

    const wl = cleanWord.toLowerCase();
    const numericScore = typeof score === 'number' && !Number.isNaN(score) ? Math.round(score) : 0;
    const isWeak = errorType === 'Mispronunciation' || numericScore < 75;
    if (!isWeak) return;

    const existing = weakMap.get(wl);
    const seenTs = seenAt ? new Date(seenAt).getTime() : 0;

    if (!existing) {
      weakMap.set(wl, {
        word: cleanWord,
        wordLower: wl,
        lowestScore: numericScore,
        latestScore: numericScore,
        occurrences: 1,
        errorType: errorType || 'Mispronunciation',
        sentence: String(sentence || '').trim(),
        audioUrl: audioUrl || '',
        lastSeenAt: seenAt || null,
        _seenTs: seenTs
      });
    } else {
      existing.occurrences += 1;
      existing.lowestScore = Math.min(existing.lowestScore, numericScore);
      if (seenTs >= existing._seenTs) {
        existing.latestScore = numericScore;
        existing.errorType = errorType || existing.errorType;
        if (sentence) existing.sentence = String(sentence).trim();
        if (audioUrl) existing.audioUrl = audioUrl;
        existing.lastSeenAt = seenAt || existing.lastSeenAt;
        existing._seenTs = seenTs;
      }
    }
  };

  for (const sess of sessions) {
    for (const m of sess.messages || []) {
      if (!m || m.sender !== 'user') continue;
      const words = m.speechMetadata?.pronunciationAssessment?.words;
      if (!Array.isArray(words)) continue;
      for (const w of words) {
        recordWeakWord({
          rawWord: w.word,
          score: w.accuracyScore,
          errorType: w.errorType,
          sentence: m.content,
          audioUrl: m.audioUrl,
          seenAt: m.createdAt || sess.updatedAt
        });
      }
    }

    const fbWords = sess.feedback?.pronunciationSummary?.mispronouncedWords;
    if (Array.isArray(fbWords)) {
      for (const fw of fbWords) {
        recordWeakWord({
          rawWord: fw.word,
          score: fw.accuracyScore,
          errorType: fw.errorType,
          sentence: fw.sentence,
          audioUrl: '',
          seenAt: sess.updatedAt
        });
      }
    }
  }

  const sortedWeak = Array.from(weakMap.values())
    .sort((a, b) => a.latestScore - b.latestScore || b.occurrences - a.occurrences)
    .slice(0, 50);

  if (sortedWeak.length === 0) {
    return { totalCount: 0, avgScore: null, words: [] };
  }

  const lowerWords = sortedWeak.map((w) => w.wordLower);
  const [masterDocs, cachedDocs, userDocs] = await Promise.all([
    MasterVocabulary.find({ wordLower: { $in: lowerWords } }).lean(),
    DictionaryCache.find({ word: { $in: lowerWords } }).lean(),
    Vocabulary.find({
      userId,
      word: {
        $in: lowerWords.map((w) => new RegExp(`^${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'))
      }
    }).lean()
  ]);

  const masterByLower = new Map(masterDocs.map((d) => [d.wordLower, d]));
  const cacheByLower = new Map(
    cachedDocs.map((d) => [String(d.word || '').trim().toLowerCase(), d])
  );
  const savedByLower = new Map(
    userDocs.map((d) => [String(d.word || '').trim().toLowerCase(), d])
  );

  // Merge thành danh sách doc chuẩn để dịch batch meaningVi cho từ còn thiếu
  const enrichTargets = sortedWeak.map((w) => {
    const mDoc = masterByLower.get(w.wordLower);
    if (mDoc) return mDoc;
    const cDoc = cacheByLower.get(w.wordLower);
    return {
      word: w.word,
      wordLower: w.wordLower,
      cefrLevel: '',
      partOfSpeech: cDoc?.partOfSpeech || '',
      phonetic: cDoc?.phonetic || '',
      audioUrl: cDoc?.audioUrl || '',
      meaningVi: cDoc?.meaningVi || '',
      definitionEn: cDoc?.definitions?.[0]?.definition || '',
      exampleEn: cDoc?.tatoebaExamples?.[0]?.en || w.sentence || '',
      exampleVi: cDoc?.tatoebaExamples?.[0]?.vi || ''
    };
  });

  await ensureVietnameseMeaningsBatch(enrichTargets.slice(0, 25), {
    userId,
    contextHint: 'Từ vựng người học phát âm chưa chuẩn trong hội thoại tiếng Anh'
  });

  const targetByLower = new Map(enrichTargets.map((d) => [d.wordLower, d]));

  const words = sortedWeak.map((w) => {
    const mergedDoc = targetByLower.get(w.wordLower);
    const formatted = formatMasterWordResponse(
      mergedDoc,
      savedByLower.get(w.wordLower) || null,
      cacheByLower.get(w.wordLower) || null
    );
    return {
      ...formatted,
      accuracyScore: w.latestScore,
      lowestScore: w.lowestScore,
      occurrences: w.occurrences,
      errorType: w.errorType,
      spokenSentence: w.sentence,
      userAudioUrl: w.audioUrl,
      lastSeenAt: w.lastSeenAt
    };
  });

  const avgScore = Math.round(
    words.reduce((sum, item) => sum + (item.accuracyScore || 0), 0) / words.length
  );

  return {
    totalCount: words.length,
    avgScore,
    words
  };
};
