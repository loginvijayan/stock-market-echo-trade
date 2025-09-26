// health.js - Health check for ingestion and DB/cache
import { pool } from './db.js';
import Database from 'better-sqlite3';
import { CONFIG } from './config.js';

export async function healthCheck() {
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
  return { status: 'ok', db: dbStatus, cache: cacheStatus };
}
