import express from 'express';
import * as userController from '../controllers/userController.js';
import * as placementController from '../controllers/placementController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { uploadAvatar } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.use(protect); // Toàn bộ route /api/users đều yêu cầu đăng nhập

router.get('/profile', userController.getProfile);
router.put('/preferences', userController.updatePreferences);
router.put('/profile', userController.updateProfile);
router.post('/avatar', uploadAvatar.single('avatar'), userController.uploadAvatar);
router.post('/verify-password', userController.verifyPassword);
router.put('/password', userController.changePassword);
router.put('/cefr-level', placementController.selfSelectLevel);

export default router;

