import mongoose from 'mongoose';

const userBadgeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    badgeCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true
    },
    unlockedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

userBadgeSchema.index({ userId: 1, badgeCode: 1 }, { unique: true });

export const UserBadge = mongoose.model('UserBadge', userBadgeSchema);
export default UserBadge;
