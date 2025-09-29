const http = require('http');

// Test the root endpoint
const options1 = {
  hostname: 'localhost',
  port: 3000,
  path: '/',
  method: 'GET'
};

console.log('Testing root endpoint...');
const req1 = http.request(options1, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  
  res.on('data', (chunk) => {
    console.log(`Response: ${chunk.toString()}`);
  });
  
  res.on('end', () => {
    console.log('Root endpoint test completed\n');
    
    // Test the health endpoint
    const options2 = {
      hostname: 'localhost',
      port: 3000,
      path: '/health',
      method: 'GET'
    };
    
    console.log('Testing health endpoint...');
    const req2 = http.request(options2, (res) => {
      console.log(`Status Code: ${res.statusCode}`);
      
      res.on('data', (chunk) => {
        console.log(`Response: ${chunk.toString()}`);
      });
      
      res.on('end', () => {
        console.log('Health endpoint test completed');
      });
    });
    
    req2.on('error', (error) => {
      console.error('Error:', error.message);
    });
    
    req2.end();
  });
});

req1.on('error', (error) => {
  console.error('Error:', error.message);
});

req1.end();