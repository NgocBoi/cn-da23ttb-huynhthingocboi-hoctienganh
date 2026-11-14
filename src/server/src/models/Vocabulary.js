import mongoose from 'mongoose';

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
    scenarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scenario',
      default: null
    },
    collectionName: {
      type: String,
      trim: true,
      default: ''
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

export const Vocabulary = mongoose.model('Vocabulary', vocabularySchema);
export default Vocabulary;
