import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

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
  return userObject;
};

export const User = mongoose.model('User', userSchema);
export default User;

