import mongoose from 'mongoose';

const sampleVocabularySchema = new mongoose.Schema(
  {
    wordOrPhrase: {
      type: String,
      required: [true, 'Từ hoặc cụm từ không được để trống'],
      trim: true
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
    meaning: {
      type: String,
      required: [true, 'Ý nghĩa không được để trống'],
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
    imageUrl: {
      type: String,
      trim: true,
      default: ''
    },
    visualIcon: {
      type: String,
      trim: true,
      default: '✨'
    }
  },
  { _id: false }
);

const patternExampleSchema = new mongoose.Schema(
  {
    en: { type: String, trim: true, default: '' },
    vi: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const sentencePatternSchema = new mongoose.Schema(
  {
    pattern: { type: String, required: true, trim: true },
    sentence: { type: String, default: '', trim: true },
    translation: { type: String, default: '', trim: true },
    purposeVi: { type: String, required: true, trim: true },
    purposeEn: { type: String, default: '', trim: true },
    example: { type: String, required: true, trim: true },
    situation: { type: String, default: '', trim: true },
    situationEn: { type: String, default: '', trim: true },
    whenToUse: { type: String, default: '', trim: true },
    whenToUseEn: { type: String, default: '', trim: true },
    explanation: { type: String, default: '', trim: true },
    explanationEn: { type: String, default: '', trim: true },
    structure: { type: String, default: '', trim: true },
    changeablePart: { type: String, default: '', trim: true },
    changeablePartEn: { type: String, default: '', trim: true },
    replaceableWords: { type: [String], default: [] },
    swapGuide: { type: String, default: '', trim: true },
    swapGuideEn: { type: String, default: '', trim: true },
    applyPrompt: { type: String, default: '', trim: true },
    applyPromptEn: { type: String, default: '', trim: true },
    applyTarget: { type: String, default: '', trim: true },
    examples: { type: [patternExampleSchema], default: [] },
    memoryPromptVi: { type: String, default: '', trim: true },
    memoryPromptEn: { type: String, default: '', trim: true },
    visualIcon: { type: String, default: '💬', trim: true },
    alternativeWords: { type: [String], default: [] }
  },
  { _id: false }
);

const communicationTipSchema = new mongoose.Schema(
  {
    textbook: { type: String, trim: true, default: '' },
    natural: { type: String, trim: true, default: '' },
    noteVi: { type: String, trim: true, default: '' },
    noteEn: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const surpriseChallengeSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['choice_change', 'requirement_change', 'issue_handling'],
      default: 'choice_change'
    },
    titleVi: { type: String, default: '', trim: true },
    titleEn: { type: String, default: '', trim: true },
    aiOpeningLine: { type: String, required: true, trim: true },
    expectedKeywords: { type: [String], default: [] }
  },
  { _id: false }
);

const scenarioSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Tiêu đề tình huống không được để trống'],
      trim: true,
      maxlength: [150, 'Tiêu đề không được vượt quá 150 ký tự']
    },
    titleVi: {
      type: String,
      trim: true,
      default: ''
    },
    slug: {
      type: String,
      required: [true, 'Slug không được để trống'],
      unique: true,
      lowercase: true,
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Danh mục không được để trống'],
      enum: {
        values: [
          'Daily Life',
          'Food & Dining',
          'Shopping',
          'Travel',
          'Social & Hobbies',
          'Health',
          'Work'
        ],
        message:
          'Danh mục phải là một trong các giá trị: Daily Life, Food & Dining, Shopping, Travel, Social & Hobbies, Health, Work'
      },
      default: 'Daily Life'
    },
    topicTags: {
      type: [String],
      default: []
    },
    cefrLevel: {
      type: String,
      required: [true, 'Cấp độ CEFR không được để trống'],
      enum: {
        values: ['A1', 'A2', 'B1', 'B2', 'C1'],
        message: 'Cấp độ CEFR phải là một trong các mức: A1, A2, B1, B2, C1'
      },
      default: 'A1'
    },
    contextDescription: {
      type: String,
      required: [true, 'Mô tả ngữ cảnh không được để trống'],
      trim: true
    },
    contextDescriptionVi: {
      type: String,
      trim: true,
      default: ''
    },
    aiRole: {
      type: String,
      required: [true, 'Vai trò của AI không được để trống'],
      trim: true
    },
    userRole: {
      type: String,
      required: [true, 'Vai trò người học không được để trống'],
      trim: true
    },
    objectives: {
      type: [String],
      default: []
    },
    openingMessage: {
      type: String,
      required: [true, 'Câu mở đầu của AI không được để trống'],
      trim: true
    },
    sampleVocabularies: {
      type: [sampleVocabularySchema],
      default: []
    },
    sentencePatterns: {
      type: [sentencePatternSchema],
      default: []
    },
    surpriseChallenges: {
      type: [surpriseChallengeSchema],
      default: []
    },
    communicationTips: {
      type: [communicationTipSchema],
      default: []
    },
    fallbackReplies: {
      type: [String],
      default: []
    },
    icon: {
      type: String,
      trim: true,
      default: '💬'
    },
    imageUrl: {
      type: String,
      trim: true,
      default: ''
    },
    isCustom: {
      type: Boolean,
      default: false
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    isActive: {
      type: Boolean,
      default: true
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'published',
      index: true
    },
    version: {
      type: Number,
      default: 1,
      min: 1
    },
    publishedAt: {
      type: Date,
      default: null
    },
    archivedAt: {
      type: Date,
      default: null
    },
    managedByAdmin: {
      type: Boolean,
      default: false
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Indexes for fast searching and filtering
scenarioSchema.index({ category: 1, cefrLevel: 1, isActive: 1 });
scenarioSchema.index({ status: 1, category: 1, cefrLevel: 1 });
scenarioSchema.index({ isCustom: 1, createdBy: 1 });
scenarioSchema.index({ title: 'text', contextDescription: 'text' });

export const Scenario = mongoose.model('Scenario', scenarioSchema);
export default Scenario;

