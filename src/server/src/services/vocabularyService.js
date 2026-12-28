import Vocabulary from '../models/Vocabulary.js';
import VocabularyCollection from '../models/VocabularyCollection.js';
import MasterVocabulary from '../models/MasterVocabulary.js';
import '../models/Scenario.js';
import User from '../models/User.js';
import XPTransaction from '../models/XPTransaction.js';
import * as gamificationService from './gamificationService.js';
import { getGeminiModel } from '../config/gemini.js';

const SCENARIO_POPULATE_FIELDS =
  'title titleVi icon cefrLevel category contextDescription contextDescriptionVi imageUrl slug';

function buildMasteryAccumulator(entry, vocabDoc, now = new Date()) {
  const status = typeof vocabDoc === 'string' ? vocabDoc : vocabDoc?.masteryStatus;
  entry.count += 1;
  if (status === 'mastered') entry.strongCount += 1;
  else if (status === 'learning') entry.mediumCount += 1;
  else entry.weakCount += 1;

  const isDue =
    status !== 'mastered' ||
    (vocabDoc?.nextReviewAt && new Date(vocabDoc.nextReviewAt) <= now);
  if (isDue) {
    entry.dueCount = (entry.dueCount || 0) + 1;
  }

  const ts = Math.max(
    vocabDoc?.updatedAt ? new Date(vocabDoc.updatedAt).getTime() : 0,
    vocabDoc?.createdAt ? new Date(vocabDoc.createdAt).getTime() : 0
  );
  if (ts > (entry.lastActivityAt || 0)) {
    entry.lastActivityAt = ts;
  }

  const acc = vocabDoc?.lastReviewAccuracy;
  if (typeof acc === 'number' && !Number.isNaN(acc)) {
    entry.reviewedCount = (entry.reviewedCount || 0) + 1;
    entry.accuracySum = (entry.accuracySum || 0) + acc;
    entry.avgAccuracy = Math.round(entry.accuracySum / entry.reviewedCount);
  }
}

async function ensureCustomCategoryDoc(userId, collectionName, description = '') {
  const cleanName = String(collectionName || '').trim();
  if (!cleanName) return null;
  const nameLower = cleanName.toLowerCase();

  const update = {
    $setOnInsert: {
      userId,
      name: cleanName,
      nameLower
    }
  };
  if (description && description.trim()) {
    update.$set = { description: description.trim() };
  }

  return VocabularyCollection.findOneAndUpdate(
    { userId, nameLower },
    update,
    { upsert: true, new: true }
  );
}

