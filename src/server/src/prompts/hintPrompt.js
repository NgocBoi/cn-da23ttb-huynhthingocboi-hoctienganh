/**
 * Prompt Sinh Gợi Ý (Hint Generation Prompt - Đa Ngôn Ngữ) theo PRD mục 10.2
 */
export const buildHintPrompt = ({
  scenarioTitle,
  aiRole,
  userRole,
  cefrLevel = 'A2',
  lastAiMessage = '',
  explainLanguage = 'Vietnamese'
}) => {
  return `You are an encouraging and supportive English conversation coach.
Scenario: "${scenarioTitle}"
AI Role: "${aiRole}" | Learner Role: "${userRole}"
Target CEFR Level: ${cefrLevel}
Latest question or statement from AI: "${lastAiMessage}"
Explanation Language: ${explainLanguage} (Write all keyword explanations and general tips strictly in ${explainLanguage}).

Provide a practical, contextual hint to help the learner formulate their own answer without giving away the entire response.

Return a valid JSON object matching this exact schema:
{
  "keywords": [
    {
      "phrase": "<Useful English word or phrase>",
      "meaning": "<Short meaning translated or explained in ${explainLanguage}>"
    }
  ],
  "sampleResponses": [
    "<Natural English example sentence appropriate for ${cefrLevel}>",
    "<Alternative polite English sentence>"
  ],
  "explanation": "<Brief tip in ${explainLanguage} on how to respond naturally to this specific situation>"
}`;
};
