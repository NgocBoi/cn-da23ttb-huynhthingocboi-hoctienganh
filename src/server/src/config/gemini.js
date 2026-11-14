import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI = null;
let cachedApiKey = null;
let workingModelName = null;

const CANDIDATE_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3.5-flash',
  'gemini-3.8-flash',
  'gemini-flash-latest'
];

// Thời gian chờ tối đa cho 1 lần gọi model (ms) và tổng ngân sách thời gian cho cả chuỗi dự phòng
const PER_MODEL_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS) || 15000;
const TOTAL_BUDGET_MS = Number(process.env.GEMINI_TOTAL_BUDGET_MS) || 25000;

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

const isRetryableError = (err) => {
  const msg = String(err?.message || '');
  const status = err?.status;
  return (
    status === 404 ||
    status === 429 ||
    status === 500 ||
    status === 503 ||
    err?.name === 'AbortError' ||
    /404|not found|NotFound|429|quota|503|overloaded|UNAVAILABLE|aborted|timeout/i.test(msg)
  );
};

export const getGeminiModel = (
  preferredModel = process.env.GEMINI_MODEL?.trim(),
  jsonMode = true
) => {
  const client = getGeminiClient();
  if (!client) return null;

  // Trả về wrapper: có timeout, tắt chế độ "thinking" (gây chậm) và tự chuyển model dự phòng
  return {
    generateContent: async (prompt) => {
      const modelsToTry = [
        ...(workingModelName ? [workingModelName] : []),
        ...(preferredModel ? [preferredModel] : []),
        ...CANDIDATE_MODELS
      ].filter((m, idx, arr) => m && arr.indexOf(m) === idx);

      const startedAt = Date.now();
      let lastError = null;

      for (const modelName of modelsToTry) {
        const remaining = TOTAL_BUDGET_MS - (Date.now() - startedAt);
        if (remaining < 3000) break;

        const generationConfig = {
          temperature: 0.7,
          maxOutputTokens: 1536,
          ...(jsonMode ? { responseMimeType: 'application/json' } : {})
        };

        try {
          const model = client.getGenerativeModel(
            { model: modelName, generationConfig },
            { timeout: Math.min(PER_MODEL_TIMEOUT_MS, remaining) }
          );
          const t0 = Date.now();
          const result = await model.generateContent(prompt);
          workingModelName = modelName;
          console.log(`[Gemini] ${modelName} phản hồi trong ${Date.now() - t0}ms`);
          return result;
        } catch (err) {
          lastError = err;
          if (workingModelName === modelName) workingModelName = null;
          if (isRetryableError(err)) {
            console.warn(`[Gemini] Model "${modelName}" lỗi (${err?.status || err?.name || ''}: ${String(err?.message || '').slice(0, 120)}), thử model tiếp theo...`);
            continue;
          }
          throw err;
        }
      }
      throw lastError || new Error('Gemini request exceeded time budget');
    }
  };
};
