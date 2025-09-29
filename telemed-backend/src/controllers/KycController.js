const KycService = require('../services/KycService');
const User = require('../models/User');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

class KycController {
  // Submit KYC documents
  static async submitKyc(req, res) {
    try {
      const userId = req.user.id;
      
      // Check if user already has approved KYC
      const existingKyc = await KycService.getKycStatus(userId);
      if (existingKyc && existingKyc.status === 'approved') {
        return res.status(400).json({
          success: false,
          message: 'KYC already approved'
        });
      }

      // In a real application, you would:
      // 1. Process the uploaded files
      // 2. Perform OCR on the ID documents
      // 3. Verify the information
      // 4. Store the document URLs
      
      // For this example, we'll simulate the process
      const kycData = {
        idNumber: req.body.idNumber,
        idDocumentFrontUrl: req.files?.idDocumentFront?.[0]?.path || '',
        idDocumentBackUrl: req.files?.idDocumentBack?.[0]?.path || '',
        selfieUrl: req.files?.selfie?.[0]?.path || '',
        ocrData: null // In a real app, this would contain OCR results
      };

      const kyc = await KycService.submitKyc(userId, kycData);
      
      res.status(201).json({
        success: true,
        data: kyc
      });
    } catch (error) {
      console.error('Error submitting KYC:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get KYC status
  static async getKycStatus(req, res) {
    try {
      const userId = req.user.id;
      const kycStatus = await KycService.getKycStatus(userId);
      
      if (!kycStatus) {
        return res.json({
          success: true,
          data: {
            status: 'not_submitted'
          }
        });
      }
      
      res.json({
        success: true,
        data: kycStatus
      });
    } catch (error) {
      console.error('Error fetching KYC status:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get pending KYC submissions (admin only)
  static async getPendingKycSubmissions(req, res) {
    try {
      const { limit = 10, page = 1 } = req.query;
      const offset = (page - 1) * limit;
      
      const kycSubmissions = await KycService.getPendingKycSubmissions(
        parseInt(limit), 
        parseInt(offset)
      );
      
      // Get total count for pagination
      const countQuery = `
        SELECT COUNT(*) as total 
        FROM kyc_verifications 
        WHERE status = 'pending'
      `;
      const countResult = await db.query(countQuery);
      const total = parseInt(countResult.rows[0].total);
      
      res.json({
        success: true,
        data: {
          kycSubmissions,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
          }
        }
      });
    } catch (error) {
      console.error('Error fetching pending KYC submissions:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Approve KYC submission (admin only)
  static async approveKyc(req, res) {
    try {
      const { kycId } = req.params;
      const adminId = req.user.id;
      
      const kyc = await KycService.approveKyc(kycId, adminId);
      
      if (!kyc) {
        return res.status(404).json({
          success: false,
          message: 'KYC submission not found'
        });
      }
      
      res.json({
        success: true,
        data: kyc
      });
    } catch (error) {
      console.error('Error approving KYC:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Reject KYC submission (admin only)
  static async rejectKyc(req, res) {
    try {
      const { kycId } = req.params;
      const { rejectionReason } = req.body;
      const adminId = req.user.id;
      
      if (!rejectionReason) {
        return res.status(400).json({
          success: false,
          message: 'Rejection reason is required'
        });
      }
      
      const kyc = await KycService.rejectKyc(kycId, adminId, rejectionReason);
      
      if (!kyc) {
        return res.status(404).json({
          success: false,
          message: 'KYC submission not found'
        });
      }
      
      res.json({
        success: true,
        data: kyc
      });
    } catch (error) {
      console.error('Error rejecting KYC:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
}

// Export multer upload middleware
KycController.upload = upload;

module.exports = KycController;