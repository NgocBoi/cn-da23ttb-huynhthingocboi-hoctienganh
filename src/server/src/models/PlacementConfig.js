import mongoose from 'mongoose';

const placementConfigSchema = new mongoose.Schema(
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
    distribution: {
      part1Count: { type: Number, default: 4, min: 0, max: 30 },
      part2Count: { type: Number, default: 4, min: 0, max: 30 },
      part3Count: { type: Number, default: 2, min: 0, max: 15 }
    },
    antiRepeat: {
      enabled: { type: Boolean, default: true },
      recentAttemptsWindow: { type: Number, default: 3, min: 0, max: 20 }
    },
    scoringWeights: {
      objectiveWeight: { type: Number, default: 80, min: 0, max: 100 },
      speakingWeight: { type: Number, default: 20, min: 0, max: 100 }
    },
    cefrThresholds: {
      A1: { minPercent: { type: Number, default: 0, min: 0, max: 100 } },
      A2: { minPercent: { type: Number, default: 25, min: 0, max: 100 } },
      B1: { minPercent: { type: Number, default: 45, min: 0, max: 100 } },
      B2: { minPercent: { type: Number, default: 68, min: 0, max: 100 } },
      C1: { minPercent: { type: Number, default: 86, min: 0, max: 100 } }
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

export const PlacementConfig = mongoose.model('PlacementConfig', placementConfigSchema);
export default PlacementConfig;
