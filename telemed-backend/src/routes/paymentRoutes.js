const express = require('express');
const PaymentController = require('../controllers/PaymentController');
const { authenticate } = require('../middleware/AuthMiddleware');

const router = express.Router();

// Protected routes
router.post('/chapa/initiate', authenticate, PaymentController.initializePayment);
router.post('/chapa/verify', authenticate, PaymentController.verifyPayment);
router.get('/user', authenticate, PaymentController.getUserPayments);

// Public webhook endpoint
router.post('/chapa/webhook', PaymentController.handleWebhook);

module.exports = router;