import mongoose from 'mongoose';

const xpTransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    // eventKey duy nhất ngăn chặn cộng trùng XP (VD: "session_completed:<sessionId>", "vocab_mastered:<vocabId>")
    eventKey: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    transactionType: {
      type: String,
      required: true,
      enum: [
        'placement_bonus',
        'session_completed',
        'quality_bonus',
        'objective_bonus',
        'voice_bonus',
        'vocab_saved',
        'vocab_mastered',
        'hint_penalty',
        'game_reward'
      ]
    },
    amount: {
      type: Number,
      required: true
    },
    reason: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
);

export const XPTransaction = mongoose.model('XPTransaction', xpTransactionSchema);
export default XPTransaction;

