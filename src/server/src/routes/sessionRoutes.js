import express from 'express';
import * as sessionController from '../controllers/sessionController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { uploadAudio } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

// Tất cả các endpoint quản lý phiên đều yêu cầu xác thực JWT (protect)
router.use(protect);

router.post('/start', sessionController.startSession);
router.post('/start-vocab-speaking', sessionController.startVocabSpeakingSession);
router.get('/', sessionController.getUserSessions);
router.get('/:id', sessionController.getSessionById);
router.get('/:id/vocabularies', sessionController.getSessionVocabularies);
router.post('/:id/messages', uploadAudio.single('audio'), sessionController.sendMessage);
router.post('/:id/active-time', sessionController.recordActiveTime);
router.patch('/:id/journey', sessionController.updateJourneyStage);
router.post('/:id/hint', sessionController.getSessionHint);
router.post('/:id/complete', sessionController.completeSession);
router.delete('/:id', sessionController.deleteSession);
router.delete('/', sessionController.clearUserSessions);

export default router;

