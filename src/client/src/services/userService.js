import api from './api';

export const getUserProfileApi = async () => {
  const response = await api.get('/users/profile');
  return response.data;
};

export const updateUserProfileApi = async (payload) => {
  const response = await api.put('/users/profile', payload);
  return response.data;
};

export const uploadUserAvatarApi = async (file) => {
  const formData = new FormData();
  formData.append('avatar', file);
  const response = await api.post('/users/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

export const verifyPasswordApi = async (currentPassword) => {
  const response = await api.post('/users/verify-password', { currentPassword });
  return response.data;
};

export const changePasswordApi = async ({ currentPassword, newPassword, confirmPassword }) => {
  const response = await api.put('/users/password', {
    currentPassword,
    newPassword,
    confirmPassword
  });
  return response.data;
};
