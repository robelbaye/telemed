const express = require('express');
const KycController = require('../controllers/KycController');
const { authenticate, authorize, adminOnly } = require('../middleware/AuthMiddleware');

const router = express.Router();

// Patient routes
router.post('/submit', 
  authenticate, 
  authorize('patient', 'doctor'), 
  KycController.upload.fields([
    { name: 'idDocumentFront', maxCount: 1 },
    { name: 'idDocumentBack', maxCount: 1 },
    { name: 'selfie', maxCount: 1 }
  ]), 
  KycController.submitKyc
);

router.get('/status', authenticate, KycController.getKycStatus);

// Admin routes
router.get('/pending', authenticate, adminOnly, KycController.getPendingKycSubmissions);
router.put('/:kycId/approve', authenticate, adminOnly, KycController.approveKyc);
router.put('/:kycId/reject', authenticate, adminOnly, KycController.rejectKyc);

module.exports = router;