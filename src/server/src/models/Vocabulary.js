import mongoose from 'mongoose';

const vocabContextSchema = new mongoose.Schema(
  {
    scenarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scenario',
      default: null
    },
    scenarioTitle: {
      type: String,
      trim: true,
      default: ''
    },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ConversationSession',
      default: null
    },
    sentence: {
      type: String,
      trim: true,
      default: ''
    },
    savedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const vocabularySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    word: {
      type: String,
      required: [true, 'Từ vựng không được để trống'],
      trim: true
    },
    phonetic: {
      type: String,
      trim: true,
      default: ''
    },
    partOfSpeech: {
      type: String,
      trim: true,
      default: ''
    },
    meaning: {
      type: String,
      required: [true, 'Nghĩa tiếng Việt không được để trống'],
      trim: true
    },
    exampleSentence: {
      type: String,
      trim: true,
      default: ''
    },
    exampleTranslation: {
      type: String,
      trim: true,
      default: ''
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    audioUrl: {
      type: String,
      trim: true,
      default: ''
    },
    scenarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scenario',
      default: null
    },
    scenarioIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Scenario'
        }
      ],
      default: []
    },
    collectionName: {
      type: String,
      trim: true,
      default: ''
    },
    sourceType: {
      type: String,
      enum: ['scenario', 'preset', 'custom', 'manual'],
      default: 'manual'
    },
    sourceDataset: {
      type: String,
      trim: true,
      default: ''
    },
    cefrLevel: {
      type: String,
      trim: true,
      default: ''
    },
    masterVocabId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MasterVocabulary',
      default: null
    },
    topics: {
      type: [String],
      default: []
    },
    contexts: {
      type: [vocabContextSchema],
      default: []
    },
    spokenCount: {
      type: Number,
      default: 0,
      min: 0
    },
    lastSpokenAt: {
      type: Date,
      default: null
    },
    masteryStatus: {
      type: String,
      enum: ['new', 'learning', 'mastered'],
      default: 'new'
    },
    reviewCount: {
      type: Number,
      default: 0
    },
    lastReviewAccuracy: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },
    lastReviewedAt: {
      type: Date,
      default: null
    },
    nextReviewAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Compound index cho truy vấn nhiệm vụ hôm nay và tìm kiếm nhanh
vocabularySchema.index({ userId: 1, nextReviewAt: 1, masteryStatus: 1 });
vocabularySchema.index({ userId: 1, word: 1 }, { unique: true });
vocabularySchema.index({ userId: 1, scenarioIds: 1 });
vocabularySchema.index({ userId: 1, collectionName: 1 });
vocabularySchema.index({ userId: 1, topics: 1 });

export const Vocabulary = mongoose.model('Vocabulary', vocabularySchema);
export default Vocabulary;
