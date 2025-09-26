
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
  timestamp BIGINT NOT NULL,
  open NUMERIC(18,6),
  high NUMERIC(18,6),
  low NUMERIC(18,6),
  close NUMERIC(18,6),
  volume BIGINT,
  ticker_id TEXT REFERENCES ticker(id),
  created_at TIMESTAMP DEFAULT now(),
  UNIQUE (timestamp, ticker_id)
);
CREATE INDEX IF NOT EXISTS idx_market_ticks_ts ON market_ticks (timestamp DESC);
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
