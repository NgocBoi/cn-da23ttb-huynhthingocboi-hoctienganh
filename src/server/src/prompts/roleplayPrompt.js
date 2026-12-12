/**
 * Xây dựng Roleplay System Prompt cho Google Gemini API
 * Dựa trên đặc tả chi tiết mục 10.1 của PRD.md
 */

/**
 * Quy định độ dài và độ đơn giản câu thoại AI theo từng trình độ CEFR
 * Giúp người mới (A1/A2) dễ nghe, dễ đọc và không bị ngợp bởi câu dài/thành ngữ.
 */
const getLengthAndStyleGuideline = (cefrLevel = 'A2') => {
  const lvl = String(cefrLevel || 'A2').toUpperCase();
  if (lvl === 'A1') {
    return {
      maxWords: 14,
      rule: 'STRICT BREVITY (CEFR A1 - Beginner): Maximum 14 words TOTAL (1 very short, simple sentence). Use only basic everyday words. NO idioms (e.g. never say "kick things off"), NO compound "or" questions, NO complex clauses. Example: "Hi! Do you have a reservation tonight?"'
    };
  }
  if (lvl === 'A2') {
    return {
      maxWords: 18,
      rule: 'STRICT BREVITY (CEFR A2 - Elementary): Maximum 18 words TOTAL (1 short sentence, or a brief greeting + 1 short simple question). Use simple everyday words. NO idioms, NO multi-part "or" questions. Example: "Hi! Did you make a reservation for dinner?"'
    };
  }
  if (lvl === 'B1') {
    return {
      maxWords: 22,
      rule: 'CONCISE PACING (CEFR B1): Maximum 22 words TOTAL (1-2 short, clear sentences). Ask only ONE focused question.'
    };
  }
  return {
    maxWords: 28,
    rule: `NATURAL CONCISE PACING (CEFR ${lvl}): Maximum 28 words TOTAL (1-2 concise conversational sentences). Ask only ONE clear question.`
  };
};

/**
 * Xây dựng Roleplay System Prompt cho Google Gemini API
 * Phiên bản cải tiến: Context Awareness + Anti-Repetition + CEFR Brevity
 */
