/**
 * Prompt Sinh Gợi Ý (Hint Generation Prompt)
 * Chỉ gợi ý từ vựng liên quan và cấu trúc câu mẫu dạng khung [...] để người học tự ghép ý.
 */
export const buildHintPrompt = ({
  scenarioTitle,
  aiRole,
  userRole,
  cefrLevel = 'A2',
  lastAiMessage = '',
  explainLanguage = 'Vietnamese',
  sampleVocabularies = [],
  sentencePatterns = [],
  communicationTips = []
}) => {
  const vocabHintList =
    Array.isArray(sampleVocabularies) && sampleVocabularies.length > 0
      ? sampleVocabularies
          .slice(0, 6)
          .map((v) => `${v.wordOrPhrase || v.word} (${v.meaning || ''})`)
          .join(', ')
      : 'Context-appropriate everyday English words';

  const patternHintList =
    Array.isArray(sentencePatterns) && sentencePatterns.length > 0
      ? sentencePatterns
          .slice(0, 5)
          .map((p) => `- "${p.structure || p.pattern}" (${p.purposeEn || p.purposeVi || ''})`)
          .join('\n')
      : '- Use short, polite everyday English frames';

  const tipHintList =
    Array.isArray(communicationTips) && communicationTips.length > 0
      ? `\nSpoken Tips:\n${communicationTips
          .slice(0, 2)
          .map((t) => `- Prefer "${t.natural}" over "${t.textbook}"`)
          .join('\n')}`
      : '';

  return `You are a supportive English conversation coach.
Scenario: "${scenarioTitle}"
AI Role: "${aiRole}" | Learner Role: "${userRole}"
Target CEFR Level: ${cefrLevel}
Latest question or statement from AI: "${lastAiMessage}"
Explanation Language: ${explainLanguage} (Write all meanings and structure purposes strictly in ${explainLanguage}).

Lesson Key Vocabulary: ${vocabHintList}
Lesson Spoken Patterns:
${patternHintList}${tipHintList}

Provide concise, contextual hints strictly tailored to this scenario and the latest AI turn consisting ONLY of:
1. Relevant vocabulary words/phrases to answer this turn.
2. Sentence pattern frames with bracketed blanks like [drink], [size], [time] so the learner forms their own sentence instead of reading a full canned script.

Return a valid JSON object matching this exact schema:
{
  "keywords": [
    {
      "phrase": "<Useful English word or phrase>",
      "meaning": "<Short meaning in ${explainLanguage}>"
    }
  ],
  "patterns": [
    {
      "structure": "<English sentence frame with [...] placeholder, e.g. I'd like + [item], please.>",
      "purpose": "<Very short purpose in ${explainLanguage}, e.g. Đặt món lịch sự>"
    }
  ]
}`;
};
