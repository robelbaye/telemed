const db = require('../config/db');

class AdminController {
  // Get users list
  static async getUsers(req, res) {
    try {
      const { role, status, limit = 10, page = 1 } = req.query;
      const offset = (page - 1) * limit;
      
      let query = `
        SELECT id, email, phone, first_name, last_name, role, status, created_at
        FROM users
        WHERE role != 'admin'
      `;
      
      const values = [];
      let valueIndex = 1;
      
      if (role) {
        query += ` AND role = $${valueIndex}`;
        values.push(role);
        valueIndex++;
      }
      
      if (status) {
        query += ` AND status = $${valueIndex}`;
        values.push(status);
        valueIndex++;
      }
      
      query += ` ORDER BY created_at DESC LIMIT $${valueIndex} OFFSET $${valueIndex + 1}`;
      values.push(limit, offset);
      
      const result = await db.query(query, values);
      
      // Get total count for pagination
      let countQuery = 'SELECT COUNT(*) as total FROM users WHERE role != \'admin\'';
      const countValues = [];
      valueIndex = 1;
      
      if (role) {
        countQuery += ` AND role = $${valueIndex}`;
        countValues.push(role);
        valueIndex++;
      }
      
      if (status) {
        countQuery += ` AND status = $${valueIndex}`;
        countValues.push(status);
        valueIndex++;
      }
      
      const countResult = await db.query(countQuery, countValues);
      const total = parseInt(countResult.rows[0].total);
      
      res.json({
        success: true,
        data: {
          users: result.rows,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
          }
        }
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Update user status
  static async updateUserStatus(req, res) {
    try {
      const { userId } = req.params;
      const { status } = req.body;
      
      // Validate status
      if (!['active', 'suspended', 'pending_kyc'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status'
        });
      }
      
      const query = `
        UPDATE users 
        SET status = $1, updated_at = NOW()
        WHERE id = $2 AND role != 'admin'
        RETURNING id, email, phone, first_name, last_name, role, status, created_at, updated_at
      `;
      
      const result = await db.query(query, [status, userId]);
      
      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      res.json({
        success: true,
        data: result.rows[0]
      });
    } catch (error) {
      console.error('Error updating user status:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get analytics data
  static async getAnalytics(req, res) {
    try {
      // Get user counts
      const userCountsQuery = `
        SELECT 
          COUNT(*) as total_users,
          COUNT(CASE WHEN role = 'patient' THEN 1 END) as total_patients,
          COUNT(CASE WHEN role = 'doctor' THEN 1 END) as total_doctors
        FROM users
        WHERE role != 'admin'
      `;
      
      const userCountsResult = await db.query(userCountsQuery);
      const userCounts = userCountsResult.rows[0];
      
      // Get appointment counts
      const appointmentCountsQuery = `
        SELECT 
          COUNT(*) as total_appointments,
          COUNT(CASE WHEN status = 'scheduled' THEN 1 END) as scheduled_appointments,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_appointments
        FROM appointments
      `;
      
      const appointmentCountsResult = await db.query(appointmentCountsQuery);
      const appointmentCounts = appointmentCountsResult.rows[0];
      
      // Get instant call counts
      const instantCallCountsQuery = `
        SELECT 
          COUNT(*) as total_instant_calls,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_instant_calls
        FROM instant_calls
      `;
      
      const instantCallCountsResult = await db.query(instantCallCountsQuery);
      const instantCallCounts = instantCallCountsResult.rows[0];
      
      // Get payment statistics
      const paymentStatsQuery = `
        SELECT 
          COUNT(*) as total_payments,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_payments,
          SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as total_revenue
        FROM payments
      `;
      
      const paymentStatsResult = await db.query(paymentStatsQuery);
      const paymentStats = paymentStatsResult.rows[0];
      
      // Get KYC statistics
      const kycStatsQuery = `
        SELECT 
          COUNT(*) as total_kyc,
          COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_kyc,
          COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved_kyc,
          COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_kyc
        FROM kyc_verifications
      `;
      
      const kycStatsResult = await db.query(kycStatsQuery);
      const kycStats = kycStatsResult.rows[0];
      
      res.json({
        success: true,
        data: {
          userCounts,
          appointmentCounts,
          instantCallCounts,
          paymentStats,
          kycStats
        }
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Process refund
  static async processRefund(req, res) {
    try {
      const { paymentId } = req.params;
      const { reason } = req.body;
      
      // In a real application, you would integrate with Chapa's refund API
      // For this example, we'll just update the payment status
      
      const query = `
        UPDATE payments 
        SET status = 'refunded', updated_at = NOW()
        WHERE id = $1 AND status = 'completed'
        RETURNING *
      `;
      
      const result = await db.query(query, [paymentId]);
      
      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Payment not found or not eligible for refund'
        });
      }
      
      res.json({
        success: true,
        data: result.rows[0]
      });
    } catch (error) {
      console.error('Error processing refund:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
}

module.exports = AdminController;