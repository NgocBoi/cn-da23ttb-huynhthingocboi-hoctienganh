import { getGeminiModel } from '../config/gemini.js';
import { buildEvaluationPrompt } from '../prompts/evaluationPrompt.js';

/**
 * Tạo đánh giá dự phòng thông minh dựa trên dữ liệu thực của phiên hội thoại khi Gemini offline/quota
 */
const buildFallbackFeedback = ({ session, scenario, explainLanguage = 'Vietnamese' }) => {
  const isEnglish = explainLanguage.toLowerCase().includes('english');
  const messages = Array.isArray(session?.messages) ? session.messages : [];
  const userMessages = messages.filter((m) => m.sender === 'user');
  const userTurns = userMessages.length;

  const totalObj = scenario?.objectives?.length || 5;
  const completedObj = session?.completedObjectives?.length || Math.min(totalObj, Math.max(1, userTurns));

  // Tính điểm dựa trên số lượt phản hồi và mục tiêu đạt được
  const baseScore = userTurns === 0 ? 45 : Math.min(95, 68 + userTurns * 6 + completedObj * 3);

  const sampleVocabs =
    Array.isArray(scenario?.sampleVocabularies) && scenario.sampleVocabularies.length > 0
      ? scenario.sampleVocabularies.map((v) => ({
          wordOrPhrase: v.wordOrPhrase,
          phonetic: v.phonetic || '',
          meaning: v.meaning,
          exampleSentence: v.exampleSentence || ''
        }))
      : [
          {
            wordOrPhrase: 'I would appreciate it if...',
            phonetic: '/aɪ wʊd əˈpriːʃieɪt ɪt ɪf/',
            meaning: isEnglish ? 'Polite expression to make a request' : 'Cấu trúc lịch sự khi nhờ hỗ trợ',
            exampleSentence: 'I would appreciate it if you could check that for me.'
          },
          {
            wordOrPhrase: 'Could I have...',
            phonetic: '/kʊd aɪ hæv/',
            meaning: isEnglish ? 'Polite way to ask for something' : 'Cách hỏi xin/gọi món lịch sự',
            exampleSentence: 'Could I have a receipt, please?'
          }
        ];

  // Tạo gợi ý nâng cấp câu từ chính các câu thực tế người học đã nói
  const sentenceCorrections = userMessages.slice(0, 3).map((msg) => {
    const raw = msg.content.trim();
    const endsWithPunctuation = /[.!?]$/.test(raw);
    const hasPlease = /please|thank|could|would/i.test(raw);

    let better = raw;
    if (!endsWithPunctuation) better += '.';
    if (!hasPlease && raw.split(' ').length < 8) {
      better = `Could you please help me with this: ${raw.charAt(0).toLowerCase() + raw.slice(1)}${endsWithPunctuation ? '' : '?'}`;
    } else if (!hasPlease) {
      better = `${raw.replace(/[.!?]+$/, '')}, please.`;
    }

    return {
      userSentence: raw,
      betterSentence: better === raw ? `Certainly! ${raw}` : better,
      explanation: isEnglish
        ? 'Adding polite markers or transitional phrases makes your spoken English sound more natural and courteous.'
        : 'Bổ sung từ nối lịch sự hoặc cấu trúc câu đầy đủ giúp lời thoại tự nhiên, chuẩn ngữ điệu giao tiếp bản xứ hơn.'
    };
  });

  if (isEnglish) {
    return {
      overallScore: baseScore,
      summary:
        userTurns > 0
          ? `Great effort completing the "${scenario?.title || 'Role-play'}" scenario! You communicated your main ideas clearly across ${userTurns} conversational turns.`
          : `You started the "${scenario?.title || 'Role-play'}" scenario. Try engaging in more turns next time to receive detailed sentence-by-sentence feedback.`,
      strengths: [
        'Responded directly to the conversational context and stayed in role.',
        'Used clear and understandable vocabulary suitable for the situation.'
      ],
      areasForImprovement: [
        'Expand your sentences with polite modal verbs (such as "Could I...", "Would it be possible...") for higher naturalness.',
        'Incorporate more scenario-specific collocations to enrich your expression.'
      ],
      sentenceCorrections,
      usefulVocabularies: sampleVocabs
    };
  }

  return {
    overallScore: baseScore,
    summary:
      userTurns > 0
        ? `Bạn đã hoàn thành tốt tình huống "${scenario?.title || 'Giao tiếp thực tế'}" với ${userTurns} lượt phản xạ rõ ràng, bám sát ngữ cảnh nhân vật.`
        : `Bạn vừa kết thúc sớm tình huống "${scenario?.title || 'Giao tiếp'}". Hãy thực hành đối thoại nhiều lượt hơn ở lần tới để nhận phân tích chi tiết từng câu nhé!`,
    strengths: [
      'Phản xạ đúng trọng tâm ngữ cảnh và giữ đúng vai trò giao tiếp.',
      'Diễn đạt ý chính rõ ràng, giúp cuộc hội thoại diễn ra tự nhiên.'
    ],
    areasForImprovement: [
      'Có thể mở rộng câu trả lời bằng các cấu trúc lịch sự ("Could I have...", "Would you mind...") để tăng độ tự nhiên.',
      'Chủ động vận dụng thêm các cụm từ vựng theo chủ đề để nâng cao điểm từ vựng.'
    ],
    sentenceCorrections,
    usefulVocabularies: sampleVocabs
  };
};

