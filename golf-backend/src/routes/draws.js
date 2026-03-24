const express = require('express');
const { simulateDraw, publishDraw } = require('../controllers/drawController');
const { requireAdmin } = require('../middlewares/auth');
const { sanitizeDrawPublishMode } = require('../middlewares/validators');

const router = express.Router();

// Security: Draws represent critical mutations and money calculations, definitively Admin only
router.use(requireAdmin);

router.post('/simulate', simulateDraw);
router.post('/publish', sanitizeDrawPublishMode, publishDraw);

module.exports = router;
