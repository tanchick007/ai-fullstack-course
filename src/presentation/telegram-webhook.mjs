import { Hono } from 'hono';
import { telegramWebhookRouter } from './telegram-webhook-router.mjs';
import { healthRouter } from './health-router.mjs';

export const telegramWebhook = {
    app: new Hono()
        .route('/telegram', telegramWebhookRouter.routes)
        .route('/health', healthRouter.routes)
        .notFound((c) => c.json({ error: 'Not Found' }, 404)),
};
