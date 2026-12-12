import api from './api';

export const registerApi = async ({ fullName, email, password }) => {
  const response = await api.post('/auth/register', { fullName, email, password });
  return response.data;
};

export const loginApi = async ({ email, password }) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

export const adminLoginApi = async ({ email, password }) => {
  const response = await api.post('/admin/auth/login', { email, password });
  return response.data;
};

export const getMeApi = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