/**
 * Phân tích toàn bộ transcript phiên học và sinh báo cáo Feedback 4 khía cạnh bằng Gemini
 */
export const generateSessionFeedback = async ({
  session,
  scenario,
  explainLanguage = 'Vietnamese'
}) => {
  const fallbackData = buildFallbackFeedback({ session, scenario, explainLanguage });

  const messages = Array.isArray(session?.messages) ? session.messages : [];
  const userMessages = messages.filter((m) => m.sender === 'user');

  // Nếu người học chưa nói câu nào thì trả ngay bản đánh giá khích lệ mà không tốn quota AI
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
      scenarioTitle: scenario?.title || 'English Role-play Conversation',
      aiRole,
      userRole,
      cefrLevel: session?.cefrLevel || scenario?.cefrLevel || 'A2',
      explainLanguage,
      conversationTranscript: transcriptText
    });

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const parsed = JSON.parse(responseText);

    const overallScore =
      typeof parsed.overallScore === 'number'
        ? Math.max(0, Math.min(100, Math.round(parsed.overallScore)))
        : fallbackData.overallScore;

    return {
      overallScore,
      summary:
        parsed.summary && parsed.summary.trim() ? parsed.summary.trim() : fallbackData.summary,
      strengths:
        Array.isArray(parsed.strengths) && parsed.strengths.length > 0
          ? parsed.strengths
          : fallbackData.strengths,
      areasForImprovement:
        Array.isArray(parsed.areasForImprovement) && parsed.areasForImprovement.length > 0
          ? parsed.areasForImprovement
          : fallbackData.areasForImprovement,
      sentenceCorrections: Array.isArray(parsed.sentenceCorrections)
        ? parsed.sentenceCorrections.filter(
            (c) => c && c.userSentence && c.betterSentence && c.explanation
          )
        : fallbackData.sentenceCorrections,
      usefulVocabularies:
        Array.isArray(parsed.usefulVocabularies) && parsed.usefulVocabularies.length > 0
          ? parsed.usefulVocabularies.filter((v) => v && v.wordOrPhrase && v.meaning)
          : fallbackData.usefulVocabularies
    };
  } catch (error) {
    console.warn('[feedbackService] Lỗi gọi Gemini chấm điểm (dùng fallback):', error.message);
    return fallbackData;
  }
};
