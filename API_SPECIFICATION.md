# Telemedicine Platform - API Specification

## Overview
This document specifies the RESTful API endpoints for the telemedicine platform, covering authentication, user management, doctor search, appointments, instant calls, payments, chat, prescriptions, and admin functions.

## Authentication

### Register User
```
POST /api/auth/register
```

**Request Body:**
```json
{
  "email": "string",
  "phone": "string",
  "password": "string",
  "firstName": "string",
  "lastName": "string",
  "dateOfBirth": "string",
  "gender": "string",
  "role": "patient|doctor"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "string",
      "phone": "string",
      "firstName": "string",
      "lastName": "string",
      "role": "string",
      "status": "string"
    },
    "token": "jwt_token"
  }
}
```

### Login User
```
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "string",
      "phone": "string",
      "firstName": "string",
      "lastName": "string",
      "role": "string",
      "status": "string"
    },
    "token": "jwt_token"
  }
}
```

### Refresh Token
```
POST /api/auth/refresh
```

**Request Body:**
```json
{
  "refreshToken": "string"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "new_jwt_token"
  }
}
```

## User Management

### Get User Profile
```
GET /api/users/profile
Headers: Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "string",
    "phone": "string",
    "firstName": "string",
    "lastName": "string",
    "dateOfBirth": "string",
    "gender": "string",
    "role": "string",
    "status": "string",
    "createdAt": "timestamp",
    "updatedAt": "timestamp"
  }
}
```

### Update User Profile
```
PUT /api/users/profile
Headers: Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "firstName": "string",
  "lastName": "string",
  "dateOfBirth": "string",
  "gender": "string"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "string",
      "phone": "string",
      "firstName": "string",
      "lastName": "string",
      "dateOfBirth": "string",
      "gender": "string",
      "role": "string",
      "status": "string",
      "createdAt": "timestamp",
      "updatedAt": "timestamp"
    }
  }
}
```

### Submit KYC Documents
```
POST /api/users/kyc
Headers: Authorization: Bearer <token>
```

**Request Body (multipart/form-data):**
```json
{
  "idNumber": "string",
  "idDocumentFront": "file",
  "idDocumentBack": "file",
  "selfie": "file"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "kyc": {
      "id": "uuid",
      "userId": "uuid",
      "idNumber": "string",
      "idDocumentFrontUrl": "string",
      "idDocumentBackUrl": "string",
      "selfieUrl": "string",
      "status": "pending",
      "createdAt": "timestamp"
    }
  }
}
```

### Get KYC Status
```
GET /api/users/kyc/status
Headers: Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "pending|approved|rejected",
    "rejectionReason": "string (if rejected)"
  }
}
```

## Doctor Search

### Search Doctors
```
GET /api/doctors?specialization=string&limit=number&page=number
Headers: Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "doctors": [
      {
        "id": "uuid",
        "firstName": "string",
        "lastName": "string",
        "specialization": "string",
        "yearsOfExperience": "number",
        "rating": "number",
        "consultationFee": "number",
        "bio": "string"
      }
    ],
    "pagination": {
      "page": "number",
      "limit": "number",
      "total": "number"
    }
  }
}
```

### Get Doctor Details
```
GET /api/doctors/{id}
Headers: Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "firstName": "string",
    "lastName": "string",
    "specialization": "string",
    "yearsOfExperience": "number",
    "medicalSchool": "string",
    "bio": "string",
    "rating": "number",
    "totalReviews": "number",
    "consultationFee": "number"
  }
}
```

### Get Available Doctors for Instant Calls
```
GET /api/doctors/available?specialization=string
Headers: Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "doctors": [
      {
        "id": "uuid",
        "firstName": "string",
        "lastName": "string",
        "specialization": "string",
        "rating": "number",
        "consultationFee": "number"
      }
    ]
  }
}
```

## Scheduled Appointments

### Create Appointment
```
POST /api/appointments
Headers: Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "doctorId": "uuid",
  "scheduledTime": "timestamp",
  "durationMinutes": "number",
  "type": "video|chat",
  "notes": "string"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "appointment": {
      "id": "uuid",
      "patientId": "uuid",
      "doctorId": "uuid",
      "scheduledTime": "timestamp",
      "durationMinutes": "number",
      "type": "string",
      "status": "scheduled",
      "notes": "string",
      "createdAt": "timestamp"
    }
  }
}
```

