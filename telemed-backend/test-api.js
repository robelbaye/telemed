const http = require('http');

async function testAPI() {
  console.log('Testing Telemedicine Platform API...\n');

  // Test 1: Health check
  console.log('1. Testing health endpoint...');
  try {
    const healthResponse = await makeRequest('/api/health');
    console.log('   ✓ Health check:', healthResponse.message);
  } catch (error) {
    console.log('   ✗ Health check failed:', error.message);
  }

  // Test 2: User registration
  console.log('\n2. Testing user registration...');
  try {
    const registerData = {
      email: 'john.doe@example.com',
      phone: '+251912345678',
      password: 'securePassword123',
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: '1990-01-01',
      gender: 'male',
      role: 'patient'
    };

    const registerResponse = await makeRequest('/api/auth/register', 'POST', registerData);
    console.log('   ✓ Registration successful:', registerResponse.data.user.email);
  } catch (error) {
    console.log('   ✗ Registration failed:', error.message);
  }

  // Test 3: User login
  console.log('\n3. Testing user login...');
  try {
    const loginData = {
      email: 'john.doe@example.com',
      password: 'securePassword123'
    };

    const loginResponse = await makeRequest('/api/auth/login', 'POST', loginData);
    console.log('   ✓ Login successful:', loginResponse.data.user.email);
    console.log('   Token:', loginResponse.data.token.substring(0, 20) + '...');
  } catch (error) {
    console.log('   ✗ Login failed:', error.message);
  }

  console.log('\nAPI tests completed!');
}

function makeRequest(path, method = 'GET', data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      
      res.on('data', (chunk) => {
        body += chunk;
      });
      
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          if (response.success) {
            resolve(response);
          } else {
            reject(new Error(response.message));
          }
        } catch (error) {
          reject(error);
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Run the tests
testAPI();