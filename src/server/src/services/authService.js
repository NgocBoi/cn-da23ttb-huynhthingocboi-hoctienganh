import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { AppError } from '../middlewares/errorHandler.js';

export const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || 'speaking_ai_default_secret_key',
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    }
  );
};

export const registerUser = async ({ fullName, email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();

  // Kiểm tra trùng email
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AppError('Email này đã được đăng ký tài khoản. Vui lòng đăng nhập hoặc dùng email khác.', 409, 'EMAIL_ALREADY_EXISTS');
  }

  // Băm mật khẩu bằng bcrypt
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  // Tạo người dùng mới
  const newUser = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    passwordHash,
    cefrLevel: null,
    hasCompletedPlacement: false,
    xp: 0,
    streakDays: 0,
    role: 'user',
    isActive: true,
    preferences: {
      theme: 'light',
      language: 'vi'
    }
  });

  const token = generateToken(newUser._id);

  return {
    token,
    user: newUser.toPublicJSON()
  };
};

export const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();

  // Tìm người dùng theo email
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    throw new AppError('Email hoặc mật khẩu không chính xác', 401, 'INVALID_CREDENTIALS');
  }

  // So sánh mật khẩu
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Email hoặc mật khẩu không chính xác', 401, 'INVALID_CREDENTIALS');
  }

  if (user.isActive === false) {
    const reasonSuffix = user.lockReason ? ` Lý do: ${user.lockReason}` : '';
    throw new AppError(
      `Tài khoản của bạn đã bị khóa.${reasonSuffix}`,
      403,
      'ACCOUNT_LOCKED'
    );
  }

  if (user.role === 'admin') {
    throw new AppError(
      'Tài khoản quản trị vui lòng đăng nhập tại cổng quản trị (/admin/login).',
      403,
      'ADMIN_USE_ADMIN_PORTAL'
    );
  }

  const token = generateToken(user._id);

  return {
    token,
    user: user.toPublicJSON()
  };
};

export const loginAdmin = async ({ email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    throw new AppError('Email hoặc mật khẩu không chính xác', 401, 'INVALID_CREDENTIALS');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Email hoặc mật khẩu không chính xác', 401, 'INVALID_CREDENTIALS');
  }

  if (user.role !== 'admin') {
    throw new AppError(
      'Tài khoản này không có quyền truy cập cổng quản trị.',
      403,
      'ADMIN_REQUIRED'
    );
  }

  if (user.isActive === false) {
    const reasonSuffix = user.lockReason ? ` Lý do: ${user.lockReason}` : '';
    throw new AppError(
      `Tài khoản quản trị của bạn đã bị khóa.${reasonSuffix}`,
      403,
      'ACCOUNT_LOCKED'
    );
  }

  const token = generateToken(user._id);

  return {
    token,
    user: user.toPublicJSON()
  };
};

export const getUserProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('Không tìm thấy thông tin người dùng', 404, 'USER_NOT_FOUND');
  }
  return user.toPublicJSON();
};

