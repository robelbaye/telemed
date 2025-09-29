const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');

class DoctorController {
  // Set doctor availability
  static async setAvailability(req, res) {
    try {
      const doctorId = req.user.id;
      const { isAvailable, schedule } = req.body;

      // Check if doctor profile exists
      let query = 'SELECT id FROM doctor_profiles WHERE user_id = $1';
      let result = await db.query(query, [doctorId]);

      if (result.rows.length === 0) {
        // Create doctor profile if it doesn't exist
        query = `
          INSERT INTO doctor_profiles (id, user_id, created_at, updated_at)
          VALUES ($1, $2, NOW(), NOW())
          RETURNING id
        `;
        await db.query(query, [uuidv4(), doctorId]);
      }

      // Update availability status
      query = `
        UPDATE doctor_profiles 
        SET updated_at = NOW()
        WHERE user_id = $1
      `;
      
      const values = [doctorId];
      
      if (isAvailable !== undefined) {
        query = `
          UPDATE doctor_profiles 
          SET updated_at = NOW()
          WHERE user_id = $1
        `;
      }
      
      if (schedule) {
        query = `
          UPDATE doctor_profiles 
          SET schedule = $2, updated_at = NOW()
          WHERE user_id = $1
        `;
        values.push(JSON.stringify(schedule));
      }
      
      await db.query(query, values);

      res.json({
        success: true,
        message: 'Availability updated successfully'
      });
    } catch (error) {
      console.error('Error updating availability:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get pending instant calls for doctor
  static async getPendingInstantCalls(req, res) {
    try {
      const doctorId = req.user.id;

      const query = `
        SELECT ic.*, 
               u.first_name as patient_first_name, 
               u.last_name as patient_last_name,
               u.phone as patient_phone
        FROM instant_calls ic
        JOIN users u ON ic.patient_id = u.id
        WHERE ic.doctor_id = $1 AND ic.status = 'pending'
        ORDER BY ic.created_at ASC
      `;

      const result = await db.query(query, [doctorId]);

      res.json({
        success: true,
        data: {
          instantCalls: result.rows
        }
      });
    } catch (error) {
      console.error('Error fetching pending instant calls:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get doctor earnings
  static async getEarnings(req, res) {
    try {
      const doctorId = req.user.id;

      // Get total earnings
      const earningsQuery = `
        SELECT 
          SUM(amount) as total_earnings,
          COUNT(*) as total_calls
        FROM payments p
        JOIN instant_calls ic ON p.reference_id = ic.id
        WHERE ic.doctor_id = $1 AND p.status = 'completed'
      `;

      const earningsResult = await db.query(earningsQuery, [doctorId]);
      const earnings = earningsResult.rows[0];

      // Get recent payments
      const paymentsQuery = `
        SELECT p.*, ic.start_time
        FROM payments p
        JOIN instant_calls ic ON p.reference_id = ic.id
        WHERE ic.doctor_id = $1 AND p.status = 'completed'
        ORDER BY p.created_at DESC
        LIMIT 10
      `;

      const paymentsResult = await db.query(paymentsQuery, [doctorId]);

      res.json({
        success: true,
        data: {
          earnings: earnings || { total_earnings: 0, total_calls: 0 },
          recentPayments: paymentsResult.rows
        }
      });
    } catch (error) {
      console.error('Error fetching earnings:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Create prescription
  static async createPrescription(req, res) {
    try {
      const doctorId = req.user.id;
      const {
        patientId,
        appointmentId,
        instantCallId,
        medicationName,
        dosage,
        frequency,
        duration,
        notes
      } = req.body;

      // Validate required fields
      if (!patientId || !medicationName) {
        return res.status(400).json({
          success: false,
          message: 'Patient ID and medication name are required'
        });
      }

      const query = `
        INSERT INTO prescriptions (
          id, doctor_id, patient_id, appointment_id, instant_call_id,
          medication_name, dosage, frequency, duration, notes, issued_at, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW(), NOW())
        RETURNING *
      `;

      const values = [
        uuidv4(),
        doctorId,
        patientId,
        appointmentId || null,
        instantCallId || null,
        medicationName,
        dosage || '',
        frequency || '',
        duration || '',
        notes || '',
      ];

      const result = await db.query(query, values);

      res.status(201).json({
        success: true,
        data: result.rows[0]
      });
    } catch (error) {
      console.error('Error creating prescription:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
}

module.exports = DoctorController;