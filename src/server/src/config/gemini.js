import { GoogleGenerativeAI } from '@google/generative-ai';
import { AIUsageLog } from '../models/AIUsageLog.js';

let genAI = null;
let cachedApiKey = null;
let workingModelName = null;

const persistAiUsageLog = ({
  userId = null,
  sessionId = null,
  feature = 'unknown',
  model = '',
  status = 'success',
  latencyMs = 0,
  usageMetadata = null,
  errorCode = '',
  errorMessage = ''
}) => {
  try {
    const promptTokens = Number(usageMetadata?.promptTokenCount || 0);
    const completionTokens = Number(usageMetadata?.candidatesTokenCount || 0);
    const totalTokens = Number(usageMetadata?.totalTokenCount || promptTokens + completionTokens || 0);

    AIUsageLog.create({
      userId: userId || null,
      sessionId: sessionId || null,
      feature: feature || 'unknown',
      provider: 'gemini',
      model: String(model || ''),
      status,
      latencyMs: Math.max(0, Math.round(Number(latencyMs) || 0)),
      promptTokens: Math.max(0, promptTokens),
      completionTokens: Math.max(0, completionTokens),
      totalTokens: Math.max(0, totalTokens),
      errorCode: String(errorCode || '').slice(0, 100),
      errorMessage: String(errorMessage || '').slice(0, 500)
    }).catch(() => {});
  } catch {
    // Không làm gián đoạn luồng AI nếu ghi log gặp lỗi
  }
};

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
  jsonMode = true,
  defaultMeta = {}
) => {
  const client = getGeminiClient();
  if (!client) return null;

  // Trả về wrapper: có timeout, tắt chế độ "thinking" (gây chậm), tự chuyển model dự phòng và ghi AIUsageLog
  return {
    generateContent: async (prompt, callMeta = {}) => {
      const meta = { ...defaultMeta, ...callMeta };
      const modelsToTry = [
        ...(workingModelName ? [workingModelName] : []),
        ...(preferredModel ? [preferredModel] : []),
        ...CANDIDATE_MODELS
      ].filter((m, idx, arr) => m && arr.indexOf(m) === idx);

      const startedAt = Date.now();
      let lastError = null;
      let lastModelTried = modelsToTry[0] || preferredModel || 'gemini';

      for (const modelName of modelsToTry) {
        const remaining = TOTAL_BUDGET_MS - (Date.now() - startedAt);
        if (remaining < 3000) break;

        lastModelTried = modelName;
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
          const latencyMs = Date.now() - t0;
          workingModelName = modelName;
          console.log(`[Gemini] ${modelName} phản hồi trong ${latencyMs}ms`);

          result._geminiModel = modelName;
          result._latencyMs = latencyMs;

          persistAiUsageLog({
            userId: meta.userId,
            sessionId: meta.sessionId,
            feature: meta.feature || 'unknown',
            model: modelName,
            status: 'success',
            latencyMs,
            usageMetadata: result?.response?.usageMetadata || null
          });

          return result;
        } catch (err) {
          lastError = err;
          if (workingModelName === modelName) workingModelName = null;
          if (isRetryableError(err)) {
            console.warn(`[Gemini] Model "${modelName}" lỗi (${err?.status || err?.name || ''}: ${String(err?.message || '').slice(0, 120)}), thử model tiếp theo...`);
            continue;
          }
          persistAiUsageLog({
            userId: meta.userId,
            sessionId: meta.sessionId,
            feature: meta.feature || 'unknown',
            model: modelName,
            status: 'error',
            latencyMs: Date.now() - startedAt,
            errorCode: err?.status ? `HTTP_${err.status}` : err?.name || 'GEMINI_ERROR',
            errorMessage: err?.message || 'Gemini generation failed'
          });
          throw err;
        }
      }

      const finalError = lastError || new Error('Gemini request exceeded time budget');
      persistAiUsageLog({
        userId: meta.userId,
        sessionId: meta.sessionId,
        feature: meta.feature || 'unknown',
        model: lastModelTried,
        status: 'error',
        latencyMs: Date.now() - startedAt,
        errorCode: finalError?.status ? `HTTP_${finalError.status}` : finalError?.name || 'GEMINI_BUDGET_OR_UNAVAILABLE',
        errorMessage: finalError?.message || 'Gemini request exceeded time budget'
      });
      throw finalError;
    }
  };
};
