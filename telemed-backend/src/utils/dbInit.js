const db = require('../config/db');

// Function to initialize the database tables
async function initializeDatabase() {
  try {
    console.log('Initializing database tables...');
    
    // Enable UUID extension
    await db.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
    console.log('UUID extension enabled');
    
    // Create users table
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(20) UNIQUE NOT NULL,
        password_hash VARCHAR(255),
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        date_of_birth DATE,
        gender VARCHAR(10),
        role VARCHAR(20) NOT NULL, -- 'patient', 'doctor', 'admin'
        status VARCHAR(20) DEFAULT 'pending_kyc', -- 'pending_kyc', 'active', 'suspended'
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Users table created');
    
    // Create patient profiles table
    await db.query(`
      CREATE TABLE IF NOT EXISTS patient_profiles (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        address TEXT,
        emergency_contact_name VARCHAR(100),
        emergency_contact_phone VARCHAR(20),
        medical_history TEXT,
        allergies TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Patient profiles table created');
    
    // Create doctor profiles table
    await db.query(`
      CREATE TABLE IF NOT EXISTS doctor_profiles (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        license_number VARCHAR(100) UNIQUE,
        specialization VARCHAR(100),
        years_of_experience INTEGER,
        medical_school VARCHAR(200),
        bio TEXT,
        consultation_fee DECIMAL(10, 2) DEFAULT 100.00,
        rating DECIMAL(3, 2) DEFAULT 0.00,
        total_reviews INTEGER DEFAULT 0,
        schedule JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Doctor profiles table created');
    
    // Create KYC verifications table
    await db.query(`
      CREATE TABLE IF NOT EXISTS kyc_verifications (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        id_number VARCHAR(50),
        id_document_front_url TEXT,
        id_document_back_url TEXT,
        selfie_url TEXT,
        ocr_data JSONB,
        status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
        rejection_reason TEXT,
        admin_reviewed_by UUID REFERENCES users(id),
        reviewed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('KYC verifications table created');
    
    // Create scheduled appointments table
    await db.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        patient_id UUID REFERENCES users(id) ON DELETE CASCADE,
        doctor_id UUID REFERENCES users(id) ON DELETE CASCADE,
        scheduled_time TIMESTAMP,
        duration_minutes INTEGER DEFAULT 30,
        type VARCHAR(20) DEFAULT 'video', -- 'video', 'chat'
        status VARCHAR(20) DEFAULT 'scheduled', -- 'scheduled', 'confirmed', 'completed', 'cancelled', 'no_show'
        payment_id UUID, -- REFERENCES payments(id),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Appointments table created');
    
    // Create instant calls table
    await db.query(`
      CREATE TABLE IF NOT EXISTS instant_calls (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        patient_id UUID REFERENCES users(id) ON DELETE CASCADE,
        doctor_id UUID REFERENCES users(id) ON DELETE CASCADE,
        status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'active', 'completed', 'rejected', 'failed'
        payment_id UUID, -- REFERENCES payments(id),
        start_time TIMESTAMP,
        end_time TIMESTAMP,
        duration_seconds INTEGER,
        call_rating INTEGER, -- 1-5 rating
        call_feedback TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Instant calls table created');
    
    // Create payments table
    await db.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        amount DECIMAL(10, 2),
        currency VARCHAR(3) DEFAULT 'ETB',
        payment_method VARCHAR(20) DEFAULT 'chapa', -- 'chapa', 'other'
        transaction_id VARCHAR(255), -- Chapa transaction ID
        status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'refunded'
        payment_for VARCHAR(20), -- 'appointment', 'instant_call'
        reference_id UUID, -- ID of appointment or instant_call
        metadata JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Payments table created');
    
    // Create prescriptions table
    await db.query(`
      CREATE TABLE IF NOT EXISTS prescriptions (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        doctor_id UUID REFERENCES users(id) ON DELETE CASCADE,
        patient_id UUID REFERENCES users(id) ON DELETE CASCADE,
        appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
        instant_call_id UUID REFERENCES instant_calls(id) ON DELETE SET NULL,
        medication_name VARCHAR(200),
        dosage VARCHAR(100),
        frequency VARCHAR(100),
        duration VARCHAR(100),
        notes TEXT,
        issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Prescriptions table created');
    
    // Create chat messages table
    await db.query(`
      CREATE TABLE IF NOT EXISTS chat_messages (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        sender_id UUID REFERENCES users(id) ON DELETE CASCADE,
        receiver_id UUID REFERENCES users(id) ON DELETE CASCADE,
        appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
        instant_call_id UUID REFERENCES instant_calls(id) ON DELETE SET NULL,
        message TEXT,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Chat messages table created');
    
    // Create indexes for better performance
    await db.query('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_users_status ON users(status)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_kyc_user_id ON kyc_verifications(user_id)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_kyc_status ON kyc_verifications(status)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_appointments_patient_id ON appointments(patient_id)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_appointments_doctor_id ON appointments(doctor_id)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_appointments_scheduled_time ON appointments(scheduled_time)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_instant_calls_patient_id ON instant_calls(patient_id)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_instant_calls_doctor_id ON instant_calls(doctor_id)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_instant_calls_status ON instant_calls(status)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_payments_transaction_id ON payments(transaction_id)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_prescriptions_doctor_id ON prescriptions(doctor_id)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_prescriptions_patient_id ON prescriptions(patient_id)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_chat_messages_sender_id ON chat_messages(sender_id)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_chat_messages_receiver_id ON chat_messages(receiver_id)');
    await db.query('CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at)');
    console.log('Indexes created');
    
    // Insert default admin user
    const adminResult = await db.query(`
      INSERT INTO users (id, email, phone, password_hash, first_name, last_name, role, status)
      VALUES (
        '11111111-1111-1111-1111-111111111111',
        'admin@telemed.com',
        '+251900000000',
        '$2a$10$8K1p/a0dURXAm7QiTRqNa.E3YPWs8UkrpC4rGHv4l4xkbvF57gH8i', -- password: admin123
        'Admin',
        'User',
        'admin',
        'active'
      )
      ON CONFLICT (email) DO NOTHING
      RETURNING id
    `);
    
    if (adminResult.rows.length > 0) {
      console.log('Default admin user created');
    } else {
      console.log('Default admin user already exists');
    }
    
    console.log('Database initialization completed successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

// Run the initialization
initializeDatabase();

module.exports = { initializeDatabase };