import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import {
  getVocabularies,
  createVocabulary,
  updateVocabularyStatus,
  deleteVocabulary,
  getDailyReview,
  deductHintXp
} from '../controllers/vocabularyController.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', getVocabularies);
router.post('/', createVocabulary);
router.post('/hint-penalty', deductHintXp);
router.get('/daily-review', getDailyReview);
router.patch('/:id/status', updateVocabularyStatus);
router.delete('/:id', deleteVocabulary);

export default router;

