import mysql from 'mysql2/promise';
import { env } from './env.js';

let pool = null;
let available = false;

export async function initDatabase() {
  try {
    pool = mysql.createPool({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      database: env.db.database,
      waitForConnections: true,
      connectionLimit: 10,
      namedPlaceholders: true,
    });
    await pool.query('SELECT 1');
    available = true;
    console.log('MySQL connection pool ready');
  } catch (error) {
    available = false;
    pool = null;
    console.warn(
      'MySQL is not available yet. Auth, profile, and bookmarks will fail until you create the database and tables.',
      error.message
    );
  }
}

export function getPool() {
  if (!pool || !available) {
    const error = new Error(
      'Database is not connected. Create your MySQL tables and configure DB_* in server/.env.'
    );
    error.status = 503;
    error.code = 'DB_UNAVAILABLE';
    throw error;
  }
  return pool;
}

export function isDatabaseAvailable() {
  return available;
}
