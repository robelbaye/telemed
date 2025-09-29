const express = require('express');
const AdminController = require('../controllers/AdminController');
const { authenticate, adminOnly } = require('../middleware/AuthMiddleware');

const router = express.Router();

// Admin-only routes
router.get('/users', authenticate, adminOnly, AdminController.getUsers);
router.put('/users/:userId/status', authenticate, adminOnly, AdminController.updateUserStatus);
router.get('/analytics', authenticate, adminOnly, AdminController.getAnalytics);
router.post('/payments/:paymentId/refund', authenticate, adminOnly, AdminController.processRefund);

module.exports = router;