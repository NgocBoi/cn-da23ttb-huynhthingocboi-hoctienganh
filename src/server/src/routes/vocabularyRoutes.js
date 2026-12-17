import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import {
  getVocabularies,
  createVocabulary,
  bulkCreateVocabularies,
  updateVocabulary,
  updateVocabularyStatus,
  deleteVocabulary,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getPresetSets,
  getPresetSetDetail,
  getVocabTopics,
  getVocabTopicDetail,
  getScenarioMasterVocab,
  lookupDictionaryWord,
  getDailyReview,
  evaluateVocabSentence,
  deductHintXp
} from '../controllers/vocabularyController.js';

const router = express.Router();

router.use(authMiddleware);

// Static and collection sub-routes MUST precede /:id routes
router.get('/presets', getPresetSets);
router.get('/presets/:slug', getPresetSetDetail);
router.get('/topics', getVocabTopics);
router.get('/topics/:category', getVocabTopicDetail);
router.get('/scenarios/:slugOrId/words', getScenarioMasterVocab);
router.get('/dictionary/lookup', lookupDictionaryWord);
router.get('/categories', getCategories);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);
router.get('/daily-review', getDailyReview);
router.post('/evaluate-sentence', evaluateVocabSentence);
router.post('/bulk', bulkCreateVocabularies);
router.post('/hint-penalty', deductHintXp);

router.get('/', getVocabularies);
router.post('/', createVocabulary);
router.put('/:id', updateVocabulary);
router.patch('/:id/status', updateVocabularyStatus);
router.delete('/:id', deleteVocabulary);

export default router;
