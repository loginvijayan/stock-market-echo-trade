
import pkg from 'pg';
const { Pool } = pkg;
import { CONFIG } from './config.js';
export const pool = new Pool({ connectionString: CONFIG.DATABASE_URL });

// Ticker table schema (run in migrations or on startup)
export async function ensureSchema() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS ticker (
        id TEXT PRIMARY KEY,
        bse_scrip_code TEXT,
        company_short_name TEXT,
        entity_type TEXT,
        exchange TEXT,
        expiry DATE,
        fo_enabled TEXT,
        internal_contract_id TEXT,
        isin TEXT,
        lot_qty INTEGER,
        nse_scrip_code TEXT,
        option_type TEXT,
        scheme_code TEXT,
        search_id TEXT,
        sub_entity_type TEXT,
        symbol TEXT,
        title TEXT,
        token TEXT,
        underlying_asset_type TEXT,
        underlying_scrip_code TEXT,
        underlying_search_id TEXT
      );
      CREATE TABLE IF NOT EXISTS market_ticks (
        id SERIAL PRIMARY KEY,
        timestamp INTEGER,
        open REAL,
        high REAL,
        low REAL,
        close REAL,
        volume REAL,
        ticker_id TEXT REFERENCES ticker(id)
      );
      CREATE INDEX IF NOT EXISTS idx_market_ticks_ticker_ts ON market_ticks (ticker_id, timestamp DESC);
        CREATE TABLE IF NOT EXISTS ingest_runs (
          id SERIAL PRIMARY KEY,
          ticker_id TEXT REFERENCES ticker(id),
          start_time INTEGER,
          end_time INTEGER,
          status TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        CREATE INDEX IF NOT EXISTS idx_ingest_runs_ticker_id ON ingest_runs (ticker_id);
    `);
  } finally {
    client.release();
  }
}

// Save or update ticker
export async function upsertTicker(ticker) {
  const client = await pool.connect();
  try {
    const keys = Object.keys(ticker);
    const values = keys.map(k => ticker[k]);
    const columns = keys.join(', ');
    const params = keys.map((_, i) => `$${i + 1}`).join(', ');
    await client.query(
      `INSERT INTO ticker (${columns}) VALUES (${params})
       ON CONFLICT (id) DO UPDATE SET ${keys.map((k, i) => `${k} = $${i + 1}`).join(', ')}`,
      values
    );
  } finally {
    client.release();
  }
}

// Save candles with ticker relation
export async function saveCandles(ticker_id, candles) {
  const client = await pool.connect();
  try {
    // Use a transaction and single prepared statement for performance
    await client.query('BEGIN');
    const insertText = `INSERT INTO market_ticks (timestamp, open, high, low, close, volume, ticker_id)
        VALUES ($1,$2,$3,$4,$5,$6,$7)
        ON CONFLICT (timestamp, ticker_id) DO NOTHING`;
    for (const c of candles) {
      const [ts, o, h, l, cl, v] = c;
      await client.query(insertText, [ts, o, h, l, cl, v, ticker_id]);
    }
    await client.query('COMMIT');
  } finally {
    client.release();
  }
}

// Get last ingest run for a ticker
export async function getLastIngestRun(ticker_id) {
  const client = await pool.connect();
  try {
    const res = await client.query(
      'SELECT * FROM ingest_runs WHERE ticker_id = $1 ORDER BY end_time DESC LIMIT 1',
      [ticker_id]
    );
    return res.rows[0] || null;
  } finally {
    client.release();
  }
}

// Save new ingest run
export async function saveIngestRun(ticker_id, start_time, end_time, status) {
  const client = await pool.connect();
  try {
    await client.query(
      'INSERT INTO ingest_runs (ticker_id, start_time, end_time, status) VALUES ($1, $2, $3, $4)',
      [ticker_id, start_time, end_time, status]
    );
  } finally {
    client.release();
  }
}

// Update ingest run status
export async function updateIngestRunStatus(run_id, status) {
  const client = await pool.connect();
  try {
    await client.query(
      'UPDATE ingest_runs SET status = $1 WHERE id = $2',
      [status, run_id]
    );
  } finally {
    client.release();
  }
}

// Get pending tickers: non-expired and not completed successfully today
export async function getPendingTickers(limit = 100) {
  const client = await pool.connect();
  try {
    const sql = `
      SELECT t.id
      FROM ticker t
      WHERE (t.expiry IS NULL OR t.expiry >= CURRENT_DATE)
        AND NOT EXISTS (
          SELECT 1 FROM ingest_runs r
          WHERE r.ticker_id = t.id
            AND r.status = 'success'
            AND r.start_time >= FLOOR(EXTRACT(EPOCH FROM date_trunc('day', now())))
        )
      ORDER BY t.symbol NULLS LAST, t.expiry NULLS FIRST
      LIMIT $1
    `;
    const res = await client.query(sql, [limit]);
    return res.rows.map(r => r.id);
  } finally {
    client.release();
  }
}
