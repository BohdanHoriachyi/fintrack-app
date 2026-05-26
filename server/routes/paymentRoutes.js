const express = require('express');
const router = express.Router();
const {
  createCheckoutSession,
  handleWebhook,
  getPremiumStatus,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.post('/create-checkout', protect, createCheckoutSession);
router.get('/status', protect, getPremiumStatus);

// Webhook needs raw body, handled separately in server.js
// router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook);

module.exports = router;
