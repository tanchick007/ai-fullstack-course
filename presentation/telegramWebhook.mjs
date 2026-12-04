import { Hono } from 'hono';
import { telegramWebhookRouter } from './telegramWebhookRouter.mjs';

export const app = new Hono();

app.route('/telegram', telegramWebhookRouter);

app.notFound((c) => c.json({ error: 'Not Found' }, 404));
