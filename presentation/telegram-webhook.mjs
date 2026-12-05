import { Hono } from 'hono';
import { telegramWebhookRouter } from './telegram-webhook-router.mjs';

export const telegramWebhook = {
    // Root Hono app: the Telegram router under /telegram, JSON 404 for everything else.
    app: new Hono()
        .route('/telegram', telegramWebhookRouter.routes)
        .notFound((c) => c.json({ error: 'Not Found' }, 404)),
};
