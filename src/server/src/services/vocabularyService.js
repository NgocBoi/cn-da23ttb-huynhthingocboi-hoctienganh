import Vocabulary from '../models/Vocabulary.js';
import User from '../models/User.js';
import XPTransaction from '../models/XPTransaction.js';
import * as gamificationService from './gamificationService.js';

export const getVocabulariesService = async (
  userId,
  { status, search, scenarioId, collectionName } = {}
) => {
  const query = { userId };

  if (status && ['new', 'learning', 'mastered'].includes(status)) {
    query.masteryStatus = status;
  }

  if (scenarioId) {
    query.scenarioId = scenarioId;
  }

  if (collectionName) {
    query.collectionName = collectionName;
  }

  if (search && search.trim()) {
    const term = search.trim();
    query.$or = [
      { word: { $regex: term, $options: 'i' } },
      { meaning: { $regex: term, $options: 'i' } },
      { exampleSentence: { $regex: term, $options: 'i' } }
    ];
  }

  const [vocabularies, allUserVocabs] = await Promise.all([
    Vocabulary.find(query)
      .populate('scenarioId', 'title titleVi icon cefrLevel')
      .sort({ createdAt: -1 }),
    Vocabulary.find({ userId }).populate('scenarioId', 'title titleVi icon')
  ]);

  const now = new Date();
  const dueVocabs = allUserVocabs.filter(
    (v) => v.masteryStatus !== 'mastered' || (v.nextReviewAt && new Date(v.nextReviewAt) <= now)
  );

  const stats = {
    total: allUserVocabs.length,
    new: allUserVocabs.filter((v) => v.masteryStatus === 'new').length,
    learning: allUserVocabs.filter((v) => v.masteryStatus === 'learning').length,
    mastered: allUserVocabs.filter((v) => v.masteryStatus === 'mastered').length,
    dueToday: dueVocabs.length
  };

  // Tổng hợp các bộ sưu tập theo Tình huống & Bộ sưu tập cá nhân
  const collectionsMap = new Map();
  allUserVocabs.forEach((v) => {
    if (v.scenarioId && v.scenarioId._id) {
      const key = `scenario:${v.scenarioId._id}`;
      const existing = collectionsMap.get(key) || {
        id: key,
        type: 'scenario',
        scenarioId: v.scenarioId._id,
        title: v.scenarioId.titleVi || v.scenarioId.title,
        subtitle: v.scenarioId.title,
        icon: v.scenarioId.icon || '💬',
        count: 0
      };
      existing.count += 1;
      collectionsMap.set(key, existing);
    }
    if (v.collectionName && v.collectionName.trim()) {
      const name = v.collectionName.trim();
      const key = `custom:${name}`;
      const existing = collectionsMap.get(key) || {
        id: key,
        type: 'custom',
        collectionName: name,
        title: name,
        subtitle: 'Bộ sưu tập cá nhân',
        icon: '🗂️',
        count: 0
      };
      existing.count += 1;
      collectionsMap.set(key, existing);
    }
  });

  return {
    vocabularies,
    stats,
    collections: Array.from(collectionsMap.values())
  };
};

export const createVocabularyService = async (userId, data) => {
  const { word, phonetic, partOfSpeech, meaning, exampleSentence, scenarioId, collectionName } = data;

  const cleanWord = word.trim();
  const existing = await Vocabulary.findOne({
    userId,
    word: new RegExp(`^${cleanWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
  });

  if (existing) {
    existing.meaning = meaning || existing.meaning;
    existing.phonetic = phonetic || existing.phonetic;
    if (partOfSpeech !== undefined) existing.partOfSpeech = partOfSpeech;
    existing.exampleSentence = exampleSentence || existing.exampleSentence;
    if (scenarioId) existing.scenarioId = scenarioId;
    if (collectionName !== undefined) existing.collectionName = collectionName;
    await existing.save();
    return { vocabulary: existing, isNewWord: false, xpAdded: 0 };
  }

  const newVocab = await Vocabulary.create({
    userId,
    word: cleanWord,
    phonetic: phonetic?.trim() || '',
    partOfSpeech: partOfSpeech?.trim() || '',
    meaning: meaning?.trim() || 'Từ vựng lưu từ ngữ cảnh hội thoại',
    exampleSentence: exampleSentence?.trim() || '',
    scenarioId: scenarioId || null,
    collectionName: collectionName?.trim() || '',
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

export const updateVocabularyStatusService = async (userId, vocabId, status) => {
  const vocab = await Vocabulary.findOne({ _id: vocabId, userId });
  if (!vocab) {
    throw new Error('Từ vựng không tồn tại hoặc bạn không có quyền cập nhật');
  }

  vocab.masteryStatus = status;
  vocab.reviewCount += 1;

  // Tính thời gian ôn tiếp theo theo Spaced Repetition (Anti-burnout)
  if (status === 'mastered') {
    vocab.nextReviewAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 ngày sau
  } else if (status === 'learning') {
    vocab.nextReviewAt = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000); // 2 ngày sau
  } else {
    vocab.nextReviewAt = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000); // 1 ngày sau
  }

  await vocab.save();

  // Thưởng +5 XP khi từ chuyển sang mastered lần đầu (theo PRD Mục 5.A)
  let xpAdded = 0;
  if (status === 'mastered') {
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

  return { vocabulary: vocab, xpAdded };
};

export const deleteVocabularyService = async (userId, vocabId) => {
  const result = await Vocabulary.findOneAndDelete({ _id: vocabId, userId });
  if (!result) {
    throw new Error('Từ vựng không tồn tại hoặc bạn không có quyền xóa');
  }
  return result;
};

export const getDailyReviewService = async (userId, limit = 10) => {
  const safeLimit = Math.min(20, Math.max(5, Number(limit) || 10));
  const dueVocabs = await Vocabulary.find({
    userId,
    $or: [
      { nextReviewAt: { $lte: new Date() } },
      { masteryStatus: { $in: ['new', 'learning'] } }
    ]
  })
    .populate('scenarioId', 'title titleVi icon')
    .sort({ masteryStatus: 1, nextReviewAt: 1 })
    .limit(safeLimit);

  return dueVocabs;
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
