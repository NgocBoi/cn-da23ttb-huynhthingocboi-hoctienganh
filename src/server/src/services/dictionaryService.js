import DictionaryCache from '../models/DictionaryCache.js';
import MasterVocabulary from '../models/MasterVocabulary.js';
import { loadVocabDatasets } from './presetVocabService.js';

function findLocalDatasetFallback(cleanWord) {
  const { oxford3000, oxford5000 } = loadVocabDatasets();
  const match =
    oxford3000.find((x) => x.word.toLowerCase() === cleanWord) ||
    oxford5000.find((x) => x.word.toLowerCase() === cleanWord);
  if (!match) return null;
  return {
    phonetic: match.phonetic || '',
    partOfSpeech: match.pos || '',
    definitions: match.definition
      ? [
          {
            partOfSpeech: match.pos || '',
            definition: match.definition,
            example: match.example || ''
          }
        ]
      : []
  };
}

async function fetchFreeDictionary(cleanWord) {
  const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleanWord)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
  if (!res.ok) return null;
  const payload = await res.json();
  if (!Array.isArray(payload) || payload.length === 0) return null;

  let phonetic = '';
  let audioUrl = '';
  const definitions = [];
  let partOfSpeech = '';

  for (const entry of payload) {
    if (!phonetic && entry.phonetic) {
      phonetic = String(entry.phonetic).trim();
    }
    if (Array.isArray(entry.phonetics)) {
      for (const p of entry.phonetics) {
        if (!phonetic && p?.text) {
          phonetic = String(p.text).trim();
        }
        const candidateAudio = String(p?.audio || '').trim();
        if (candidateAudio) {
          if (!audioUrl || candidateAudio.includes('-us.mp3')) {
            audioUrl = candidateAudio;
          }
        }
      }
    }

    if (Array.isArray(entry.meanings)) {
      for (const m of entry.meanings) {
        const pos = String(m?.partOfSpeech || '').trim();
        if (!partOfSpeech && pos) partOfSpeech = pos;

        if (Array.isArray(m?.definitions)) {
          for (const d of m.definitions) {
            if (definitions.length >= 5) break;
            if (!d?.definition) continue;
            definitions.push({
              partOfSpeech: pos,
              definition: String(d.definition).trim(),
              example: d.example ? String(d.example).trim() : ''
            });
          }
        }
        if (definitions.length >= 5) break;
      }
    }
  }

  return { phonetic, audioUrl, partOfSpeech, definitions };
}

async function fetchTatoebaExamples(cleanWord) {
  const url = `https://tatoeba.org/eng/api_v0/search?from=eng&to=vie&query=${encodeURIComponent(
    cleanWord
  )}&orphans=no&unapproved=no&sort=relevance`;
  const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
  if (!res.ok) return [];
  const payload = await res.json();
  const results = Array.isArray(payload?.results) ? payload.results : [];

  const examples = [];
  const seenEn = new Set();

  for (const row of results) {
    const enText = String(row?.text || '').trim();
    if (!enText || enText.length > 180) continue;

    let viText = '';
    if (Array.isArray(row?.translations)) {
      for (const group of row.translations) {
        if (!Array.isArray(group)) continue;
        const vie = group.find((t) => t?.lang === 'vie' && t?.text);
        if (vie) {
          viText = String(vie.text).trim();
          break;
        }
      }
    }

    if (!viText) continue;
    const key = enText.toLowerCase();
    if (seenEn.has(key)) continue;
    seenEn.add(key);

    examples.push({ en: enText, vi: viText, source: 'Tatoeba' });
    if (examples.length >= 3) break;
  }

  return examples;
}