export const getVocabulariesService = async (
  userId,
  { status, search, scenarioId, collectionName } = {}
) => {
  const query = { userId };

  if (status && ['new', 'learning', 'mastered'].includes(status)) {
    query.masteryStatus = status;
  }

  if (scenarioId) {
    query.$or = [{ scenarioId }, { scenarioIds: scenarioId }];
  }

  if (collectionName) {
    query.collectionName = collectionName;
  }

  if (search && search.trim()) {
    const term = search.trim();
    const searchOr = [
      { word: { $regex: term, $options: 'i' } },
      { meaning: { $regex: term, $options: 'i' } },
      { description: { $regex: term, $options: 'i' } },
      { exampleSentence: { $regex: term, $options: 'i' } }
    ];
    if (query.$or) {
      query.$and = [{ $or: query.$or }, { $or: searchOr }];
      delete query.$or;
    } else {
      query.$or = searchOr;
    }
  }

  const [vocabularies, allUserVocabs, categoryDocs] = await Promise.all([
    Vocabulary.find(query)
      .populate('scenarioId', SCENARIO_POPULATE_FIELDS)
      .populate('scenarioIds', SCENARIO_POPULATE_FIELDS)
      .sort({ createdAt: -1 }),
    Vocabulary.find({ userId })
      .populate('scenarioId', SCENARIO_POPULATE_FIELDS)
      .populate('scenarioIds', SCENARIO_POPULATE_FIELDS),
    VocabularyCollection.find({ userId }).sort({ updatedAt: -1 }).lean()
  ]);

  const now = new Date();
  const dueVocabs = allUserVocabs.filter(
    (v) => v.masteryStatus !== 'mastered' || (v.nextReviewAt && new Date(v.nextReviewAt) <= now)
  );
  const uniqueDueIds = new Set(dueVocabs.map((v) => String(v._id)));

  const stats = {
    total: allUserVocabs.length,
    new: allUserVocabs.filter((v) => v.masteryStatus === 'new').length,
    learning: allUserVocabs.filter((v) => v.masteryStatus === 'learning').length,
    mastered: allUserVocabs.filter((v) => v.masteryStatus === 'mastered').length,
    dueToday: uniqueDueIds.size
  };

  // Tổng hợp các bộ sưu tập theo Tình huống & Danh mục cá nhân
  const collectionsMap = new Map();

  allUserVocabs.forEach((v) => {
    const linkedScenarios = new Map();
    if (v.scenarioId && v.scenarioId._id) {
      linkedScenarios.set(String(v.scenarioId._id), v.scenarioId);
    }
    if (Array.isArray(v.scenarioIds)) {
      v.scenarioIds.forEach((sc) => {
        if (sc && sc._id) {
          linkedScenarios.set(String(sc._id), sc);
        }
      });
    }

    linkedScenarios.forEach((sc, scIdStr) => {
      const key = `scenario:${scIdStr}`;
      const existing = collectionsMap.get(key) || {
        id: key,
        type: 'scenario',
        source: 'scenario',
        scenarioId: sc._id,
        slug: sc.slug || '',
        title: sc.titleVi || sc.title,
        subtitle: sc.title,
        description: sc.contextDescriptionVi || sc.contextDescription || '',
        cefrLevel: sc.cefrLevel || 'A1',
        category: sc.category || 'Daily Life',
        imageUrl: sc.imageUrl || '',
        icon: sc.icon || '💬',
        count: 0,
        dueCount: 0,
        lastActivityAt: 0,
        weakCount: 0,
        mediumCount: 0,
        strongCount: 0,
        reviewedCount: 0,
        accuracySum: 0,
        avgAccuracy: null
      };
      buildMasteryAccumulator(existing, v, now);
      collectionsMap.set(key, existing);
    });

    if (v.collectionName && v.collectionName.trim()) {
      const name = v.collectionName.trim();
      const key = `custom:${name.toLowerCase()}`;
      const existing = collectionsMap.get(key) || {
        id: key,
        type: 'custom',
        source: 'custom',
        collectionName: name,
        title: name,
        subtitle: 'Thư mục của tôi',
        description: '',
        cefrLevel: '',
        category: 'Custom',
        imageUrl: '',
        icon: '🗂️',
        count: 0,
        dueCount: 0,
        lastActivityAt: 0,
        weakCount: 0,
        mediumCount: 0,
        strongCount: 0,
        reviewedCount: 0,
        accuracySum: 0,
        avgAccuracy: null
      };
      buildMasteryAccumulator(existing, v, now);
      collectionsMap.set(key, existing);
    }
  });

  // Merge DB-backed VocabularyCollection metadata with word counts
  const customCategoriesMap = new Map();
  categoryDocs.forEach((cat) => {
    const lower = cat.nameLower || cat.name.trim().toLowerCase();
    customCategoriesMap.set(lower, {
      _id: cat._id,
      name: cat.name,
      description: cat.description || '',
      count: 0,
      dueCount: 0,
      lastActivityAt: cat.updatedAt ? new Date(cat.updatedAt).getTime() : 0,
      weakCount: 0,
      mediumCount: 0,
      strongCount: 0,
      reviewedCount: 0,
      accuracySum: 0,
      avgAccuracy: null,
      createdAt: cat.createdAt,
      updatedAt: cat.updatedAt
    });
  });

  allUserVocabs.forEach((v) => {
    const colName = v.collectionName ? v.collectionName.trim() : '';
    if (!colName) return;
    const lower = colName.toLowerCase();
    const existing = customCategoriesMap.get(lower) || {
      _id: null,
      name: colName,
      description: '',
      count: 0,
      dueCount: 0,
      lastActivityAt: 0,
      weakCount: 0,
      mediumCount: 0,
      strongCount: 0,
      reviewedCount: 0,
      accuracySum: 0,
      avgAccuracy: null
    };
    buildMasteryAccumulator(existing, v, now);
    customCategoriesMap.set(lower, existing);
  });

  return {
    vocabularies,
    stats,
    collections: Array.from(collectionsMap.values()).sort(
      (a, b) => (b.lastActivityAt || 0) - (a.lastActivityAt || 0)
    ),
    customCategories: Array.from(customCategoriesMap.values())
  };
};

