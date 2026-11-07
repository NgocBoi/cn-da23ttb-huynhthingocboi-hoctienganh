import { getGeminiModel } from '../config/gemini.js';
import { buildRoleplayPrompt, buildOpeningPrompt } from '../prompts/roleplayPrompt.js';

/**
 * Sinh câu thoại mở đầu cho AI khi bắt đầu phiên học
 */
export const generateOpeningMessage = async ({ scenario, cefrLevel = 'A1' }) => {
  const fallbackOpening =
    scenario.openingMessage ||
    `Hello! Welcome to our session. I am your English partner today for "${scenario.title}". How can I help you?`;

  const model = getGeminiModel('gemini-1.5-flash', true);
  if (!model) {
    // Nếu chưa cấu hình GEMINI_API_KEY, trả về câu mở đầu mặc định của tình huống
    return fallbackOpening;
  }

  try {
    const prompt = buildOpeningPrompt({
      aiRole: scenario.aiRole,
      scenarioTitle: scenario.title,
      userRole: scenario.userRole,
      contextDescription: scenario.contextDescription,
      cefrLevel,
      defaultOpening: scenario.openingMessage
    });

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const parsed = JSON.parse(responseText);

    return parsed.reply && parsed.reply.trim() ? parsed.reply.trim() : fallbackOpening;
  } catch (error) {
    console.warn('[aiConversationService] Gemini opening generation fallback:', error.message);
    return fallbackOpening;
  }
};

/**
 * Xử lý lượt phản hồi tiếp theo của AI dựa trên lịch sử hội thoại
 */
export const generateNextTurn = async ({
  scenario,
  cefrLevel,
  messages = [],
  newUserMessage
}) => {
  // Lịch sử kèm tin nhắn mới nhất của người học
  const conversationHistory = [...messages];
  if (newUserMessage) {
    conversationHistory.push({
      sender: 'user',
      content: newUserMessage
    });
  }

  const fallbackReply = {
    reply: "I'm sorry, I couldn't catch that clearly. Could you please say that again?",
    completedObjectives: [],
    conversationStatus: 'continue'
  };

  const model = getGeminiModel('gemini-1.5-flash', true);
  if (!model) {
    return {
      reply: `Thank you for saying that! As the ${scenario.aiRole}, I am listening. Could you tell me more?`,
      completedObjectives: [],
      conversationStatus: 'continue'
    };
  }

  try {
    const prompt = buildRoleplayPrompt({
      aiRole: scenario.aiRole,
      scenarioTitle: scenario.title,
      userRole: scenario.userRole,
      contextDescription: scenario.contextDescription,
      cefrLevel: cefrLevel || scenario.cefrLevel || 'A1',
      objectives: scenario.objectives || [],
      conversationHistory
    });

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const parsed = JSON.parse(responseText);

    return {
      reply: parsed.reply && parsed.reply.trim() ? parsed.reply.trim() : fallbackReply.reply,
      completedObjectives: Array.isArray(parsed.completedObjectives) ? parsed.completedObjectives : [],
      conversationStatus: parsed.conversationStatus === 'suggest_complete' ? 'suggest_complete' : 'continue'
    };
  } catch (error) {
    console.error('[aiConversationService] Lỗi tạo lượt hội thoại AI:', error.message);
    return fallbackReply;
  }
};