### List Appointments
```
GET /api/appointments?status=string&limit=number&page=number
Headers: Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "appointments": [
      {
        "id": "uuid",
        "doctor": {
          "id": "uuid",
          "firstName": "string",
          "lastName": "string",
          "specialization": "string"
        },
        "scheduledTime": "timestamp",
        "durationMinutes": "number",
        "type": "string",
        "status": "string",
        "createdAt": "timestamp"
      }
    ],
    "pagination": {
      "page": "number",
      "limit": "number",
      "total": "number"
    }
  }
}
```

### Get Appointment Details
```
GET /api/appointments/{id}
Headers: Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "doctor": {
      "id": "uuid",
      "firstName": "string",
      "lastName": "string",
      "specialization": "string"
    },
    "scheduledTime": "timestamp",
    "durationMinutes": "number",
    "type": "string",
    "status": "string",
    "notes": "string",
    "createdAt": "timestamp"
  }
}
```

### Update Appointment
```
PUT /api/appointments/{id}
Headers: Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "scheduledTime": "timestamp",
  "durationMinutes": "number",
  "notes": "string"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "appointment": {
      "id": "uuid",
      "patientId": "uuid",
      "doctorId": "uuid",
      "scheduledTime": "timestamp",
      "durationMinutes": "number",
      "type": "string",
      "status": "string",
      "notes": "string",
      "createdAt": "timestamp",
      "updatedAt": "timestamp"
    }
  }
}
```

### Cancel Appointment
```
DELETE /api/appointments/{id}
Headers: Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Appointment cancelled successfully"
}
```

## Instant Calls

### Request Instant Call
```
POST /api/instant-call/request
Headers: Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "doctorId": "uuid (optional)",
  "specialization": "string (optional)"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "instantCall": {
      "id": "uuid",
      "patientId": "uuid",
      "doctorId": "uuid",
      "status": "pending",
      "createdAt": "timestamp"
    },
    "paymentUrl": "string"
  }
}
```

### Accept Instant Call
```
POST /api/instant-call/accept
Headers: Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "instantCallId": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "instantCall": {
      "id": "uuid",
      "patientId": "uuid",
      "doctorId": "uuid",
      "status": "active",
      "startTime": "timestamp",
      "updatedAt": "timestamp"
    },
    "roomId": "string"
  }
}
```

### Reject Instant Call
```
POST /api/instant-call/reject
Headers: Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "instantCallId": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "instantCall": {
      "id": "uuid",
      "patientId": "uuid",
      "doctorId": "uuid",
      "status": "rejected",
      "updatedAt": "timestamp"
    }
  }
}
```

### Start Instant Call (Initialize WebRTC)
```
POST /api/instant-call/start
Headers: Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "instantCallId": "uuid",
  "roomId": "string"
}
```

**Response:**
```json
{
  "success": true,
  "message": "WebRTC session initialized"
}
```

### End Instant Call
```
POST /api/instant-call/end
Headers: Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "instantCallId": "uuid",
  "roomId": "string",
  "callRating": "number (1-5)",
  "callFeedback": "string"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "instantCall": {
      "id": "uuid",
      "patientId": "uuid",
      "doctorId": "uuid",
      "status": "completed",
      "startTime": "timestamp",
      "endTime": "timestamp",
      "durationSeconds": "number",
      "callRating": "number",
      "callFeedback": "string",
      "updatedAt": "timestamp"
    }
  }
}
```

## Payments

### Initiate Chapa Payment
```
POST /api/payments/chapa/initiate
Headers: Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "amount": "number",
  "currency": "string",
  "paymentFor": "appointment|instant_call",
  "referenceId": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "paymentUrl": "string",
    "transactionId": "string"
  }
}
```

### Verify Payment Status
```
POST /api/payments/chapa/verify
Headers: Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "transactionId": "string"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "completed|pending|failed",
    "amount": "number",
    "currency": "string"
  }
}
```

### Chapa Webhook
```
POST /api/payments/chapa/webhook
```

**Request Body:**
```json
{
  "event": "string",
  "data": {
    "transaction_id": "string",
    "status": "string",
    "amount": "number"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Webhook received"
}
```

## Chat

### Get Chat History
```
GET /api/chat/messages?participantId=uuid&limit=number
Headers: Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "messages": [
      {
        "id": "uuid",
        "senderId": "uuid",
        "receiverId": "uuid",
        "message": "string",
        "isRead": "boolean",
        "createdAt": "timestamp"
      }
    ]
  }
}
```

