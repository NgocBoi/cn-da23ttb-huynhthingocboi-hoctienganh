import api from './api';

export const getAdminDashboardApi = (range = '30d') =>
  api.get('/admin/dashboard', { params: { range } });

export const getAdminUsersApi = (params = {}) =>
  api.get('/admin/users', { params });

export const getAdminUserDetailApi = (userId) =>
  api.get(`/admin/users/${userId}`);

export const updateAdminUserStatusApi = (userId, payload) =>
  api.patch(`/admin/users/${userId}/status`, payload);

export const getAdminAuditLogsApi = (params = {}) =>
  api.get('/admin/audit-logs', { params });

// 03. Scenarios CRUD & AI Preview Sandbox
export const getAdminScenariosApi = (params = {}) =>
  api.get('/admin/scenarios', { params });

export const getAdminScenarioDetailApi = (id) =>
  api.get(`/admin/scenarios/${id}`);

export const createAdminScenarioApi = (payload) =>
  api.post('/admin/scenarios', payload);

export const updateAdminScenarioApi = (id, payload) =>
  api.put(`/admin/scenarios/${id}`, payload);

export const updateAdminScenarioStatusApi = (id, status) =>
  api.patch(`/admin/scenarios/${id}/status`, { status });

export const deleteAdminScenarioApi = (id) =>
  api.delete(`/admin/scenarios/${id}`);

export const previewAdminScenarioAiApi = (payload) =>
  api.post('/admin/scenarios/ai-preview', payload);

// 05. Giám sát hệ thống AI
export const getAdminAiMonitorOverviewApi = (range = '30d') =>
  api.get('/admin/ai-monitor/overview', { params: { range } });

export const getAdminAiUsageLogsApi = (params = {}) =>
  api.get('/admin/ai-monitor/logs', { params: { ...params } });

// 04. Quản lý Kiểm tra đầu vào (Placement Test)
export const getAdminPlacementQuestionsApi = (params = {}) =>
  api.get('/admin/placement/questions', { params });

export const getAdminPlacementQuestionDetailApi = (id) =>
  api.get(`/admin/placement/questions/${id}`);

export const createAdminPlacementQuestionApi = (payload) =>
  api.post('/admin/placement/questions', payload);

export const updateAdminPlacementQuestionApi = (id, payload) =>
  api.put(`/admin/placement/questions/${id}`, payload);

export const updateAdminPlacementQuestionStatusApi = (id, status) =>
  api.patch(`/admin/placement/questions/${id}/status`, { status });

export const deleteAdminPlacementQuestionApi = (id) =>
  api.delete(`/admin/placement/questions/${id}`);

export const getAdminPlacementConfigApi = () =>
  api.get('/admin/placement/config');

export const updateAdminPlacementConfigApi = (payload) =>
  api.put('/admin/placement/config', payload);

export const getAdminPlacementAttemptsApi = (params = {}) =>
  api.get('/admin/placement/attempts', { params });

export const getAdminPlacementAttemptDetailApi = (id) =>
  api.get(`/admin/placement/attempts/${id}`);

// 04. Quản lý Khảo sát Onboarding & Cá nhân hóa
export const getAdminOnboardingConfigApi = () =>
  api.get('/admin/onboarding/config');

export const updateAdminOnboardingConfigApi = (payload) =>
  api.put('/admin/onboarding/config', payload);

export const getAdminOnboardingAnalyticsApi = () =>
  api.get('/admin/onboarding/analytics');
