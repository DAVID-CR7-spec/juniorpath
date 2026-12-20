const express = require('express');
const authRoutes = require('./authRoutes');
const profileRoutes = require('./profileRoutes');
const challengeRoutes = require('./challengeRoutes');
const submissionRoutes = require('./submissionRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ ok: true, service: 'juniorpath-api' });
});

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/challenges', challengeRoutes);
router.use('/submissions', submissionRoutes);

module.exports = router;
