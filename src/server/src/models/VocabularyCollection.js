import mongoose from 'mongoose';

const vocabularyCollectionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    name: {
      type: String,
      required: [true, 'Tên danh mục không được để trống'],
      trim: true,
      maxlength: [100, 'Tên danh mục không được vượt quá 100 ký tự']
    },
    nameLower: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [400, 'Mô tả danh mục không được vượt quá 400 ký tự']
    }
  },
  {
    timestamps: true
  }
);

vocabularyCollectionSchema.index({ userId: 1, nameLower: 1 }, { unique: true });

vocabularyCollectionSchema.pre('validate', function syncNameLower(next) {
  if (this.name) {
    this.nameLower = this.name.trim().toLowerCase();
  }
  next();
});

export const VocabularyCollection = mongoose.model(
  'VocabularyCollection',
  vocabularyCollectionSchema
);
export default VocabularyCollection;
