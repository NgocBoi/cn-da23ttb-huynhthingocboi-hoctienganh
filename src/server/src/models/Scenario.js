import mongoose from 'mongoose';

const sampleVocabularySchema = new mongoose.Schema(
  {
    wordOrPhrase: {
      type: String,
      required: [true, 'Từ hoặc cụm từ không được để trống'],
      trim: true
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
    }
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
        values: ['Daily Life', 'Travel', 'Work'],
        message: 'Danh mục phải là một trong các giá trị: Daily Life, Travel, Work'
      },
      default: 'Daily Life'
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
    }
  },
  {
    timestamps: true
  }
);

// Indexes for fast searching and filtering
scenarioSchema.index({ category: 1, cefrLevel: 1, isActive: 1 });
scenarioSchema.index({ isCustom: 1, createdBy: 1 });
scenarioSchema.index({ title: 'text', contextDescription: 'text' });

export const Scenario = mongoose.model('Scenario', scenarioSchema);
export default Scenario;

