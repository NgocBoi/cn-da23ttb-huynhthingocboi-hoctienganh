import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },
    icon: {
      type: String,
      required: true,
      default: '🏅'
    },
    nameVi: {
      type: String,
      required: true,
      trim: true
    },
    nameEn: {
      type: String,
      required: true,
      trim: true
    },
    descriptionVi: {
      type: String,
      required: true,
      trim: true
    },
    descriptionEn: {
      type: String,
      required: true,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

export const Badge = mongoose.model('Badge', badgeSchema);
export default Badge;
