import mongoose from 'mongoose';
import MasterVocabulary from '../models/MasterVocabulary.js';
import Scenario from '../models/Scenario.js';
import Vocabulary from '../models/Vocabulary.js';
import DictionaryCache from '../models/DictionaryCache.js';
import { MASTER_TOPICS } from '../data/vocabTaxonomyRules.js';

const CEFR_ORDER = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };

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
    const previewWords = [];

    for (const doc of row.allDocs || []) {
      const isCore = Array.isArray(doc.coreScenarioSlugs) && doc.coreScenarioSlugs.includes(slug);
      if (isCore) coreCount += 1;
      if (userSavedSet.has(doc.wordLower)) savedCount += 1;
      if (userMasteredSet.has(doc.wordLower)) masteredCount += 1;
      if (previewWords.length < 5) previewWords.push(doc.word);
    }

    const totalCount = row.totalCount || 0;
    scenarioStatsMap.set(slug, {
      totalWords: totalCount,
      coreCount,
      extendedCount: Math.max(0, totalCount - coreCount),
      savedCount,
      masteredCount,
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
        const sStat = scenarioStatsMap.get(sc.slug) || {
          totalWords: Array.isArray(sc.sampleVocabularies) ? sc.sampleVocabularies.length : 0,
          coreCount: Array.isArray(sc.sampleVocabularies) ? sc.sampleVocabularies.length : 0,
          extendedCount: 0,
          savedCount: 0,
          masteredCount: 0,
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
          previewWords: sStat.previewWords
        };
      })
      .sort(
        (a, b) =>
          (CEFR_ORDER[a.cefrLevel] || 99) - (CEFR_ORDER[b.cefrLevel] || 99) ||
          a.title.localeCompare(b.title)
      );

    return {
      ...meta,
      scenarioCount: topicScenarios.length,
      wordCount: tStat.wordCount,
      savedCount: tStat.savedCount,
      masteredCount: tStat.masteredCount,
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
export const getScenarioMasterVocabService = async (userId, slugOrId) => {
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

  const coreWords = [];
  const extendedWords = [];

  for (const doc of masterDocs) {
    const formatted = formatMasterWordResponse(
      doc,
      savedByLower.get(doc.wordLower) || null,
      cacheByLower.get(doc.wordLower) || null
    );
    const isCore =
      Array.isArray(doc.coreScenarioSlugs) && doc.coreScenarioSlugs.includes(scenario.slug);
    if (isCore) {
      coreWords.push(formatted);
    } else {
      extendedWords.push(formatted);
    }
  }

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
