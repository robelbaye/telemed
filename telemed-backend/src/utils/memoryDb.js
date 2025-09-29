// Simple in-memory database for testing purposes
class MemoryDB {
  constructor() {
    this.data = {
      users: [],
      doctor_profiles: [],
      kyc_verifications: [],
      instant_calls: [],
      payments: [],
      prescriptions: [],
      chat_messages: [],
      appointments: []
    };
    this.initDefaultData();
  }

  initDefaultData() {
    // Add default admin user
    this.data.users.push({
      id: '11111111-1111-1111-1111-111111111111',
      email: 'admin@telemed.com',
      phone: '+251900000000',
      password_hash: '$2a$10$8K1p/a0dURXAm7QiTRqNa.E3YPWs8UkrpC4rGHv4l4xkbvF57gH8i', // password: admin123
      first_name: 'Admin',
      last_name: 'User',
      role: 'admin',
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
  }

  query(text, params = []) {
    return new Promise((resolve, reject) => {
      try {
        // Simple query parsing for demo purposes
        const lowerText = text.toLowerCase();
        
        // Handle time functions
        if (lowerText.includes('select now()')) {
          return resolve({ rows: [{ now: new Date().toISOString() }] });
        }

        if (lowerText.includes('create extension')) {
          return resolve({ rows: [] });
        }

        // Handle INSERT queries
        if (lowerText.includes('insert into users')) {
          const newUser = {
            id: params[0] || this.generateId(),
            email: params[1],
            phone: params[2],
            password_hash: params[3],
            first_name: params[4],
            last_name: params[5],
            date_of_birth: params[6],
            gender: params[7],
            role: params[8],
            status: params[9] || 'pending_kyc',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          this.data.users.push(newUser);
          // Return user without password_hash for consistency with PostgreSQL version
          const { password_hash, ...userWithoutPassword } = newUser;
          return resolve({ rows: [userWithoutPassword] });
        }

        // Handle SELECT by email
        if (lowerText.includes('select * from users') && lowerText.includes('email =')) {
          const email = params[0];
          const user = this.data.users.find(u => u.email === email);
          return resolve({ rows: user ? [user] : [] });
        }

        // Handle SELECT by phone
        if (lowerText.includes('select * from users') && lowerText.includes('phone =')) {
          const phone = params[0];
          const user = this.data.users.find(u => u.phone === phone);
          return resolve({ rows: user ? [user] : [] });
        }

        // Handle SELECT by ID (excluding password)
        if (lowerText.includes('select id, email, phone, first_name, last_name, role, status, created_at from users') && lowerText.includes('id =')) {
          const id = params[0];
          const user = this.data.users.find(u => u.id === id);
          if (user) {
            const { password_hash, ...userWithoutPassword } = user;
            return resolve({ rows: [userWithoutPassword] });
          }
          return resolve({ rows: [] });
        }

        // Handle UPDATE profile
        if (lowerText.includes('update users') && lowerText.includes('set first_name') && lowerText.includes('id =')) {
          const id = params[4]; // Based on the query structure
          const userIndex = this.data.users.findIndex(u => u.id === id);
          if (userIndex !== -1) {
            this.data.users[userIndex].first_name = params[0];
            this.data.users[userIndex].last_name = params[1];
            this.data.users[userIndex].date_of_birth = params[2];
            this.data.users[userIndex].gender = params[3];
            this.data.users[userIndex].updated_at = new Date().toISOString();
            
            const { password_hash, ...userWithoutPassword } = this.data.users[userIndex];
            return resolve({ rows: [userWithoutPassword] });
          }
          return resolve({ rows: [] });
        }

        // Handle UPDATE status
        if (lowerText.includes('update users') && lowerText.includes('set status') && lowerText.includes('id =')) {
          const status = params[0];
          const id = params[1];
          const userIndex = this.data.users.findIndex(u => u.id === id);
          if (userIndex !== -1) {
            this.data.users[userIndex].status = status;
            this.data.users[userIndex].updated_at = new Date().toISOString();
            
            const { password_hash, ...userWithoutPassword } = this.data.users[userIndex];
            return resolve({ rows: [userWithoutPassword] });
          }
          return resolve({ rows: [] });
        }

        // Handle doctor profile creation
        if (lowerText.includes('insert into doctor_profiles')) {
          const newDoctorProfile = {
            id: params[0] || this.generateId(),
            user_id: params[1],
            specialization: params[2],
            license_number: params[3],
            years_of_experience: params[4],
            education: params[5],
            bio: params[6],
            consultation_fee: params[7],
            is_available_for_instant_call: params[8] || false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          this.data.doctor_profiles.push(newDoctorProfile);
          return resolve({ rows: [newDoctorProfile] });
        }

        // Handle kyc verification creation
        if (lowerText.includes('insert into kyc_verifications')) {
          const newKyc = {
            id: params[0] || this.generateId(),
            user_id: params[1],
            id_document_url: params[2],
            id_document_back_url: params[3],
            selfie_url: params[4],
            status: params[5] || 'pending',
            admin_notes: params[6],
            verified_by: params[7],
            verified_at: params[8],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          this.data.kyc_verifications.push(newKyc);
          return resolve({ rows: [newKyc] });
        }

        // Handle instant call creation
        if (lowerText.includes('insert into instant_calls')) {
          const newCall = {
            id: params[0] || this.generateId(),
            patient_id: params[1],
            doctor_id: params[2],
            status: params[3] || 'requested',
            room_id: params[4],
            started_at: params[5],
            ended_at: params[6],
            duration: params[7],
            payment_id: params[8],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          this.data.instant_calls.push(newCall);
          return resolve({ rows: [newCall] });
        }

        // Handle payment creation
        if (lowerText.includes('insert into payments')) {
          const newPayment = {
            id: params[0] || this.generateId(),
            user_id: params[1],
            amount: params[2],
            currency: params[3] || 'ETB',
            status: params[4] || 'pending',
            payment_method: params[5],
            transaction_id: params[6],
            chapa_checkout_url: params[7],
            paid_at: params[8],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          this.data.payments.push(newPayment);
          return resolve({ rows: [newPayment] });
        }

        // Handle appointment creation
        if (lowerText.includes('insert into appointments')) {
          const newAppointment = {
            id: params[0] || this.generateId(),
            patient_id: params[1],
            doctor_id: params[2],
            appointment_date: params[3],
            start_time: params[4],
            end_time: params[5],
            status: params[6] || 'scheduled',
            consultation_type: params[7],
            payment_id: params[8],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          this.data.appointments.push(newAppointment);
          return resolve({ rows: [newAppointment] });
        }

        // Handle prescription creation
        if (lowerText.includes('insert into prescriptions')) {
          const newPrescription = {
            id: params[0] || this.generateId(),
            appointment_id: params[1],
            instant_call_id: params[2],
            doctor_id: params[3],
            patient_id: params[4],
            medication: params[5],
            dosage: params[6],
            duration: params[7],
            notes: params[8],
            issued_at: params[9] || new Date().toISOString(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          this.data.prescriptions.push(newPrescription);
          return resolve({ rows: [newPrescription] });
        }

        // Handle chat message creation
        if (lowerText.includes('insert into chat_messages')) {
          const newMessage = {
            id: params[0] || this.generateId(),
            sender_id: params[1],
            receiver_id: params[2],
            appointment_id: params[3],
            instant_call_id: params[4],
            message: params[5],
            is_read: params[6] || false,
            created_at: new Date().toISOString()
          };
          this.data.chat_messages.push(newMessage);
          return resolve({ rows: [newMessage] });
        }

        // For other queries, return empty result
        resolve({ rows: [] });
      } catch (error) {
        reject(error);
      }
    });
  }

  generateId() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
}

module.exports = new MemoryDB();