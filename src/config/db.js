const sql = require('mssql');
require('dotenv').config();

const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'EmailAutomateDB',
  port: parseInt(process.env.DB_PORT, 10) || 1433,
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true', // Use true for Azure SQL
    trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE !== 'false', // Change to true for local dev
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

let poolPromise = null;

/**
 * Get or create SQL Connection Pool
 */
const getPool = async () => {
  if (!poolPromise) {
    poolPromise = sql.connect(dbConfig)
      .then(pool => {
        console.log('✅ Connected to SQL Server successfully');
        return pool;
      })
      .catch(err => {
        console.error('❌ Database Connection Failed! Bad config: ', err);
        poolPromise = null;
        throw err;
      });
  }
  return poolPromise;
};

module.exports = {
  sql,
  getPool,
  dbConfig,
};
