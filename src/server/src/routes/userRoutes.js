import express from 'express';
import * as userController from '../controllers/userController.js';
import * as placementController from '../controllers/placementController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect); // Toàn bộ route /api/users đều yêu cầu đăng nhập

router.put('/preferences', userController.updatePreferences);
router.put('/profile', userController.updateProfile);
router.put('/cefr-level', placementController.selfSelectLevel);

export default router;

