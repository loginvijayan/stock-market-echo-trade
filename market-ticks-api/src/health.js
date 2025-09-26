// health.js - Health check for API and DB/cache
import { pool } from './db.js';
import { CONFIG } from './config.js';
import Database from 'better-sqlite3';

export async function healthCheck(req, res) {
  let dbStatus = 'ok';
  let cacheStatus = 'ok';
  try {
    await pool.query('SELECT 1');
  } catch {
    dbStatus = 'error';
  }
  try {
    const db = new Database(CONFIG.CACHE_DB_PATH);
    db.prepare('SELECT 1').get();
  } catch {
    cacheStatus = 'error';
  }
  res.json({ status: 'ok', db: dbStatus, cache: cacheStatus });
}
