// backend/routes/telegram.js
//
// Sends the new-order message to YOUR Telegram chat. The bot token stays on the server (backend/.env),
// so it is never exposed in the browser.
//
// Add to backend/.env:
//   TELEGRAM_BOT_TOKEN=the-NEW-token-from-BotFather
//   TELEGRAM_CHAT_ID=your-chat-id
//
// Add to server.js (next to your other routes):
//   const telegramRoutes = require('./routes/telegram');
//   app.use('/api/telegram', telegramRoutes);

const express = require('express');
const https = require('https');
const router = express.Router();

const MAX_MESSAGE_LENGTH = 3500; // Telegram's limit is 4096 characters
const MAX_REQUESTS_PER_HOUR = 20; // per IP, so the endpoint can't be used to flood your chat
const WINDOW_MS = 60 * 60 * 1000;

const hits = new Map(); // ip -> { count, resetAt }

const rateLimited = (ip) => {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now > entry.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS_PER_HOUR;
};

// Plain https call so this works on any Node version
const sendToTelegram = (token, payload) =>
  new Promise((resolve, reject) => {
    const body = JSON.stringify(payload);
    const request = https.request(
      {
        hostname: 'api.telegram.org',
        path: `/bot${token}/sendMessage`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) },
        timeout: 10000,
      },
      (response) => {
        let data = '';
        response.on('data', (chunk) => (data += chunk));
        response.on('end', () => resolve({ ok: response.statusCode === 200, status: response.statusCode, data }));
      }
    );
    request.on('timeout', () => request.destroy(new Error('Telegram request timed out')));
    request.on('error', reject);
    request.write(body);
    request.end();
  });

// POST /api/telegram/order   body: { message: "text" }
router.post('/order', async (req, res) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return res.status(503).json({ success: false, message: 'Telegram is not configured.' });
  }

  if (rateLimited(req.ip)) {
    return res.status(429).json({ success: false, message: 'Too many requests. Please try again later.' });
  }

  const { message } = req.body || {};
  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ success: false, message: 'Message is required.' });
  }

  try {
    const result = await sendToTelegram(token, {
      chat_id: chatId,
      text: message.slice(0, MAX_MESSAGE_LENGTH),
      parse_mode: 'Markdown',
    });

    if (!result.ok) {
      console.error('Telegram error:', result.status, result.data);
      return res.status(502).json({ success: false, message: 'Telegram rejected the message.' });
    }

    return res.json({ success: true });
  } catch (err) {
    console.error('Telegram request failed:', err.message);
    return res.status(502).json({ success: false, message: 'Could not reach Telegram.' });
  }
});

module.exports = router;