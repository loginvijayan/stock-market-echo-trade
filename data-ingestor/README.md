# Ingestor Service

Purpose:
- Cron-scheduled worker that fetches OHLCV candles and writes to Postgres.
- Optionally populates Redis with the latest N candles for fast reads by the API.

Run locally:
1. copy `.env.example` to `.env` and adjust.
2. install deps: `npm install`
3. ensure Postgres (and Redis if using redis) are available.
4. run migrations: `psql $DATABASE_URL -f migrations/001-create-tables.sql`
5. run once: `npm run run-once` or start scheduled worker: `npm start`
