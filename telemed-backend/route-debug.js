const http = require('http');

// Test the API routes endpoint
const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/auth/register',
  method: 'OPTIONS'
};

console.log('Testing API routes...');
const req = http.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  console.log(`Headers:`, res.headers);
  
  res.on('data', (chunk) => {
    console.log(`Response: ${chunk.toString()}`);
  });
  
  res.on('end', () => {
    console.log('Route test completed');
  });
});

req.on('error', (error) => {
  console.error('Error:', error.message);
});

req.end();