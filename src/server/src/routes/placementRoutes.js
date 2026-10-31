import express from 'express';
import * as placementController from '../controllers/placementController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/questions', placementController.getQuestions);
router.post('/submit', placementController.submitTest);

export default router;
