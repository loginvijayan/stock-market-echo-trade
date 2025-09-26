import { WebSocketServer } from 'ws';
import jwt from 'jsonwebtoken';
import Redis from 'ioredis';
import { CONFIG } from './config.js';

const redisSub = new Redis(CONFIG.REDIS_URL);
const wss = new WebSocketServer({ port: CONFIG.WS_PORT });

wss.on('connection', (ws, req) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const token = url.searchParams.get('token');
    const payload = jwt.verify(token, CONFIG.JWT_SECRET);
    ws.user = payload;
    ws.send(JSON.stringify({ type: 'welcome', user: payload.username }));
  } catch (err) {
    ws.close(1008, 'unauthorized');
    return;
  }
});

redisSub.subscribe('ticks', (err) => {
  if (err) console.error('redis sub error', err);
});
redisSub.on('message', (chan, message) => {
  const payload = JSON.stringify({ type: 'tick', data: JSON.parse(message) });
  wss.clients.forEach(client => {
    if (client.readyState === 1) client.send(payload);
  });
});

console.log(`WebSocket server running on ws://localhost:${CONFIG.WS_PORT}`);
