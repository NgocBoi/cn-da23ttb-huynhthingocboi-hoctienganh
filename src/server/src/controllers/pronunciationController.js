import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { synthesizePhonemeAndWordMp3 } from '../services/azureSpeechService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CACHE_DIR = path.join(__dirname, '../../uploads/pronunciation-cache');

const PHONEME_AUDIO_CATALOG = {
  // 15 Nguyên âm
  v_aa: { ipa: 'ɑː', cue: 'ah', word: 'hot' },
  v_ae: { ipa: 'æ', cue: 'aa', word: 'cat' },
  v_ah: { ipa: 'ʌ', cue: 'uh', word: 'but' },
  v_eh: { ipa: 'ɛ', cue: 'eh', word: 'bed' },
  v_ei: { ipa: 'eɪ', cue: 'ay', word: 'say' },
  v_er: { ipa: 'ɝ', cue: 'er', word: 'bird' },
  v_ih: { ipa: 'ɪ', cue: 'ih', word: 'ship' },
  v_iy: { ipa: 'iː', cue: 'ee', word: 'sheep' },
  v_ax: { ipa: 'ə', cue: 'uh', word: 'about' },
  v_ow: { ipa: 'oʊ', cue: 'oh', word: 'boat' },
  v_uh: { ipa: 'ʊ', cue: 'oo', word: 'foot' },
  v_uw: { ipa: 'uː', cue: 'oo', word: 'food' },
  v_aw: { ipa: 'aʊ', cue: 'ow', word: 'cow' },
  v_ay: { ipa: 'aɪ', cue: 'eye', word: 'time' },
  v_oy: { ipa: 'ɔɪ', cue: 'oy', word: 'boy' },

  // 24 Phụ âm
  c_b: { ipa: 'bə', cue: 'buh', word: 'book' },
  c_ch: { ipa: 'tʃə', cue: 'chuh', word: 'chair' },
  c_d: { ipa: 'də', cue: 'duh', word: 'day' },
  c_f: { ipa: 'fə', cue: 'fuh', word: 'fish' },
  c_g: { ipa: 'ɡə', cue: 'guh', word: 'go' },
  c_h: { ipa: 'hə', cue: 'huh', word: 'home' },
  c_jh: { ipa: 'dʒə', cue: 'juh', word: 'job' },
  c_k: { ipa: 'kə', cue: 'kuh', word: 'key' },
  c_l: { ipa: 'lə', cue: 'luh', word: 'lion' },
  c_m: { ipa: 'mə', cue: 'muh', word: 'moon' },
  c_n: { ipa: 'nə', cue: 'nuh', word: 'nose' },
  c_ng: { ipa: 'əŋ', cue: 'ung', word: 'sing' },
  c_p: { ipa: 'pə', cue: 'puh', word: 'pig' },
  c_r: { ipa: 'ɹə', cue: 'ruh', word: 'red' },
  c_s: { ipa: 'sə', cue: 'suh', word: 'see' },
  c_zh: { ipa: 'ʒə', cue: 'zhuh', word: 'measure' },
  c_sh: { ipa: 'ʃə', cue: 'shuh', word: 'shoe' },
  c_t: { ipa: 'tə', cue: 'tuh', word: 'time' },
  c_dh: { ipa: 'ðə', cue: 'thuh', word: 'then' },
  c_th: { ipa: 'θə', cue: 'thuh', word: 'think' },
  c_v: { ipa: 'və', cue: 'vuh', word: 'very' },
  c_w: { ipa: 'wə', cue: 'wuh', word: 'water' },
  c_y: { ipa: 'jə', cue: 'yuh', word: 'you' },
  c_z: { ipa: 'zə', cue: 'zuh', word: 'zoo' }
};

export const getPhonemeAudio = async (req, res, next) => {
  try {
    const id = String(req.params.id || '').trim();
    const entry = PHONEME_AUDIO_CATALOG[id];
    if (!entry) {
      return res.status(404).json({
        success: false,
        message: 'Phoneme audio id not found'
      });
    }

    const cacheFilePath = path.join(CACHE_DIR, `${id}.mp3`);

    try {
      const stat = await fs.promises.stat(cacheFilePath);
      if (stat.isFile() && stat.size > 200) {
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Cache-Control', 'public, max-age=604800');
        return res.sendFile(cacheFilePath);
      }
    } catch {
      // Cache miss -> synthesize below
    }

    const audioBuffer = await synthesizePhonemeAndWordMp3(entry);
    if (!audioBuffer) {
      return res.status(503).json({
        success: false,
        message: 'Azure Speech TTS unavailable'
      });
    }

    await fs.promises.mkdir(CACHE_DIR, { recursive: true });
    await fs.promises.writeFile(cacheFilePath, audioBuffer);

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=604800');
    return res.send(audioBuffer);
  } catch (err) {
    return next(err);
  }
};
