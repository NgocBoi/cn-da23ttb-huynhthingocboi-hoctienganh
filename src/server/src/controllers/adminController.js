import * as adminService from '../services/adminService.js';
import * as authService from '../services/authService.js';
import * as adminScenarioService from '../services/adminScenarioService.js';
import * as adminAiMonitorService from '../services/adminAiMonitorService.js';
import * as adminPlacementService from '../services/adminPlacementService.js';
import * as adminOnboardingService from '../services/adminOnboardingService.js';
import { listAuditLogs } from '../services/adminAuditService.js';

export const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.loginAdmin({ email, password });

    res.status(200).json({
      message: 'Đăng nhập quản trị thành công',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboard = async (req, res, next) => {
  try {
    const data = await adminService.getAdminDashboard(req.query.range);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const data = await adminService.listAdminUsers(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const data = await adminService.getAdminUserDetail(req.params.id);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (req, res, next) => {
  try {
    const { isActive, lockReason } = req.body || {};
    const user = await adminService.updateAdminUserStatus({
      targetUserId: req.params.id,
      isActive,
      lockReason,
      actor: req.user,
      req
    });
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

export const getAuditLogs = async (req, res, next) => {
  try {
    const data = await listAuditLogs(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// ===== 03. SCENARIOS CRUD & AI PREVIEW =====
export const getScenarios = async (req, res, next) => {
  try {
    const data = await adminScenarioService.listAdminScenarios(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getScenarioById = async (req, res, next) => {
  try {
    const data = await adminScenarioService.getAdminScenarioDetail(req.params.id);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const createScenario = async (req, res, next) => {
  try {
    const scenario = await adminScenarioService.createAdminScenario({
      payload: req.body,
      actor: req.user,
      req
    });
    res.status(201).json({ scenario });
  } catch (error) {
    next(error);
  }
};

export const updateScenario = async (req, res, next) => {
  try {
    const scenario = await adminScenarioService.updateAdminScenario({
      id: req.params.id,
      payload: req.body,
      actor: req.user,
      req
    });
    res.json({ scenario });
  } catch (error) {
    next(error);
  }
};

export const updateScenarioStatus = async (req, res, next) => {
  try {
    const scenario = await adminScenarioService.updateAdminScenarioStatus({
      id: req.params.id,
      status: req.body?.status,
      actor: req.user,
      req
    });
    res.json({ scenario });
  } catch (error) {
    next(error);
  }
};

export const deleteScenario = async (req, res, next) => {
  try {
    const result = await adminScenarioService.deleteAdminScenario({
      id: req.params.id,
      actor: req.user,
      req
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const previewScenarioAi = async (req, res, next) => {
  try {
    const result = await adminScenarioService.runAdminScenarioAiPreview({
      scenarioConfig: req.body?.scenarioConfig,
      mode: req.body?.mode,
      messages: req.body?.messages,
      userMessage: req.body?.userMessage,
      currentPhase: req.body?.currentPhase,
      actor: req.user
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

// ===== 05. AI MONITOR =====
export const getAiMonitorOverview = async (req, res, next) => {
  try {
    const data = await adminAiMonitorService.getAdminAiMonitorOverview(req.query.range);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getAiMonitorLogs = async (req, res, next) => {
  try {
    const data = await adminAiMonitorService.listAdminAiUsageLogs(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// ===== 04. PLACEMENT TEST MANAGEMENT =====
export const getPlacementQuestions = async (req, res, next) => {
  try {
    const data = await adminPlacementService.listAdminPlacementQuestions(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getPlacementQuestionById = async (req, res, next) => {
  try {
    const data = await adminPlacementService.getAdminPlacementQuestionDetail(req.params.id);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const createPlacementQuestion = async (req, res, next) => {
  try {
    const question = await adminPlacementService.createAdminPlacementQuestion({
      payload: req.body,
      actor: req.user,
      req
    });
    res.status(201).json({ question });
  } catch (error) {
    next(error);
  }
};

export const updatePlacementQuestion = async (req, res, next) => {
  try {
    const data = await adminPlacementService.updateAdminPlacementQuestion({
      id: req.params.id,
      payload: req.body,
      actor: req.user,
      req
    });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const updatePlacementQuestionStatus = async (req, res, next) => {
  try {
    const question = await adminPlacementService.updateAdminPlacementQuestionStatus({
      id: req.params.id,
      status: req.body?.status,
      actor: req.user,
      req
    });
    res.json({ question });
  } catch (error) {
    next(error);
  }
};

export const deletePlacementQuestion = async (req, res, next) => {
  try {
    const result = await adminPlacementService.deleteAdminPlacementQuestion({
      id: req.params.id,
      actor: req.user,
      req
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getPlacementConfig = async (req, res, next) => {
  try {
    const data = await adminPlacementService.getAdminPlacementConfig();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const updatePlacementConfig = async (req, res, next) => {
  try {
    const data = await adminPlacementService.updateAdminPlacementConfig({
      payload: req.body,
      actor: req.user,
      req
    });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getPlacementAttempts = async (req, res, next) => {
  try {
    const data = await adminPlacementService.listAdminPlacementAttempts(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getPlacementAttemptById = async (req, res, next) => {
  try {
    const data = await adminPlacementService.getAdminPlacementAttemptDetail(req.params.id);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

// ===== 04. ONBOARDING SURVEY & PERSONALIZATION =====
export const getOnboardingConfig = async (req, res, next) => {
  try {
    const data = await adminOnboardingService.getAdminOnboardingConfig();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const updateOnboardingConfig = async (req, res, next) => {
  try {
    const data = await adminOnboardingService.updateAdminOnboardingConfig({
      payload: req.body,
      actor: req.user,
      req
    });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getOnboardingAnalytics = async (req, res, next) => {
  try {
    const data = await adminOnboardingService.getAdminOnboardingAnalytics();
    res.json(data);
  } catch (error) {
    next(error);
  }
};
