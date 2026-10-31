import { User } from '../models/User.js';
import { AppError } from '../middlewares/errorHandler.js';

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
    const { fullName, learningGoal } = req.body;
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('Không tìm thấy tài khoản người dùng', 404, 'USER_NOT_FOUND');
    }

    if (fullName) user.fullName = fullName.trim();
    if (learningGoal && ['Daily Life', 'Travel', 'Work'].includes(learningGoal)) {
      user.learningGoal = learningGoal;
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

