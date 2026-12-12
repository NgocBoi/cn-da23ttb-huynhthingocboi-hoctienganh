import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { getEffectiveStreakDays } from '../utils/streakUtils.js';

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Họ và tên không được để trống'],
      trim: true,
      maxlength: [100, 'Họ và tên không được vượt quá 100 ký tự']
    },
    email: {
      type: String,
      required: [true, 'Email không được để trống'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        'Định dạng email không hợp lệ'
      ]
    },
    avatarUrl: {
      type: String,
      default: ''
    },
    passwordHash: {
      type: String,
      required: [true, 'Mật khẩu không được để trống']
    },
    cefrLevel: {
      type: String,
      enum: ['A1', 'A2', 'B1', 'B2', 'C1', null],
      default: null
    },
    learningGoal: {
      type: String,
      enum: ['Daily Life', 'Travel', 'Work'],
      default: 'Daily Life'
    },
    hasCompletedPlacement: {
      type: Boolean,
      default: false
    },
    onboardingProfile: {
      completed: {
        type: Boolean,
        default: false
      },
      focusSkills: {
        type: [String],
        default: []
      },
      favoriteTopics: {
        type: [String],
        default: []
      },
      selfAssessedLevel: {
        type: String,
        default: ''
      },
      dailyGoalMinutes: {
        type: Number,
        default: 15,
        min: 5,
        max: 120
      },
      supportPreset: {
        aiSpeed: { type: Number, default: 1.0 },
        hintMode: { type: String, default: 'keywords' },
        enableSurprise: { type: Boolean, default: false }
      },
      completedAt: {
        type: Date,
        default: null
      }
    },
    xp: {
      type: Number,
      default: 0,
      min: 0
    },
    streakDays: {
      type: Number,
      default: 0,
      min: 0
    },
    lastActiveDate: {
      type: Date,
      default: null
    },
    preferences: {
      theme: {
        type: String,
        enum: ['light', 'dark'],
        default: 'light'
      },
      language: {
        type: String,
        enum: ['vi', 'en'],
        default: 'vi'
      }
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
      index: true
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    lockedAt: {
      type: Date,
      default: null
    },
    lockReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ''
    },
    lockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Method to verify password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.passwordHash);
};

// Method to return safe public user object (strip passwordHash)
userSchema.methods.toPublicJSON = function () {
  const userObject = this.toObject();
  delete userObject.passwordHash;
  userObject.role = userObject.role || 'user';
  userObject.isActive = userObject.isActive !== false;
  userObject.streakDays = getEffectiveStreakDays(userObject);
  return userObject;
};

export const User = mongoose.model('User', userSchema);
export default User;

