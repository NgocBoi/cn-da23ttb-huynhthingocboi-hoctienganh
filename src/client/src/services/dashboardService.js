import api from './api';

export const getDashboardSummaryApi = async (params = {}) => {
  const response = await api.get('/dashboard/summary', { params });
  return response.data;
};

