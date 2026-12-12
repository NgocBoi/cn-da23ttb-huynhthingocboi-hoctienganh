import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_DIR = path.resolve(__dirname, '../data/vocab-datasets');

const OXFORD_3000_URLS = [
  'https://raw.githubusercontent.com/winterdl/oxford-5000-vocabulary-audio-definition/main/data/oxford_3000.json',
  'https://raw.githubusercontent.com/winterdl/oxford-5000-vocabulary-audio-definition/master/data/oxford_3000.json'
];

const OXFORD_5000_URLS = [
  'https://raw.githubusercontent.com/winterdl/oxford-5000-vocabulary-audio-definition/main/data/oxford_5000_exclusive.json',
  'https://raw.githubusercontent.com/winterdl/oxford-5000-vocabulary-audio-definition/master/data/oxford_5000_exclusive.json'
];

const NGSL_URLS = [
  'https://raw.githubusercontent.com/koba-ninkigumi/ngsl/master/NGSL-1.01.csv',
  'https://raw.githubusercontent.com/koba-ninkigumi/ngsl/main/NGSL-1.01.csv'
];

const ALLOWED_CEFR = new Set(['A1', 'A2', 'B1', 'B2', 'C1']);

async function fetchFirstOk(urls, label) {
  let lastErr = null;
  for (const url of urls) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (!res.ok) {
        lastErr = new Error(`${url} -> HTTP ${res.status}`);
        continue;
      }
      const text = await res.text();
      if (!text || text.trim().startsWith('<')) {
        lastErr = new Error(`${url} -> Unexpected HTML/empty response`);
        continue;
      }
      return { url, text };
    } catch (err) {
      lastErr = err;
    }
  }
  throw new Error(`Failed to fetch ${label}: ${lastErr?.message || 'unknown error'}`);
}

function normalizeOxfordPayload(rawText, defaultCefr = 'B2') {
  const parsed = JSON.parse(rawText);
  const rawList = Array.isArray(parsed) ? parsed : Object.values(parsed || {});
  const seen = new Map();

  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const word = String(item.word || '').trim();
    if (!word) continue;

    const lower = word.toLowerCase();
    const rawCefr = String(item.cefr || item.level || defaultCefr)
      .trim()
      .toUpperCase();
    const cefr = ALLOWED_CEFR.has(rawCefr) ? rawCefr : defaultCefr;
    const pos = String(item.type || item.pos || '').trim();
    const phonetic = String(item.phon_n_am || item.phon_br || item.phonetic || '').trim();
    const definition = String(item.definition || '').trim();
    const example = String(item.example || '').trim();

    if (!seen.has(lower)) {
      seen.set(lower, { word, cefr, pos, phonetic, definition, example });
    } else {
      const prev = seen.get(lower);
      if (pos && prev.pos && !prev.pos.split(', ').includes(pos)) {
        prev.pos = `${prev.pos}, ${pos}`;
      }
      if (!prev.phonetic && phonetic) prev.phonetic = phonetic;
      if (!prev.definition && definition) prev.definition = definition;
      if (!prev.example && example) prev.example = example;
    }
  }

  return Array.from(seen.values());
}

function parseNgslCsv(rawText) {
  const lines = rawText.split(/\r?\n/);
  const seen = new Set();
  const items = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // First column contains the NGSL lemma; guard against optional CSV quotes
    const firstComma = trimmed.indexOf(',');
    const firstCol = (firstComma >= 0 ? trimmed.slice(0, firstComma) : trimmed)
      .replace(/^"+|"+$/g, '')
      .trim();

    if (!firstCol) continue;
    const lower = firstCol.toLowerCase();
    if (lower === 'lemma' || lower === 'word' || lower === 'headword') continue;
    if (seen.has(lower)) continue;

    seen.add(lower);
    items.push({
      word: firstCol,
      rank: items.length + 1
    });
  }

  return items;
}

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  console.log('[Datasets] Fetching Oxford 3000...');
  const ox3kRes = await fetchFirstOk(OXFORD_3000_URLS, 'Oxford 3000');
  const ox3k = normalizeOxfordPayload(ox3kRes.text, 'A1');
  fs.writeFileSync(path.join(OUTPUT_DIR, 'oxford3000.json'), JSON.stringify(ox3k), 'utf8');
  console.log(`[Datasets] Saved oxford3000.json (${ox3k.length} unique words) from ${ox3kRes.url}`);

  console.log('[Datasets] Fetching Oxford 5000 (exclusive)...');
  const ox5kRes = await fetchFirstOk(OXFORD_5000_URLS, 'Oxford 5000');
  const ox5k = normalizeOxfordPayload(ox5kRes.text, 'B2');
  fs.writeFileSync(path.join(OUTPUT_DIR, 'oxford5000.json'), JSON.stringify(ox5k), 'utf8');
  console.log(`[Datasets] Saved oxford5000.json (${ox5k.length} unique words) from ${ox5kRes.url}`);

  console.log('[Datasets] Fetching NGSL...');
  const ngslRes = await fetchFirstOk(NGSL_URLS, 'NGSL');
  const ngsl = parseNgslCsv(ngslRes.text);
  fs.writeFileSync(path.join(OUTPUT_DIR, 'ngsl.json'), JSON.stringify(ngsl), 'utf8');
  console.log(`[Datasets] Saved ngsl.json (${ngsl.length} unique words) from ${ngslRes.url}`);
}

main().catch((err) => {
  console.error('[Datasets] Error:', err);
  process.exit(1);
});
