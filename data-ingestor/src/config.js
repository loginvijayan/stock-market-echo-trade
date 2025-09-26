import dotenv from 'dotenv';
dotenv.config();

export const CONFIG = {
  DATABASE_URL: process.env.DATABASE_URL,
  API_URL: process.env.API_URL || 'https://api.example.com/market/ticks',
  CRON_SCHEDULE: process.env.CRON_SCHEDULE || '*/1 * * * *',
  CACHE_MODE: process.env.CACHE_MODE || 'redis',
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  MAX_CACHE: Number(process.env.MAX_CACHE || 1000)
};

// Number of tickers to process per run (default 100)
export const BATCH_SIZE = Number(process.env.BATCH_SIZE || 100);
