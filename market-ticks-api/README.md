# API Service

Purpose:
- Serve OHLCV data to clients with low latency.
- Use Redis for hot-cache (latest window), Postgres for historical queries.
- JWT auth for protected endpoints.
- WebSocket server with JWT handshake verification to stream live ticks.

Run locally:
1. copy `.env.example` to `.env`, configure DATABASE_URL and JWT_SECRET.
2. install deps: `npm install`
3. run migrations
4. start: `npm start`
5. start websocket: `npm run ws`

Security & Scalability:
- Helmet for HTTP headers, CORS, and rate-limiting are included.
- Use Redis as shared cache across API instances.
- For scaling, run multiple API instances behind a load balancer; use sticky sessions or token-based WS auth with a shared Redis pub/sub for broadcasting.
