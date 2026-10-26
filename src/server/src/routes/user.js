const express = require('express');
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const Session = require('../models/Session');
const router = express.Router();

// GET /api/users/profile
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('completedScenarios', 'title category');
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/users/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const allowed = ['name', 'goal', 'level', 'avatar', 'language'];
    const updates = {};
    allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/users/stats
router.get('/stats', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const sessions = await Session.find({ user: userId, isCompleted: true })
      .sort({ createdAt: -1 })
      .limit(30)
      .populate('scenario', 'title category icon');

    const totalSessions = sessions.length;
    const avgScore = totalSessions
      ? Math.round(sessions.reduce((a, s) => a + s.scores.overall, 0) / totalSessions)
      : 0;

    // Score trend (last 7 sessions)
    const trend = sessions.slice(0, 7).reverse().map((s) => ({
      date: s.createdAt,
      score: s.scores.overall,
      category: s.scenario?.category,
    }));

    // Category breakdown
    const categoryMap = {};
    sessions.forEach((s) => {
      const cat = s.scenario?.category || 'other';
      categoryMap[cat] = (categoryMap[cat] || 0) + 1;
    });

    res.json({
      success: true,
      stats: {
        xp: req.user.xp,
        streak: req.user.streak,
        totalSessions,
        totalMinutes: req.user.totalMinutes,
        avgScore,
        badges: req.user.badges,
        trend,
        categoryBreakdown: Object.entries(categoryMap).map(([name, count]) => ({ name, count })),
        recentSessions: sessions.slice(0, 5),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
