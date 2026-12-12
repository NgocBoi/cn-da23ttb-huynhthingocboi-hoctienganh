import { getGeminiModel } from '../config/gemini.js';
import { buildEvaluationPrompt } from '../prompts/evaluationPrompt.js';

/**
 * Phân tích dữ liệu thực tế từ transcript và mục tiêu bài học (không suy đoán)
 */
const analyzeFactualSessionMetrics = ({ session, scenario }) => {
  const messages = Array.isArray(session?.messages) ? session.messages : [];
  const userMessages = messages.filter((m) => m.sender === 'user');
  const aiMessages = messages.filter((m) => m.sender === 'ai');
  const userTurns = userMessages.length;
  const totalTurns = messages.length;

  const combinedUserText = userMessages.map((m) => (m.content || '').toLowerCase()).join(' ');
  const combinedCleanWords = combinedUserText.replace(/[.,/#!$%^&*;:{}=\-_`~()?"]/g, ' ');

  const rawVocabs = Array.isArray(scenario?.sampleVocabularies) ? scenario.sampleVocabularies : [];
  const usedVocabularies = [];
  const unusedVocabularies = [];

  rawVocabs.forEach((v) => {
    const word = (v.wordOrPhrase || v.word || '').trim();
    if (!word) return;
    const normalizedWord = word.toLowerCase();
    // Kiểm tra khớp chính xác cụm từ hoặc từ cốt lõi
    const tokens = normalizedWord.split(/\s+/).filter((t) => t.length > 2);
    const exactMatch = combinedCleanWords.includes(normalizedWord);
    const tokenMatch =
      tokens.length > 0 && tokens.every((tk) => new RegExp(`\\b${tk.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').test(combinedCleanWords));

    const item = {
      word,
      phonetic: v.phonetic || '',
      meaning: v.meaning || '',
      example: v.exampleSentence || v.example || ''
    };

    if (userTurns > 0 && (exactMatch || tokenMatch)) {
      usedVocabularies.push(item);
    } else {
      unusedVocabularies.push(item);
    }
  });

  const objectives = Array.isArray(scenario?.objectives) ? scenario.objectives : [];
  const totalObjectivesCount = objectives.length || 3;
  const recordedObjCount = Array.isArray(session?.completedObjectives) ? session.completedObjectives.length : 0;
  const completedObjectivesCount =
    userTurns === 0 ? 0 : Math.min(totalObjectivesCount, Math.max(recordedObjCount, Math.min(userTurns, totalObjectivesCount)));

  const completionStats = {
    userTurns,
    aiTurns: aiMessages.length,
    totalTurns,
    completedObjectivesCount,
    totalObjectivesCount,
    completionRate:
      totalObjectivesCount > 0 ? Math.round((completedObjectivesCount / totalObjectivesCount) * 100) : 0
  };

  return {
    userMessages,
    userTurns,
    totalTurns,
    usedVocabularies,
    unusedVocabularies,
    completionStats
  };
};

/**
 * Tạo đánh giá tổng kết dự phòng dựa trên dữ liệu thật của phiên học
 */
const buildFallbackFeedback = ({ session, scenario, explainLanguage = 'Vietnamese' }) => {
  const isEnglish = explainLanguage.toLowerCase().includes('english');
  const { userMessages, userTurns, usedVocabularies, unusedVocabularies, completionStats } =
    analyzeFactualSessionMetrics({ session, scenario });

  const scenarioTitle = scenario?.title || 'Conversation';
  const baseScore =
    userTurns === 0
      ? 0
      : Math.min(
          96,
          65 +
            Math.min(20, userTurns * 5) +
            Math.min(10, usedVocabularies.length * 3) +
            Math.round((completionStats.completionRate / 100) * 5)
        );

  // Kiểm tra một số lỗi ngữ pháp đơn giản có thật trong câu người học (không bịa lỗi)
  const grammarCorrections = [];
  userMessages.forEach((m) => {
    const raw = (m.content || '').trim();
    if (!raw) return;
    const lower = raw.toLowerCase();
    if (/\bi wants\b/i.test(lower)) {
      grammarCorrections.push({
        userSentence: raw,
        correctedSentence: raw.replace(/\bi wants\b/gi, 'I want'),
        explanation: isEnglish
          ? 'Use "I want" or more politely "I would like" instead of "I wants".'
          : 'Với chủ ngữ "I", động từ giữ nguyên là "want" hoặc dùng lịch sự "I would like".'
      });
    } else if (/\bi very like\b/i.test(lower)) {
      grammarCorrections.push({
        userSentence: raw,
        correctedSentence: raw.replace(/\bi very like\b/gi, 'I really like'),
        explanation: isEnglish
          ? 'Use "really like" instead of "very like".'
          : 'Trong tiếng Anh, dùng "really like" thay vì "very like".'
      });
    }
  });

  const threeQuestions =
    userTurns === 0
      ? {
          whatWentWell: isEnglish
            ? 'You opened the practice session and prepared to enter the conversation.'
            : 'Bạn đã làm quen với chủ đề và chuẩn bị sẵn sàng cho buổi hội thoại.',
          whereStruggled: isEnglish
            ? 'No spoken or typed replies were recorded in the AI conversation yet, so there is not enough turn data to evaluate usage.'
            : 'Chưa ghi nhận lượt trả lời nào của bạn trong phần hội thoại với AI nên chưa đủ dữ liệu đánh giá.',
          nextTimeImprove: isEnglish
            ? 'Reply at least 3 turns using the learned vocabulary and sentence patterns.'
            : 'Hãy thực hành phản hồi ít nhất 3 lượt thoại với AI bằng các từ vựng và mẫu câu đã học.'
        }
      : {
          whatWentWell: isEnglish
            ? `You completed ${userTurns} conversation turns in "${scenarioTitle}" and ${
                usedVocabularies.length > 0
                  ? `successfully applied target words (${usedVocabularies.map((v) => v.word).join(', ')}).`
                  : 'responded relevantly to the AI partner prompts.'
              }`
            : `Bạn đã thực hiện ${userTurns} lượt trao đổi trong tình huống "${scenarioTitle}"${
                usedVocabularies.length > 0
                  ? ` và vận dụng được các từ khóa của bài (${usedVocabularies.map((v) => v.word).join(', ')}).`
                  : ', phản hồi đúng ngữ cảnh câu hỏi của AI.'
              }`,
          whereStruggled:
            unusedVocabularies.length > 0
              ? isEnglish
                ? `You haven't used ${unusedVocabularies.length} target word(s) in the conversation yet: ${unusedVocabularies
                    .slice(0, 3)
                    .map((v) => v.word)
                    .join(', ')}.`
                : `Bạn chưa kịp áp dụng ${unusedVocabularies.length} từ vựng của bài vào hội thoại: ${unusedVocabularies
                    .slice(0, 3)
                    .map((v) => v.word)
                    .join(', ')}.`
              : grammarCorrections.length > 0
              ? isEnglish
                ? 'There were minor grammatical slips in sentence phrasing that can be polished.'
                : 'Có một vài lỗi ngữ pháp nhỏ trong cách chia động từ hoặc diễn đạt.'
              : isEnglish
              ? 'Your turns were brief; try expanding with follow-up questions or extra details.'
              : 'Các câu trả lời còn tương đối ngắn, bạn có thể mở rộng thêm chi tiết hoặc hỏi lại đối tác.',
          nextTimeImprove:
            unusedVocabularies.length > 0
              ? isEnglish
                ? `Review unused vocabulary (${unusedVocabularies
                    .slice(0, 3)
                    .map((v) => v.word)
                    .join(', ')}) and try using them naturally in your next role-play.`
                : `Ôn tập lại các từ chưa dùng (${unusedVocabularies
                    .slice(0, 3)
                    .map((v) => v.word)
                    .join(', ')}) và chủ động lồng ghép vào lượt trả lời ở lần luyện lại.`
              : isEnglish
              ? 'Practice asking follow-up questions and adding polite qualifiers to keep the dialogue flowing.'
              : 'Luyện tập đặt thêm câu hỏi phụ cho đối tác để cuộc hội thoại tự nhiên và sâu hơn.'
        };

  const strengths = isEnglish
    ? [
        threeQuestions.whatWentWell,
        completionStats.completedObjectivesCount > 0
          ? `Achieved ${completionStats.completedObjectivesCount}/${completionStats.totalObjectivesCount} conversation objectives.`
          : 'Stayed focused on the scenario context.'
      ]
    : [
        threeQuestions.whatWentWell,
        completionStats.completedObjectivesCount > 0
          ? `Hoàn thành ${completionStats.completedObjectivesCount}/${completionStats.totalObjectivesCount} mục tiêu giao tiếp của tình huống.`
          : 'Bám sát bối cảnh tình huống giao tiếp.'
      ];

  const improvements = [threeQuestions.whereStruggled, threeQuestions.nextTimeImprove];

  const communicationNote =
    userTurns === 0
      ? isEnglish
        ? 'No learner conversation turns recorded yet to assess naturalness.'
        : 'Chưa có lượt hội thoại nào của người học để đánh giá mức độ tự nhiên.'
      : isEnglish
      ? `Replies fit the ${scenario?.userRole || 'learner'} role with clear, polite intent across ${userTurns} turns.`
      : `Câu trả lời phù hợp với vai trò ${scenario?.userRole || 'người học'}, giữ được thái độ lịch sự và đúng ngữ cảnh qua ${userTurns} lượt trao đổi.`;

  const recommendationNote = threeQuestions.nextTimeImprove;

  const fallbackVocab =
    unusedVocabularies.length > 0
      ? unusedVocabularies.slice(0, 4)
      : (scenario?.sampleVocabularies || []).slice(0, 4).map((v) => ({
          word: v.wordOrPhrase || v.word,
          meaning: v.meaning,
          example: v.exampleSentence || ''
        }));

  const rawPatterns = Array.isArray(scenario?.sentencePatterns) ? scenario.sentencePatterns : [];
  const useful_sentences =
    rawPatterns.length > 0
      ? rawPatterns.slice(0, 3).map((p) => ({
          english: p.example || p.sentence || p.pattern,
          vietnamese: p.translation || p.purposeVi || '',
          context: p.purposeVi || scenarioTitle
        }))
      : [
          {
            english: "I'd like an iced latte, please.",
            vietnamese: 'Tôi muốn một ly cà phê latte đá, làm ơn.',
            context: scenarioTitle
          }
        ];

  return {
    overallScore: baseScore,
    summary:
      userTurns === 0
        ? isEnglish
          ? `Session for "${scenarioTitle}" ended before any replies were sent.`
          : `Phiên "${scenarioTitle}" kết thúc khi bạn chưa gửi lượt hội thoại nào.`
        : isEnglish
        ? `Completed "${scenarioTitle}" with ${userTurns} learner turns and ${completionStats.completedObjectivesCount}/${completionStats.totalObjectivesCount} objectives.`
        : `Hoàn thành chủ đề "${scenarioTitle}" với ${userTurns} lượt trao đổi và ${completionStats.completedObjectivesCount}/${completionStats.totalObjectivesCount} mục tiêu.`,
    threeQuestions,
    completionStats,
    usedVocabularies,
    unusedVocabularies,
    grammarCorrections,
    communicationNote,
    recommendationNote,
    hasPronunciationAnalysis: false,
    strengths,
    improvements,
    areasForImprovement: improvements,
    vocabulary: fallbackVocab,
    usefulVocabularies: fallbackVocab.map((v) => ({
      wordOrPhrase: v.word,
      meaning: v.meaning,
      exampleSentence: v.example || ''
    })),
    useful_sentences,
    usefulSentences: useful_sentences,
    sentenceCorrections: grammarCorrections.map((g) => ({
      userSentence: g.userSentence,
      betterSentence: g.correctedSentence,
      explanation: g.explanation
    }))
  };
};

/**
 * Phân tích toàn bộ transcript phiên học và sinh báo cáo Feedback dựa trên dữ liệu thực tế
 */
export const generateSessionFeedback = async ({
  session,
  scenario,
  explainLanguage = 'Vietnamese'
}) => {
  const factual = analyzeFactualSessionMetrics({ session, scenario });
  const fallbackData = buildFallbackFeedback({ session, scenario, explainLanguage });

  if (factual.userTurns === 0) {
    return fallbackData;
  }

  const model = getGeminiModel(undefined, true, {
    feature: 'session_feedback',
    userId: session?.userId || null,
    sessionId: session?._id || null
  });
  if (!model) {
    return fallbackData;
  }

  try {
    const aiRole = scenario?.aiRole || 'AI Partner';
    const userRole = scenario?.userRole || 'Learner';
    const messages = Array.isArray(session?.messages) ? session.messages : [];

    const transcriptText = messages
      .filter((m) => m.sender === 'ai' || m.sender === 'user')
      .map((m) => {
        const speakerLabel = m.sender === 'ai' ? `AI (${aiRole})` : `Learner (${userRole})`;
        return `${speakerLabel}: ${m.content}`;
      })
      .join('\n');

    const targetVocabularies = (scenario?.sampleVocabularies || [])
      .map((v) => v.wordOrPhrase || v.word)
      .filter(Boolean);

    const prompt = buildEvaluationPrompt({
      scenarioTitle: scenario?.title || 'English Conversation',
      aiRole,
      userRole,
      cefrLevel: session?.cefrLevel || scenario?.cefrLevel || 'A2',
      explainLanguage,
      conversationTranscript: transcriptText,
      targetVocabularies,
      objectives: scenario?.objectives || []
    });

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    const cleanedJson = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    const parsed = JSON.parse(cleanedJson);

    const overallScore =
      typeof parsed.overallScore === 'number'
        ? Math.max(0, Math.min(100, Math.round(parsed.overallScore)))
        : fallbackData.overallScore;

    const threeQuestions = {
      whatWentWell:
        parsed.threeQuestions?.whatWentWell?.trim() || fallbackData.threeQuestions.whatWentWell,
      whereStruggled:
        parsed.threeQuestions?.whereStruggled?.trim() || fallbackData.threeQuestions.whereStruggled,
      nextTimeImprove:
        parsed.threeQuestions?.nextTimeImprove?.trim() || fallbackData.threeQuestions.nextTimeImprove
    };

    const strengths =
      Array.isArray(parsed.strengths) && parsed.strengths.length > 0
        ? parsed.strengths.filter((s) => typeof s === 'string' && s.trim())
        : fallbackData.strengths;

    const rawImprovements = parsed.improvements || parsed.areasForImprovement || [];
    const improvements =
      Array.isArray(rawImprovements) && rawImprovements.length > 0
        ? rawImprovements.filter((s) => typeof s === 'string' && s.trim())
        : fallbackData.improvements;

    const grammarCorrections = Array.isArray(parsed.grammarCorrections)
      ? parsed.grammarCorrections
          .filter((g) => g && g.userSentence && (g.correctedSentence || g.betterSentence))
          .map((g) => ({
            userSentence: String(g.userSentence).trim(),
            correctedSentence: String(g.correctedSentence || g.betterSentence).trim(),
            explanation: String(g.explanation || '').trim()
          }))
      : fallbackData.grammarCorrections;

    const rawVocab = parsed.vocabulary || parsed.usefulVocabularies || [];
    const vocabulary =
      Array.isArray(rawVocab) && rawVocab.length > 0
        ? rawVocab
            .filter((v) => v && (v.word || v.wordOrPhrase) && v.meaning)
            .map((v) => ({
              word: (v.word || v.wordOrPhrase).trim(),
              meaning: v.meaning.trim(),
              example: (v.example || v.exampleSentence || '').trim()
            }))
        : fallbackData.vocabulary;

    const rawSentences = parsed.useful_sentences || parsed.usefulSentences || [];
    const useful_sentences =
      Array.isArray(rawSentences) && rawSentences.length > 0
        ? rawSentences
            .filter((s) => s && s.english && s.vietnamese)
            .map((s) => ({
              english: s.english.trim(),
              vietnamese: s.vietnamese.trim(),
              context: (s.context || '').trim()
            }))
        : fallbackData.useful_sentences;

    return {
      overallScore,
      summary:
        parsed.summary && parsed.summary.trim() ? parsed.summary.trim() : fallbackData.summary,
      threeQuestions,
      completionStats: factual.completionStats,
      usedVocabularies: factual.usedVocabularies,
      unusedVocabularies: factual.unusedVocabularies,
      grammarCorrections,
      communicationNote:
        parsed.communicationNote?.trim() || fallbackData.communicationNote,
      recommendationNote:
        parsed.recommendationNote?.trim() || threeQuestions.nextTimeImprove,
      hasPronunciationAnalysis: false,
      strengths,
      improvements,
      areasForImprovement: improvements,
      vocabulary,
      usefulVocabularies: vocabulary.map((v) => ({
        wordOrPhrase: v.word,
        meaning: v.meaning,
        exampleSentence: v.example
      })),
      useful_sentences,
      usefulSentences: useful_sentences,
      sentenceCorrections: grammarCorrections.map((g) => ({
        userSentence: g.userSentence,
        betterSentence: g.correctedSentence,
        explanation: g.explanation
      }))
    };
  } catch (error) {
    console.warn('[feedbackService] Lỗi gọi Gemini tổng kết phiên (dùng fallback):', error.message);
    return fallbackData;
  }
};
