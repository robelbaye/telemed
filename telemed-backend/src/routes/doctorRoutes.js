const express = require('express');
const DoctorController = require('../controllers/DoctorController');
const { authenticate, authorize } = require('../middleware/AuthMiddleware');

const router = express.Router();

// Doctor-only routes
router.put('/availability', authenticate, authorize('doctor'), DoctorController.setAvailability);
router.get('/pending-instant-calls', authenticate, authorize('doctor'), DoctorController.getPendingInstantCalls);
router.get('/earnings', authenticate, authorize('doctor'), DoctorController.getEarnings);
router.post('/prescriptions', authenticate, authorize('doctor'), DoctorController.createPrescription);

module.exports = router;