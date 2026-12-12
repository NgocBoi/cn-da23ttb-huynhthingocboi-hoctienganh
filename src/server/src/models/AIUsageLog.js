import mongoose from 'mongoose';

const aiUsageLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ConversationSession',
      default: null,
      index: true
    },
    feature: {
      type: String,
      default: 'conversation',
      index: true
    },
    provider: {
      type: String,
      default: 'gemini'
    },
    model: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['success', 'error'],
      required: true,
      index: true
    },
    latencyMs: {
      type: Number,
      default: 0,
      min: 0
    },
    promptTokens: {
      type: Number,
      default: 0,
      min: 0
    },
    completionTokens: {
      type: Number,
      default: 0,
      min: 0
    },
    totalTokens: {
      type: Number,
      default: 0,
      min: 0
    },
    errorCode: {
      type: String,
      default: ''
    },
    errorMessage: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

aiUsageLogSchema.index({ createdAt: -1 });
aiUsageLogSchema.index({ status: 1, createdAt: -1 });

export const AIUsageLog = mongoose.model('AIUsageLog', aiUsageLogSchema);
export default AIUsageLog;