export const createVocabularyService = async (userId, data) => {
  const {
    word,
    phonetic,
    partOfSpeech,
    meaning,
    description,
    exampleSentence,
    exampleTranslation,
    audioUrl,
    scenarioId,
    scenarioTitle,
    sessionId,
    topics,
    collectionName,
    sourceType,
    sourceDataset,
    cefrLevel
  } = data;

  const cleanWord = String(word || '').trim();
  if (!cleanWord) {
    const err = new Error('Từ vựng không được để trống');
    err.statusCode = 400;
    throw err;
  }

  const cleanCollection = collectionName ? String(collectionName).trim() : '';
  if (cleanCollection) {
    await ensureCustomCategoryDoc(userId, cleanCollection);
  }

  const wordLower = cleanWord.toLowerCase();
  const [existing, masterDoc] = await Promise.all([
    Vocabulary.findOne({
      userId,
      word: new RegExp(`^${cleanWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
    }),
    MasterVocabulary.findOne({ wordLower })
      .select('_id cefrLevel phonetic partOfSpeech definitionEn meaningVi exampleEn exampleVi audioUrl topics')
      .lean()
      .catch(() => null)
  ]);

  const mergeTopics = (currentTopics = []) => {
    const set = new Set([
      ...(Array.isArray(currentTopics) ? currentTopics : []),
      ...(Array.isArray(topics) ? topics : []),
      ...(Array.isArray(masterDoc?.topics) ? masterDoc.topics : [])
    ].filter(Boolean));
    if (set.size > 1 && set.has('General')) set.delete('General');
    return Array.from(set);
  };

  const buildUpdatedContexts = (currentContexts = []) => {
    const list = Array.isArray(currentContexts) ? [...currentContexts] : [];
    const cleanSent = String(exampleSentence || '').trim();
    if (!cleanSent && !scenarioId && !sessionId) return list;

    const sentLower = cleanSent.toLowerCase();
    const alreadyExists = list.some(
      (c) =>
        (sentLower && String(c.sentence || '').trim().toLowerCase() === sentLower) ||
        (sessionId && c.sessionId && String(c.sessionId) === String(sessionId) && !sentLower)
    );
    if (alreadyExists) return list;

    list.unshift({
      scenarioId: scenarioId || null,
      scenarioTitle: String(scenarioTitle || '').trim(),
      sessionId: sessionId || null,
      sentence: cleanSent,
      savedAt: new Date()
    });
    return list.slice(0, 5);
  };

  if (existing) {
    if (meaning) existing.meaning = meaning.trim();
    if (phonetic) existing.phonetic = phonetic.trim();
    else if (!existing.phonetic && masterDoc?.phonetic) existing.phonetic = masterDoc.phonetic;

    if (partOfSpeech !== undefined && partOfSpeech !== '') existing.partOfSpeech = String(partOfSpeech).trim();
    else if (!existing.partOfSpeech && masterDoc?.partOfSpeech) existing.partOfSpeech = masterDoc.partOfSpeech;

    if (description !== undefined) existing.description = String(description).trim();
    if (exampleSentence) existing.exampleSentence = exampleSentence.trim();
    else if (!existing.exampleSentence && masterDoc?.exampleEn) existing.exampleSentence = masterDoc.exampleEn;

    if (exampleTranslation) existing.exampleTranslation = exampleTranslation.trim();
    else if (!existing.exampleTranslation && masterDoc?.exampleVi) existing.exampleTranslation = masterDoc.exampleVi;

    if (audioUrl) existing.audioUrl = audioUrl.trim();
    else if (!existing.audioUrl && masterDoc?.audioUrl) existing.audioUrl = masterDoc.audioUrl;

    if (cefrLevel) existing.cefrLevel = cefrLevel.trim();
    else if (!existing.cefrLevel && masterDoc?.cefrLevel) existing.cefrLevel = masterDoc.cefrLevel;

    if (sourceDataset) existing.sourceDataset = sourceDataset.trim();
    if (!existing.masterVocabId && masterDoc?._id) existing.masterVocabId = masterDoc._id;

    existing.topics = mergeTopics(existing.topics);
    existing.contexts = buildUpdatedContexts(existing.contexts);

    if (scenarioId) {
      if (!existing.scenarioId) {
        existing.scenarioId = scenarioId;
      }
      const existingIds = Array.isArray(existing.scenarioIds) ? existing.scenarioIds : [];
      const alreadyLinked = existingIds.some((id) => String(id) === String(scenarioId));
      if (!alreadyLinked) {
        existing.scenarioIds = [...existingIds, scenarioId];
      }
    }

    if (cleanCollection) {
      existing.collectionName = cleanCollection;
    }

    await existing.save();
    return { vocabulary: existing, isNewWord: false, xpAdded: 0 };
  }

  const resolvedSourceType =
    sourceType || (scenarioId ? 'scenario' : cleanCollection ? 'custom' : 'manual');

  const newVocab = await Vocabulary.create({
    userId,
    word: cleanWord,
    phonetic: phonetic?.trim() || masterDoc?.phonetic || '',
    partOfSpeech: partOfSpeech?.trim() || masterDoc?.partOfSpeech || '',
    meaning: meaning?.trim() || masterDoc?.meaningVi || 'Từ vựng lưu từ ngữ cảnh hội thoại',
    description: description?.trim() || masterDoc?.definitionEn || '',
    exampleSentence: exampleSentence?.trim() || masterDoc?.exampleEn || '',
    exampleTranslation: exampleTranslation?.trim() || masterDoc?.exampleVi || '',
    audioUrl: audioUrl?.trim() || masterDoc?.audioUrl || '',
    scenarioId: scenarioId || null,
    scenarioIds: scenarioId ? [scenarioId] : [],
    collectionName: cleanCollection,
    sourceType: resolvedSourceType,
    sourceDataset: sourceDataset?.trim() || '',
    cefrLevel: cefrLevel?.trim() || masterDoc?.cefrLevel || '',
    masterVocabId: masterDoc?._id || null,
    topics: mergeTopics([]),
    contexts: buildUpdatedContexts([]),
    masteryStatus: 'new',
    nextReviewAt: new Date()
  });

  // Cộng +2 XP khi lưu từ mới thành công (theo PRD Mục 5.A)
  let xpAdded = 0;
  try {
    const res = await gamificationService.awardXpIdempotent({
      userId,
      eventKey: `vocab_created:${userId}:${newVocab._id}`,
      transactionType: 'vocab_saved',
      amount: 2,
      reason: `Lưu từ mới: ${cleanWord}`
    });
    xpAdded = res.amount;
    await gamificationService.evaluateAndUnlockBadges({ userId });
  } catch (err) {
    console.warn('Không thể ghi nhận XP lưu từ vựng:', err.message);
  }

  return { vocabulary: newVocab, isNewWord: true, xpAdded };
};

export const bulkCreateVocabulariesService = async (
  userId,
  { items = [], scenarioId = null, scenarioTitle = '', sessionId = null, topics = [], collectionName = '', sourceType, sourceDataset = '' } = {}
) => {
  if (!Array.isArray(items) || items.length === 0) {
    return {
      createdCount: 0,
      updatedCount: 0,
      totalProcessed: 0,
      xpAdded: 0,
      vocabularies: []
    };
  }

  let createdCount = 0;
  let updatedCount = 0;
  let xpAdded = 0;
  const savedList = [];

  for (const rawItem of items) {
    const word = String(rawItem?.word || rawItem?.wordOrPhrase || '').trim();
    if (!word) continue;

    const result = await createVocabularyService(userId, {
      word,
      phonetic: rawItem?.phonetic || '',
      partOfSpeech: rawItem?.partOfSpeech || '',
      meaning: rawItem?.meaning || 'Từ vựng giao tiếp',
      description: rawItem?.description || '',
      exampleSentence: rawItem?.exampleSentence || rawItem?.example || '',
      exampleTranslation: rawItem?.exampleTranslation || '',
      audioUrl: rawItem?.audioUrl || '',
      scenarioId: rawItem?.scenarioId || scenarioId || null,
      scenarioTitle: rawItem?.scenarioTitle || scenarioTitle || '',
      sessionId: rawItem?.sessionId || sessionId || null,
      topics: Array.isArray(rawItem?.topics) ? rawItem.topics : topics,
      collectionName:
        rawItem?.collectionName !== undefined ? rawItem.collectionName : collectionName,
      sourceType: rawItem?.sourceType || sourceType,
      sourceDataset: rawItem?.sourceDataset || sourceDataset,
      cefrLevel: rawItem?.cefrLevel || ''
    });

    if (result?.isNewWord) createdCount += 1;
    else updatedCount += 1;

    xpAdded += result?.xpAdded || 0;
    if (result?.vocabulary) savedList.push(result.vocabulary);
  }

  return {
    createdCount,
    updatedCount,
    totalProcessed: savedList.length,
    xpAdded,
    vocabularies: savedList
  };
};

export const updateVocabularyService = async (userId, vocabId, payload = {}) => {
  const vocab = await Vocabulary.findOne({ _id: vocabId, userId });
  if (!vocab) {
    const err = new Error('Từ vựng không tồn tại hoặc bạn không có quyền cập nhật');
    err.statusCode = 404;
    throw err;
  }

  if (payload.word !== undefined) {
    const nextWord = String(payload.word).trim();
    if (!nextWord) {
      const err = new Error('Từ tiếng Anh không được để trống');
      err.statusCode = 400;
      throw err;
    }
    if (nextWord.toLowerCase() !== vocab.word.toLowerCase()) {
      const dup = await Vocabulary.findOne({
        userId,
        _id: { $ne: vocabId },
        word: new RegExp(`^${nextWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
      });
      if (dup) {
        const err = new Error(`Từ "${nextWord}" đã tồn tại trong sổ từ vựng`);
        err.statusCode = 409;
        throw err;
      }
      vocab.word = nextWord;
    }
  }

  if (payload.meaning !== undefined) {
    const nextMeaning = String(payload.meaning).trim();
    if (!nextMeaning) {
      const err = new Error('Nghĩa tiếng Việt không được để trống');
      err.statusCode = 400;
      throw err;
    }
    vocab.meaning = nextMeaning;
  }

  if (payload.description !== undefined) vocab.description = String(payload.description).trim();
  if (payload.phonetic !== undefined) vocab.phonetic = String(payload.phonetic).trim();
  if (payload.partOfSpeech !== undefined) vocab.partOfSpeech = String(payload.partOfSpeech).trim();
  if (payload.exampleSentence !== undefined) vocab.exampleSentence = String(payload.exampleSentence).trim();
  if (payload.exampleTranslation !== undefined) vocab.exampleTranslation = String(payload.exampleTranslation).trim();
  if (payload.audioUrl !== undefined) vocab.audioUrl = String(payload.audioUrl).trim();

  if (payload.collectionName !== undefined) {
    const nextCol = String(payload.collectionName).trim();
    vocab.collectionName = nextCol;
    if (nextCol) {
      await ensureCustomCategoryDoc(userId, nextCol);
    }
  }

  await vocab.save();
  return vocab;
};

export const updateVocabularyStatusService = async (userId, vocabId, statusOrPayload) => {
  const vocab = await Vocabulary.findOne({ _id: vocabId, userId });
  if (!vocab) {
    throw new Error('Từ vựng không tồn tại hoặc bạn không có quyền cập nhật');
  }

  const payload =
    typeof statusOrPayload === 'object' && statusOrPayload !== null
      ? statusOrPayload
      : { status: statusOrPayload };

  const rawAccuracy = payload.accuracy;
  const hasAccuracy =
    rawAccuracy !== undefined &&
    rawAccuracy !== null &&
    rawAccuracy !== '' &&
    !Number.isNaN(Number(rawAccuracy));

  let resolvedAccuracy;
  let resolvedStatus;

  if (hasAccuracy) {
    resolvedAccuracy = Math.min(100, Math.max(0, Math.round(Number(rawAccuracy))));
    resolvedStatus =
      resolvedAccuracy >= 80 ? 'mastered' : resolvedAccuracy >= 50 ? 'learning' : 'new';
  } else {
    resolvedStatus = ['new', 'learning', 'mastered'].includes(payload.status)
      ? payload.status
      : 'new';
    resolvedAccuracy =
      resolvedStatus === 'mastered' ? 100 : resolvedStatus === 'learning' ? 60 : 0;
  }

  vocab.masteryStatus = resolvedStatus;
  vocab.lastReviewAccuracy = resolvedAccuracy;
  vocab.lastReviewedAt = new Date();
  vocab.reviewCount += 1;

  // Tính khoảng cách Spaced Repetition theo mức độ ghi nhớ
  const dayMs = 24 * 60 * 60 * 1000;
  let intervalDays = 1;
  if (resolvedStatus === 'mastered') {
    const stepMultiplier = Math.min(4, Math.max(1, Math.floor(vocab.reviewCount / 2) + 1));
    intervalDays = 7 * stepMultiplier; // 7 -> 14 -> 21 -> 28 ngày
  } else if (resolvedStatus === 'learning') {
    intervalDays = vocab.reviewCount >= 3 ? 3 : 2; // 2 -> 3 ngày
  } else {
    intervalDays = 1; // Mức yếu: ôn lại sau 1 ngày
  }
  vocab.nextReviewAt = new Date(Date.now() + intervalDays * dayMs);

  await vocab.save();

  // Thưởng +5 XP khi từ chuyển sang mastered lần đầu (theo PRD Mục 5.A)
  let xpAdded = 0;
  if (resolvedStatus === 'mastered') {
    try {
      const res = await gamificationService.awardXpIdempotent({
        userId,
        eventKey: `vocab_mastered:${vocabId}`,
        transactionType: 'vocab_mastered',
        amount: 5,
        reason: `Đã thuộc từ vựng: ${vocab.word}`
      });
      xpAdded = res.amount;
      await gamificationService.updateUserStreak(userId);
      await gamificationService.evaluateAndUnlockBadges({ userId });
    } catch (err) {
      console.warn('Không thể ghi nhận XP thuộc từ vựng:', err.message);
    }
  }

  return { vocabulary: vocab, xpAdded, intervalDays };
};

export const deleteVocabularyService = async (userId, vocabId) => {
  const result = await Vocabulary.findOneAndDelete({ _id: vocabId, userId });
  if (!result) {
    throw new Error('Từ vựng không tồn tại hoặc bạn không có quyền xóa');
  }
  return result;
};

// =========================================================================
// CUSTOM CATEGORIES CRUD (MongoDB-backed)
// =========================================================================

export const getCategoriesService = async (userId) => {
  const [categoryDocs, userVocabs] = await Promise.all([
    VocabularyCollection.find({ userId }).sort({ updatedAt: -1 }).lean(),
    Vocabulary.find({ userId, collectionName: { $nin: ['', null] } })
      .select('collectionName masteryStatus lastReviewAccuracy')
      .lean()
  ]);

  const map = new Map();
  categoryDocs.forEach((cat) => {
    const lower = cat.nameLower || cat.name.trim().toLowerCase();
    map.set(lower, {
      _id: cat._id,
      name: cat.name,
      description: cat.description || '',
      count: 0,
      weakCount: 0,
      mediumCount: 0,
      strongCount: 0,
      reviewedCount: 0,
      accuracySum: 0,
      avgAccuracy: null,
      createdAt: cat.createdAt,
      updatedAt: cat.updatedAt
    });
  });

  userVocabs.forEach((v) => {
    const name = String(v.collectionName || '').trim();
    if (!name) return;
    const lower = name.toLowerCase();
    const existing = map.get(lower) || {
      _id: null,
      name,
      description: '',
      count: 0,
      weakCount: 0,
      mediumCount: 0,
      strongCount: 0,
      reviewedCount: 0,
      accuracySum: 0,
      avgAccuracy: null
    };
    buildMasteryAccumulator(existing, v);
    map.set(lower, existing);
  });

  return Array.from(map.values());
};

export const createCategoryService = async (userId, { name, description = '' } = {}) => {
  const cleanName = String(name || '').trim();
  if (!cleanName) {
    const err = new Error('Tên danh mục không được để trống');
    err.statusCode = 400;
    throw err;
  }
  const nameLower = cleanName.toLowerCase();
  const existing = await VocabularyCollection.findOne({ userId, nameLower });
  if (existing) {
    existing.name = cleanName;
    if (description !== undefined) existing.description = String(description).trim();
    await existing.save();
    return existing;
  }

  return VocabularyCollection.create({
    userId,
    name: cleanName,
    nameLower,
    description: String(description || '').trim()
  });
};

export const updateCategoryService = async (userId, categoryId, { name, description } = {}) => {
  const category = await VocabularyCollection.findOne({ _id: categoryId, userId });
  if (!category) {
    const err = new Error('Danh mục không tồn tại hoặc bạn không có quyền sửa');
    err.statusCode = 404;
    throw err;
  }

  const oldName = category.name;
  if (name !== undefined) {
    const cleanName = String(name).trim();
    if (!cleanName) {
      const err = new Error('Tên danh mục không được để trống');
      err.statusCode = 400;
      throw err;
    }
    const nextLower = cleanName.toLowerCase();
    if (nextLower !== category.nameLower) {
      const dup = await VocabularyCollection.findOne({
        userId,
        _id: { $ne: categoryId },
        nameLower: nextLower
      });
      if (dup) {
        const err = new Error(`Danh mục "${cleanName}" đã tồn tại`);
        err.statusCode = 409;
        throw err;
      }
    }
    category.name = cleanName;
    category.nameLower = nextLower;
  }

  if (description !== undefined) {
    category.description = String(description).trim();
  }

  await category.save();

  if (oldName !== category.name) {
    await Vocabulary.updateMany(
      {
        userId,
        collectionName: new RegExp(`^${oldName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
      },
      { $set: { collectionName: category.name } }
    );
  }

  return category;
};

export const deleteCategoryService = async (userId, categoryId, { deleteWords = false } = {}) => {
  const category = await VocabularyCollection.findOneAndDelete({ _id: categoryId, userId });
  if (!category) {
    const err = new Error('Danh mục không tồn tại hoặc bạn không có quyền xóa');
    err.statusCode = 404;
    throw err;
  }

  const nameRegex = new RegExp(
    `^${category.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
    'i'
  );

  if (deleteWords === true || deleteWords === 'true') {
    await Vocabulary.deleteMany({ userId, collectionName: nameRegex });
  } else {
    await Vocabulary.updateMany(
      { userId, collectionName: nameRegex },
      { $set: { collectionName: '' } }
    );
  }

  return { deletedCategory: category };
};

export const getDailyReviewService = async (userId, options = {}) => {
  const normalizedOpts =
    typeof options === 'object' && options !== null ? options : { limit: options };
  const {
    limit = 15,
    status = 'all',
    scenarioId = null,
    collectionName = null,
    sourceDataset = null,
    dueOnly = false,
    random = false
  } = normalizedOpts;

  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 15));
  const query = { userId };

  if (status && ['new', 'learning', 'mastered'].includes(status)) {
    query.masteryStatus = status;
  }

  if (scenarioId) {
    query.$or = [{ scenarioId }, { scenarioIds: scenarioId }];
  }

  if (collectionName) {
    query.collectionName = new RegExp(
      `^${String(collectionName).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
      'i'
    );
  }

  if (sourceDataset) {
    query.sourceDataset = sourceDataset;
  }

  if (dueOnly === true || dueOnly === 'true') {
    const dueOr = [
      { nextReviewAt: { $lte: new Date() } },
      { masteryStatus: { $in: ['new', 'learning'] } }
    ];
    if (query.$or) {
      query.$and = [{ $or: query.$or }, { $or: dueOr }];
      delete query.$or;
    } else {
      query.$or = dueOr;
    }
  }

  const isRandom = random === true || random === 'true';

  if (isRandom) {
    const candidates = await Vocabulary.find(query)
      .populate('scenarioId', 'title titleVi icon cefrLevel')
      .limit(200);
    for (let i = candidates.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    return candidates.slice(0, safeLimit);
  }

  const dueVocabs = await Vocabulary.find(query)
    .populate('scenarioId', 'title titleVi icon cefrLevel')
    .sort({ nextReviewAt: 1, masteryStatus: 1, createdAt: -1 })
    .limit(safeLimit);

  return dueVocabs;
};

function evaluateSentenceFallback({ word, meaning, sentence }) {
  const cleanWord = String(word || '').trim();
  const cleanSentence = String(sentence || '').trim();
  const escaped = cleanWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const wordRegex = new RegExp(`\\b${escaped}(s|es|ed|ing)?\\b`, 'i');
  const containsWord =
    wordRegex.test(cleanSentence) || cleanSentence.toLowerCase().includes(cleanWord.toLowerCase());
  const wordCount = cleanSentence.split(/\s+/).filter(Boolean).length;

  if (!containsWord) {
    return {
      isCorrect: false,
      accuracy: 15,
      feedbackVi: `Câu của bạn chưa sử dụng từ/cụm từ "${cleanWord}". Hãy thử viết lại có chứa từ này.`,
      feedbackEn: `Your sentence does not include "${cleanWord}". Try rewriting with this word.`,
      improvedSentence: ''
    };
  }

  if (wordCount < 4) {
    return {
      isCorrect: false,
      accuracy: 55,
      feedbackVi: `Bạn đã dùng "${cleanWord}" nhưng câu hơi ngắn (${wordCount} từ). Hãy viết thành một câu hoàn chỉnh hơn.`,
      feedbackEn: `You included "${cleanWord}", but the sentence is quite short. Try forming a complete sentence.`,
      improvedSentence: ''
    };
  }

  return {
    isCorrect: true,
    accuracy: 85,
    feedbackVi: `Tốt! Bạn đã đặt câu hoàn chỉnh và sử dụng đúng từ "${cleanWord}"${meaning ? ` (${meaning})` : ''}.`,
    feedbackEn: `Good job! You wrote a complete sentence using "${cleanWord}".`,
    improvedSentence: ''
  };
}

export const evaluateVocabSentenceService = async ({
  word,
  meaning = '',
  partOfSpeech = '',
  sentence
} = {}) => {
  const cleanWord = String(word || '').trim();
  const cleanSentence = String(sentence || '').trim();

  if (!cleanWord || !cleanSentence) {
    const err = new Error('Vui lòng nhập từ vựng và câu tiếng Anh để kiểm tra');
    err.statusCode = 400;
    throw err;
  }

  const fallback = evaluateSentenceFallback({
    word: cleanWord,
    meaning,
    sentence: cleanSentence
  });

  try {
    const model = getGeminiModel(undefined, true, {
      feature: 'vocab_sentence_eval'
    });
    if (!model) return fallback;

    const prompt = [
      'You are an English teacher grading a learner sentence in a vocabulary review exercise.',
      `Target word/phrase: "${cleanWord}"`,
      partOfSpeech ? `Part of speech: "${partOfSpeech}"` : '',
      meaning ? `Expected meaning (Vietnamese): "${meaning}"` : '',
      `Learner sentence: "${cleanSentence}"`,
      '',
      'Evaluate if the learner sentence is grammatically sound, natural enough, and uses the target word/phrase with the expected meaning.',
      'Respond STRICTLY with JSON:',
      '{',
      '  "isCorrect": boolean,',
      '  "accuracy": number (integer 0-100; >=80 natural & correct, 50-79 understandable with minor grammar/collocation issue, <50 missing word or wrong meaning/grammar),',
      '  "feedbackVi": string (concise 1-2 sentences in Vietnamese),',
      '  "feedbackEn": string (concise 1-2 sentences in English),',
      '  "improvedSentence": string (one natural corrected or improved English sentence using the target word, empty string if already great)',
      '}'
    ]
      .filter(Boolean)
      .join('\n');

    const result = await model.generateContent(prompt);
    const rawText = result?.response?.text?.() || '';
    const parsed = JSON.parse(rawText);

    const accuracy = Math.min(100, Math.max(0, Math.round(Number(parsed?.accuracy) ?? fallback.accuracy)));
    const isCorrect =
      typeof parsed?.isCorrect === 'boolean' ? parsed.isCorrect : accuracy >= 70;

    return {
      isCorrect,
      accuracy,
      feedbackVi: String(parsed?.feedbackVi || fallback.feedbackVi).trim(),
      feedbackEn: String(parsed?.feedbackEn || fallback.feedbackEn).trim(),
      improvedSentence: String(parsed?.improvedSentence || '').trim()
    };
  } catch (err) {
    console.warn('[evaluateVocabSentenceService] Dùng chấm điểm dự phòng:', err.message);
    return fallback;
  }
};

/**
 * Trừ 7 điểm XP khi người học yêu cầu mở gợi ý trong bài tập điền từ ngữ cảnh
 */
export const deductHintXpService = async (
  userId,
  { vocabularyId, reason = 'Mở gợi ý từ vựng trong bài tập điền từ Flashcard' } = {}
) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('Người dùng không tồn tại');
  }

  const penalty = 7;
  const currentXp = user.xp || 0;
  user.xp = Math.max(0, currentXp - penalty);
  await user.save();

  try {
    await XPTransaction.create({
      userId,
      eventKey: `hint_penalty:${userId}:${vocabularyId || Date.now()}:${Date.now()}`,
      transactionType: 'hint_penalty',
      amount: -penalty,
      reason
    });
  } catch (err) {
    console.warn('[deductHintXpService] Không thể ghi nhận giao dịch XPTransaction:', err.message);
  }

  return {
    success: true,
    deductedXp: penalty,
    remainingXp: user.xp
  };
};
