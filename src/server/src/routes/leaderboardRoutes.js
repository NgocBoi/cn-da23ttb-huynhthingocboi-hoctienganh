import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { getLeaderboard } from '../controllers/leaderboardController.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', getLeaderboard);

export default router;
