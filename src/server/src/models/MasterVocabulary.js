import mongoose from 'mongoose';

export const VALID_TOPICS = [
  'Daily Life',
  'Food & Dining',
  'Shopping',
  'Travel',
  'Social & Hobbies',
  'Health',
  'Work',
  'General'
];

export const VALID_SOURCES = ['oxford3000', 'oxford5000', 'ngsl', 'scenario', 'admin'];

const masterVocabularySchema = new mongoose.Schema(
  {
    word: {
      type: String,
      required: true,
      trim: true
    },
    wordLower: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    sources: {
      type: [String],
      enum: VALID_SOURCES,
      default: []
    },
    cefrLevel: {
      type: String,
      enum: ['A1', 'A2', 'B1', 'B2', 'C1', ''],
      default: ''
    },
    ngslRank: {
      type: Number,
      default: null
    },
    partOfSpeech: {
      type: String,
      trim: true,
      default: ''
    },
    phonetic: {
      type: String,
      trim: true,
      default: ''
    },
    definitionEn: {
      type: String,
      trim: true,
      default: ''
    },
    meaningVi: {
      type: String,
      trim: true,
      default: ''
    },
    exampleEn: {
      type: String,
      trim: true,
      default: ''
    },
    exampleVi: {
      type: String,
      trim: true,
      default: ''
    },
    audioUrl: {
      type: String,
      trim: true,
      default: ''
    },
    topics: {
      type: [String],
      enum: VALID_TOPICS,
      default: ['General']
    },
    scenarioSlugs: {
      type: [String],
      default: []
    },
    coreScenarioSlugs: {
      type: [String],
      default: []
    },
    metadataStatus: {
      type: String,
      enum: ['complete', 'needs_vi', 'needs_en_meta'],
      default: 'needs_vi'
    },
    status: {
      type: String,
      enum: ['published', 'draft', 'archived'],
      default: 'published'
    },
    isCuratedByAdmin: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

masterVocabularySchema.index({ topics: 1, status: 1, cefrLevel: 1 });
masterVocabularySchema.index({ scenarioSlugs: 1, status: 1 });
masterVocabularySchema.index({ coreScenarioSlugs: 1, status: 1 });
masterVocabularySchema.index({ sources: 1, cefrLevel: 1 });
masterVocabularySchema.index({ ngslRank: 1 });

export const MasterVocabulary = mongoose.model('MasterVocabulary', masterVocabularySchema);
export default MasterVocabulary;
