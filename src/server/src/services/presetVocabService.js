import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Vocabulary from '../models/Vocabulary.js';
import DictionaryCache from '../models/DictionaryCache.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATASETS_DIR = path.resolve(__dirname, '../data/vocab-datasets');

let cachedDatasets = null;

function readJsonDataset(fileName) {
  const fullPath = path.join(DATASETS_DIR, fileName);
  if (!fs.existsSync(fullPath)) {
    return [];
  }
  const raw = fs.readFileSync(fullPath, 'utf8');
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

export function loadVocabDatasets() {
  if (cachedDatasets) return cachedDatasets;
  cachedDatasets = {
    oxford3000: readJsonDataset('oxford3000.json'),
    oxford5000: readJsonDataset('oxford5000.json'),
    ngsl: readJsonDataset('ngsl.json')
  };
  return cachedDatasets;
}

const PRESET_CATALOG = [
  {
    slug: 'oxford-3000-a1',
    source: 'oxford3000',
    sourceBadge: 'Oxford 3000',
    cefrLevel: 'A1',
    titleVi: 'Oxford 3000 — Trình độ A1',
    titleEn: 'Oxford 3000 — Level A1',
    descriptionVi: 'Từ vựng nền tảng thiết yếu nhất cho người mới bắt đầu giao tiếp.',
    descriptionEn: 'Essential foundational words for everyday beginner communication.',
    filter: (item) => item.cefr === 'A1'
  },
  {
    slug: 'oxford-3000-a2',
    source: 'oxford3000',
    sourceBadge: 'Oxford 3000',
    cefrLevel: 'A2',
    titleVi: 'Oxford 3000 — Trình độ A2',
    titleEn: 'Oxford 3000 — Level A2',
    descriptionVi: 'Từ vựng giao tiếp quen thuộc về đời sống, mua sắm, công việc hàng ngày.',
    descriptionEn: 'Familiar vocabulary for daily routines, shopping, and simple conversations.',
    filter: (item) => item.cefr === 'A2'
  },
  {
    slug: 'oxford-3000-b1',
    source: 'oxford3000',
    sourceBadge: 'Oxford 3000',
    cefrLevel: 'B1',
    titleVi: 'Oxford 3000 — Trình độ B1',
    titleEn: 'Oxford 3000 — Level B1',
    descriptionVi: 'Từ vựng trung cấp giúp diễn đạt ý kiến, trải nghiệm và tình huống công việc.',
    descriptionEn: 'Intermediate words for opinions, travel, work, and detailed discussions.',
    filter: (item) => item.cefr === 'B1'
  },
  {
    slug: 'oxford-3000-b2',
    source: 'oxford3000',
    sourceBadge: 'Oxford 3000',
    cefrLevel: 'B2',
    titleVi: 'Oxford 3000 — Trình độ B2',
    titleEn: 'Oxford 3000 — Level B2',
    descriptionVi: 'Nhóm từ vựng cốt lõi nâng cao hoàn thiện bộ Oxford 3000.',
    descriptionEn: 'Upper-intermediate core words completing the Oxford 3000 list.',
    filter: (item) => item.cefr === 'B2'
  },
  {
    slug: 'oxford-5000-b2',
    source: 'oxford5000',
    sourceBadge: 'Oxford 5000',
    cefrLevel: 'B2',
    titleVi: 'Oxford 5000 — Mở rộng B2',
    titleEn: 'Oxford 5000 — Extended B2',
    descriptionVi: 'Từ vựng mở rộng giúp diễn đạt tự nhiên, chuyên sâu hơn trong thảo luận.',
    descriptionEn: 'Extended B2 vocabulary for nuanced expression and professional topics.',
    filter: (item) => item.cefr === 'B2'
  },
  {
    slug: 'oxford-5000-c1',
    source: 'oxford5000',
    sourceBadge: 'Oxford 5000',
    cefrLevel: 'C1',
    titleVi: 'Oxford 5000 — Nâng cao C1',
    titleEn: 'Oxford 5000 — Advanced C1',
    descriptionVi: 'Từ vựng học thuật và chuyên môn cao cấp cho trình độ thành thạo C1.',
    descriptionEn: 'Advanced academic and professional words for C1 fluency.',
    filter: (item) => item.cefr === 'C1'
  },
  {
    slug: 'ngsl-band-1',
    source: 'ngsl',
    sourceBadge: 'NGSL',
    cefrLevel: 'Band 1',
    titleVi: 'NGSL — 700 từ phổ biến nhất',
    titleEn: 'NGSL — Top 1–700 Words',
    descriptionVi: '700 từ có tần suất xuất hiện cao nhất trong hội thoại tiếng Anh hàng ngày.',
    descriptionEn: 'Top 700 highest-frequency words in everyday spoken and written English.',
    filter: (item) => item.rank >= 1 && item.rank <= 700
  },
  {
    slug: 'ngsl-band-2',
    source: 'ngsl',
    sourceBadge: 'NGSL',
    cefrLevel: 'Band 2',
    titleVi: 'NGSL — Nhóm tần suất 701–1400',
    titleEn: 'NGSL — Frequency 701–1400',
    descriptionVi: 'Mở rộng vốn từ giao tiếp thiết yếu phủ phần lớn nội dung đời sống.',
    descriptionEn: 'High-utility everyday words expanding core conversational coverage.',
    filter: (item) => item.rank >= 701 && item.rank <= 1400
  },
  {
    slug: 'ngsl-band-3',
    source: 'ngsl',
    sourceBadge: 'NGSL',
    cefrLevel: 'Band 3',
    titleVi: 'NGSL — Nhóm tần suất 1401–2100',
    titleEn: 'NGSL — Frequency 1401–2100',
    descriptionVi: 'Từ vựng thông dụng trong tin tức, công việc và giao tiếp xã hội.',
    descriptionEn: 'Commonly used vocabulary across news, work, and social contexts.',
    filter: (item) => item.rank >= 1401 && item.rank <= 2100
  },
  {
    slug: 'ngsl-band-4',
    source: 'ngsl',
    sourceBadge: 'NGSL',
    cefrLevel: 'Band 4',
    titleVi: 'NGSL — Nhóm tần suất 2101–2800',
    titleEn: 'NGSL — Frequency 2101–2800',
    descriptionVi: 'Hoàn thiện 2.800 từ cốt lõi của bộ New General Service List.',
    descriptionEn: 'Completes the 2,800-word New General Service List core vocabulary.',
    filter: (item) => item.rank >= 2101
  }
];

function getPresetWordsRaw(presetDef) {
  const datasets = loadVocabDatasets();
  const list = datasets[presetDef.source] || [];
  return list.filter(presetDef.filter);
}

export const listPresetSetsService = async (userId) => {
  const userWords = await Vocabulary.find({ userId }).select('word masteryStatus').lean();
  const savedSet = new Set(
    userWords.map((v) => String(v.word || '').trim().toLowerCase()).filter(Boolean)
  );

  return PRESET_CATALOG.map((preset) => {
    const words = getPresetWordsRaw(preset);
    let savedCount = 0;
    for (const item of words) {
      if (savedSet.has(item.word.toLowerCase())) {
        savedCount += 1;
      }
    }

    return {
      slug: preset.slug,
      source: preset.source,
      sourceBadge: preset.sourceBadge,
      cefrLevel: preset.cefrLevel,
      titleVi: preset.titleVi,
      titleEn: preset.titleEn,
      descriptionVi: preset.descriptionVi,
      descriptionEn: preset.descriptionEn,
      wordCount: words.length,
      savedCount,
      previewWords: words.slice(0, 6).map((w) => w.word)
    };
  });
};

export const getPresetSetDetailService = async (
  userId,
  slug,
  { page = 1, limit = 30, search = '', letter = '' } = {}
) => {
  const presetDef = PRESET_CATALOG.find((p) => p.slug === slug);
  if (!presetDef) {
    const err = new Error('Không tìm thấy bộ từ có sẵn yêu cầu');
    err.statusCode = 404;
    throw err;
  }

  let filtered = getPresetWordsRaw(presetDef);

  const cleanLetter = String(letter || '').trim().toLowerCase();
  if (cleanLetter && /^[a-z]$/.test(cleanLetter)) {
    filtered = filtered.filter((item) => item.word.toLowerCase().startsWith(cleanLetter));
  }

  const cleanSearch = String(search || '').trim().toLowerCase();
  if (cleanSearch) {
    filtered = filtered.filter(
      (item) =>
        item.word.toLowerCase().includes(cleanSearch) ||
        (item.pos && item.pos.toLowerCase().includes(cleanSearch)) ||
        (item.definition && item.definition.toLowerCase().includes(cleanSearch))
    );
  }

  const safeLimit = Math.min(100, Math.max(10, Number(limit) || 30));
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(totalPages, Math.max(1, Number(page) || 1));
  const startIdx = (safePage - 1) * safeLimit;
  const pageItems = filtered.slice(startIdx, startIdx + safeLimit);

  const lowerWords = pageItems.map((i) => i.word.toLowerCase());
  const wordRegexes = lowerWords.map(
    (w) => new RegExp(`^${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
  );

  const [savedDocs, cachedDocs, allUserWords] = await Promise.all([
    wordRegexes.length > 0
      ? Vocabulary.find({ userId, word: { $in: wordRegexes } }).lean()
      : Promise.resolve([]),
    lowerWords.length > 0
      ? DictionaryCache.find({ word: { $in: lowerWords } }).lean()
      : Promise.resolve([]),
    Vocabulary.find({ userId }).select('word').lean()
  ]);

  const savedByLower = new Map();
  savedDocs.forEach((doc) => {
    savedByLower.set(String(doc.word || '').trim().toLowerCase(), doc);
  });

  const cacheByLower = new Map();
  cachedDocs.forEach((doc) => {
    cacheByLower.set(String(doc.word || '').trim().toLowerCase(), doc);
  });

  const fullWordsInPreset = getPresetWordsRaw(presetDef);
  const allSavedSet = new Set(
    allUserWords.map((v) => String(v.word || '').trim().toLowerCase()).filter(Boolean)
  );
  let totalSavedInSet = 0;
  for (const w of fullWordsInPreset) {
    if (allSavedSet.has(w.word.toLowerCase())) totalSavedInSet += 1;
  }

  const words = pageItems.map((item) => {
    const lower = item.word.toLowerCase();
    const savedDoc = savedByLower.get(lower) || null;
    const cached = cacheByLower.get(lower) || null;

    return {
      word: item.word,
      cefr: item.cefr || presetDef.cefrLevel,
      rank: item.rank || null,
      pos: cached?.partOfSpeech || item.pos || '',
      phonetic: savedDoc?.phonetic || cached?.phonetic || item.phonetic || '',
      audioUrl: savedDoc?.audioUrl || cached?.audioUrl || '',
      meaningVi: savedDoc?.meaning || cached?.meaningVi || '',
      definition: item.definition || cached?.definitions?.[0]?.definition || '',
      example: savedDoc?.exampleSentence || item.example || cached?.tatoebaExamples?.[0]?.en || cached?.definitions?.[0]?.example || '',
      exampleTranslation: savedDoc?.exampleTranslation || cached?.tatoebaExamples?.[0]?.vi || '',
      tatoebaExamples: cached?.tatoebaExamples || [],
      definitions: cached?.definitions || [],
      savedDoc
    };
  });

  return {
    set: {
      slug: presetDef.slug,
      source: presetDef.source,
      sourceBadge: presetDef.sourceBadge,
      cefrLevel: presetDef.cefrLevel,
      titleVi: presetDef.titleVi,
      titleEn: presetDef.titleEn,
      descriptionVi: presetDef.descriptionVi,
      descriptionEn: presetDef.descriptionEn,
      wordCount: fullWordsInPreset.length,
      savedCount: totalSavedInSet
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
