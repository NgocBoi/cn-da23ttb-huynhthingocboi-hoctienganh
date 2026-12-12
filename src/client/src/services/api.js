import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Tự động gắn Bearer Token nếu có trong localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('speaking_ai_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Xử lý lỗi tập trung và xử lý khi token hết hạn
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error.config;
    const responseData = error.response?.data;
    const errorCode = responseData?.error?.code || responseData?.code;

    const isAdminPath = window.location.pathname.startsWith('/admin');
    const loginPath = isAdminPath ? '/admin/login' : '/login';

    if (
      error.response?.status === 403 &&
      errorCode === 'ACCOUNT_LOCKED' &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/admin/auth/login')
    ) {
      localStorage.removeItem('speaking_ai_token');
      localStorage.removeItem('speaking_ai_user');
      if (
        window.location.pathname !== '/login' &&
        window.location.pathname !== '/admin/login'
      ) {
        window.location.href = `${loginPath}?locked=true`;
      }
      return Promise.reject(
        new Error(responseData?.error?.message || 'Tài khoản của bạn đã bị khóa.')
      );
    }

    // Nếu token hết hạn hoặc không hợp lệ, xóa token và chuyển về trang đăng nhập
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/admin/auth/login') &&
      !originalRequest.url?.includes('/auth/register') &&
      !originalRequest.url?.includes('/users/verify-password') &&
      !originalRequest.url?.includes('/users/password')
    ) {
      localStorage.removeItem('speaking_ai_token');
      localStorage.removeItem('speaking_ai_user');
      if (
        window.location.pathname !== '/login' &&
        window.location.pathname !== '/register' &&
        window.location.pathname !== '/admin/login'
      ) {
        window.location.href = `${loginPath}?expired=true`;
      }
    }

    // Format lỗi chuẩn hóa trả về
    const errorMessage =
      responseData?.error?.message ||
      responseData?.message ||
      'Không thể kết nối đến máy chủ. Vui lòng thử lại sau.';

    return Promise.reject(new Error(errorMessage));
  }
);

export default api;

