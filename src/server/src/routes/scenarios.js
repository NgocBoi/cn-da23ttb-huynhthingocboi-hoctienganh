const express = require('express');
const { protect } = require('../middleware/auth');
const Scenario = require('../models/Scenario');
const router = express.Router();

const jwt = require('jsonwebtoken');
const Session = require('../models/Session');
const User = require('../models/User');

// GET /api/scenarios — list all (with filters)
router.get('/', async (req, res) => {
  try {
    const { category, difficulty, limit = 20, page = 1 } = req.query;
    const filter = { isActive: true };
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;

    const scenarios = await Scenario.find(filter)
      .select('-systemPrompt')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 });

    const total = await Scenario.countDocuments(filter);

    // Compute progress status if user is authenticated
    let userInProgressIds = [];
    let userCompletedIds = [];

    let token;
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('completedScenarios');
        if (user) {
          userCompletedIds = (user.completedScenarios || []).map((id) => id.toString());
          const uncompletedSessions = await Session.find({
            user: user._id,
            isCompleted: false,
          }).distinct('scenario');
          userInProgressIds = uncompletedSessions.map((id) => id.toString());
        }
      } catch (e) {
        // ignore invalid token
      }
    }

    const scenariosWithStatus = scenarios.map((scen) => {
      const scenObj = scen.toObject();
      const idStr = scen._id.toString();
      const isCompleted = userCompletedIds.includes(idStr);
      const isInProgress = userInProgressIds.includes(idStr) && !isCompleted;

      scenObj.isCompleted = isCompleted;
      scenObj.isInProgress = isInProgress;
      scenObj.status = isInProgress ? 'in_progress' : isCompleted ? 'completed' : 'none';
      return scenObj;
    });

    res.json({ success: true, scenarios: scenariosWithStatus, total, page: Number(page) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/scenarios/:id
router.get('/:id', async (req, res) => {
  try {
    const scenario = await Scenario.findById(req.params.id);
    if (!scenario) return res.status(404).json({ success: false, message: 'Scenario not found.' });
    res.json({ success: true, scenario });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/scenarios — admin seed (no auth guard for dev)
router.post('/', async (req, res) => {
  try {
    const scenario = await Scenario.create(req.body);
    res.status(201).json({ success: true, scenario });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;
