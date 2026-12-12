import { getGeminiModel } from '../config/gemini.js';
import { buildRoleplayPrompt, buildOpeningPrompt } from '../prompts/roleplayPrompt.js';
import { buildHintPrompt } from '../prompts/hintPrompt.js';

/**
 * Sinh câu thoại mở đầu cho AI khi bắt đầu phiên học
 */
export const generateOpeningMessage = async ({
  scenario,
  cefrLevel = 'A1',
  userId = null,
  sessionId = null,
  feature = 'conversation_opening'
}) => {
  const fallbackOpening =
    scenario.openingMessage ||
    `Hello! Welcome to our session. I am your English partner today for "${scenario.title}". How can I help you?`;

  const model = getGeminiModel(undefined, true, { feature, userId, sessionId });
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
      defaultOpening: scenario.openingMessage,
      vocabularyPracticeMode: Boolean(scenario?.isVocabPractice),
      targetVocabularies: scenario?.sampleVocabularies || []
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
const buildContextualFallbackReply = ({
  scenario,
  messages = [],
  newUserMessage = '',
  currentPhase = 'guided'
}) => {
  const userTurnCount = messages.filter((m) => m.sender === 'user').length + (newUserMessage ? 1 : 0);
  const previousAiReplies = new Set(
    messages.filter((m) => m.sender === 'ai').map((m) => (m.content || '').trim().toLowerCase())
  );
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

  if (currentPhase === 'surprise') {
    const surpriseTwist =
      scenario?.surpriseChallenges?.[0]?.aiOpeningLine ||
      (titleLower.includes('taxi') || titleLower.includes('grab')
        ? 'Oh, there is heavy traffic on the main road right now. Would you like me to take the highway instead?'
        : titleLower.includes('coffee') || titleLower.includes('cafe')
        ? "I'm sorry! We're out of Latte today. Would you like a Cappuccino or Tea?"
        : titleLower.includes('hotel')
        ? "I'm sorry, all higher-floor rooms are currently full. Would a quiet room on the third floor work for you?"
        : "I'm sorry! That option is temporarily unavailable today. Would you like to try our other popular option instead?");

    if (!previousAiReplies.has(surpriseTwist.toLowerCase())) {
      return {
        reply: surpriseTwist,
        completedObjectives: Array.from({ length: objectives.length }, (_, i) => i),
        conversationStatus: 'continue'
      };
    }

    return {
      reply: "Wonderful choice! I've updated that for you right away. Everything is all set—have a fantastic day!",
      completedObjectives: Array.from({ length: objectives.length }, (_, i) => i),
      conversationStatus: 'suggest_complete'
    };
  }

  // Chế độ luyện nói từ Sổ từ vựng: fallback luôn gợi mở từ mục tiêu chưa dùng
  if (scenario?.isVocabPractice && Array.isArray(scenario?.sampleVocabularies) && scenario.sampleVocabularies.length > 0) {
    const allUserText = [
      ...messages.filter((m) => m.sender === 'user').map((m) => m.content || ''),
      newUserMessage || ''
    ]
      .join(' ')
      .toLowerCase();
    const unusedWordObj = scenario.sampleVocabularies.find((v) => {
      const w = String(v?.wordOrPhrase || v?.word || '').trim();
      return w && !allUserText.includes(w.toLowerCase());
    });
    if (unusedWordObj) {
      const targetWord = unusedWordObj.wordOrPhrase || unusedWordObj.word;
      return {
        reply: `Nice! Now let's practice "${targetWord}"—can you tell me a short sentence or situation using "${targetWord}"?`,
        completedObjectives,
        conversationStatus: 'continue'
      };
    }
    return {
      reply: 'Awesome job! You used all the target vocabulary words naturally in our conversation. Ready to wrap up and see your feedback?',
      completedObjectives: Array.from({ length: objectives.length }, (_, i) => i),
      conversationStatus: 'suggest_complete'
    };
  }

  // Kịch bản theo từng chủ đề (ưu tiên fallbackReplies biên soạn riêng cho scenario)
  let candidates = Array.isArray(scenario?.fallbackReplies)
    ? scenario.fallbackReplies.filter((line) => typeof line === 'string' && line.trim())
    : [];

  if (candidates.length === 0 && (titleLower.includes('coffee') || titleLower.includes('cafe') || titleLower.includes('restaurant'))) {
    candidates = [
      'Got it! Would you like that hot or iced?',
      'Sure thing! Will that be for here or to go?',
      'Would you like to add any pastry today?',
      "Awesome, your order is all set! Here is your receipt. Have a wonderful day!"
    ];
  } else if (candidates.length === 0 && titleLower.includes('hotel')) {
    candidates = [
      'Thank you! May I please see your passport to verify your reservation?',
      'Great, I found your booking! Would you prefer a room on a higher floor?',
      'Wonderful! Breakfast is served from 6:30 AM. Here is your room keycard—is there anything else I can help you with?',
      "You're all set! Enjoy your stay with us."
    ];
  } else if (candidates.length === 0 && (titleLower.includes('taxi') || titleLower.includes('grab'))) {
    candidates = [
      'Sure thing! That will take about 20 minutes depending on traffic. Are you in a hurry?',
      'Got it, I will take the fastest route for you. Where exactly would you like me to drop you off?',
      'We have arrived! Let me pull over right here. The fare is fifteen dollars.',
      'Thank you very much! Have a safe and pleasant trip!'
    ];
  } else if (candidates.length === 0 && (titleLower.includes('airport') || titleLower.includes('flight'))) {
    candidates = [
      'Certainly! May I see your passport, please?',
      'Thank you. Are you checking in any luggage today?',
      'Would you prefer a window seat or an aisle seat?',
      'Here is your boarding pass! Have a safe flight!'
    ];
  } else if (candidates.length === 0 && (titleLower.includes('interview') || titleLower.includes('job') || titleLower.includes('hiring'))) {
    candidates = [
      'Thank you for sharing that! What would you say is your greatest strength?',
      'That is great. Do you prefer working in a team or independently?',
      'Where do you see yourself professionally in the next two years?',
      'Thank you for your thoughtful answers! We will be in touch soon.'
    ];
  } else if (candidates.length === 0) {
    candidates = [
      'Got it! Could you tell me your preference for that?',
      'I understand! Would you like me to arrange anything else?',
      'That works perfectly! How would you like to proceed?',
      'Everything is confirmed! Thank you so much and have a great day!'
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
  newUserMessage,
  currentPhase = 'guided',
  userId = null,
  sessionId = null,
  feature = 'conversation_turn'
}) => {
  const conversationHistory = [...messages];
  if (newUserMessage) {
    conversationHistory.push({
      sender: 'user',
      content: newUserMessage
    });
  }

  const fallbackReply = {
    ...buildContextualFallbackReply({
      scenario,
      messages,
      newUserMessage,
      currentPhase
    }),
    usedFallback: true,
    modelUsed: null,
    latencyMs: 0
  };

  const model = getGeminiModel(undefined, true, { feature, userId, sessionId });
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
      learnedVocabularies: scenario.sampleVocabularies || [],
      practicedPatterns: scenario.sentencePatterns || [],
      communicationTips: scenario.communicationTips || [],
      currentPhase: currentPhase === 'surprise' ? 'surprise' : 'guided',
      surpriseConfig: scenario.surpriseChallenges?.[0] || null,
      conversationHistory,
      latestUserMessage: newUserMessage || '',
      vocabularyPracticeMode: Boolean(scenario?.isVocabPractice),
      targetVocabularies: scenario?.sampleVocabularies || []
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
      conversationStatus,
      usedFallback: false,
      modelUsed: result?._geminiModel || null,
      latencyMs: result?._latencyMs || 0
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
  explainLanguage = 'Vietnamese',
  userId = null,
  sessionId = null,
  feature = 'conversation_hint'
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

  const rawPatterns = Array.isArray(scenario?.sentencePatterns) ? scenario.sentencePatterns : [];
  const fallbackPatterns =
    rawPatterns.length > 0
      ? rawPatterns.slice(0, 3).map((p) => ({
          structure: p.structure || p.pattern,
          purpose: isEnglish ? p.purposeEn || p.purposeVi : p.purposeVi
        }))
      : [
          {
            structure: "I'd like + [choice], please.",
            purpose: isEnglish ? 'Make a polite request' : 'Yêu cầu / Gọi món lịch sự'
          },
          {
            structure: 'Can I have + [option]?',
            purpose: isEnglish ? 'Ask for an option' : 'Hỏi thêm tùy chọn'
          }
        ];

  const fallbackHint = {
    keywords: fallbackKeywords,
    patterns: fallbackPatterns
  };

  const model = getGeminiModel(undefined, true, { feature, userId, sessionId });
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
      explainLanguage,
      sampleVocabularies: scenario?.sampleVocabularies || [],
      sentencePatterns: scenario?.sentencePatterns || [],
      communicationTips: scenario?.communicationTips || []
    });

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    const cleanedJson = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    const parsed = JSON.parse(cleanedJson);

    return {
      keywords:
        Array.isArray(parsed.keywords) && parsed.keywords.length > 0
          ? parsed.keywords.slice(0, 4)
          : fallbackHint.keywords,
      patterns:
        Array.isArray(parsed.patterns) && parsed.patterns.length > 0
          ? parsed.patterns.slice(0, 3)
          : fallbackHint.patterns
    };
  } catch (error) {
    console.warn('[aiConversationService] Gemini hint generation fallback:', error.message);
    return fallbackHint;
  }
};
