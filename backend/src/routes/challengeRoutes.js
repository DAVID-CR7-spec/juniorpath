const express = require('express');
const { requireAuth } = require('../middlewares/auth');
const {
  listChallenges,
  getChallenge,
  createChallenge,
  updateChallenge,
  deleteChallenge,
} = require('../controllers/challengeController');

const router = express.Router();

router.get('/', requireAuth, listChallenges);
router.get('/:id', requireAuth, getChallenge);
router.post('/', requireAuth, createChallenge);
router.put('/:id', requireAuth, updateChallenge);
router.delete('/:id', requireAuth, deleteChallenge);

module.exports = router;
