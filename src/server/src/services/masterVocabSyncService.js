import MasterVocabulary, { VALID_TOPICS } from '../models/MasterVocabulary.js';
import DictionaryCache from '../models/DictionaryCache.js';
import Scenario from '../models/Scenario.js';
import { loadVocabDatasets } from './presetVocabService.js';
import { classifyMasterWord } from '../data/vocabTaxonomyRules.js';

const CEFR_RANK = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };

const pickLowerCefr = (current, incoming) => {
  const c = String(current || '').toUpperCase();
  const n = String(incoming || '').toUpperCase();
  if (!CEFR_RANK[n]) return CEFR_RANK[c] ? c : '';
  if (!CEFR_RANK[c]) return n;
  return CEFR_RANK[n] < CEFR_RANK[c] ? n : c;
};

const resolveMetadataStatus = ({ meaningVi, phonetic, definitionEn }) => {
  const hasEnMeta = Boolean(String(phonetic || '').trim() || String(definitionEn || '').trim());
  const hasVi = Boolean(String(meaningVi || '').trim());
  if (!hasEnMeta) return 'needs_en_meta';
  if (!hasVi) return 'needs_vi';
  return 'complete';
};

/**
 * Hợp nhất 3 bộ dữ liệu gốc (Oxford 3000, Oxford 5000, NGSL) cùng DictionaryCache & 32 Scenarios
 * vào collection MasterVocabulary trong MongoDB (giữ nguyên hoàn toàn các file JSON gốc).
 */
