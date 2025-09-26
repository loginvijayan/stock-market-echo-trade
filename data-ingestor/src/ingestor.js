import axios from 'axios';
import cron from 'node-cron';
import { CONFIG, BATCH_SIZE } from './config.js';
import { saveCandles, getLastIngestRun, saveIngestRun, getPendingTickers } from './db.js';
import { pushLatestToCache } from './cacheLayer.js';

// Utility to get today's market open timestamp (09:15 AM)
function getMarketOpenTimestamp(date = new Date()) {
  const open = new Date(date);
  open.setHours(9, 15, 0, 0);
  return Math.floor(open.getTime() / 1000);
}

// Main ingestion for a single ticker
async function ingestTicker(tickerId) {
  const lastRun = await getLastIngestRun(tickerId);
  const startTime = (lastRun?.end_time && lastRun.end_time + 86400) || getMarketOpenTimestamp();
  const endTime = Math.floor(Date.now() / 1000);

  try {
    // TODO: Pass startTime/endTime to API if supported
    const candles = await fetchMarketData(); // Replace with API params if needed
    if (!Array.isArray(candles) || candles.length === 0) {
      await saveIngestRun(tickerId, startTime, endTime, 'no_data');
      console.log(`[${tickerId}] No candles`);
      return;
    }
    await saveCandles(tickerId, candles);
    const formatted = candles.map(([timestamp, open, high, low, close, volume]) => ({
      timestamp, open, high, low, close, volume
    }));
    await pushLatestToCache('1d', formatted);
    await saveIngestRun(tickerId, startTime, endTime, 'success');
    console.log(`[${tickerId}] Ingested ${candles.length} from ${startTime} to ${endTime}`);
  } catch (err) {
    await saveIngestRun(tickerId, startTime, endTime, 'error');
    console.error(`[${tickerId}] Ingest error:`, err);
  }
}

// Fetch market data (customize as needed)
async function fetchMarketData() {
  const res = await axios.get(CONFIG.API_URL);
  return res.data?.candles || res.data || [];
}

// Entry point: handle all tickers
async function runIngestion() {
  const tickers = await getPendingTickers(BATCH_SIZE);
  console.log(`Processing batch of ${tickers.length} tickers`);
  // Small helper to pause between ticker ingestions to avoid external API rate limits
  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
  for (let i = 0; i < tickers.length; i++) {
    const tickerId = tickers[i];
    await ingestTicker(tickerId);
    if (i < tickers.length - 1) {
      // 10 seconds delay between tickers
      await sleep(10_000);
    }
  }
}

if (process.argv.includes('--once')) {
  runIngestion();
} else {
  cron.schedule(CONFIG.CRON_SCHEDULE, runIngestion);
  runIngestion();
}
