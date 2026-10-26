const mongoose = require('mongoose');

const scenarioSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    titleVi: { type: String, required: true },
    category: {
      type: String,
      enum: ['work', 'travel', 'medical', 'academic', 'social'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['A1', 'A2', 'B1', 'B2', 'C1'],
      required: true,
    },
    estimatedMinutes: { type: Number, default: 10 },
    description: { type: String, required: true },
    descriptionVi: { type: String },
    aiPersona: {
      name: { type: String, required: true },
      role: { type: String, required: true },
      personality: { type: String, required: true },
      accent: { type: String, default: 'American' },
    },
    systemPrompt: { type: String, required: true },
    openingLine: { type: String, required: true },
    vocabulary: [{ word: String, meaning: String, example: String }],
    icon: { type: String, default: '💬' },
    tags: [{ type: String }],
    isActive: { type: Boolean, default: true },
    totalCompletions: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Scenario', scenarioSchema);
