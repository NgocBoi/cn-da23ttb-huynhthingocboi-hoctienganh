import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { AppError } from './errorHandler.js';

export const protect = async (req, res, next) => {
  try {
    let token = null;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new AppError(
        'Bạn chưa đăng nhập hoặc phiên làm việc đã kết thúc. Vui lòng đăng nhập để tiếp tục.',
        401,
        'AUTH_TOKEN_MISSING'
      );
    }

    // Xác thực token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'speaking_ai_default_secret_key'
    );

    // Tìm user và kiểm tra tài khoản còn tồn tại không
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      throw new AppError(
        'Tài khoản gắn với token này không còn tồn tại trên hệ thống.',
        401,
        'USER_NO_LONGER_EXISTS'
      );
    }

    if (currentUser.isActive === false) {
      const reasonSuffix = currentUser.lockReason
        ? ` Lý do: ${currentUser.lockReason}`
        : '';
      throw new AppError(
        `Tài khoản của bạn đã bị khóa bởi quản trị viên.${reasonSuffix}`,
        403,
        'ACCOUNT_LOCKED'
      );
    }

    req.user = currentUser;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(new AppError('Token xác thực không hợp lệ', 401, 'INVALID_AUTH_TOKEN'));
    }
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401, 'AUTH_TOKEN_EXPIRED'));
    }
    next(error);
  }
};

/**
 * Middleware tùy chọn xác thực (nếu có token thì gán req.user, nếu không vẫn tiếp tục)
 */
export const optionalAuth = async (req, res, next) => {
  try {
    let token = null;
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next();
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'speaking_ai_default_secret_key'
    );
    const currentUser = await User.findById(decoded.id);
    if (currentUser && currentUser.isActive !== false) {
      req.user = currentUser;
    }
    next();
  } catch (err) {
    // Không chặn luồng nếu token lỗi/hết hạn ở middleware tùy chọn
    next();
  }
};

/**
 * Middleware kiểm tra quyền sở hữu dữ liệu theo userId (FR-1.4)
 * @param {string} resourceUserField - Trường chứa ObjectId của User trong document (mặc định 'userId')
 */
export const checkOwnership = (resourceUserField = 'userId') => {
  return (req, res, next) => {
    const resource = req.resource;
    if (!resource) {
      return next();
    }
    const resourceUserId = resource[resourceUserField]?.toString();
    const currentUserId = req.user?._id?.toString();

    if (resourceUserId && resourceUserId !== currentUserId) {
      return next(
        new AppError(
          'Bạn không có quyền truy cập hoặc chỉnh sửa dữ liệu này.',
          403,
          'FORBIDDEN_RESOURCE'
        )
      );
    }
    next();
  };
};

export const requireAdmin = (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('Chưa xác thực người dùng.', 401, 'UNAUTHORIZED');
    }

    if (req.user.isActive === false) {
      throw new AppError(
        'Tài khoản của bạn đã bị khóa bởi quản trị viên.',
        403,
        'ACCOUNT_LOCKED'
      );
    }

    if (req.user.role !== 'admin') {
      throw new AppError(
        'Bạn không có quyền truy cập khu vực quản trị.',
        403,
        'ADMIN_REQUIRED'
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const authMiddleware = protect;
export default protect;

