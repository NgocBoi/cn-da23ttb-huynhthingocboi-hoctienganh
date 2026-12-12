import mongoose from 'mongoose';

const speechMetadataSchema = new mongoose.Schema(
  {
    sttConfidence: {
      type: Number,
      min: 0,
      max: 1,
      default: null
    },
    audioDurationSeconds: {
      type: Number,
      min: 0,
      default: null
    },
    pronunciationAssessment: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    }
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true
    },
    clientMessageId: {
      type: String,
      default: null
    },
    sender: {
      type: String,
      required: true,
      enum: ['user', 'ai', 'system']
    },
    content: {
      type: String,
      required: [true, 'Nội dung tin nhắn không được để trống'],
      trim: true
    },
    inputMode: {
      type: String,
      enum: ['voice', 'text', 'system'],
      default: 'text'
    },
    audioUrl: {
      type: String,
      default: null
    },
    audioDuration: {
      type: Number,
      default: 0
    },
    speechMetadata: {
      type: speechMetadataSchema,
      default: null
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const sentenceCorrectionSchema = new mongoose.Schema(
  {
    userSentence: { type: String, required: true },
    betterSentence: { type: String, required: true },
    explanation: { type: String, required: true }
  },
  { _id: false }
);

const usefulVocabularySchema = new mongoose.Schema(
  {
    wordOrPhrase: { type: String, required: true },
    phonetic: { type: String, default: '' },
    meaning: { type: String, required: true },
    exampleSentence: { type: String, default: '' }
  },
  { _id: false }
);

const usefulSentenceSchema = new mongoose.Schema(
  {
    english: { type: String, required: true },
    vietnamese: { type: String, required: true },
    context: { type: String, default: '' }
  },
  { _id: false }
);

const feedbackSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending'
    },
    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },
    summary: {
      type: String,
      default: ''
    },
    strengths: {
      type: [String],
      default: []
    },
    areasForImprovement: {
      type: [String],
      default: []
    },
    sentenceCorrections: {
      type: [sentenceCorrectionSchema],
      default: []
    },
    usefulVocabularies: {
      type: [usefulVocabularySchema],
      default: []
    },
    usefulSentences: {
      type: [usefulSentenceSchema],
      default: []
    },
    hasPronunciationAnalysis: {
      type: Boolean,
      default: false
    },
    pronunciationSummary: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    generatedAt: {
      type: Date,
      default: null
    }
  },
  { _id: false, strict: false }
);

const conversationSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Phiên luyện tập phải gắn với một người dùng'],
      index: true
    },
    scenarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scenario',
      required: [true, 'Phiên luyện tập phải thuộc về một tình huống giao tiếp'],
      index: true
    },
    scenarioVersion: {
      type: Number,
      default: 1
    },
    scenarioSnapshot: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    cefrLevel: {
      type: String,
      required: true,
      enum: ['A1', 'A2', 'B1', 'B2', 'C1']
    },
    status: {
      type: String,
      required: true,
      enum: ['in_progress', 'completed', 'abandoned', 'failed'],
      default: 'in_progress',
      index: true
    },
    messages: {
      type: [messageSchema],
      default: []
    },
    feedback: {
      type: feedbackSchema,
      default: () => ({ status: 'pending' })
    },
    completedObjectives: {
      type: [Number],
      default: []
    },
    currentPhase: {
      type: String,
      enum: ['vocab', 'patterns', 'preparation', 'warmup', 'guided', 'surprise', 'report', 'completed'],
      default: 'vocab'
    },
    stageResults: {
      type: new mongoose.Schema(
        {
          preparation: {
            learnedVocabWords: { type: [String], default: [] },
            viewedVocabWords: { type: [String], default: [] },
            currentVocabIndex: { type: Number, default: 0 },
            learnedPatterns: { type: [String], default: [] },
            currentPatternIndex: { type: Number, default: 0 },
            completedAt: { type: Date, default: null }
          },
          vocabProgress: {
            viewedVocabWords: { type: [String], default: [] },
            currentVocabIndex: { type: Number, default: 0 },
            completedAt: { type: Date, default: null }
          },
          patternProgress: {
            learnedPatterns: { type: [String], default: [] },
            currentPatternIndex: { type: Number, default: 0 },
            completedAt: { type: Date, default: null }
          },
          warmup: {
            totalAttempts: { type: Number, default: 0 },
            repeatPassedCount: { type: Number, default: 0 },
            memoryPassedCount: { type: Number, default: 0 },
            items: { type: Array, default: [] },
            completedAt: { type: Date, default: null }
          },
          guidedConversation: {
            turnsCount: { type: Number, default: 0 },
            maxHintTierUsed: { type: Number, default: 0 },
            transferRetriesCompleted: { type: Number, default: 0 },
            weakWords: { type: [String], default: [] }
          },
          surpriseChallenge: {
            challengeType: { type: String, default: 'choice_change' },
            aiPrompt: { type: String, default: '' },
            userResponse: { type: String, default: '' },
            passed: { type: Boolean, default: false },
            feedbackNote: { type: String, default: '' },
            completedAt: { type: Date, default: null }
          }
        },
        { _id: false, strict: false }
      ),
      default: () => ({})
    },
    xpEarned: {
      type: Number,
      default: 0,
      min: 0
    },
    startedAt: {
      type: Date,
      default: Date.now
    },
    completedAt: {
      type: Date,
      default: null
    },
    durationSeconds: {
      type: Number,
      default: 0,
      min: 0
    },
    recordedBatchIds: {
      type: [String],
      default: []
    },
    dailyActiveSeconds: {
      type: Map,
      of: Number,
      default: {}
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Compound index tối ưu cho tải Lịch sử và Dashboard theo thời gian
conversationSessionSchema.index({ userId: 1, startedAt: -1 });
conversationSessionSchema.index({ userId: 1, scenarioId: 1 });
conversationSessionSchema.index({ userId: 1, isDeleted: 1 });

export const ConversationSession = mongoose.model(
  'ConversationSession',
  conversationSessionSchema
);
export default ConversationSession;

