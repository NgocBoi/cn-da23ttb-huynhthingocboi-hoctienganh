import mongoose from 'mongoose';

const surveyOptionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    badge: { type: String, default: '', trim: true },
    icon: { type: String, default: '', trim: true },
    isActive: { type: Boolean, default: true },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { _id: false }
);

const surveyQuestionSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true },
    step: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    selectionMode: {
      type: String,
      enum: ['single', 'multi'],
      default: 'single'
    },
    minSelect: { type: Number, default: 1, min: 1 },
    maxSelect: { type: Number, default: 1, min: 1 },
    isActive: { type: Boolean, default: true },
    options: { type: [surveyOptionSchema], default: [] }
  },
  { _id: false }
);

const onboardingSurveyConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'default'
    },
    version: {
      type: Number,
      default: 1,
      min: 1
    },
    questions: {
      type: [surveyQuestionSchema],
      default: []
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

export const OnboardingSurveyConfig = mongoose.model(
  'OnboardingSurveyConfig',
  onboardingSurveyConfigSchema
);
export default OnboardingSurveyConfig;
