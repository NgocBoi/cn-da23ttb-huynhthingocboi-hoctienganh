/**
 * Prompt Đánh Giá Tổng Kết Sau Khi Kết Thúc Luyện Tập
 * Trả lời 3 câu hỏi cốt lõi:
 *  1. Mình đã làm tốt điều gì? (whatWentWell)
 *  2. Mình đang gặp khó khăn ở đâu? (whereStruggled)
 *  3. Lần tiếp theo mình nên cải thiện điều gì? (nextTimeImprove)
 * Và phân tích theo dữ liệu thực tế (KHÔNG đánh giá phát âm giả vì chỉ có bản ghi văn bản).
 */
export const buildEvaluationPrompt = ({
  scenarioTitle,
  aiRole,
  userRole,
  cefrLevel = 'A2',
  explainLanguage = 'Vietnamese',
  conversationTranscript = '',
  targetVocabularies = [],
  objectives = []
}) => {
  const vocabListText =
    targetVocabularies.length > 0 ? targetVocabularies.join(', ') : 'None specified';
  const objectivesText =
    objectives.length > 0
      ? objectives.map((o, idx) => `${idx + 1}. ${typeof o === 'string' ? o : o?.en || o?.vi || ''}`).join('\n')
      : 'Complete the role-play naturally';

  return `You are an expert English language assessor and conversational coach.
Analyze the following role-play transcript between a learner (${userRole}) and an AI partner (${aiRole}) in the scenario "${scenarioTitle}".
Target CEFR Level: ${cefrLevel}
Explanation Language: ${explainLanguage} (Write all explanations, summaries, and reflections in ${explainLanguage}; keep English words, examples, and corrected sentences in natural English).

Lesson Target Vocabularies: ${vocabListText}
Lesson Objectives:
${objectivesText}

Full Conversation Transcript:
${conversationTranscript}

STRICT EVALUATION RULES:
1. EVIDENCE-ONLY FEEDBACK (CRITICAL): Base EVERY assessment strictly on what is observable in the text transcript above.
2. NEVER ASSESS PRONUNCIATION ACCURACY: Do NOT claim the learner pronounced sounds well or poorly, because you only have text transcript data (not phonetic audio analysis).
3. DISTINGUISH REAL GRAMMAR ERRORS FROM CHAT PUNCTUATION: Do not invent grammar mistakes for missing capitalization or missing periods in spoken STT text. Only report actual grammatical errors that appear in learner utterances. If none appear, leave "grammarCorrections" empty [].
4. ACCEPT NATURAL SHORT ANSWERS: Short contextual answers (e.g., "An iced latte, please", "To go", "No, thank you") are valid in spoken English. Praise them when appropriate.
5. ANSWER 3 LEARNER QUESTIONS CLEARLY in ${explainLanguage}:
   - whatWentWell: What did the learner do well?
   - whereStruggled: Where did the learner struggle or hesitate (e.g., short replies, unused vocabulary, grammar error, unanswered prompt)? If nothing struggled, state honestly that they handled the turns smoothly.
   - nextTimeImprove: What concrete action or knowledge should they focus on next time?

Return a valid JSON object matching this exact schema:
{
  "overallScore": 85,
  "summary": "<Concise, honest 1-2 sentence summary written in ${explainLanguage}>",
  "threeQuestions": {
    "whatWentWell": "<Direct answer to 'What did I do well?' in ${explainLanguage}>",
    "whereStruggled": "<Direct answer to 'Where did I struggle?' in ${explainLanguage}>",
    "nextTimeImprove": "<Direct answer to 'What should I improve next time?' in ${explainLanguage}>"
  },
  "strengths": [
    "<Observable strength from transcript in ${explainLanguage}>"
  ],
  "improvements": [
    "<Observable area to improve from transcript in ${explainLanguage}>"
  ],
  "grammarCorrections": [
    {
      "userSentence": "<Exact learner sentence from transcript with an actual grammar error>",
      "correctedSentence": "<Natural grammatically accurate version>",
      "explanation": "<Short explanation in ${explainLanguage}>"
    }
  ],
  "communicationNote": "<Assessment of contextual appropriateness and naturalness of learner replies in ${explainLanguage}>",
  "recommendationNote": "<Specific vocabulary, sentence patterns, or scenario parts recommended to review/retry in ${explainLanguage}>",
  "vocabulary": [
    {
      "word": "<Key English word or phrase relevant to this scenario>",
      "meaning": "<Clear meaning in ${explainLanguage}>",
      "example": "<Natural English example sentence>"
    }
  ],
  "useful_sentences": [
    {
      "english": "<Useful English sentence for this scenario>",
      "vietnamese": "<Translation in ${explainLanguage}>",
      "context": "<When to use it in ${explainLanguage}>"
    }
  ]
}`;
};
