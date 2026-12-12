import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { User } from '../models/User.js';
import { ConversationSession } from '../models/ConversationSession.js';
import { AppError } from '../middlewares/errorHandler.js';
import { getEffectiveStreakDays } from '../utils/streakUtils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRootDir = path.join(__dirname, '../../uploads');

export const getProfile = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [user, completedSessions, totalSessions] = await Promise.all([
      User.findById(userId),
      ConversationSession.countDocuments({ userId, status: 'completed', isDeleted: { $ne: true } }),
      ConversationSession.countDocuments({ userId, isDeleted: { $ne: true } })
    ]);

    if (!user) {
      throw new AppError('Không tìm thấy tài khoản người dùng', 404, 'USER_NOT_FOUND');
    }

    res.status(200).json({
      status: 'success',
      data: {
        user: user.toPublicJSON(),
        stats: {
          streakDays: getEffectiveStreakDays(user),
          xp: user.xp || 0,
          completedSessions,
          totalSessions
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updatePreferences = async (req, res, next) => {
  try {
    const { theme, language } = req.body;
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('Không tìm thấy tài khoản người dùng', 404, 'USER_NOT_FOUND');
    }

    if (theme && ['light', 'dark'].includes(theme)) {
      user.preferences.theme = theme;
    }
    if (language && ['vi', 'en'].includes(language)) {
      user.preferences.language = language;
    }

    await user.save();

    res.status(200).json({
      message: 'Cập nhật tùy chọn thành công',
      data: {
        preferences: user.preferences,
        user: user.toPublicJSON()
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { fullName, learningGoal, cefrLevel } = req.body;
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('Không tìm thấy tài khoản người dùng', 404, 'USER_NOT_FOUND');
    }

    if (typeof fullName === 'string') {
      const trimmed = fullName.trim();
      if (trimmed.length < 2 || trimmed.length > 100) {
        throw new AppError('Họ và tên phải có từ 2 đến 100 ký tự', 400, 'INVALID_FULL_NAME');
      }
      user.fullName = trimmed;
    }

    if (learningGoal && ['Daily Life', 'Travel', 'Work'].includes(learningGoal)) {
      user.learningGoal = learningGoal;
    }

    if (cefrLevel && ['A1', 'A2', 'B1', 'B2', 'C1'].includes(cefrLevel)) {
      user.cefrLevel = cefrLevel;
    }

    await user.save();

    res.status(200).json({
      message: 'Cập nhật hồ sơ thành công',
      data: {
        user: user.toPublicJSON()
      }
    });
  } catch (error) {
    next(error);
  }
};

export const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError('Vui lòng chọn tệp hình ảnh hợp lệ', 400, 'AVATAR_REQUIRED');
    }

    const userId = req.user._id;
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('Không tìm thấy tài khoản người dùng', 404, 'USER_NOT_FOUND');
    }

    if (user.avatarUrl && user.avatarUrl.startsWith('/uploads/avatars/')) {
      const oldFileName = path.basename(user.avatarUrl);
      const oldFilePath = path.join(uploadsRootDir, 'avatars', oldFileName);
      if (fs.existsSync(oldFilePath)) {
        fs.unlink(oldFilePath, () => {});
      }
    }

    user.avatarUrl = `/uploads/avatars/${req.file.filename}`;
    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Cập nhật ảnh đại diện thành công',
      data: {
        avatarUrl: user.avatarUrl,
        user: user.toPublicJSON()
      }
    });
  } catch (error) {
    next(error);
  }
};

export const verifyPassword = async (req, res, next) => {
  try {
    const { currentPassword } = req.body || {};
    if (!currentPassword || typeof currentPassword !== 'string') {
      throw new AppError('Vui lòng nhập mật khẩu hiện tại', 400, 'MISSING_PASSWORD');
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      throw new AppError('Không tìm thấy tài khoản người dùng', 404, 'USER_NOT_FOUND');
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new AppError('Mật khẩu hiện tại không chính xác', 401, 'INVALID_PASSWORD');
    }

    res.status(200).json({
      status: 'success',
      data: {
        verified: true
      }
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body || {};

    if (!currentPassword || typeof currentPassword !== 'string') {
      throw new AppError('Vui lòng nhập mật khẩu hiện tại', 400, 'MISSING_CURRENT_PASSWORD');
    }

    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6 || newPassword.length > 50) {
      throw new AppError('Mật khẩu mới phải có từ 6 đến 50 ký tự', 400, 'INVALID_NEW_PASSWORD');
    }

    if (newPassword !== confirmPassword) {
      throw new AppError('Xác nhận mật khẩu mới không khớp', 400, 'PASSWORD_MISMATCH');
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      throw new AppError('Không tìm thấy tài khoản người dùng', 404, 'USER_NOT_FOUND');
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new AppError('Mật khẩu hiện tại không chính xác', 401, 'INVALID_PASSWORD');
    }

    if (newPassword === currentPassword) {
      throw new AppError('Mật khẩu mới phải khác mật khẩu hiện tại', 400, 'SAME_PASSWORD');
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Đổi mật khẩu thành công'
    });
  } catch (error) {
    next(error);
  }
};

