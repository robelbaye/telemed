# Telemedicine Platform - System Architecture

## Overview
This document outlines the system architecture for a production-grade telemedicine platform with support for scheduled appointments and instant video consultations, featuring Ethiopian National ID-based KYC verification and Chapa payment integration.

## High-Level Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│   Patient App   │    │   Doctor App     │    │   Admin Panel    │
│  (Web/Mobile)   │    │  (Web/Mobile)    │    │    (Web App)     │
└─────────┬───────┘    └────────┬─────────┘    └────────┬─────────┘
          │                     │                       │
          └─────────────────────┼───────────────────────┘
                                │
                    ┌───────────▼───────────┐
                    │    API Gateway        │
                    │  (Rate Limiting, SSL) │
                    └───────────┬───────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
┌───────▼────────┐    ┌────────▼────────┐    ┌─────────▼─────────┐
│ Authentication │    │   Core Services │    │   Admin Services  │
│    Service     │    │                 │    │                   │
└───────┬────────┘    └────────┬────────┘    └─────────┬─────────┘
        │                      │                       │
        └──────────────────────┼───────────────────────┘
                               │
                    ┌──────────▼──────────┐
                    │   Database Layer    │
                    │   (PostgreSQL)      │
                    └─────────────────────┘
```

## Technology Stack

### Backend
- **Framework**: Node.js with NestJS
- **Language**: TypeScript
- **Database**: PostgreSQL
- **Real-time Communication**: WebSocket (Socket.io)
- **Video Conferencing**: WebRTC with custom signaling server
- **Payment Processing**: Chapa API
- **Authentication**: JWT
- **File Storage**: AWS S3 or similar (for ID documents)
- **OCR Processing**: Tesseract.js or cloud-based OCR service
- **Caching**: Redis
- **Message Queue**: RabbitMQ or Apache Kafka (for async processing)
- **Logging**: Winston with ELK stack
- **Monitoring**: Prometheus + Grafana

### Frontend
- **Web Applications**: React.js
- **Mobile Applications**: React Native
- **Real-time Communication**: Socket.io client
- **Video Conferencing**: WebRTC APIs
- **State Management**: Redux or Context API
- **UI Framework**: Material-UI or Tailwind CSS

### Infrastructure
- **Containerization**: Docker
- **Orchestration**: Kubernetes
- **CI/CD**: GitHub Actions or Jenkins
- **Load Balancing**: NGINX
- **Reverse Proxy**: NGINX
- **SSL Termination**: NGINX
- **Rate Limiting**: NGINX + Redis
- **Monitoring**: Prometheus, Grafana, ELK Stack
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)

## Database Schema

### Core Tables

#### Users
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    date_of_birth DATE,
    gender VARCHAR(10),
    role VARCHAR(20) NOT NULL, -- 'patient', 'doctor', 'admin'
    status VARCHAR(20) DEFAULT 'active', -- 'active', 'suspended', 'pending_kyc'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Patient Profiles
```sql
CREATE TABLE patient_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    address TEXT,
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    medical_history TEXT,
    allergies TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Doctor Profiles
```sql
CREATE TABLE doctor_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    license_number VARCHAR(100) UNIQUE,
    specialization VARCHAR(100),
    years_of_experience INTEGER,
    medical_school VARCHAR(200),
    bio TEXT,
    consultation_fee DECIMAL(10, 2),
    rating DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### KYC Verification
```sql
CREATE TABLE kyc_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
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
);
```

#### Scheduled Appointments
```sql
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES users(id),
    doctor_id UUID REFERENCES users(id),
    scheduled_time TIMESTAMP,
    duration_minutes INTEGER DEFAULT 30,
    type VARCHAR(20) DEFAULT 'video', -- 'video', 'chat'
    status VARCHAR(20) DEFAULT 'scheduled', -- 'scheduled', 'confirmed', 'completed', 'cancelled', 'no_show'
    payment_id UUID REFERENCES payments(id),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Instant Calls (New Feature)
