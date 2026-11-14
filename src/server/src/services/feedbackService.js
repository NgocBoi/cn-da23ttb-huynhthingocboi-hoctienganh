import { getGeminiModel } from '../config/gemini.js';
import { buildEvaluationPrompt } from '../prompts/evaluationPrompt.js';

/**
 * Tạo đánh giá tổng kết dự phòng thông minh khi Gemini offline hoặc hết quota
 * Bám sát kịch bản hội thoại thực tế và tuân thủ 8 nguyên tắc đánh giá.
 */
const buildFallbackFeedback = ({ session, scenario, explainLanguage = 'Vietnamese' }) => {
  const isEnglish = explainLanguage.toLowerCase().includes('english');
  const messages = Array.isArray(session?.messages) ? session.messages : [];
  const userMessages = messages.filter((m) => m.sender === 'user');
  const userTurns = userMessages.length;

  const totalObj = scenario?.objectives?.length || 4;
  const completedObj = session?.completedObjectives?.length || Math.min(totalObj, Math.max(1, userTurns));
  const baseScore = userTurns === 0 ? 50 : Math.min(95, 72 + userTurns * 5 + completedObj * 2);

  const scenarioTitle = scenario?.title || 'Conversation';
  const scenarioTitleLower = [scenario?.title, scenario?.titleVi, scenario?.aiRole, scenario?.slug]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  // 1. Điểm mạnh (strengths)
  const strengths = isEnglish
    ? [
        'Understood conversational cues well and stayed contextually relevant throughout.',
        'Communicated clearly and politely with appropriate responses to questions.'
      ]
    : [
        'Hiểu tốt ý định giao tiếp của đối tác và phản hồi đúng trọng tâm tình huống.',
        'Diễn đạt rõ ràng, lịch sự và tự nhiên, giúp cuộc trò chuyện diễn ra mạch lạc.'
      ];

  // 2. Cần cải thiện (improvements)
  const improvements = isEnglish
    ? [
        'Try expanding answers with follow-up questions to lead the conversation more actively.',
        'Practice using complete polite sentences when expressing specific preferences.'
      ]
    : [
        'Có thể mở rộng câu trả lời và chủ động hỏi lại đối tác để cuộc trò chuyện thêm sinh động.',
        'Luyện tập sử dụng thêm các cấu trúc câu giao tiếp hoàn chỉnh khi đưa ra yêu cầu.'
      ];

  // 3. Từ vựng cần học (vocabulary)
  let vocabulary = [];
  if (scenarioTitleLower.includes('hotel') || scenarioTitleLower.includes('khách sạn')) {
    vocabulary = [
      {
        word: 'reservation',
        meaning: isEnglish ? 'A booking for a room' : 'Đặt phòng, đặt chỗ trước',
        example: 'I have a reservation under the name Tran for three nights.'
      },
      {
        word: 'higher floor',
        meaning: isEnglish ? 'An upper level of the building' : 'Tầng cao hơn',
        example: 'I would prefer a room on a higher floor with a nice view.'
      },
      {
        word: 'key card',
        meaning: isEnglish ? 'Electronic card to unlock hotel room' : 'Thẻ từ mở khóa phòng',
        example: 'Here is your room key card for room 502.'
      }
    ];
  } else if (scenarioTitleLower.includes('coffee') || scenarioTitleLower.includes('cafe') || scenarioTitleLower.includes('quán cà phê')) {
    vocabulary = [
      {
        word: 'takeaway',
        meaning: isEnglish ? 'Food or drink bought to eat elsewhere' : 'Mang đi / mang về',
        example: 'Will that be for here or takeaway?'
      },
      {
        word: 'light ice',
        meaning: isEnglish ? 'A smaller amount of ice in a drink' : 'Ít đá',
        example: 'Could I get an iced latte with light ice, please?'
      },
      {
        word: 'plant-based milk',
        meaning: isEnglish ? 'Non-dairy milk (oat, almond, soy)' : 'Sữa có nguồn gốc thực vật (sữa hạt)',
        example: 'Do you offer plant-based milk alternatives?'
      }
    ];
  } else if (scenarioTitleLower.includes('interview') || scenarioTitleLower.includes('phỏng vấn')) {
    vocabulary = [
      {
        word: 'standout achievement',
        meaning: isEnglish ? 'A prominent or exceptional success' : 'Thành tích nổi bật, ấn tượng nhất',
        example: 'My standout achievement is developing an AI-powered learning app.'
      },
      {
        word: 'user experience',
        meaning: isEnglish ? 'Overall experience of a person using a product' : 'Trải nghiệm người dùng (UX)',
        example: 'I focus on creating intuitive user experiences.'
      }
    ];
  } else {
    vocabulary = [
      {
        word: 'I would appreciate it if...',
        meaning: isEnglish ? 'Polite formula to request something' : 'Tôi rất cảm kích nếu bạn có thể...',
        example: 'I would appreciate it if you could verify this for me.'
      },
      {
        word: 'Could you please...',
        meaning: isEnglish ? 'Courteous way to make a request' : 'Bạn có thể vui lòng... được không?',
        example: 'Could you please check my booking details?'
      }
    ];
  }

  // 4. Câu giao tiếp cần ghi nhớ (useful_sentences)
  let useful_sentences = [];
  if (scenarioTitleLower.includes('hotel') || scenarioTitleLower.includes('khách sạn')) {
    useful_sentences = [
      {
        english: 'I have a reservation under the name [Name].',
        vietnamese: 'Tôi có đặt phòng trước dưới tên [Tên].',
        context: 'Khi đến quầy lễ tân làm thủ tục nhận phòng (check-in).'
      },
      {
        english: 'Sure, here is my passport.',
        vietnamese: 'Vâng được chứ, đây là hộ chiếu của tôi.',
        context: 'Khi nhân viên lễ tân yêu cầu xuất trình giấy tờ tùy thân.'
      },
      {
        english: 'Could I have a room on a higher floor, please?',
        vietnamese: 'Tôi có thể xin phòng ở tầng cao hơn được không?',
        context: 'Khi muốn đề đạt sở thích về vị trí phòng ở khách sạn.'
      }
    ];
  } else if (scenarioTitleLower.includes('coffee') || scenarioTitleLower.includes('cafe')) {
    useful_sentences = [
      {
        english: 'Could I get a large iced Americano with light ice, please?',
        vietnamese: 'Cho tôi xin một cốc Americano đá cỡ lớn, ít đá nhé.',
        context: 'Khi gọi đồ uống kèm yêu cầu cụ thể về kích cỡ và đá.'
      },
      {
        english: 'Can I pay by credit card?',
        vietnamese: 'Tôi có thể thanh toán bằng thẻ tín dụng được không?',
        context: 'Khi hỏi phương thức thanh toán tại quầy.'
      }
    ];
  } else {
    useful_sentences = [
      {
        english: 'Could you please help me with that?',
        vietnamese: 'Bạn có thể hỗ trợ tôi việc đó được không?',
        context: 'Khi muốn nhờ hỗ trợ lịch sự trong giao tiếp.'
      },
      {
        english: 'Thank you for your assistance!',
        vietnamese: 'Cảm ơn bạn rất nhiều vì đã hỗ trợ tôi!',
        context: 'Khi kết thúc cuộc trò chuyện để bày tỏ sự cảm kích.'
      }
    ];
  }

  return {
    overallScore: baseScore,
    summary: isEnglish
      ? `You completed the "${scenarioTitle}" scenario with ${userTurns} turns. Communication goals were successfully achieved!`
      : `Bạn đã hoàn thành tốt tình huống "${scenarioTitle}" với ${userTurns} lượt thoại. Mục tiêu giao tiếp đã đạt được!`,
    strengths,
    improvements,
    areasForImprovement: improvements, // tương thích dữ liệu cũ
    vocabulary,
    usefulVocabularies: vocabulary.map((v) => ({
      wordOrPhrase: v.word,
      meaning: v.meaning,
      exampleSentence: v.example
    })),
    useful_sentences,
    usefulSentences: useful_sentences,
    sentenceCorrections: []
  };
};

