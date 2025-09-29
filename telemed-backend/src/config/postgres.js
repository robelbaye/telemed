const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

// PostgreSQL configuration using environment variables
// Handle special characters in password by using individual parameters instead of connection string
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  ssl: {
    rejectUnauthorized: false
  }
});

// Test the connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Error connecting to PostgreSQL database:', err.message);
  } else {
    console.log('Connected to PostgreSQL database successfully');
  }
});

module.exports = pool;