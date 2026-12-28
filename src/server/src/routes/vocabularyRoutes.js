import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { uploadAudio } from '../middlewares/uploadMiddleware.js';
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
  getFoundationStages,
  getFoundationStageDetail,
  getMispronouncedWords,
  assessVocabPronunciation,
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
router.get('/stages', getFoundationStages);
router.get('/stages/:cefr/:stageNumber', getFoundationStageDetail);
router.get('/mispronounced', getMispronouncedWords);
router.get('/scenarios/:slugOrId/words', getScenarioMasterVocab);
router.post('/assess-pronunciation', uploadAudio.single('audio'), assessVocabPronunciation);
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
