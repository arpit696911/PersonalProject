const express = require('express');
const { verifyWinner, payoutWinner } = require('../controllers/adminController');
const { requireAdmin } = require('../middlewares/auth');

const router = express.Router();

// PRD Security Core: Ensure natively only profiles designated explicitly as admins can execute mutations
router.use(requireAdmin);

// Structural Workflow Mapping defined explicitly by PRD Winner Verification System
router.post('/winnings/:winnerId/verify', verifyWinner);
router.post('/winnings/:winnerId/payout', payoutWinner);

module.exports = router;