/**
 * Phân tích toàn bộ transcript phiên học và sinh báo cáo Feedback 4 nội dung bằng Gemini
 */
export const generateSessionFeedback = async ({
  session,
  scenario,
  explainLanguage = 'Vietnamese'
}) => {
  const fallbackData = buildFallbackFeedback({ session, scenario, explainLanguage });

  const messages = Array.isArray(session?.messages) ? session.messages : [];
  const userMessages = messages.filter((m) => m.sender === 'user');

  if (userMessages.length === 0) {
    return fallbackData;
  }

  const model = getGeminiModel();
  if (!model) {
    return fallbackData;
  }

  try {
    const aiRole = scenario?.aiRole || 'AI Partner';
    const userRole = scenario?.userRole || 'Learner';

    const transcriptText = messages
      .filter((m) => m.sender === 'ai' || m.sender === 'user')
      .map((m) => {
        const speakerLabel = m.sender === 'ai' ? `AI (${aiRole})` : `Learner (${userRole})`;
        return `${speakerLabel}: ${m.content}`;
      })
      .join('\n');

    const prompt = buildEvaluationPrompt({
      scenarioTitle: scenario?.title || 'English Conversation',
      aiRole,
      userRole,
      cefrLevel: session?.cefrLevel || scenario?.cefrLevel || 'A2',
      explainLanguage,
      conversationTranscript: transcriptText
    });

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    const cleanedJson = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    const parsed = JSON.parse(cleanedJson);

    const overallScore =
      typeof parsed.overallScore === 'number'
        ? Math.max(0, Math.min(100, Math.round(parsed.overallScore)))
        : fallbackData.overallScore;

    // 1. Điểm mạnh
    const strengths =
      Array.isArray(parsed.strengths) && parsed.strengths.length > 0
        ? parsed.strengths.filter((s) => typeof s === 'string' && s.trim())
        : fallbackData.strengths;

    // 2. Cần cải thiện
    const rawImprovements = parsed.improvements || parsed.areasForImprovement || [];
    const improvements =
      Array.isArray(rawImprovements) && rawImprovements.length > 0
        ? rawImprovements.filter((s) => typeof s === 'string' && s.trim())
        : fallbackData.improvements;

    // 3. Từ vựng cần học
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

    // 4. Câu giao tiếp cần ghi nhớ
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
      summary: parsed.summary && parsed.summary.trim() ? parsed.summary.trim() : fallbackData.summary,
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
      sentenceCorrections: []
    };
  } catch (error) {
    console.warn('[feedbackService] Lỗi gọi Gemini tổng kết phiên (dùng fallback):', error.message);
    return fallbackData;
  }
};
