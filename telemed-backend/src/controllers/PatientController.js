const db = require('../config/db');

class PatientController {
  // Get patient medical history
  static async getMedicalHistory(req, res) {
    try {
      const patientId = req.user.id;

      // Get prescriptions
      const prescriptionsQuery = `
        SELECT p.*, 
               u.first_name as doctor_first_name,
               u.last_name as doctor_last_name
        FROM prescriptions p
        JOIN users u ON p.doctor_id = u.id
        WHERE p.patient_id = $1
        ORDER BY p.issued_at DESC
      `;

      const prescriptionsResult = await db.query(prescriptionsQuery, [patientId]);

      // Get instant calls
      const instantCallsQuery = `
        SELECT ic.*, 
               u.first_name as doctor_first_name,
               u.last_name as doctor_last_name
        FROM instant_calls ic
        JOIN users u ON ic.doctor_id = u.id
        WHERE ic.patient_id = $1
        ORDER BY ic.start_time DESC
      `;

      const instantCallsResult = await db.query(instantCallsQuery, [patientId]);

      res.json({
        success: true,
        data: {
          prescriptions: prescriptionsResult.rows,
          instantCalls: instantCallsResult.rows
        }
      });
    } catch (error) {
      console.error('Error fetching medical history:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get prescriptions
  static async getPrescriptions(req, res) {
    try {
      const patientId = req.user.id;
      const { limit = 10, page = 1 } = req.query;
      const offset = (page - 1) * limit;

      const prescriptionsQuery = `
        SELECT p.*, 
               u.first_name as doctor_first_name,
               u.last_name as doctor_last_name,
               u.specialization as doctor_specialization
        FROM prescriptions p
        JOIN doctor_profiles u ON p.doctor_id = u.user_id
        WHERE p.patient_id = $1
        ORDER BY p.issued_at DESC
        LIMIT $2 OFFSET $3
      `;

      const prescriptionsResult = await db.query(prescriptionsQuery, [patientId, limit, offset]);

      // Get total count for pagination
      const countQuery = 'SELECT COUNT(*) as total FROM prescriptions WHERE patient_id = $1';
      const countResult = await db.query(countQuery, [patientId]);
      const total = parseInt(countResult.rows[0].total);

      res.json({
        success: true,
        data: {
          prescriptions: prescriptionsResult.rows,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
          }
        }
      });
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get instant call history
  static async getInstantCallHistory(req, res) {
    try {
      const patientId = req.user.id;
      const { limit = 10, page = 1 } = req.query;
      const offset = (page - 1) * limit;

      const callsQuery = `
        SELECT ic.*, 
               u.first_name as doctor_first_name,
               u.last_name as doctor_last_name,
               dp.specialization as doctor_specialization
        FROM instant_calls ic
        JOIN users u ON ic.doctor_id = u.id
        JOIN doctor_profiles dp ON u.id = dp.user_id
        WHERE ic.patient_id = $1
        ORDER BY ic.start_time DESC
        LIMIT $2 OFFSET $3
      `;

      const callsResult = await db.query(callsQuery, [patientId, limit, offset]);

      // Get total count for pagination
      const countQuery = 'SELECT COUNT(*) as total FROM instant_calls WHERE patient_id = $1';
      const countResult = await db.query(countQuery, [patientId]);
      const total = parseInt(countResult.rows[0].total);

      res.json({
        success: true,
        data: {
          instantCalls: callsResult.rows,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
          }
        }
      });
    } catch (error) {
      console.error('Error fetching instant call history:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
}

module.exports = PatientController;