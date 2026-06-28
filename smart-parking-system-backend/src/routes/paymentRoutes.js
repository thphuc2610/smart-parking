const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  validateCreateOrder,
  validateVerifyPayment,
} = require('../validators/paymentValidators');

// All payment routes usually require authentication, but /verify is being made public
// to fix issues where callbacks from frontend/Razorpay might hit auth limits or lose tokens.
router.post('/create-order', authMiddleware(), validateCreateOrder, paymentController.createOrder);
router.post('/verify', validateVerifyPayment, paymentController.verifyPayment);

module.exports = router;
