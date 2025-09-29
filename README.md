# Telemedicine Platform

A production-grade telemedicine web & mobile application with support for scheduled appointments and instant video consultations, featuring Ethiopian National ID-based KYC verification and Chapa payment integration.

## Table of Contents
1. [Overview](#overview)
2. [Features](#features)
3. [System Architecture](#system-architecture)
4. [Technology Stack](#technology-stack)
5. [Project Structure](#project-structure)
6. [Getting Started](#getting-started)
7. [API Documentation](#api-documentation)
8. [Compliance](#compliance)
9. [Deployment](#deployment)

## Overview

This telemedicine platform connects patients with doctors through secure video consultations, supporting both scheduled appointments and instant on-demand calls. The platform emphasizes security, compliance, and ease of use for both patients and healthcare providers.

## Features

### Patient Features
- Secure registration and login (email, phone, OTP)
- Ethiopian National ID-based KYC verification
- Doctor search by specialty
- Scheduled appointments (video or chat)
- Instant consultation with available doctors
- Chapa payment gateway integration
- Secure WebRTC video conferencing
- Real-time messaging with doctors
- Access to prescriptions, visit summaries, and invoices

### Doctor Features
- Registration with license verification
- Ethiopian National ID KYC
- Availability scheduling
- Toggle "Available for Instant Call" status
- Scheduled appointment management
- Accept/reject instant call requests
- Video call and chat participation
- Prescription and visit summary generation
- Earnings tracking with Chapa payouts

### Admin Features
- User, doctor, and appointment management
- KYC verification approval/rejection
- Analytics dashboard
- Dispute and refund handling
- Role and permission configuration

## System Architecture

The platform follows a microservices architecture with the following components:

1. **Frontend**: React.js web application and React Native mobile app
2. **Backend API**: Node.js with NestJS framework
3. **Database**: PostgreSQL for primary data storage
4. **Real-time Communication**: WebSocket (Socket.io) for messaging and signaling
5. **Video Conferencing**: WebRTC with custom signaling server
6. **Payment Processing**: Chapa API integration
7. **Authentication**: JWT-based authentication
8. **File Storage**: AWS S3 for ID document storage
9. **Infrastructure**: Docker containerization with Kubernetes orchestration

## Technology Stack

### Backend
- **Framework**: Node.js with NestJS
- **Language**: TypeScript
- **Database**: PostgreSQL
- **Real-time Communication**: WebSocket (Socket.io)
- **Video Conferencing**: WebRTC
- **Payment Processing**: Chapa API
- **Authentication**: JWT
- **File Storage**: AWS S3
- **OCR Processing**: Tesseract.js

### Frontend
- **Web**: React.js
- **Mobile**: React Native
- **Real-time Communication**: Socket.io client
- **Video Conferencing**: WebRTC APIs
- **State Management**: Redux
- **UI Framework**: Material-UI

### Infrastructure
- **Containerization**: Docker
- **Orchestration**: Kubernetes
- **CI/CD**: GitHub Actions
- **Monitoring**: Prometheus + Grafana
- **Logging**: ELK Stack

## Project Structure

```
telemed/
├── telemed-backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── models/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── config/
│   │   └── utils/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── init.sql
│   └── package.json
├── telemed-frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   ├── hooks/
│   │   └── utils/
│   ├── public/
│   └── package.json
├── PRD.md
├── SYSTEM_ARCHITECTURE.md
├── API_SPECIFICATION.md
└── COMPLIANCE_PLAYBOOK.md
```

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v13 or higher)
- Docker (optional, for containerization)
- Chapa API key

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd telemed-backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. Start the database (using Docker):
   ```bash
   docker-compose up -d
   ```

5. Run the application:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd telemed-frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

## API Documentation

Detailed API documentation can be found in [API_SPECIFICATION.md](API_SPECIFICATION.md).

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Instant Calls
- `POST /api/instant-call/request` - Request instant call
- `POST /api/instant-call/accept` - Accept instant call
- `POST /api/instant-call/reject` - Reject instant call
- `POST /api/instant-call/complete` - Complete instant call
- `GET /api/instant-call/available-doctors` - Get available doctors

### Payments
- `POST /api/payments/chapa/initiate` - Initiate Chapa payment
- `POST /api/payments/chapa/verify` - Verify payment
- `POST /api/payments/chapa/webhook` - Chapa webhook

## Compliance

The platform adheres to the following compliance requirements:

- Ethiopian healthcare regulations
- Data protection laws (GDPR/HIPAA equivalent)
- Payment security standards (PCI DSS equivalent)
- Medical data handling standards
- Doctor licensing verification requirements

Detailed compliance measures are documented in [COMPLIANCE_PLAYBOOK.md](COMPLIANCE_PLAYBOOK.md).

## Deployment

### Docker Deployment

1. Build the Docker images:
   ```bash
   docker-compose build
   ```

2. Start the services:
   ```bash
   docker-compose up -d
   ```

### Kubernetes Deployment

1. Apply the Kubernetes manifests:
   ```bash
   kubectl apply -f kubernetes/
   ```

### Environment Variables

The following environment variables need to be configured:

- `DB_HOST` - Database host
- `DB_PORT` - Database port
- `DB_NAME` - Database name
- `DB_USER` - Database user
- `DB_PASSWORD` - Database password
- `JWT_SECRET` - JWT secret key
- `CHAPA_API_KEY` - Chapa API key
- `AWS_ACCESS_KEY_ID` - AWS access key ID
- `AWS_SECRET_ACCESS_KEY` - AWS secret access key
- `AWS_REGION` - AWS region
- `AWS_S3_BUCKET_NAME` - AWS S3 bucket name

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Contact

For questions or support, please contact the development team.