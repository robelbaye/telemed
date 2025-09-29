const db = require('./src/config/db');

async function testConnection() {
  try {
    console.log('Testing database connection...');
    
    // Test basic connection
    const result = await db.query('SELECT NOW() as current_time');
    console.log('Database connection successful!');
    console.log('Current time from database:', result.rows[0].current_time);
    
    // Test UUID extension
    const uuidResult = await db.query('SELECT uuid_generate_v4() as test_uuid');
    console.log('UUID extension working:', uuidResult.rows[0].test_uuid);
    
    console.log('All tests passed!');
    process.exit(0);
  } catch (error) {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  }
}

testConnection();