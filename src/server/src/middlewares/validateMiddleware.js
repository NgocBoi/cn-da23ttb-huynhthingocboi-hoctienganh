import { AppError } from './errorHandler.js';

export const validateBody = (schema) => {
  return (req, res, next) => {
    try {
      const parsedData = schema.parse(req.body);
      req.body = parsedData;
      next();
    } catch (error) {
      const firstErrorMessage = error.errors?.[0]?.message || 'Dữ liệu đầu vào không hợp lệ';
      next(new AppError(firstErrorMessage, 400, 'INVALID_INPUT'));
    }
  };
};