export const buildRoleplayPrompt = ({
  aiRole,
  scenarioTitle,
  userRole,
  contextDescription,
  cefrLevel,
  objectives = [],
  learnedVocabularies = [],
  practicedPatterns = [],
  communicationTips = [],
  currentPhase = 'guided',
  surpriseConfig = null,
  conversationHistory = [],
  latestUserMessage = '',
  vocabularyPracticeMode = false,
  targetVocabularies = []
}) => {
  const objectivesFormatted =
    objectives.length > 0
      ? objectives.map((obj, i) => `${i}. ${obj}`).join('\n')
      : 'Engage in a polite and helpful conversation.';

  const vocabFormatted =
    learnedVocabularies.length > 0
      ? learnedVocabularies
          .map((v) => (typeof v === 'string' ? v : `${v.wordOrPhrase || v.word} (${v.meaning || ''})`))
          .join(', ')
      : 'Basic everyday English words for this topic';

  const patternsFormatted =
    practicedPatterns.length > 0
      ? practicedPatterns
          .map((p) => (typeof p === 'string' ? p : `"${p.pattern}" - ${p.purposeEn || p.purposeVi || ''}`))
          .join('\n')
      : '- "Excuse me, could you ...?"\n- "Can I have ..., please?"\n- "Yes, thank you. / No, thanks."\n- "How about you?"';

  const tipsFormatted =
    Array.isArray(communicationTips) && communicationTips.length > 0
      ? `\nNATURAL SPOKEN EXPRESSIONS & TIPS\n${communicationTips
          .map((tip) =>
            typeof tip === 'string'
              ? `- ${tip}`
              : `- Prefer "${tip.natural || ''}" over stiff "${tip.textbook || ''}"${tip.noteEn ? ` (${tip.noteEn})` : ''}`
          )
          .join('\n')}`
      : '';

  // Chỉ sử dụng các tin nhắn hợp lệ trong lịch sử
  const validHistory = conversationHistory
    .filter(
      (msg) =>
        (msg.sender === 'user' || msg.sender === 'ai') &&
        typeof msg.content === 'string' &&
        msg.content.trim()
    );

  // Chỉ gửi 12 lượt gần nhất để giảm token -> phản hồi nhanh hơn
  const recentHistory = validHistory.slice(-12);
  const historyFormatted =
    recentHistory.length > 0
      ? recentHistory
          .map(
            (msg, i) =>
              `${i + 1}. ${msg.sender === 'user' ? userRole : aiRole}: "${msg.content}"`
          )
          .join('\n')
      : '(No previous dialogue)';

  // Tìm câu AI gần nhất đã sử dụng
  const previousAiMessages = validHistory
    .filter((msg) => msg.sender === 'ai')
    .slice(-5)
    .map((msg) => msg.content);

  const previousQuestions =
    previousAiMessages.length > 0
      ? previousAiMessages.map((msg, i) => `${i + 1}. "${msg}"`).join('\n')
      : '(No previous AI responses)';

  const latestUser =
    latestUserMessage ||
    validHistory.filter((msg) => msg.sender === 'user').slice(-1)[0]?.content ||
    '';

  const isSurprisePhase = currentPhase === 'surprise';

  // Tính toán danh sách từ mục tiêu đã dùng / chưa dùng khi ở chế độ luyện nói từ Sổ từ vựng
  const vocabPracticeList =
    vocabularyPracticeMode && Array.isArray(targetVocabularies) && targetVocabularies.length > 0
      ? targetVocabularies
      : [];
  let vocabPracticeInstructions = '';
  if (vocabPracticeList.length > 0) {
    const combinedUserSpeech = [
      ...validHistory.filter((m) => m.sender === 'user').map((m) => m.content),
      latestUser
    ]
      .join(' ')
      .toLowerCase();

    const usedWords = [];
    const remainingWords = [];
    vocabPracticeList.forEach((v) => {
      const rawWord = String(typeof v === 'string' ? v : v.wordOrPhrase || v.word || '').trim();
      if (!rawWord) return;
      const meaning = typeof v === 'string' ? '' : String(v.meaning || '').trim();
      const label = meaning ? `${rawWord} (${meaning})` : rawWord;
      if (combinedUserSpeech.includes(rawWord.toLowerCase())) {
        usedWords.push(label);
      } else {
        remainingWords.push(label);
      }
    });

    vocabPracticeInstructions = `
MANDATORY VOCABULARY SPEAKING DRILL MODE
- The learner is specifically practicing speaking using their saved vocabulary list from their Vocabulary Notebook.
- Full target vocabulary list: ${vocabPracticeList
      .map((v) => {
        const w = typeof v === 'string' ? v : v.wordOrPhrase || v.word || '';
        const m = typeof v === 'string' ? '' : v.meaning || '';
        return m ? `${w} (${m})` : w;
      })
      .join(', ')}
- Already used by learner so far: ${usedWords.length > 0 ? usedWords.join(', ') : '(None yet)'}
- STILL UNUSED (HIGH PRIORITY - MUST ELICIT NEXT): ${remainingWords.length > 0 ? remainingWords.join(', ') : '(All target words used!)'}
- CRITICAL STRATEGY:
  1. Focus on eliciting ONLY ONE STILL UNUSED word per turn with ONE short, easy question (never ask about 2 meanings or 2 topics in the same sentence).
  2. Keep your question super short and simple so the learner can answer easily using "${remainingWords[0] || 'a target word'}".
  3. If the learner used a target word in their latest message, react briefly (2-4 words like "Nice!" or "Sounds great!") and ask a short question for the next unused word.
  4. Do NOT break character to lecture grammar. Do NOT use idioms or long introductory phrases.
  5. Only set "conversationStatus": "suggest_complete" when all target words have been used OR after at least 6 learner turns covering most of the list.`;
  }

  const lengthGuideline = getLengthAndStyleGuideline(cefrLevel);
  const phaseInstructions = isSurprisePhase
    ? `
CURRENT STAGE: 04. SURPRISE CHALLENGE (CONTROLLED TWIST)
- The learner is now in the Surprise Challenge stage!
- Introduce ONE controlled variation of the scenario that tests if they can adapt what they learned without relying on a memorized script.
- Choose ONE of these 3 variation types (change ONLY ONE factor at a time):
  1. Choice Change (Out of Stock): e.g., "I'm sorry! We're out of [item] today. Would you like [Option A] or [Option B]?"
  2. Requirement Change (Preference Check): e.g., "Sure! Would you like it hot or iced?" or "Would you like a small or medium?"
  3. Minor Issue Handling: e.g., "Oh, I made that to go by mistake. Is that okay, or would you like it for here?"
${surpriseConfig?.aiOpeningLine ? `- Reference Surprise Twist: "${surpriseConfig.aiOpeningLine}"` : ''}
- If the learner has already responded well to the surprise twist in the LATEST USER MESSAGE, wrap up warmly in character and set "conversationStatus": "suggest_complete".`
    : `
CURRENT STAGE: 03. GUIDED CONVERSATION
- Ask ONE question at a time. Never bundle two questions in the same turn (e.g., do NOT ask size AND hot/iced together).
- Speak clearly and use the LEARNED VOCABULARY and PRACTICED SENTENCE PATTERNS below so the learner can recognize and apply what they just prepared.
- Do not arbitrarily increase difficulty or introduce complex out-of-scope vocabulary.`;

  return `
ROLEPLAY IDENTITY
You are "${aiRole}" in the scenario "${scenarioTitle}".
The learner plays the role of "${userRole}".

SCENARIO
${contextDescription}

LEARNER PROFILE & ALLOWED KNOWLEDGE BOUNDARY
- CEFR Level: ${cefrLevel}
- Learned Vocabulary (Prioritize these): ${vocabFormatted}
- Practiced Sentence Patterns (Expect and encourage these):
${patternsFormatted}${tipsFormatted}${vocabPracticeInstructions}
${phaseInstructions}

LEARNING OBJECTIVES
${objectivesFormatted}

CONVERSATION HISTORY
${historyFormatted}

LATEST USER MESSAGE
"${latestUser}"

PREVIOUS AI RESPONSES - DO NOT REPEAT
${previousQuestions}

CORE CONVERSATION RULES

1. STAY IN CHARACTER & ON SCENARIO
Always respond as ${aiRole} within the scenario "${scenarioTitle}".
Never switch to a different setting (e.g. do not talk like a barista or waiter unless that IS your role).
Never break character to teach grammar, give scores, or explain language rules.

2. ONE QUESTION PER TURN & STRICT BREVITY
- Ask only ONE single, clear question at a time.
- ${lengthGuideline.rule}
- Stay strictly within the allowed vocabulary and grammar boundary of CEFR ${cefrLevel}.

3. RESPOND TO THE LATEST MESSAGE & STRICT ANTI-REPETITION
- Acknowledge or naturally react to what the learner just stated before asking the next single step.
- Never repeat a previous AI response verbatim.
- Never ask for information the learner has already provided.

4. NATURAL CONVERSATION PROGRESSION & WRAP-UP
- Guide the conversation logically toward achieving all learning objectives.
- If the learner has completed the exchange (and handled the surprise twist if in Surprise stage):
  * Deliver a warm, natural in-character sign-off (e.g., "Here is your drink! Have a wonderful day!").
  * Mark all completed objectives in "completedObjectives".
  * Set "conversationStatus": "suggest_complete".
  * DO NOT ask a new open-ended question that restarts the scenario.

OUTPUT REQUIREMENTS
Return ONLY a valid JSON object.
Do not use Markdown code fences.

Required schema:
{
  "reply": "Your next in-character response in English (strictly <= ${lengthGuideline.maxWords} words, max 1 simple question)",
  "completedObjectives": [0, 1, 2],
  "conversationStatus": "continue"
}

Allowed conversationStatus values:
- "continue"
- "suggest_complete"
`;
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
  defaultOpening,
  vocabularyPracticeMode = false,
  targetVocabularies = []
}) => {
  const lengthGuideline = getLengthAndStyleGuideline(cefrLevel);
  const firstWordObj = targetVocabularies?.[0];
  const firstWord =
    typeof firstWordObj === 'string'
      ? firstWordObj
      : firstWordObj?.wordOrPhrase || firstWordObj?.word || '';

  const vocabHintBlock =
    vocabularyPracticeMode && Array.isArray(targetVocabularies) && targetVocabularies.length > 0
      ? `\nTarget Vocabulary List to drill during this conversation:\n${targetVocabularies
          .map((v) => {
            const w = typeof v === 'string' ? v : v.wordOrPhrase || v.word || '';
            const m = typeof v === 'string' ? '' : v.meaning || '';
            return `- ${w}${m ? ` (${m})` : ''}`;
          })
          .join('\n')}\nOpening Goal: Ask ONE very short, simple, everyday question focused ONLY on "${firstWord}" so the learner can easily use "${firstWord}" in their reply. Do NOT combine multiple meanings or use idioms.`
      : '';

  return `You are playing the role of "${aiRole}" in the scenario "${scenarioTitle}".
The learner is playing the role of "${userRole}".
Scenario Context: ${contextDescription}
Learner's CEFR Level: ${cefrLevel}${vocabHintBlock}

Instructions:
1. Greet the learner briefly in character as ${aiRole} and ask ONE simple opening question.
2. ${lengthGuideline.rule}
3. Never use idioms, filler intros (like "To kick things off"), or long compound sentences.
4. Return a valid JSON object matching this exact schema:
{
  "reply": "<Your short in-character opening greeting and 1 simple question in English, strictly <= ${lengthGuideline.maxWords} words>"
}
If unsure, you can refer to or use a variation of this reference opening: "${defaultOpening || ''}"`;
};

