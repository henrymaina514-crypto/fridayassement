require('dotenv').config();
const { Pool } = require('pg');

// DATABASE_URL or standard PGHOST/PGPORT/PGUSER/PGPASSWORD/PGDATABASE variables.
const pool = new Pool(process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : undefined);
module.exports = pool;