async function fetchVietnameseGloss(cleanWord) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    cleanWord
  )}&langpair=en|vi`;
  const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
  if (!res.ok) return '';
  const payload = await res.json();

  const candidates = [];
  if (payload?.responseData?.translatedText) {
    candidates.push(String(payload.responseData.translatedText).trim());
  }
  if (Array.isArray(payload?.matches)) {
    for (const m of payload.matches) {
      if (m?.translation) candidates.push(String(m.translation).trim());
    }
  }

  for (const cand of candidates) {
    if (!cand) continue;
    if (cand.toLowerCase() === cleanWord) continue;
    if (/mymemory|quota|invalid/i.test(cand)) continue;
    return cand;
  }
  return '';
}

async function syncLookupToMasterVocabulary(cleanWord, payload) {
  if (!cleanWord || !payload) return;
  try {
    const doc = await MasterVocabulary.findOne({ wordLower: cleanWord });
    if (!doc || doc.isCuratedByAdmin) return;

    let changed = false;
    if (!doc.phonetic && payload.phonetic) {
      doc.phonetic = payload.phonetic;
      changed = true;
    }
    if (!doc.audioUrl && payload.audioUrl) {
      doc.audioUrl = payload.audioUrl;
      changed = true;
    }
    if (!doc.partOfSpeech && payload.partOfSpeech) {
      doc.partOfSpeech = payload.partOfSpeech;
      changed = true;
    }
    if (!doc.meaningVi && payload.meaningVi) {
      doc.meaningVi = payload.meaningVi;
      changed = true;
    }
    if (!doc.definitionEn && payload.definitions?.[0]?.definition) {
      doc.definitionEn = payload.definitions[0].definition;
      changed = true;
    }
    if (!doc.exampleEn) {
      const exEn = payload.tatoebaExamples?.[0]?.en || payload.definitions?.[0]?.example || '';
      if (exEn) {
        doc.exampleEn = exEn;
        changed = true;
      }
    }
    if (!doc.exampleVi && payload.tatoebaExamples?.[0]?.vi) {
      doc.exampleVi = payload.tatoebaExamples[0].vi;
      changed = true;
    }

    if (changed) {
      const hasEnMeta = Boolean(doc.phonetic || doc.definitionEn);
      doc.metadataStatus = !hasEnMeta ? 'needs_en_meta' : doc.meaningVi ? 'complete' : 'needs_vi';
      await doc.save();
    }
  } catch (err) {
    console.warn('[MasterVocabulary] Lookup enrichment warning:', err.message);
  }
}

export const lookupWordService = async (rawWord) => {
  const cleanWord = String(rawWord || '').trim().toLowerCase();
  if (!cleanWord) {
    const err = new Error('Vui lòng nhập từ tiếng Anh cần tra');
    err.statusCode = 400;
    throw err;
  }

  const cachedDoc = await DictionaryCache.findOne({ word: cleanWord }).lean();
  if (
    cachedDoc &&
    (cachedDoc.phonetic || cachedDoc.definitions?.length > 0 || cachedDoc.tatoebaExamples?.length > 0)
  ) {
    return {
      word: cachedDoc.word,
      phonetic: cachedDoc.phonetic || '',
      audioUrl: cachedDoc.audioUrl || '',
      partOfSpeech: cachedDoc.partOfSpeech || '',
      meaningVi: cachedDoc.meaningVi || '',
      definitions: cachedDoc.definitions || [],
      tatoebaExamples: cachedDoc.tatoebaExamples || [],
      sources: cachedDoc.sources || [],
      cached: true
    };
  }

  const [dictSettled, tatoebaSettled, viSettled] = await Promise.allSettled([
    fetchFreeDictionary(cleanWord),
    fetchTatoebaExamples(cleanWord),
    fetchVietnameseGloss(cleanWord)
  ]);

  const dictData = dictSettled.status === 'fulfilled' ? dictSettled.value : null;
  const tatoebaExamples = tatoebaSettled.status === 'fulfilled' ? tatoebaSettled.value : [];
  const meaningVi = viSettled.status === 'fulfilled' ? viSettled.value : '';
  const localFallback = findLocalDatasetFallback(cleanWord);

  const phonetic = dictData?.phonetic || localFallback?.phonetic || '';
  const audioUrl = dictData?.audioUrl || '';
  const partOfSpeech = dictData?.partOfSpeech || localFallback?.partOfSpeech || '';
  const definitions =
    dictData?.definitions?.length > 0
      ? dictData.definitions
      : localFallback?.definitions || [];

  const sources = [];
  if (dictData && (dictData.phonetic || dictData.definitions?.length > 0 || dictData.audioUrl)) {
    sources.push('Free Dictionary API');
  }
  if (tatoebaExamples.length > 0) {
    sources.push('Tatoeba');
  }
  if (!dictData && localFallback) {
    sources.push('Oxford Dataset');
  }

  const result = {
    word: cleanWord,
    phonetic,
    audioUrl,
    partOfSpeech,
    meaningVi,
    definitions,
    tatoebaExamples,
    sources,
    cached: false
  };

    if (phonetic || audioUrl || meaningVi || definitions.length > 0 || tatoebaExamples.length > 0) {
    try {
      await DictionaryCache.findOneAndUpdate(
        { word: cleanWord },
        {
          $set: {
            word: cleanWord,
            phonetic,
            audioUrl,
            partOfSpeech,
            meaningVi,
            definitions,
            tatoebaExamples,
            sources,
            fetchedAt: new Date()
          }
        },
        { upsert: true, new: true }
      );
    } catch (err) {
      console.warn('[DictionaryCache] Could not persist cache:', err.message);
    }
    await syncLookupToMasterVocabulary(cleanWord, result);
  }

  return result;
};
