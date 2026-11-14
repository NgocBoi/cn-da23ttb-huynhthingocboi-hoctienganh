import api from './api';

export const getLeaderboardApi = async (type = 'all_time') => {
  const response = await api.get('/leaderboard', { params: { type } });
  return response.data;
};
