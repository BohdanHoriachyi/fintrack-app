const express = require('express');
const router = express.Router();
const {
  getBasicAdvice,
  getPremiumAdvice,
} = require('../controllers/adviceController');
const { protect } = require('../middleware/authMiddleware');
const { premiumOnly } = require('../middleware/premiumMiddleware');

router.use(protect);

router.get('/', getBasicAdvice);
router.get('/premium', premiumOnly, getPremiumAdvice);

module.exports = router;
