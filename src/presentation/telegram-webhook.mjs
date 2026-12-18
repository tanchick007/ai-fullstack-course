import { Hono } from 'hono';
import { telegramWebhookRouter } from './telegram-webhook-router.mjs';
import { healthRouter } from './health-router.mjs';

export const telegramWebhook = {
    // Root Hono app: the Telegram router under /telegram, the health check under /health,
    // JSON 404 for everything else.
    app: new Hono()
        .route('/telegram', telegramWebhookRouter.routes)
        .route('/health', healthRouter.routes)
        .notFound((c) => c.json({ error: 'Not Found' }, 404)),
};
