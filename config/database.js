import dotenv from 'dotenv';
dotenv.config();
import { Pool } from 'pg';

// DATABASE_URL or standard PGHOST/PGPORT/PGUSER/PGPASSWORD/PGDATABASE variables.
const pool = new Pool(process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : {});

export default pool;
