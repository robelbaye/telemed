const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');

class KycService {
  // Submit KYC documents
  static async submitKyc(userId, kycData) {
    const {
      idNumber,
      idDocumentFrontUrl,
      idDocumentBackUrl,
      selfieUrl,
      ocrData
    } = kycData;

    const query = `
      INSERT INTO kyc_verifications (
        id, user_id, id_number, id_document_front_url, id_document_back_url, 
        selfie_url, ocr_data, status, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
      ON CONFLICT (user_id) 
      DO UPDATE SET 
        id_number = $3, 
        id_document_front_url = $4, 
        id_document_back_url = $5, 
        selfie_url = $6, 
        ocr_data = $7, 
        status = 'pending',
        updated_at = NOW()
      RETURNING *
    `;

    const values = [
      uuidv4(),
      userId,
      idNumber,
      idDocumentFrontUrl,
      idDocumentBackUrl,
      selfieUrl,
      ocrData ? JSON.stringify(ocrData) : null,
      'pending'
    ];

    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Get KYC status for a user
  static async getKycStatus(userId) {
    const query = `
      SELECT status, rejection_reason 
      FROM kyc_verifications 
      WHERE user_id = $1
    `;
    
    const result = await db.query(query, [userId]);
    return result.rows[0];
  }

  // Get pending KYC submissions (for admin)
  static async getPendingKycSubmissions(limit = 10, offset = 0) {
    const query = `
      SELECT kv.*, u.first_name, u.last_name, u.email
      FROM kyc_verifications kv
      JOIN users u ON kv.user_id = u.id
      WHERE kv.status = 'pending'
      ORDER BY kv.created_at ASC
      LIMIT $1 OFFSET $2
    `;
    
    const result = await db.query(query, [limit, offset]);
    return result.rows;
  }

  // Approve KYC submission
  static async approveKyc(kycId, adminId) {
    const query = `
      UPDATE kyc_verifications 
      SET status = 'approved', 
          admin_reviewed_by = $2, 
          reviewed_at = NOW(), 
          updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await db.query(query, [kycId, adminId]);
    
    // Also update user status to active
    if (result.rows[0]) {
      const userQuery = `
        UPDATE users 
        SET status = 'active', updated_at = NOW()
        WHERE id = (SELECT user_id FROM kyc_verifications WHERE id = $1)
      `;
      await db.query(userQuery, [kycId]);
    }
    
    return result.rows[0];
  }

  // Reject KYC submission
  static async rejectKyc(kycId, adminId, rejectionReason) {
    const query = `
      UPDATE kyc_verifications 
      SET status = 'rejected', 
          rejection_reason = $3,
          admin_reviewed_by = $2, 
          reviewed_at = NOW(), 
          updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await db.query(query, [kycId, adminId, rejectionReason]);
    return result.rows[0];
  }
}

module.exports = KycService;