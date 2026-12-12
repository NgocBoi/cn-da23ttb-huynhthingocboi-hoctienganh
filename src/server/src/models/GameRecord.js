import mongoose from 'mongoose';

const gameRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    gameType: {
      type: String,
      required: true,
      enum: ['word_match', 'sentence_bridge', 'bubble_pop']
    },
    bestScore: {
      type: Number,
      default: 0
    },
    bestStreak: {
      type: Number,
      default: 0
    },
    currentStreak: {
      type: Number,
      default: 0
    },
    gamesPlayed: {
      type: Number,
      default: 0
    },
    totalXpEarned: {
      type: Number,
      default: 0
    },
    lastPlayedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

gameRecordSchema.index({ userId: 1, gameType: 1 }, { unique: true });

export const GameRecord = mongoose.model('GameRecord', gameRecordSchema);
export default GameRecord;
