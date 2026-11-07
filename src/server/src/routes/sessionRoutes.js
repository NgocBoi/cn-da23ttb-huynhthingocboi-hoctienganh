import express from 'express';
import * as sessionController from '../controllers/sessionController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Tất cả các endpoint quản lý phiên đều yêu cầu xác thực JWT (protect)
router.use(protect);

router.post('/start', sessionController.startSession);
router.get('/', sessionController.getUserSessions);
router.get('/:id', sessionController.getSessionById);
router.delete('/:id', sessionController.deleteSession);
router.delete('/', sessionController.clearUserSessions);

export default router;

