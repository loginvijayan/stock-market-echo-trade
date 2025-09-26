import dotenv from 'dotenv';
dotenv.config();
export const CONFIG = {
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET || 'change_this',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1h',
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  API_PORT: Number(process.env.API_PORT || 3000),
  WS_PORT: Number(process.env.WS_PORT || 3001),
  CACHE_MODE: process.env.CACHE_MODE || 'redis'
};
