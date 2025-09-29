const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');

class InstantCall {
  // Create a new instant call request
  static async create(instantCallData) {
    const {
      patientId,
      doctorId,
      paymentId
    } = instantCallData;

    const query = `
      INSERT INTO instant_calls (
        id, patient_id, doctor_id, payment_id, status, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
      RETURNING *
    `;

    const values = [
      uuidv4(),
      patientId,
      doctorId,
      paymentId,
      'pending'
    ];

    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Find instant call by ID
  static async findById(id) {
    const query = 'SELECT * FROM instant_calls WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Find pending instant calls for a doctor
  static async findPendingForDoctor(doctorId) {
    const query = `
      SELECT ic.*, 
             u.first_name as patient_first_name, 
             u.last_name as patient_last_name
      FROM instant_calls ic
      JOIN users u ON ic.patient_id = u.id
      WHERE ic.doctor_id = $1 AND ic.status = 'pending'
      ORDER BY ic.created_at ASC
    `;
    const result = await db.query(query, [doctorId]);
    return result.rows;
  }

  // Accept instant call
  static async accept(id, doctorId) {
    const query = `
      UPDATE instant_calls 
      SET status = 'active', 
          start_time = NOW(), 
          updated_at = NOW()
      WHERE id = $1 AND doctor_id = $2
      RETURNING *
    `;

    const result = await db.query(query, [id, doctorId]);
    return result.rows[0];
  }

  // Reject instant call
  static async reject(id, doctorId) {
    const query = `
      UPDATE instant_calls 
      SET status = 'rejected', 
          updated_at = NOW()
      WHERE id = $1 AND doctor_id = $2
      RETURNING *
    `;

    const result = await db.query(query, [id, doctorId]);
    return result.rows[0];
  }

  // Complete instant call
  static async complete(id, doctorId, callRating, callFeedback) {
    const query = `
      UPDATE instant_calls 
      SET status = 'completed', 
          end_time = NOW(),
          duration_seconds = EXTRACT(EPOCH FROM (NOW() - start_time)),
          call_rating = $3,
          call_feedback = $4,
          updated_at = NOW()
      WHERE id = $1 AND doctor_id = $2
      RETURNING *
    `;

    const result = await db.query(query, [id, doctorId, callRating, callFeedback]);
    return result.rows[0];
  }

  // Find available doctors for instant calls
  static async findAvailableDoctors(specialization = null) {
    // Validate that specialization is provided
    if (!specialization) {
      throw new Error('Specialization is required');
    }
    
    let query = `
      SELECT u.id, u.first_name, u.last_name, dp.specialization, dp.rating, dp.consultation_fee
      FROM users u
      JOIN doctor_profiles dp ON u.id = dp.user_id
      JOIN kyc_verifications kv ON u.id = kv.user_id
      WHERE u.role = 'doctor' 
      AND u.status = 'active'
      AND kv.status = 'approved'
    `;
    
    const values = [];
    
    if (specialization) {
      query += ` AND dp.specialization = $1`;
      values.push(specialization);
    }
    
    query += ` ORDER BY dp.rating DESC`;
    
    const result = await db.query(query, values);
    return result.rows;
  }
}

module.exports = InstantCall;