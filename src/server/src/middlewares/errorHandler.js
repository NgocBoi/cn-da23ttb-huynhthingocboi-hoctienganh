export const errorHandler = (err, req, res, next) => {
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err);

  const statusCode = err.statusCode || 500;
  const errorCode = err.code || 'INTERNAL_SERVER_ERROR';
  const message = err.message || 'Đã có lỗi xảy ra trên hệ thống. Vui lòng thử lại sau.';
  const retryable = err.retryable !== undefined ? err.retryable : (statusCode >= 500);

  res.status(statusCode).json({
    error: {
      code: errorCode,
      message,
      retryable,
      timestamp: new Date().toISOString()
    }
  });
};

export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'APP_ERROR', retryable = false) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.retryable = retryable;
  }
}

