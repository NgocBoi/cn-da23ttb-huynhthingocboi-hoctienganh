import express from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import * as onboardingController from '../controllers/onboardingController.js';

const router = express.Router();

router.use(protect);

router.get('/survey', onboardingController.getSurvey);
router.post('/submit', onboardingController.submitSurvey);

export default router;
