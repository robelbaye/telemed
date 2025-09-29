const db = require('../config/db');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

class User {
  // Create a new user
  static async create(userData) {
    const {
      email,
      phone,
      password,
      firstName,
      lastName,
      dateOfBirth,
      gender,
      role
    } = userData;

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const query = `
      INSERT INTO users (
        id, email, phone, password_hash, first_name, last_name, 
        date_of_birth, gender, role, status, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
      RETURNING id, email, phone, first_name, last_name, role, status, created_at
    `;

    const values = [
      uuidv4(),
      email,
      phone,
      hashedPassword,
      firstName,
      lastName,
      dateOfBirth,
      gender,
      role,
      'pending_kyc' // Default status for new users
    ];

    // For PostgreSQL, we need to use the pool.query method directly
    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Find user by email
  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await db.query(query, [email]);
    return result.rows[0];
  }

  // Find user by phone
  static async findByPhone(phone) {
    const query = 'SELECT * FROM users WHERE phone = $1';
    const result = await db.query(query, [phone]);
    return result.rows[0];
  }

  // Find user by ID
  static async findById(id) {
    const query = 'SELECT id, email, phone, first_name, last_name, role, status, created_at FROM users WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Update user profile
  static async updateProfile(id, profileData) {
    const {
      firstName,
      lastName,
      dateOfBirth,
      gender
    } = profileData;

    const query = `
      UPDATE users 
      SET first_name = $1, last_name = $2, date_of_birth = $3, gender = $4, updated_at = NOW()
      WHERE id = $5
      RETURNING id, email, phone, first_name, last_name, role, status, created_at, updated_at
    `;

    const values = [firstName, lastName, dateOfBirth, gender, id];
    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Update user status
  static async updateStatus(id, status) {
    const query = `
      UPDATE users 
      SET status = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id, email, phone, first_name, last_name, role, status, created_at, updated_at
    `;

    const result = await db.query(query, [status, id]);
    return result.rows[0];
  }

  // Compare password
  static async comparePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = User;