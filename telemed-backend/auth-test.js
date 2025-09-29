const http = require('http');

// Test user registration
const registrationData = JSON.stringify({
  email: 'test@example.com',
  phone: '+251912345678',
  password: 'testpassword',
  firstName: 'Test',
  lastName: 'User',
  dateOfBirth: '1990-01-01',
  gender: 'male',
  role: 'patient'
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/auth/register',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(registrationData)
  }
};

console.log('Testing user registration...');
const req = http.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  
  res.on('data', (chunk) => {
    console.log(`Response: ${chunk.toString()}`);
  });
  
  res.on('end', () => {
    console.log('Registration test completed');
  });
});

req.on('error', (error) => {
  console.error('Error:', error.message);
});

req.write(registrationData);
req.end();