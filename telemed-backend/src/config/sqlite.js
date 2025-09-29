const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create or connect to SQLite database
const db = new sqlite3.Database(path.join(__dirname, '../../telemed.db'), (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    
    // Create tables if they don't exist
    initDatabase(db);
  }
});

function initDatabase(db) {
  // Create users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    date_of_birth TEXT,
    gender TEXT,
    role TEXT NOT NULL,
    status TEXT DEFAULT 'pending_kyc',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`, (err) => {
    if (err) {
      console.error('Error creating users table:', err.message);
    } else {
      console.log('Users table created or already exists');
    }
  });

  // Create doctor_profiles table
  db.run(`CREATE TABLE IF NOT EXISTS doctor_profiles (
    id TEXT PRIMARY KEY,
    user_id TEXT UNIQUE NOT NULL,
    specialization TEXT NOT NULL,
    license_number TEXT UNIQUE NOT NULL,
    years_of_experience INTEGER,
    education TEXT,
    bio TEXT,
    consultation_fee REAL,
    is_available_for_instant_call BOOLEAN DEFAULT FALSE,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users (id)
  )`, (err) => {
    if (err) {
      console.error('Error creating doctor_profiles table:', err.message);
    } else {
      console.log('Doctor profiles table created or already exists');
    }
  });

  // Create kyc_verifications table
  db.run(`CREATE TABLE IF NOT EXISTS kyc_verifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    id_document_url TEXT,
    id_document_back_url TEXT,
    selfie_url TEXT,
    status TEXT DEFAULT 'pending',
    admin_notes TEXT,
    verified_by TEXT,
    verified_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users (id)
  )`, (err) => {
    if (err) {
      console.error('Error creating kyc_verifications table:', err.message);
    } else {
      console.log('KYC verifications table created or already exists');
    }
  });

  // Create appointments table
  db.run(`CREATE TABLE IF NOT EXISTS appointments (
    id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL,
    doctor_id TEXT NOT NULL,
    appointment_date TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    status TEXT DEFAULT 'scheduled',
    consultation_type TEXT NOT NULL, -- 'video' or 'chat'
    payment_id TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (patient_id) REFERENCES users (id),
    FOREIGN KEY (doctor_id) REFERENCES users (id),
    FOREIGN KEY (payment_id) REFERENCES payments (id)
  )`, (err) => {
    if (err) {
      console.error('Error creating appointments table:', err.message);
    } else {
      console.log('Appointments table created or already exists');
    }
  });

  // Create instant_calls table
  db.run(`CREATE TABLE IF NOT EXISTS instant_calls (
    id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL,
    doctor_id TEXT,
    status TEXT DEFAULT 'requested',
    room_id TEXT,
    started_at TEXT,
    ended_at TEXT,
    duration INTEGER,
    payment_id TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (patient_id) REFERENCES users (id),
    FOREIGN KEY (doctor_id) REFERENCES users (id),
    FOREIGN KEY (payment_id) REFERENCES payments (id)
  )`, (err) => {
    if (err) {
      console.error('Error creating instant_calls table:', err.message);
    } else {
      console.log('Instant calls table created or already exists');
    }
  });

  // Create payments table
  db.run(`CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    amount REAL NOT NULL,
    currency TEXT DEFAULT 'ETB',
    status TEXT DEFAULT 'pending',
    payment_method TEXT,
    transaction_id TEXT,
    chapa_checkout_url TEXT,
    paid_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users (id)
  )`, (err) => {
    if (err) {
      console.error('Error creating payments table:', err.message);
    } else {
      console.log('Payments table created or already exists');
    }
  });

  // Create prescriptions table
  db.run(`CREATE TABLE IF NOT EXISTS prescriptions (
    id TEXT PRIMARY KEY,
    appointment_id TEXT,
    instant_call_id TEXT,
    doctor_id TEXT NOT NULL,
    patient_id TEXT NOT NULL,
    medication TEXT NOT NULL,
    dosage TEXT NOT NULL,
    duration TEXT,
    notes TEXT,
    issued_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (appointment_id) REFERENCES appointments (id),
    FOREIGN KEY (instant_call_id) REFERENCES instant_calls (id),
    FOREIGN KEY (doctor_id) REFERENCES users (id),
    FOREIGN KEY (patient_id) REFERENCES users (id)
  )`, (err) => {
    if (err) {
      console.error('Error creating prescriptions table:', err.message);
    } else {
      console.log('Prescriptions table created or already exists');
    }
  });

  // Create chat_messages table
  db.run(`CREATE TABLE IF NOT EXISTS chat_messages (
    id TEXT PRIMARY KEY,
    sender_id TEXT NOT NULL,
    receiver_id TEXT NOT NULL,
    appointment_id TEXT,
    instant_call_id TEXT,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TEXT NOT NULL,
    FOREIGN KEY (sender_id) REFERENCES users (id),
    FOREIGN KEY (receiver_id) REFERENCES users (id),
    FOREIGN KEY (appointment_id) REFERENCES appointments (id),
    FOREIGN KEY (instant_call_id) REFERENCES instant_calls (id)
  )`, (err) => {
    if (err) {
      console.error('Error creating chat_messages table:', err.message);
    } else {
      console.log('Chat messages table created or already exists');
    }
  });

  // Insert default admin user if not exists
  db.run(`INSERT OR IGNORE INTO users (id, email, phone, password_hash, first_name, last_name, role, status, created_at, updated_at)
    VALUES ('11111111-1111-1111-1111-111111111111', 'admin@telemed.com', '+251900000000', '$2a$10$8K1p/a0dURXAm7QiTRqNa.E3YPWs8UkrpC4rGHv4l4xkbvF57gH8i', 'Admin', 'User', 'admin', 'active', datetime('now'), datetime('now'))`, 
    (err) => {
      if (err) {
        console.error('Error inserting default admin user:', err.message);
      } else {
        console.log('Default admin user created or already exists');
      }
    });
}

module.exports = db;