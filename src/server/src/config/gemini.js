import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI = null;

export const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('[Gemini] Warning: GEMINI_API_KEY is not configured in .env');
    return null;
  }
  if (!genAI) {
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
};

export const getGeminiModel = (modelName = 'gemini-1.5-flash', jsonMode = true) => {
  const client = getGeminiClient();
  if (!client) return null;

  return client.getGenerativeModel({
    model: modelName,
    generationConfig: jsonMode ? { responseMimeType: 'application/json' } : {}
  });
};