```sql
CREATE TABLE instant_calls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES users(id),
    doctor_id UUID REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'active', 'completed', 'rejected', 'failed'
    payment_id UUID REFERENCES payments(id),
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    duration_seconds INTEGER,
    call_rating INTEGER, -- 1-5 rating
    call_feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Payments
```sql
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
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
);
```

#### Prescriptions
```sql
CREATE TABLE prescriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doctor_id UUID REFERENCES users(id),
    patient_id UUID REFERENCES users(id),
    appointment_id UUID REFERENCES appointments(id),
    instant_call_id UUID REFERENCES instant_calls(id),
    medication_name VARCHAR(200),
    dosage VARCHAR(100),
    frequency VARCHAR(100),
    duration VARCHAR(100),
    notes TEXT,
    issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Chat Messages
```sql
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID REFERENCES users(id),
    receiver_id UUID REFERENCES users(id),
    appointment_id UUID REFERENCES appointments(id),
    instant_call_id UUID REFERENCES instant_calls(id),
    message TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Instant Call Flow Architecture

### Components
1. **Patient Client**: Initiates instant call requests
2. **Doctor Client**: Receives and responds to instant call requests
3. **Matching Service**: Finds available doctors for instant calls
4. **Payment Service**: Handles Chapa payment processing
5. **Signaling Server**: Manages WebRTC connection establishment
6. **Video Room Service**: Manages active video sessions

### Flow Diagram
```
Patient          System              Doctor
   │                 │                 │
   │──1.Request──────▶                 │
   │                 │                 │
   │        2.Find Available Doctor    │
   │◀──────────────────────────────────│
   │                 │                 │
   │──3.Redirect to Chapa Payment─────▶
   │                 │                 │
   │◀──4.Payment Success Callback──────│
   │                 │                 │
   │        5.Notify Available Doctor  │
   │                 │───▶             │
   │                 │                 │──6.Accept/Reject
   │                 │◀───            ┌▼┐
   │                 │                 │7
   │                 │            ┌───▼──┐
   │                 │            │System│
   │                 │            └───┬──┘
   │                 │        8.Create Room
   │                 │                │
   │                 │        9.Exchange SDP
   │                 │                │
   │                 │                │
   │◀─────────10.Join Room─────────────│
   │                                  │
   │◀═══════════11.WebRTC═════════════▶│
   │                                  │
   │──12.End Call─────────────────────▶│
   │                 │                 │
   │        13.Update Session Data     │
   │                 │                 │
```

## Security Architecture

### Authentication & Authorization
- JWT tokens for session management
- Role-based access control (RBAC)
- API endpoint protection
- Rate limiting to prevent abuse

### Data Protection
- End-to-end encryption for video calls
- HTTPS encryption for all data in transit
- AES-256 encryption for sensitive data at rest
- Secure storage of Ethiopian National ID documents

### Compliance
- HIPAA/GDPR compliant data handling
- Audit logging for all system activities
- Secure payment processing with Chapa
- Regular security audits and penetration testing

## Scalability & Performance

### Horizontal Scaling
- Microservices architecture for independent scaling
- Load balancing across multiple instances
- Database read replicas for query distribution
- Caching layer for frequently accessed data

### Performance Optimization
- Database indexing for faster queries
- Connection pooling for database connections
- CDN for static assets
- Compression for API responses

### Monitoring & Observability
- Real-time performance metrics
- Error tracking and alerting
- Log aggregation and analysis
- Distributed tracing for request flows

## Deployment Architecture

### Development Environment
- Local development with Docker Compose
- Hot reloading for frontend and backend
- Mock services for external dependencies

### Staging Environment
- Kubernetes cluster with staging namespace
- CI/CD pipeline for automated deployments
- Load testing before production releases

### Production Environment
- Multi-region Kubernetes deployment
- Auto-scaling based on demand
- Blue-green deployment strategy
- Disaster recovery and backup procedures

## API Design

### RESTful Endpoints

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh JWT token

#### User Management
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `POST /api/users/kyc` - Submit KYC documents
- `GET /api/users/kyc/status` - Get KYC status

#### Doctor Search
- `GET /api/doctors` - Search doctors by specialty
- `GET /api/doctors/{id}` - Get doctor details
- `GET /api/doctors/available` - Get available doctors for instant calls

#### Scheduled Appointments
- `POST /api/appointments` - Create