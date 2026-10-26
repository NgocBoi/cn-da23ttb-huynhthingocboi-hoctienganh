const express = require('express');
const { protect } = require('../middleware/auth');
const Session = require('../models/Session');
const User = require('../models/User');
const router = express.Router();

const XP_PER_SESSION = 50;
const XP_BONUS_HIGH_SCORE = 20; // if overall >= 80

// POST /api/sessions/start
router.post('/start', protect, async (req, res) => {
  try {
    const { scenarioId } = req.body;
    const session = await Session.create({
      user: req.user._id,
      scenario: scenarioId,
      messages: [],
    });
    res.status(201).json({ success: true, session });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/sessions/:id/message — append a message to session
router.post('/:id/message', protect, async (req, res) => {
  try {
    const { role, content, pronunciationScore, grammarIssues, vocabularyHighlights } = req.body;
    const session = await Session.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ success: false, message: 'Session not found.' });

    session.messages.push({ role, content, pronunciationScore, grammarIssues, vocabularyHighlights });
    await session.save();
    res.json({ success: true, session });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/sessions/:id/complete — finalize session with scores & feedback
router.post('/:id/complete', protect, async (req, res) => {
  try {
    const { scores, feedback, newWordsLearned, durationMinutes } = req.body;
    const session = await Session.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ success: false, message: 'Session not found.' });

    const overall = Math.round(
      (scores.pronunciation + scores.fluency + scores.grammar + scores.vocabulary) / 4
    );

    session.scores = { ...scores, overall };
    session.feedback = feedback;
    session.newWordsLearned = newWordsLearned || [];
    session.durationMinutes = durationMinutes || 0;
    session.isCompleted = true;

    const xpEarned = XP_PER_SESSION + (overall >= 80 ? XP_BONUS_HIGH_SCORE : 0);
    session.xpEarned = xpEarned;
    await session.save();

    // Update user stats
    const user = await User.findById(req.user._id);
    user.xp += xpEarned;
    user.totalSessions += 1;
    user.totalMinutes += durationMinutes || 0;

    // Streak logic
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastDate = user.lastStudyDate ? new Date(user.lastStudyDate) : null;
    if (lastDate) {
      lastDate.setHours(0, 0, 0, 0);
      const diff = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));
      if (diff === 1) user.streak += 1;
      else if (diff > 1) user.streak = 1;
    } else {
      user.streak = 1;
    }
    user.lastStudyDate = new Date();

    // Badges
    if (!user.badges.includes('first_session')) user.badges.push('first_session');
    if (user.streak >= 7 && !user.badges.includes('streak_7')) user.badges.push('streak_7');
    if (user.xp >= 500 && !user.badges.includes('xp_500')) user.badges.push('xp_500');
    if (overall >= 90 && !user.badges.includes('high_scorer')) user.badges.push('high_scorer');

    if (!user.completedScenarios.includes(session.scenario)) {
      user.completedScenarios.push(session.scenario);
    }

    await user.save();

    res.json({ success: true, session, xpEarned, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/sessions — list user sessions
router.get('/', protect, async (req, res) => {
  try {
    const sessions = await Session.find({ user: req.user._id, isCompleted: true })
      .populate('scenario', 'title category icon difficulty')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, sessions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/sessions/:id — session detail
router.get('/:id', protect, async (req, res) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, user: req.user._id })
      .populate('scenario', 'title category icon difficulty vocabulary');
    if (!session) return res.status(404).json({ success: false, message: 'Session not found.' });
    res.json({ success: true, session });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
