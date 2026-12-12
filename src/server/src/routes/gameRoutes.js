import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import {
  getGameRecords,
  getGameWords,
  submitGameResult
} from '../controllers/gameController.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/records', getGameRecords);
router.get('/words', getGameWords);
router.post('/results', submitGameResult);

export default router;
