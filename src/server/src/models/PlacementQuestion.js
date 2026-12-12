import mongoose from 'mongoose';

const placementQuestionSchema = new mongoose.Schema(
  {
    part: {
      type: Number,
      required: true,
      enum: [1, 2, 3], // 1: Từ vựng & Ngữ pháp, 2: Nghe hiểu, 3: Kỹ năng Nói
    },
    order: {
      type: Number,
      required: true,
    },
    cefrLevel: {
      type: String,
      required: true,
      enum: ['A1', 'A2', 'B1', 'B2', 'C1'],
    },
    questionText: {
      type: String,
      required: true,
      trim: true,
    },
    // audioText: Đoạn hội thoại AI đọc cho phần Nghe hoặc lời thoại nhân vật trong phần Nói
    audioText: {
      type: String,
      trim: true,
      default: '',
    },
    // Các phương án lựa chọn cho phần 1 & 2
    options: [
      {
        id: { type: String, required: true },
        text: { type: String, required: true },
      },
    ],
    // Đáp án đúng cho phần 1 & 2 (Ẩn khi gửi xuống Frontend làm bài)
    correctOptionId: {
      type: String,
      default: '',
    },
    // Gợi ý ngữ cảnh cho câu hỏi nói phần 3
    contextPrompt: {
      type: String,
      trim: true,
      default: '',
    },
    skill: {
      type: String,
      enum: ['vocabulary', 'grammar', 'reading', 'listening', 'speaking'],
      default: 'grammar',
    },
    questionType: {
      type: String,
      enum: ['mcq', 'listening_mcq', 'speaking_prompt'],
      default: 'mcq',
    },
    explanation: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'published',
      index: true,
    },
    version: {
      type: Number,
      default: 1,
      min: 1,
    },
    parentQuestionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PlacementQuestion',
      default: null,
      index: true,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    archivedAt: {
      type: Date,
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

placementQuestionSchema.index({ status: 1, part: 1, cefrLevel: 1 });

export const PlacementQuestion = mongoose.model('PlacementQuestion', placementQuestionSchema);
