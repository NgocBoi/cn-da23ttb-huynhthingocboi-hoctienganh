import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_ENV_PATH = path.join(__dirname, '../../.env');

const ensureAzureEnvLoaded = () => {
  const key = String(process.env.AZURE_SPEECH_KEY || '').trim();
  const region = String(process.env.AZURE_SPEECH_REGION || '').trim();
  if (!key || !region || key === 'your_azure_speech_key_here' || key.startsWith('<')) {
    dotenv.config({ path: SERVER_ENV_PATH, override: true });
  }
};

const roundScore = (val) => {
  if (typeof val !== 'number' || Number.isNaN(val)) return null;
  return Math.max(0, Math.min(100, Math.round(val)));
};

export const isAzureSpeechConfigured = () => {
  ensureAzureEnvLoaded();
  const key = String(process.env.AZURE_SPEECH_KEY || '').trim();
  const region = String(process.env.AZURE_SPEECH_REGION || '').trim();
  return Boolean(
    key &&
      region &&
      key !== 'your_azure_speech_key_here' &&
      !key.startsWith('<')
  );
};

/**
 * Chấm điểm phát âm qua Azure Speech REST API (có referenceText sẽ đối chiếu đúng từng từ học viên đã nói)
 * @param {Object} params
 * @param {string} params.audioFilePath - Đường dẫn file .wav PCM 16kHz mono trên server
 * @param {string} [params.referenceText=''] - Văn bản câu nói gốc cần chấm phát âm
 * @param {string} [params.language='en-US']
 * @returns {Promise<Object|null>}
 */
export const assessPronunciationFromFile = async ({
  audioFilePath,
  referenceText = '',
  language = 'en-US'
} = {}) => {
  if (!isAzureSpeechConfigured()) return null;
  if (!audioFilePath || !String(audioFilePath).toLowerCase().endsWith('.wav')) {
    return null;
  }

  let audioBuffer;
  try {
    audioBuffer = await fs.promises.readFile(audioFilePath);
  } catch (err) {
    console.warn('[azureSpeechService] Không đọc được file ghi âm:', err.message);
    return null;
  }

  if (!audioBuffer || audioBuffer.length < 100) {
    return null;
  }

  const key = String(process.env.AZURE_SPEECH_KEY).trim();
  const region = String(process.env.AZURE_SPEECH_REGION).trim();
  const endpoint = `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=${encodeURIComponent(
    language
  )}&format=detailed`;

  const cleanedRef = String(referenceText || '').trim();
  const assessmentConfig = {
    ReferenceText: cleanedRef,
    GradingSystem: 'HundredMark',
    Granularity: 'Word',
    Dimension: 'Comprehensive',
    EnableMiscue: Boolean(cleanedRef),
    EnableProsodyAssessment: true
  };

  const assessmentHeader = Buffer.from(JSON.stringify(assessmentConfig), 'utf8').toString('base64');

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        Accept: 'application/json',
        'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000',
        'Pronunciation-Assessment': assessmentHeader
      },
      body: audioBuffer,
      signal: controller.signal
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      console.warn(
        `[azureSpeechService] Azure API trả lỗi HTTP ${response.status}:`,
        errBody.slice(0, 200)
      );
      return null;
    }

    const data = await response.json();
    if (!data || data.RecognitionStatus !== 'Success' || !Array.isArray(data.NBest) || data.NBest.length === 0) {
      return null;
    }

    const top = data.NBest[0];
    const pa = top.PronunciationAssessment || top || {};

    const words = Array.isArray(top.Words)
      ? top.Words.map((w) => {
          const wPa = w.PronunciationAssessment || w || {};
          return {
            word: String(w.Word || '').trim(),
            accuracyScore: roundScore(wPa.AccuracyScore),
            errorType: wPa.ErrorType || 'None'
          };
        }).filter((w) => w.word)
      : [];

    const accuracyScore = roundScore(pa.AccuracyScore);
    const fluencyScore = roundScore(pa.FluencyScore);
    const prosodyScore = roundScore(pa.ProsodyScore);
    const pronScore =
      roundScore(pa.PronScore) ??
      roundScore(
        [accuracyScore, fluencyScore, prosodyScore].filter((n) => n !== null).reduce((a, b) => a + b, 0) /
          Math.max(1, [accuracyScore, fluencyScore, prosodyScore].filter((n) => n !== null).length)
      );

    return {
      provider: 'azure',
      recognizedText: top.Display || data.DisplayText || top.Lexical || '',
      pronScore,
      accuracyScore,
      fluencyScore,
      prosodyScore,
      completenessScore: roundScore(pa.CompletenessScore),
      words
    };
  } catch (err) {
    console.warn('[azureSpeechService] Không thể chấm điểm phát âm Azure:', err.message);
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
};

