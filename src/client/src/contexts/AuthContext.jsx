import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginApi, adminLoginApi, registerApi, getMeApi } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('speaking_ai_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('speaking_ai_token'));
  const [loading, setLoading] = useState(true);

  // Khôi phục phiên đăng nhập khi tải ứng dụng
  useEffect(() => {
    const verifyAuth = async () => {
      const storedToken = localStorage.getItem('speaking_ai_token');
      if (storedToken) {
        try {
          const res = await getMeApi();
          const freshUser = res.data.user;
          setUser(freshUser);
          localStorage.setItem('speaking_ai_user', JSON.stringify(freshUser));
        } catch (error) {
          console.warn('Phiên đăng nhập hết hạn hoặc không hợp lệ:', error.message);
          logout();
        }
      }
      setLoading(false);
    };

    verifyAuth();
  }, []);

  const login = async (email, password) => {
    const res = await loginApi({ email, password });
    const { token: newToken, user: newUser } = res.data;

    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('speaking_ai_token', newToken);
    localStorage.setItem('speaking_ai_user', JSON.stringify(newUser));

    return newUser;
  };

  const adminLogin = async (email, password) => {
    const res = await adminLoginApi({ email, password });
    const { token: newToken, user: newUser } = res.data;

    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('speaking_ai_token', newToken);
    localStorage.setItem('speaking_ai_user', JSON.stringify(newUser));

    return newUser;
  };

  const register = async (fullName, email, password) => {
    const res = await registerApi({ fullName, email, password });
    const { token: newToken, user: newUser } = res.data;

    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('speaking_ai_token', newToken);
    localStorage.setItem('speaking_ai_user', JSON.stringify(newUser));

    return newUser;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('speaking_ai_token');
    localStorage.removeItem('speaking_ai_user');
  };

  const updateUser = (updatedFields) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...updatedFields };
      localStorage.setItem('speaking_ai_user', JSON.stringify(updated));
      return updated;
    });
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token && !!user,
    login,
    adminLogin,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth phải được sử dụng bên trong AuthProvider');
  }
  return context;
};

