
import Database from 'better-sqlite3';
import { CONFIG } from './config.js';

const db = new Database(CONFIG.CACHE_DB_PATH || './cache.db');
db.pragma('journal_mode = WAL');
db.prepare(`
  CREATE TABLE IF NOT EXISTS candles (
    timestamp INTEGER,
    frequency TEXT,
    open REAL,
    high REAL,
    low REAL,
    close REAL,
    volume REAL,
    PRIMARY KEY (timestamp, frequency)
  )
`).run();
db.prepare('CREATE INDEX IF NOT EXISTS idx_candles_freq_ts ON candles (frequency, timestamp DESC)').run();

export function getLatestTicks(frequency = '1m', limit = 1000) {
  return db.prepare(
    'SELECT * FROM candles WHERE frequency = ? ORDER BY timestamp DESC LIMIT ?'
  ).all(frequency, limit);
}
