
import logger from './logger.js';
import { errorHandler } from './errorHandler.js';
import { healthCheck } from './health.js';

const app = express();
app.use(helmet());
app.use(cors());
app.use(bodyParser.json());
app.use(rateLimit({ windowMs: 1000, max: 20 }));

app.use('/auth', authRouter);

app.get('/health', healthCheck);


// List all tickers
app.get('/api/tickers', ensureAuth, async (req, res, next) => {
  try {
    const tickers = await listTickers();
    res.json(tickers);
  } catch (err) {
    next(err);
  }
});

// Get ticker metadata
app.get('/api/ticker/:id', ensureAuth, async (req, res, next) => {
  try {
    const ticker = await getTicker(req.params.id);
    if (!ticker) return res.status(404).json({ error: 'Ticker not found' });
    res.json(ticker);
  } catch (err) {
    next(err);
  }
});

// Get latest ticks by ticker and frequency
app.get('/api/ticks/latest', ensureAuth, async (req, res, next) => {
  try {
    const { ticker_id, frequency = '1m', limit = 1 } = req.query;
    if (!ticker_id) return res.status(400).json({ error: 'ticker_id required' });
    const arr = getLatestTicks(frequency, Number(limit));
    if (!arr || arr.length === 0) return res.json([]);
    return res.json(arr);
  } catch (err) {
    next(err);
  }
});

// Get ticks by ticker and time range
app.get('/api/ticks', ensureAuth, async (req, res, next) => {
  try {
    const { ticker_id, from, to } = req.query;
    if (!ticker_id) return res.status(400).json({ error: 'ticker_id required' });
    const f = from ? Number(from) : 0;
    const t = to ? Number(to) : Number.MAX_SAFE_INTEGER;
    const rows = await queryTicks(ticker_id, f, t);
    return res.json(rows);
  } catch (err) {
    next(err);
  }
});

app.use(errorHandler);

app.listen(CONFIG.API_PORT, () => {
  logger.info(`API listening on http://localhost:${CONFIG.API_PORT}`);
});