### Send Message
```
POST /api/chat/messages
Headers: Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "receiverId": "uuid",
  "message": "string",
  "appointmentId": "uuid (optional)",
  "instantCallId": "uuid (optional)"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": {
      "id": "uuid",
      "senderId": "uuid",
      "receiverId": "uuid",
      "message": "string",
      "isRead": false,
      "createdAt": "timestamp"
    }
  }
}
```

## Prescriptions

### Create Prescription
```
POST /api/prescriptions
Headers: Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "patientId": "uuid",
  "appointmentId": "uuid (optional)",
  "instantCallId": "uuid (optional)",
  "medicationName": "string",
  "dosage": "string",
  "frequency": "string",
  "duration": "string",
  "notes": "string"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "prescription": {
      "id": "uuid",
      "doctorId": "uuid",
      "patientId": "uuid",
      "appointmentId": "uuid",
      "instantCallId": "uuid",
      "medicationName": "string",
      "dosage": "string",
      "frequency": "string",
      "duration": "string",
      "notes": "string",
      "issuedAt": "timestamp",
      "createdAt": "timestamp"
    }
  }
}
```

### List Prescriptions
```
GET /api/prescriptions?limit=number&page=number
Headers: Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "prescriptions": [
      {
        "id": "uuid",
        "doctor": {
          "id": "uuid",
          "firstName": "string",
          "lastName": "string"
        },
        "medicationName": "string",
        "dosage": "string",
        "frequency": "string",
        "duration": "string",
        "issuedAt": "timestamp",
        "createdAt": "timestamp"
      }
    ],
    "pagination": {
      "page": "number",
      "limit": "number",
      "total": "number"
    }
  }
}
```

### Get Prescription Details
```
GET /api/prescriptions/{id}
Headers: Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "doctor": {
      "id": "uuid",
      "firstName": "string",
      "lastName": "string"
    },
    "medicationName": "string",
    "dosage": "string",
    "frequency": "string",
    "duration": "string",
    "notes": "string",
    "issuedAt": "timestamp",
    "createdAt": "timestamp"
  }
}
```

## Admin

### List Users
```
GET /api/admin/users?role=string&status=string&limit=number&page=number
Headers: Authorization: Bearer <token>
Headers: X-Admin-Key: <admin_key>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "uuid",
        "email": "string",
        "phone": "string",
        "firstName": "string",
        "lastName": "string",
        "role": "string",
        "status": "string",
        "createdAt": "timestamp"
      }
    ],
    "pagination": {
      "page": "number",
      "limit": "number",
      "total": "number"
    }
  }
}
```

### Update User Status
```
PUT /api/admin/users/{id}/status
Headers: Authorization: Bearer <token>
Headers: X-Admin-Key: <admin_key>
```

**Request Body:**
```json
{
  "status": "active|suspended"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "string",
      "phone": "string",
      "firstName": "string",
      "lastName": "string",
      "role": "string",
      "status": "string",
      "updatedAt": "timestamp"
    }
  }
}
```

### List Pending KYC Submissions
```
GET /api/admin/kyc?status=pending&limit=number&page=number
Headers: Authorization: Bearer <token>
Headers: X-Admin-Key: <admin_key>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "kycSubmissions": [
      {
        "id": "uuid",
        "userId": "uuid",
        "user": {
          "firstName": "string",
          "lastName": "string",
          "email": "string"
        },
        "idNumber": "string",
        "createdAt": "timestamp"
      }
    ],
    "pagination": {
      "page": "number",
      "limit": "number",
      "total": "number"
    }
  }
}
```

### Approve KYC
```
PUT /api/admin/kyc/{id}/approve
Headers: Authorization: Bearer <token>
Headers: X-Admin-Key: <admin_key>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "kyc": {
      "id": "uuid",
      "userId": "uuid",
      "idNumber": "string",
      "status": "approved",
      "reviewedAt": "timestamp",
      "updatedAt": "timestamp"
    }
  }
}
```

### Reject KYC
```
PUT /api/admin/kyc/{id}/reject
Headers: Authorization: Bearer <token>
Headers: X-Admin-Key: <admin_key>
```

**Request Body:**
```json
{
  "rejectionReason": "string"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "kyc": {
      "id": "uuid",
      "userId": "uuid",
      "idNumber": "string",
      "status": "rejected",
      "rejectionReason": "string",
      "reviewedAt": "timestamp",
      "updatedAt": "timestamp"
    }
  }
}
```

### List Payments
```
GET /api/admin/payments?status=string&limit=number&page=number
Headers: Authorization: Bearer <token>
Headers: X-Admin-Key: <admin_key>
``