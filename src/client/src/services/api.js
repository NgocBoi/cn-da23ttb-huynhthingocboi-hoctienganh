import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL?.replace(/\/+$/, '') || '/api',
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

    // Nếu token hết hạn hoặc không hợp lệ, xóa token và chuyển về trang đăng nhập
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/register')
    ) {
      localStorage.removeItem('speaking_ai_token');
      localStorage.removeItem('speaking_ai_user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login?expired=true';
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

