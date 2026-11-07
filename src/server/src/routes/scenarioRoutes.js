import express from 'express';
import * as scenarioController from '../controllers/scenarioController.js';
import { protect, optionalAuth } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', optionalAuth, scenarioController.getScenarios);
router.get('/:id', optionalAuth, scenarioController.getScenarioById);
router.post('/', protect, scenarioController.createScenario);

export default router;

