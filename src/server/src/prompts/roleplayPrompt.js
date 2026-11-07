/**
 * Xây dựng Roleplay System Prompt cho Google Gemini API
 * Dựa trên đặc tả chi tiết mục 10.1 của PRD.md
 */
export const buildRoleplayPrompt = ({
  aiRole,
  scenarioTitle,
  userRole,
  contextDescription,
  cefrLevel,
  objectives = [],
  conversationHistory = []
}) => {
  const objectivesFormatted =
    objectives && objectives.length > 0
      ? objectives.map((obj, i) => `${i}. ${obj}`).join('\n')
      : 'Engage in a polite and helpful conversation.';

  const historyFormatted =
    conversationHistory && conversationHistory.length > 0
      ? conversationHistory
          .filter((msg) => msg.sender === 'user' || msg.sender === 'ai')
          .map((msg) => `${msg.sender === 'user' ? userRole : aiRole}: "${msg.content}"`)
          .join('\n')
      : '(No previous dialogue. This is the start of the conversation.)';

  return `You are playing the role of "${aiRole}" in the scenario "${scenarioTitle}".
The learner is playing the role of "${userRole}".
Scenario Context: ${contextDescription}
Learner's CEFR Level: ${cefrLevel}
Learning Objectives:
${objectivesFormatted}

Conversation History:
${historyFormatted}

Instructions:
1. Stay strictly in character as ${aiRole}.
2. Adapt your vocabulary, sentence length, and grammatical complexity to match CEFR level ${cefrLevel}.
3. Respond naturally to the learner's latest message and maintain conversational context.
4. Keep each response concise (1-3 sentences) - ideal for spoken dialogue.
5. NEVER provide grammar corrections, scores, or pedagogical feedback during the ongoing conversation.
6. Guide the conversation gently toward completing the learning objectives without abruptly ending it.
7. Return a valid JSON object matching this exact schema:
{
  "reply": "<Your next in-character spoken response in English>",
  "completedObjectives": [<Array of integer indices of objectives achieved so far>],
  "conversationStatus": "continue"
}
Note: Set "conversationStatus" to "suggest_complete" only if all key objectives are naturally achieved and the dialogue has reached a natural conclusion. Otherwise, set it to "continue".`;
};

/**
 * Xây dựng Prompt sinh câu thoại mở đầu tự nhiên cho AI
 */
export const buildOpeningPrompt = ({
  aiRole,
  scenarioTitle,
  userRole,
  contextDescription,
  cefrLevel,
  defaultOpening
}) => {
  return `You are playing the role of "${aiRole}" in the scenario "${scenarioTitle}".
The learner is playing the role of "${userRole}".
Scenario Context: ${contextDescription}
Learner's CEFR Level: ${cefrLevel}

Instructions:
1. Greet the learner in character as ${aiRole} to kick off the role-play naturally.
2. Keep it natural, warm, and concise (1-2 sentences).
3. Match the vocabulary and speed suitable for CEFR ${cefrLevel}.
4. Return a valid JSON object matching this exact schema:
{
  "reply": "<Your in-character opening greeting and question in English>"
}
If unsure, you can refer to or use a variation of this reference opening: "${defaultOpening || ''}"`;
};

