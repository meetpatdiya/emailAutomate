const fs = require('fs');
const path = require('path');
const { getPool } = require('../config/db');

async function initDatabase() {
  console.log('🚀 Initializing Database Tables...');
  try {
    const pool = await getPool();
    const schemaPath = path.join(__dirname, '../../schema.sql');
    const sqlScript = fs.readFileSync(schemaPath, 'utf8');

    // Split SQL script by semicolon or batch statements
    const batches = sqlScript
      .split(';')
      .map(b => b.trim())
      .filter(b => b.length > 0);

    for (const batch of batches) {
      console.log(`Executing batch SQL snippet...`);
      await pool.request().query(batch);
    }

    console.log('✅ Database initialized successfully! `Leads` and `LeadsEmail` tables are ready.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    process.exit(1);
  }
}

initDatabase();
