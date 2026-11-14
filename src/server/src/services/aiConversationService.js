import { getGeminiModel } from '../config/gemini.js';
import { buildRoleplayPrompt, buildOpeningPrompt } from '../prompts/roleplayPrompt.js';
import { buildHintPrompt } from '../prompts/hintPrompt.js';

/**
 * Sinh câu thoại mở đầu cho AI khi bắt đầu phiên học
 */
export const generateOpeningMessage = async ({ scenario, cefrLevel = 'A1' }) => {
  const fallbackOpening =
    scenario.openingMessage ||
    `Hello! Welcome to our session. I am your English partner today for "${scenario.title}". How can I help you?`;

  const model = getGeminiModel();
  if (!model) {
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
 * Xây dựng câu trả lời dự phòng thông minh theo ngữ cảnh lượt thoại (không bao giờ lặp lại câu cũ)
 */
const buildContextualFallbackReply = ({ scenario, messages = [], newUserMessage = '' }) => {
  const userTurnCount = messages.filter((m) => m.sender === 'user').length + (newUserMessage ? 1 : 0);
  const previousAiReplies = new Set(
    messages.filter((m) => m.sender === 'ai').map((m) => (m.content || '').trim().toLowerCase())
  );
  const textLower = (newUserMessage || '').toLowerCase();
  const titleLower = [scenario?.title, scenario?.aiRole, scenario?.slug]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  const objectives = Array.isArray(scenario?.objectives) ? scenario.objectives : [];
  const isFinalWrapUpTurn = userTurnCount >= 4;
  // Chỉ đánh dấu hoàn thành toàn bộ mục tiêu khi đã đến lượt kết thúc hội thoại
  const completedCount = isFinalWrapUpTurn
    ? objectives.length
    : Math.min(Math.max(0, objectives.length - 1), userTurnCount);
  const completedObjectives = Array.from({ length: completedCount }, (_, i) => i);

  // Kịch bản theo từng chủ đề phổ biến
  let candidates = [];

  if (titleLower.includes('coffee') || titleLower.includes('cafe') || titleLower.includes('restaurant')) {
    candidates = [
      "Got it! What size would you like for that—small, medium, or large? And would you prefer hot or iced?",
      "Sure thing! Would you like to add any milk alternatives like oat or almond milk, or any pastry today?",
      "Perfect! Will that be for here or takeaway? And how would you like to pay—by card or cash?",
      "Awesome, your order is all set! Here is your receipt, and it'll be ready at the counter in just a moment. Have a wonderful day!"
    ];
  } else if (titleLower.includes('hotel')) {
    candidates = [
      "Thank you! May I please see your passport or ID card to verify your reservation?",
      "Great, I found your booking! Would you prefer a room on a higher floor or closer to the elevator?",
      "Wonderful! Breakfast is served from 6:30 to 10:00 AM. Here is your room key card—is there anything else I can help you with?",
      "You're all set! Enjoy your stay with us, and feel free to call the front desk anytime."
    ];
  } else if (titleLower.includes('airport') || titleLower.includes('flight')) {
    candidates = [
      "Certainly! May I see your passport and booking confirmation, please?",
      "Thank you. Are you checking in any bags today, or do you only have carry-on luggage?",
      "Would you prefer a window seat or an aisle seat for your flight today?",
      "Here is your boarding pass! Your flight boards at Gate B12 in 45 minutes. Have a safe flight!"
    ];
  } else if (titleLower.includes('interview') || titleLower.includes('job') || titleLower.includes('hiring')) {
    candidates = [
      "Thank you for sharing that! Could you tell me about a challenging project you worked on and how you handled it?",
      "That's impressive. What would you say are your greatest strengths when working in a team?",
      "Where do you see yourself professionally in the next two to three years?",
      "Thank you for your thoughtful answers! Do you have any questions for us about the role or the team?"
    ];
  } else {
    candidates = [
      `Got it! Based on what you shared, could you tell me your preference or any specific details you need?`,
      `I understand! Let me check that for you right away. Would you like me to arrange anything else along with that?`,
      `That works perfectly! How would you like to proceed with the next step?`,
      `Everything is confirmed! Thank you so much for speaking with me today. Have a great day ahead!`
    ];
  }

  // Chọn câu theo lượt hoặc câu chưa từng xuất hiện trong lịch sử
  let chosen = candidates[Math.min(userTurnCount - 1, candidates.length - 1)];
  if (previousAiReplies.has(chosen.toLowerCase())) {
    const unused = candidates.find((c) => !previousAiReplies.has(c.toLowerCase()));
    if (unused) {
      chosen = unused;
    } else {
      chosen = `Thank you! I've noted "${newUserMessage.trim()}". Is there anything else you'd like to add before we wrap up?`;
    }
  }

  return {
    reply: chosen,
    completedObjectives,
    conversationStatus: userTurnCount >= 4 ? 'suggest_complete' : 'continue'
  };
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
  const conversationHistory = [...messages];
  if (newUserMessage) {
    conversationHistory.push({
      sender: 'user',
      content: newUserMessage
    });
  }

  const fallbackReply = buildContextualFallbackReply({
    scenario,
    messages,
    newUserMessage
  });

  const model = getGeminiModel();
  if (!model) {
    return fallbackReply;
  }

  try {
    const prompt = buildRoleplayPrompt({
      aiRole: scenario.aiRole,
      scenarioTitle: scenario.title,
      userRole: scenario.userRole,
      contextDescription: scenario.contextDescription,
      cefrLevel: cefrLevel || scenario.cefrLevel || 'A1',
      objectives: scenario.objectives || [],
      conversationHistory,
      latestUserMessage: newUserMessage || ''
    });

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    const cleanedJson = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    const parsed = JSON.parse(cleanedJson);

    let safeCompletedObjectives = fallbackReply.completedObjectives;
    if (Array.isArray(parsed.completedObjectives)) {
      safeCompletedObjectives = parsed.completedObjectives
        .map((x) => (typeof x === 'number' ? x : parseInt(x, 10)))
        .filter((n) => typeof n === 'number' && !isNaN(n));
    }

    const finalReply = parsed.reply && parsed.reply.trim() ? parsed.reply.trim() : fallbackReply.reply;
    // Không bao giờ tự động gợi ý kết thúc nếu câu thoại của AI đang kết thúc bằng dấu hỏi (?) chờ người học trả lời
    const aiIsAskingQuestion = finalReply.trim().endsWith('?');
    const conversationStatus =
      parsed.conversationStatus === 'suggest_complete' && !aiIsAskingQuestion
        ? 'suggest_complete'
        : 'continue';

    return {
      reply: finalReply,
      completedObjectives: safeCompletedObjectives,
      conversationStatus
    };
  } catch (error) {
    console.warn('[aiConversationService] Lỗi tạo lượt hội thoại AI (dùng fallback theo ngữ cảnh):', error.message);
    return fallbackReply;
  }
};

/**
 * Sinh gợi ý (Hint) theo ngữ cảnh câu hỏi mới nhất của AI mà không làm gián đoạn mạch hội thoại
 */
export const generateHint = async ({
  scenario,
  cefrLevel = 'A2',
  lastAiMessage = '',
  explainLanguage = 'Vietnamese'
}) => {
  const isEnglish = explainLanguage.toLowerCase().includes('english');

  // Xây dựng gợi ý dự phòng bám sát từ vựng mẫu của kịch bản
  const sampleVocabs = Array.isArray(scenario?.sampleVocabularies)
    ? scenario.sampleVocabularies.slice(0, 3)
    : [];

  const fallbackKeywords =
    sampleVocabs.length > 0
      ? sampleVocabs.map((v) => ({
          phrase: v.wordOrPhrase,
          meaning: v.meaning
        }))
      : [
          {
            phrase: 'I would like...',
            meaning: isEnglish ? 'Polite way to make a request' : 'Cấu trúc lịch sự khi đưa ra yêu cầu'
          },
          {
            phrase: 'Could you please...',
            meaning: isEnglish ? 'Ask someone politely for help' : 'Nhờ ai đó hỗ trợ một cách lịch sự'
          }
        ];

  const fallbackSamples =
    sampleVocabs.length > 0 && sampleVocabs[0].exampleSentence
      ? [
          sampleVocabs[0].exampleSentence,
          sampleVocabs[1]?.exampleSentence ||
            "Could you give me a moment to check, please?"
        ]
      : [
          "I'd like to ask about the available options, please.",
          'Could you tell me how much that comes to altogether?'
        ];

  const fallbackHint = {
    keywords: fallbackKeywords,
    sampleResponses: fallbackSamples,
    explanation: isEnglish
      ? `Respond politely as a ${scenario?.userRole || 'learner'} to the ${scenario?.aiRole || 'partner'}'s question.`
      : `Bạn có thể sử dụng cấu trúc lịch sự "I'd like..." hoặc "Could I have..." để trả lời trực tiếp câu hỏi của ${scenario?.aiRole || 'đối tác AI'}.`
  };

  const model = getGeminiModel();
  if (!model) {
    return fallbackHint;
  }

  try {
    const prompt = buildHintPrompt({
      scenarioTitle: scenario?.title || 'General Conversation',
      aiRole: scenario?.aiRole || 'Partner',
      userRole: scenario?.userRole || 'Learner',
      cefrLevel: cefrLevel || scenario?.cefrLevel || 'A2',
      lastAiMessage:
        lastAiMessage || scenario?.openingMessage || 'How can I help you today?',
      explainLanguage
    });

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const parsed = JSON.parse(responseText);

    return {
      keywords:
        Array.isArray(parsed.keywords) && parsed.keywords.length > 0
          ? parsed.keywords
          : fallbackHint.keywords,
      sampleResponses:
        Array.isArray(parsed.sampleResponses) && parsed.sampleResponses.length > 0
          ? parsed.sampleResponses
          : fallbackHint.sampleResponses,
      explanation:
        parsed.explanation && parsed.explanation.trim()
          ? parsed.explanation.trim()
          : fallbackHint.explanation
    };
  } catch (error) {
    console.warn('[aiConversationService] Gemini hint generation fallback:', error.message);
    return fallbackHint;
  }
};
