
import Database from 'better-sqlite3';
import { CONFIG } from './config.js';

const db = new Database('./cache.db');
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

export function pushLatestToCache(frequency, candles) {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO candles (timestamp, frequency, open, high, low, close, volume)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const transaction = db.transaction((candles) => {
    for (const c of candles) {
      insert.run(c.timestamp, frequency, c.open, c.high, c.low, c.close, c.volume);
    }
  });
  transaction(candles);
}

export function getLatestTicks(frequency = '1m', limit = 1000) {
  return db.prepare(
    'SELECT * FROM candles WHERE frequency = ? ORDER BY timestamp DESC LIMIT ?'
  ).all(frequency, limit);
}
