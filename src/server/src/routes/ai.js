const express = require('express');
const { protect } = require('../middleware/auth');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// POST /api/ai/chat — send a message in a scenario and get AI response + analysis
router.post('/chat', protect, async (req, res) => {
  try {
    const { userMessage, history, scenario } = req.body;

    if (!userMessage || !scenario) {
      return res.status(400).json({ success: false, message: 'userMessage and scenario required.' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    // Build chat with history
    const chat = model.startChat({
      history: (history || []).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      systemInstruction: scenario.systemPrompt,
    });

    // Get conversational reply
    const result = await chat.sendMessage(userMessage);
    const aiReply = result.response.text();

    // Analyze user's English with a separate prompt
    const analysisModel = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const analysisPrompt = `
You are an English language analysis assistant. Analyze the following English sentence from a Vietnamese learner.
Sentence: "${userMessage}"

Return ONLY valid JSON (no markdown, no explanation) in this exact format:
{
  "pronunciationScore": <number 0-100, estimate based on common Vietnamese learner errors>,
  "fluencyScore": <number 0-100>,
  "grammarScore": <number 0-100>,
  "vocabularyScore": <number 0-100>,
  "grammarIssues": [
    {"original": "<wrong part>", "suggestion": "<correct form>", "explanation": "<brief explanation in Vietnamese>"}
  ],
  "vocabularyHighlights": [
    {"word": "<interesting/advanced word used>", "meaning": "<English meaning>"}
  ],
  "quickTip": "<one short improvement tip in Vietnamese>"
}`;

    const analysisResult = await analysisModel.generateContent(analysisPrompt);
    let analysis = {};
    try {
      const raw = analysisResult.response.text().replace(/```json|```/g, '').trim();
      analysis = JSON.parse(raw);
    } catch {
      analysis = {
        pronunciationScore: 70,
        fluencyScore: 70,
        grammarScore: 70,
        vocabularyScore: 70,
        grammarIssues: [],
        vocabularyHighlights: [],
        quickTip: '',
      };
    }

    res.json({
      success: true,
      aiReply,
      analysis,
    });
  } catch (err) {
    console.error('AI chat error:', err.message);
    res.status(500).json({ success: false, message: 'AI service error: ' + err.message });
  }
});

// POST /api/ai/feedback — generate full session feedback report
router.post('/feedback', protect, async (req, res) => {
  try {
    const { messages, scenario, durationMinutes } = req.body;
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const conversation = messages
      .map((m) => `${m.role === 'user' ? 'Learner' : 'AI'}: ${m.content}`)
      .join('\n');

    const prompt = `
You are an English speaking coach. Analyze this conversation (${durationMinutes} minutes) between a Vietnamese learner and an AI in the context of "${scenario.title}".

CONVERSATION:
${conversation}

Return ONLY valid JSON in this exact format:
{
  "scores": {
    "pronunciation": <0-100>,
    "fluency": <0-100>,
    "grammar": <0-100>,
    "vocabulary": <0-100>
  },
  "feedback": {
    "strengths": ["<strength 1 in Vietnamese>", "<strength 2>"],
    "improvements": ["<improvement 1 in Vietnamese>", "<improvement 2>"],
    "tips": ["<practical tip 1 in Vietnamese>", "<tip 2>"],
    "summary": "<2-3 sentence overall summary in Vietnamese>"
  },
  "newWordsLearned": [
    {"word": "<word>", "meaning": "<Vietnamese meaning>"}
  ]
}`;

    const result = await model.generateContent(prompt);
    let feedback = {};
    try {
      const raw = result.response.text().replace(/```json|```/g, '').trim();
      feedback = JSON.parse(raw);
    } catch {
      feedback = {
        scores: { pronunciation: 70, fluency: 70, grammar: 70, vocabulary: 70 },
        feedback: {
          strengths: ['Đã cố gắng giao tiếp bằng tiếng Anh'],
          improvements: ['Tiếp tục luyện tập thêm'],
          tips: ['Hãy luyện tập mỗi ngày để tiến bộ'],
          summary: 'Bạn đã hoàn thành buổi học. Hãy tiếp tục luyện tập để cải thiện.',
        },
        newWordsLearned: [],
      };
    }

    res.json({ success: true, ...feedback });
  } catch (err) {
    console.error('AI feedback error:', err.message);
    res.status(500).json({ success: false, message: 'AI service error: ' + err.message });
  }
});

module.exports = router;
