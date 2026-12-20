const express = require('express');
const { requireAuth } = require('../middlewares/auth');
const { createSubmission, listMySubmissions, listOrgSubmissions, updateOrgSubmission } = require('../controllers/submissionController');

const router = express.Router();

router.post('/', requireAuth, createSubmission);
router.get('/me', requireAuth, listMySubmissions);
router.get('/org', requireAuth, listOrgSubmissions);
router.put('/:id', requireAuth, updateOrgSubmission);

module.exports = router;