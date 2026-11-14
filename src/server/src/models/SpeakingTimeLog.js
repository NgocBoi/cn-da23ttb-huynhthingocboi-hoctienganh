import mongoose from 'mongoose';

/**
 * Model: SpeakingTimeLog
 * Lưu trữ nhật ký thời gian luyện nói của người học theo ngày và theo phiên.
 * ĐẢM BẢO TÍNH BẢO TOÀN (IMMUTABLE LEARNING METRIC):
 * Thời gian luyện nói là thành tựu học tập tích lũy vĩnh viễn của người dùng,
 * KHÔNG BAO GIỜ bị trừ đi hoặc mất khi người dùng xóa phiên/xóa lịch sử hội thoại.
 */
const speakingTimeLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ConversationSession',
      default: null,
      index: true
    },
    scenarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scenario',
      default: null
    },
    scenarioTitle: {
      type: String,
      default: ''
    },
    date: {
      type: Date,
      required: true,
      index: true
    },
    dateString: {
      type: String, // Định dạng YYYY-MM-DD
      required: true,
      index: true
    },
    minutes: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    },
    durationSeconds: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: true
  }
);

speakingTimeLogSchema.index({ userId: 1, date: -1 });
speakingTimeLogSchema.index({ userId: 1, dateString: 1 });

export const SpeakingTimeLog = mongoose.model('SpeakingTimeLog', speakingTimeLogSchema);
export default SpeakingTimeLog;
