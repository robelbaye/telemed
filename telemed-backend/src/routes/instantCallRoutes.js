const express = require('express');
const InstantCallController = require('../controllers/InstantCallController');
const { authenticate, authorize } = require('../middleware/AuthMiddleware');

const router = express.Router();

// Patient routes
router.post('/request', authenticate, authorize('patient'), InstantCallController.requestCall);
router.get('/available-doctors', authenticate, authorize('patient'), InstantCallController.getAvailableDoctors);

// Doctor routes
router.post('/accept', authenticate, authorize('doctor'), InstantCallController.acceptCall);
router.post('/reject', authenticate, authorize('doctor'), InstantCallController.rejectCall);
router.post('/complete', authenticate, authorize('doctor'), InstantCallController.completeCall);

module.exports = router;