const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  pronunciationScore: { type: Number, default: null },
  grammarIssues: [{ original: String, suggestion: String }],
  vocabularyHighlights: [{ word: String, meaning: String }],
});

const sessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    scenario: { type: mongoose.Schema.Types.ObjectId, ref: 'Scenario', required: true },
    messages: [messageSchema],
    durationMinutes: { type: Number, default: 0 },
    scores: {
      pronunciation: { type: Number, default: 0 },
      fluency: { type: Number, default: 0 },
      grammar: { type: Number, default: 0 },
      vocabulary: { type: Number, default: 0 },
      overall: { type: Number, default: 0 },
    },
    feedback: {
      strengths: [{ type: String }],
      improvements: [{ type: String }],
      tips: [{ type: String }],
      summary: { type: String, default: '' },
    },
    newWordsLearned: [{ word: String, meaning: String }],
    xpEarned: { type: Number, default: 0 },
    isCompleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Session', sessionSchema);
