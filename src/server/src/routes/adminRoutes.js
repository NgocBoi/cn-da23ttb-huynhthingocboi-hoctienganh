import express from 'express';
import { protect, requireAdmin } from '../middlewares/authMiddleware.js';
import { validateBody } from '../middlewares/validateMiddleware.js';
import { loginSchema } from '../validators/authValidator.js';
import * as adminController from '../controllers/adminController.js';

const router = express.Router();

// Endpoint đăng nhập riêng cho Cổng Quản trị
router.post('/auth/login', validateBody(loginSchema), adminController.adminLogin);

// Tất cả route /api/admin bên dưới đều yêu cầu tài khoản đăng nhập hợp lệ và role === 'admin'
router.use(protect, requireAdmin);

router.get('/dashboard', adminController.getDashboard);

router.get('/users', adminController.getUsers);
router.get('/users/:id', adminController.getUserById);
router.patch('/users/:id/status', adminController.updateUserStatus);

// 03. Quản lý nội dung Scenarios & AI Preview Sandbox
router.get('/scenarios', adminController.getScenarios);
router.post('/scenarios', adminController.createScenario);
router.post('/scenarios/ai-preview', adminController.previewScenarioAi);
router.get('/scenarios/:id', adminController.getScenarioById);
router.put('/scenarios/:id', adminController.updateScenario);
router.patch('/scenarios/:id/status', adminController.updateScenarioStatus);
router.delete('/scenarios/:id', adminController.deleteScenario);

// 04. Quản lý Khảo sát Onboarding & Cá nhân hóa
router.get('/onboarding/config', adminController.getOnboardingConfig);
router.put('/onboarding/config', adminController.updateOnboardingConfig);
router.get('/onboarding/analytics', adminController.getOnboardingAnalytics);

// (Tạm ẩn trên giao diện) Quản lý Kiểm tra đầu vào (Placement Test)
router.get('/placement/questions', adminController.getPlacementQuestions);
router.post('/placement/questions', adminController.createPlacementQuestion);
router.get('/placement/questions/:id', adminController.getPlacementQuestionById);
router.put('/placement/questions/:id', adminController.updatePlacementQuestion);
router.patch('/placement/questions/:id/status', adminController.updatePlacementQuestionStatus);
router.delete('/placement/questions/:id', adminController.deletePlacementQuestion);
router.get('/placement/config', adminController.getPlacementConfig);
router.put('/placement/config', adminController.updatePlacementConfig);
router.get('/placement/attempts', adminController.getPlacementAttempts);
router.get('/placement/attempts/:id', adminController.getPlacementAttemptById);

// 05. Giám sát hệ thống AI
router.get('/ai-monitor/overview', adminController.getAiMonitorOverview);
router.get('/ai-monitor/logs', adminController.getAiMonitorLogs);

router.get('/audit-logs', adminController.getAuditLogs);

export default router;
