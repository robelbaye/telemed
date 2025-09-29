# Running the Telemedicine Platform

## Overview
This document provides instructions for running the Telemedicine Platform backend server with an in-memory database for testing purposes.

## Prerequisites
- Node.js (version 14 or higher)
- npm (Node Package Manager)

## Setup Instructions

### 1. Install Dependencies
Navigate to the backend directory and install the required packages:

```bash
cd telemed-backend
npm install
```

### 2. Environment Configuration
The application uses environment variables for configuration. The default configuration in the [.env](file:///C:/Users/robel.baye/telemed/telemed-backend/.env) file is suitable for development and testing.

For production deployment, you would need to update the database configuration to use PostgreSQL.

### 3. Running the Server
Start the server using:

```bash
node src/server.js
```

The server will start on port 3000 by default.

## Testing the API

### Health Check
Verify the server is running:

```bash
curl http://localhost:3000/api/health
```

### User Registration
Register a new user:

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@example.com",
    "phone": "+251912345678",
    "password": "securePassword123",
    "firstName": "John",
    "lastName": "Doe",
    "dateOfBirth": "1990-01-01",
    "gender": "male",
    "role": "patient"
  }'
```

### User Login
Login to get an authentication token:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@example.com",
    "password": "securePassword123"
  }'
```

### Access Protected Routes
Use the token from login to access protected routes:

```bash
curl -X GET http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Database Configuration

### Development/Testing (Current Setup)
The application currently uses an in-memory database for development and testing purposes. This allows you to run the application without setting up a PostgreSQL database.

### Production (PostgreSQL)
To use PostgreSQL in production:

1. Update the [.env](file:///C:/Users/robel.baye/telemed/telemed-backend/.env) file with your PostgreSQL credentials:
   ```
   DB_HOST=your_postgres_host
   DB_PORT=5432
   DB_NAME=your_database_name
   DB_USER=your_username
   DB_PASSWORD=your_password
   ```

2. Ensure the required tables are created by running the [init.sql](file:///C:/Users/robel.baye/telemed/telemed-backend/init.sql) script.

## WebSocket Support
The platform includes WebSocket support for real-time features like messaging and video call signaling. The WebSocket server runs on the same port as the HTTP server.

## Available API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile (protected)

### Health
- `GET /api/health` - API health check

Additional endpoints for doctors, appointments, payments, etc. are implemented but require database tables to be fully functional.

## Troubleshooting

### Port Already in Use
If you get an error that port 3000 is already in use, you can:

1. Kill existing Node.js processes:
   ```bash
   # Windows
   taskkill /F /IM node.exe
   
   # macOS/Linux
   killall node
   ```

2. Or change the port in the [.env](file:///C:/Users/robel.baye/telemed/telemed-backend/.env) file:
   ```
   PORT=3001
   ```

### Database Connection Issues
If you encounter database connection issues when switching to PostgreSQL:

1. Verify your PostgreSQL server is running
2. Check your connection credentials in the [.env](file:///C:/Users/robel.baye/telemed/telemed-backend/.env) file
3. Ensure the database and user exist
4. Confirm the user has proper permissions

## Running Tests
Run the automated tests with:

```bash
npm test
```

Or run the API test script:

```bash
node test-api.js
```