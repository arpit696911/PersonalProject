const express = require('express');
const { getScores, submitScore } = require('../controllers/scoreController');
const { requireActiveSubscription } = require('../middlewares/auth');
const { sanitizeScoreRequest } = require('../middlewares/validators');

const router = express.Router();

// PRD: All score routes require an active subscription to access
router.use(requireActiveSubscription);

router.get('/', getScores);
router.post('/', sanitizeScoreRequest, submitScore);

module.exports = router;
