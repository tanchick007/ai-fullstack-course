import { Hono } from 'hono';

export const healthRouter = {
    // Hono sub-app, mounted under /health by telegramWebhook. Shows only that the process is up:
    // no secret check, no calls to Telegram or third-party APIs.
    routes: new Hono()
        .get('/', (c) => c.json({ status: 'ok' }))
        .all('/', (c) => c.json({ error: 'Method Not Allowed' }, 405, { Allow: 'GET, HEAD' })),
};
