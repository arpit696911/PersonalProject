const express = require('express');
const { handleWebhook } = require('../controllers/stripeController');

const router = express.Router();

// Stripe definitively strictly requires raw bodily payloads to correctly cryptographically 
// verify the webhook signatures matching securely against its secret. 
router.post('/stripe', express.raw({ type: 'application/json' }), handleWebhook);

module.exports = router;
