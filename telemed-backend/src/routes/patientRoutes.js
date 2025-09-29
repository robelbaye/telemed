const express = require('express');
const PatientController = require('../controllers/PatientController');
const { authenticate, authorize } = require('../middleware/AuthMiddleware');

const router = express.Router();

// Patient-only routes
router.get('/medical-history', authenticate, authorize('patient'), PatientController.getMedicalHistory);
router.get('/prescriptions', authenticate, authorize('patient'), PatientController.getPrescriptions);
router.get('/instant-call-history', authenticate, authorize('patient'), PatientController.getInstantCallHistory);

module.exports = router;