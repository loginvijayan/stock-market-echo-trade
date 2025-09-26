
import pkg from 'pg';
const { Pool } = pkg;
import { CONFIG } from './config.js';
export const pool = new Pool({ connectionString: CONFIG.DATABASE_URL });

// Query ticks by ticker_id and time range
export async function queryTicks(ticker_id, from = 0, to = Number.MAX_SAFE_INTEGER) {
  const res = await pool.query(
    `SELECT timestamp, open, high, low, close, volume, ticker_id
     FROM market_ticks
     WHERE ticker_id = $1 AND timestamp >= $2 AND timestamp <= $3
     ORDER BY timestamp ASC`,
    [ticker_id, from, to]
  );
  return res.rows;
}

// Get ticker metadata by id
export async function getTicker(ticker_id) {
  const res = await pool.query(
    'SELECT * FROM ticker WHERE id = $1',
    [ticker_id]
  );
  return res.rows[0];
}

// List all tickers
export async function listTickers() {
  const res = await pool.query('SELECT * FROM ticker ORDER BY symbol, expiry DESC');
  return res.rows;
}

// Optional: ensure API schema matches expected tables (no-op if already created)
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
    `);
  } finally {
    client.release();
  }
}
