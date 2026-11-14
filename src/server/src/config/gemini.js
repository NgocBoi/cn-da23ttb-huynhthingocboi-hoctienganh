import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI = null;
let cachedApiKey = null;
let workingModelName = null;

const CANDIDATE_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-flash-latest'
];

export const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.warn('[Gemini] Warning: GEMINI_API_KEY is not configured in .env');
    return null;
  }
  if (!genAI || cachedApiKey !== apiKey) {
    genAI = new GoogleGenerativeAI(apiKey);
    cachedApiKey = apiKey;
  }
  return genAI;
};

export const getGeminiModel = (
  preferredModel = process.env.GEMINI_MODEL?.trim(),
  jsonMode = true
) => {
  const client = getGeminiClient();
  if (!client) return null;

  const generationConfig = jsonMode ? { responseMimeType: 'application/json' } : {};

  // Trả về wrapper tự động thử model dự phòng nếu gặp lỗi 404 NotFound
  return {
    generateContent: async (prompt) => {
      const modelsToTry = [
        ...(preferredModel ? [preferredModel] : []),
        ...(workingModelName ? [workingModelName] : []),
        ...CANDIDATE_MODELS
      ].filter((m, idx, arr) => m && arr.indexOf(m) === idx);

      let lastError = null;
      for (const modelName of modelsToTry) {
        try {
          const model = client.getGenerativeModel({
            model: modelName,
            generationConfig
          });
          const result = await model.generateContent(prompt);
          workingModelName = modelName;
          return result;
        } catch (err) {
          lastError = err;
          const is404 =
            err?.status === 404 ||
            String(err?.message || '').includes('404') ||
            String(err?.message || '').includes('not found') ||
            String(err?.message || '').includes('NotFound');

          if (is404) {
            console.warn(`[Gemini] Model "${modelName}" trả về 404 NotFound, thử model tiếp theo...`);
            continue;
          }
          throw err;
        }
      }
      throw lastError;
    }
  };
};