export const syncMasterVocabularies = async () => {
  const { oxford3000 = [], oxford5000 = [], ngsl = [] } = loadVocabDatasets();

  const mergedMap = new Map();

  const ensureEntry = (rawWord) => {
    const cleanWord = String(rawWord || '').trim();
    const wordLower = cleanWord.toLowerCase();
    if (!wordLower) return null;

    if (!mergedMap.has(wordLower)) {
      mergedMap.set(wordLower, {
        word: cleanWord,
        wordLower,
        sources: new Set(),
        cefrLevel: '',
        ngslRank: null,
        partOfSpeech: '',
        phonetic: '',
        definitionEn: '',
        meaningVi: '',
        exampleEn: '',
        exampleVi: '',
        audioUrl: '',
        seedTopics: new Set(),
        seedScenarioSlugs: new Set(),
        coreScenarioSlugs: new Set()
      });
    }
    return mergedMap.get(wordLower);
  };

  // 1. Nạp Oxford 3000 (ưu tiên metadata nền tảng)
  for (const item of oxford3000) {
    const entry = ensureEntry(item.word);
    if (!entry) continue;
    entry.sources.add('oxford3000');
    entry.cefrLevel = pickLowerCefr(entry.cefrLevel, item.cefr);
    if (!entry.partOfSpeech && item.pos) entry.partOfSpeech = String(item.pos).trim();
    if (!entry.phonetic && item.phonetic) entry.phonetic = String(item.phonetic).trim();
    if (!entry.definitionEn && item.definition) entry.definitionEn = String(item.definition).trim();
    if (!entry.exampleEn && item.example) entry.exampleEn = String(item.example).trim();
  }

  // 2. Hợp nhất Oxford 5000 (loại trùng lặp theo wordLower)
  for (const item of oxford5000) {
    const entry = ensureEntry(item.word);
    if (!entry) continue;
    entry.sources.add('oxford5000');
    entry.cefrLevel = pickLowerCefr(entry.cefrLevel, item.cefr);
    if (!entry.partOfSpeech && item.pos) entry.partOfSpeech = String(item.pos).trim();
    if (!entry.phonetic && item.phonetic) entry.phonetic = String(item.phonetic).trim();
    if (!entry.definitionEn && item.definition) entry.definitionEn = String(item.definition).trim();
    if (!entry.exampleEn && item.example) entry.exampleEn = String(item.example).trim();
  }

  // 3. Hợp nhất NGSL (2.800 từ tần suất giao tiếp cao)
  for (const item of ngsl) {
    const entry = ensureEntry(item.word);
    if (!entry) continue;
    entry.sources.add('ngsl');
    if (typeof item.rank === 'number' && (!entry.ngslRank || item.rank < entry.ngslRank)) {
      entry.ngslRank = item.rank;
    }
  }

  // 4. Bổ sung metadata từ DictionaryCache & Scenario đã lưu trong MongoDB
  const [cachedDocs, scenarios, curatedDocs] = await Promise.all([
    DictionaryCache.find({}).lean(),
    Scenario.find({
      isCustom: { $ne: true },
      slug: { $ne: 'vocab-speaking-practice' }
    })
      .select('slug category cefrLevel sampleVocabularies')
      .lean(),
    MasterVocabulary.find({ isCuratedByAdmin: true }).select('wordLower').lean()
  ]);

  const curatedSet = new Set(curatedDocs.map((d) => String(d.wordLower || '').toLowerCase()));

  for (const c of cachedDocs) {
    const wordLower = String(c.word || '').trim().toLowerCase();
    const entry = mergedMap.get(wordLower);
    if (!entry) continue;

    if (!entry.phonetic && c.phonetic) entry.phonetic = String(c.phonetic).trim();
    if (!entry.partOfSpeech && c.partOfSpeech) entry.partOfSpeech = String(c.partOfSpeech).trim();
    if (!entry.audioUrl && c.audioUrl) entry.audioUrl = String(c.audioUrl).trim();
    if (!entry.meaningVi && c.meaningVi) entry.meaningVi = String(c.meaningVi).trim();
    if (!entry.definitionEn && c.definitions?.[0]?.definition) {
      entry.definitionEn = String(c.definitions[0].definition).trim();
    }
    if (!entry.exampleEn) {
      entry.exampleEn = String(
        c.tatoebaExamples?.[0]?.en || c.definitions?.[0]?.example || ''
      ).trim();
    }
    if (!entry.exampleVi && c.tatoebaExamples?.[0]?.vi) {
      entry.exampleVi = String(c.tatoebaExamples[0].vi).trim();
    }
  }

  // 5. Liên kết từ khóa cốt lõi từ 32 tình huống vào MasterVocabulary
  for (const sc of scenarios) {
    const slug = String(sc.slug || '').trim();
    const category = VALID_TOPICS.includes(sc.category) ? sc.category : '';
    const sampleList = Array.isArray(sc.sampleVocabularies) ? sc.sampleVocabularies : [];

    for (const sv of sampleList) {
      const rawWord = String(sv.wordOrPhrase || sv.word || '').trim();
      if (!rawWord) continue;
      const entry = ensureEntry(rawWord);
      if (!entry) continue;

      entry.sources.add('scenario');
      if (category) entry.seedTopics.add(category);
      if (slug) {
        entry.seedScenarioSlugs.add(slug);
        entry.coreScenarioSlugs.add(slug);
      }

      if (sv.cefrLevel || sc.cefrLevel) {
        entry.cefrLevel = pickLowerCefr(entry.cefrLevel, sv.cefrLevel || sc.cefrLevel);
      }
      if (!entry.phonetic && sv.phonetic) entry.phonetic = String(sv.phonetic).trim();
      if (!entry.partOfSpeech && sv.partOfSpeech) entry.partOfSpeech = String(sv.partOfSpeech).trim();
      if (sv.meaning && (!entry.meaningVi || sv.meaning.length > 0)) {
        // Ưu tiên nghĩa tiếng Việt đã biên soạn chuẩn cho ngữ cảnh tình huống nếu chưa có
        if (!entry.meaningVi) entry.meaningVi = String(sv.meaning).trim();
      }
      if (sv.exampleSentence && !entry.exampleEn) {
        entry.exampleEn = String(sv.exampleSentence).trim();
      }
      if (sv.exampleTranslation && !entry.exampleVi) {
        entry.exampleVi = String(sv.exampleTranslation).trim();
      }
    }
  }

  // 6. Phân loại vào 7 chủ đề (+ General) & 32 tình huống, sau đó bulkWrite lên MongoDB
  const ops = [];
  let completeCount = 0;
  let needsViCount = 0;
  let needsEnMetaCount = 0;
  let skippedCurated = 0;

  for (const entry of mergedMap.values()) {
    if (curatedSet.has(entry.wordLower)) {
      skippedCurated += 1;
      continue;
    }

    const { topics, scenarioSlugs } = classifyMasterWord({
      wordLower: entry.wordLower,
      definitionEn: entry.definitionEn,
      seedTopics: Array.from(entry.seedTopics),
      seedScenarioSlugs: Array.from(entry.seedScenarioSlugs)
    });

    const metadataStatus = resolveMetadataStatus({
      meaningVi: entry.meaningVi,
      phonetic: entry.phonetic,
      definitionEn: entry.definitionEn
    });

    if (metadataStatus === 'complete') completeCount += 1;
    else if (metadataStatus === 'needs_vi') needsViCount += 1;
    else needsEnMetaCount += 1;

    ops.push({
      updateOne: {
        filter: { wordLower: entry.wordLower },
        update: {
          $set: {
            word: entry.word,
            wordLower: entry.wordLower,
            sources: Array.from(entry.sources),
            cefrLevel: entry.cefrLevel,
            ngslRank: entry.ngslRank,
            partOfSpeech: entry.partOfSpeech,
            phonetic: entry.phonetic,
            definitionEn: entry.definitionEn,
            meaningVi: entry.meaningVi,
            exampleEn: entry.exampleEn,
            exampleVi: entry.exampleVi,
            audioUrl: entry.audioUrl,
            topics,
            scenarioSlugs,
            coreScenarioSlugs: Array.from(entry.coreScenarioSlugs),
            metadataStatus,
            status: 'published'
          },
          $setOnInsert: {
            isCuratedByAdmin: false
          }
        },
        upsert: true
      }
    });
  }

  const BATCH_SIZE = 500;
  for (let i = 0; i < ops.length; i += BATCH_SIZE) {
    const batch = ops.slice(i, i + BATCH_SIZE);
    await MasterVocabulary.bulkWrite(batch, { ordered: false });
  }

  return {
    totalUnique: mergedMap.size,
    upsertedOrUpdated: ops.length,
    skippedCurated,
    completeCount,
    needsViCount,
    needsEnMetaCount
  };
};