const avgRounded = (nums = []) => {
  const valid = nums.filter((n) => typeof n === 'number' && !Number.isNaN(n));
  if (valid.length === 0) return null;
  return Math.round(valid.reduce((sum, n) => sum + n, 0) / valid.length);
};

/**
 * Tổng hợp điểm phát âm toàn phiên hội thoại từ speechMetadata của các lượt nói
 * @param {Array} messages
 * @returns {Object|null}
 */
export const aggregateSessionPronunciation = (messages = []) => {
  if (!Array.isArray(messages) || messages.length === 0) return null;

  const userMessages = messages.filter((m) => m && m.sender === 'user');
  const totalVoiceTurns = userMessages.filter((m) => m.inputMode === 'voice').length;
  const assessedMsgs = userMessages.filter((m) => m.speechMetadata?.pronunciationAssessment);

  if (assessedMsgs.length === 0) return null;

  const turnAssessments = [];
  const weakWordMap = new Map();

  assessedMsgs.forEach((m) => {
    const pa = m.speechMetadata.pronunciationAssessment;
    const words = Array.isArray(pa.words) ? pa.words : [];

    turnAssessments.push({
      messageId: m.id,
      sentence: m.content,
      audioUrl: m.audioUrl || null,
      pronScore: pa.pronScore ?? null,
      accuracyScore: pa.accuracyScore ?? null,
      fluencyScore: pa.fluencyScore ?? null,
      prosodyScore: pa.prosodyScore ?? null,
      words
    });

    words.forEach((w) => {
      const cleanWord = String(w.word || '').trim();
      const score = w.accuracyScore;
      const errorType = w.errorType || 'None';
      const isWeak =
        errorType === 'Mispronunciation' || (typeof score === 'number' && score < 75);

      if (!cleanWord || !isWeak) return;

      const key = cleanWord.toLowerCase();
      const existing = weakWordMap.get(key);
      const effectiveScore = typeof score === 'number' ? score : 0;

      if (!existing || effectiveScore < existing.accuracyScore) {
        weakWordMap.set(key, {
          word: cleanWord,
          accuracyScore: effectiveScore,
          errorType,
          sentence: m.content
        });
      }
    });
  });

  const mispronouncedWords = Array.from(weakWordMap.values())
    .sort((a, b) => a.accuracyScore - b.accuracyScore)
    .slice(0, 10);

  return {
    provider: 'azure',
    assessedTurnsCount: assessedMsgs.length,
    totalVoiceTurns,
    overallScore: avgRounded(turnAssessments.map((t) => t.pronScore)),
    accuracyScore: avgRounded(turnAssessments.map((t) => t.accuracyScore)),
    fluencyScore: avgRounded(turnAssessments.map((t) => t.fluencyScore)),
    prosodyScore: avgRounded(turnAssessments.map((t) => t.prosodyScore)),
    mispronouncedWords,
    turnAssessments
  };
};

const escapeXml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/**
 * Tổng hợp âm thanh MP3 qua Azure Neural TTS SSML: đọc âm phiên âm IPA trước, nghỉ ngắn, rồi đọc từ mẫu
 */
export const synthesizePhonemeAndWordMp3 = async ({
  ipa,
  cue,
  word,
  voice = 'en-US-JennyNeural'
} = {}) => {
  if (!isAzureSpeechConfigured() || !ipa || !word) return null;

  const key = String(process.env.AZURE_SPEECH_KEY).trim();
  const region = String(process.env.AZURE_SPEECH_REGION).trim();
  const endpoint = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`;

  const ssml = `<speak version="1.0" xml:lang="en-US">
  <voice xml:lang="en-US" name="${escapeXml(voice)}">
    <prosody rate="-8%">
      <phoneme alphabet="ipa" ph="${escapeXml(ipa)}">${escapeXml(cue || word)}</phoneme>
      <break time="380ms"/>
      ${escapeXml(word)}
    </prosody>
  </voice>
</speak>`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'HNB-SpeakingAI'
      },
      body: ssml,
      signal: controller.signal
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      console.warn(
        `[azureSpeechService] Azure TTS trả lỗi HTTP ${response.status}:`,
        errBody.slice(0, 200)
      );
      return null;
    }

    const arrayBuf = await response.arrayBuffer();
    const audioBuffer = Buffer.from(arrayBuf);
    return audioBuffer.length > 0 ? audioBuffer : null;
  } catch (err) {
    console.warn('[azureSpeechService] Không thể tổng hợp phát âm Azure TTS:', err.message);
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
};
