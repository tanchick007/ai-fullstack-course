import { Hono } from 'hono';
import { timingSafeEqual } from 'node:crypto';
import { TELEGRAM_WEBHOOK_SECRET } from '../../token.mjs';
import { echoMessagesUseCase } from '../application/echoMessagesUseCase.mjs';

const isValidSecret = (received) => {
    if (typeof received !== 'string') return false;
    const a = Buffer.from(received);
    const b = Buffer.from(TELEGRAM_WEBHOOK_SECRET);
    return a.length === b.length && timingSafeEqual(a, b);
};

export const telegramWebhookRouter = new Hono();

telegramWebhookRouter.post('/webhook', async (c) => {
    if (!isValidSecret(c.req.header('X-Telegram-Bot-Api-Secret-Token'))) {
        return c.json({ error: 'Unauthorized' }, 401);
    }

    const update = await c.req.json();
    echoMessagesUseCase.execute(update);

    // Always 200 for an authenticated update, even ones we ignore:
    // any other status makes Telegram resend the same update.
    return c.json({ status: 'ok' });
});

telegramWebhookRouter.all('/webhook', (c) => c.json({ error: 'Method Not Allowed' }, 405, { Allow: 'POST' }));
