import mongoose from 'mongoose';

const placementAttemptSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    learningGoal: {
      type: String,
      default: 'Daily Life'
    },
    configVersion: {
      type: Number,
      default: 1
    },
    configSnapshot: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    questionIds: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'PlacementQuestion',
      default: [],
      index: true
    },
    questionSnapshots: {
      type: [mongoose.Schema.Types.Mixed],
      default: []
    },
    scores: {
      part1Correct: { type: Number, default: 0 },
      part1Total: { type: Number, default: 0 },
      part2Correct: { type: Number, default: 0 },
      part2Total: { type: Number, default: 0 },
      objectivePercent: { type: Number, default: 0 },
      speakingPercent: { type: Number, default: 0 },
      speakingRating: { type: String, default: '' },
      totalPercent: { type: Number, default: 0 }
    },
    estimatedLevel: {
      type: String,
      enum: ['A1', 'A2', 'B1', 'B2', 'C1'],
      required: true
    },
    xpAwarded: {
      type: Number,
      default: 0
    },
    completedAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  {
    timestamps: true
  }
);

placementAttemptSchema.index({ userId: 1, completedAt: -1 });

export const PlacementAttempt = mongoose.model('PlacementAttempt', placementAttemptSchema);
export default PlacementAttempt;
