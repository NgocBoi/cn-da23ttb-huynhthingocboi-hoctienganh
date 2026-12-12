import express from 'express';
import { getPhonemeAudio } from '../controllers/pronunciationController.js';

const router = express.Router();

router.get('/audio/:id', getPhonemeAudio);

export default router;
