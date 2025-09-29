const dotenv = require('dotenv');
const postgresDb = require('./postgres');

dotenv.config();

console.log('Using PostgreSQL database');
const db = postgresDb;

module.exports = db;
