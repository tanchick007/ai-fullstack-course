import { Hono } from 'hono';
import { timingSafeEqual } from 'node:crypto';
import { TELEGRAM_WEBHOOK_SECRET } from '../token.mjs';
import { echoMessagesUseCase } from '../application/echoMessagesUseCase.mjs';
import { startCommandUseCase } from '../application/startCommandUseCase.mjs';
import { weatherCommandUseCase } from '../application/weatherCommandUseCase.mjs';
import { convertCommandUseCase } from '../application/convertCommandUseCase.mjs';

const isValidSecret = (received) => {
    if (typeof received !== 'string') return false;
    const a = Buffer.from(received);
    const b = Buffer.from(TELEGRAM_WEBHOOK_SECRET);
    return a.length === b.length && timingSafeEqual(a, b);
};

const parseCommand = (text) => {
    if (!text.startsWith('/')) return { command: null, args: text };
    const [head, ...rest] = text.trim().split(/\s+/);
    return { command: head.split('@')[0].toLowerCase(), args: rest.join(' ') };
};

const dispatch = (update) => {
    console.log(JSON.stringify(update, null, 2));

    if (!update?.message?.text) return;

    const { command, args } = parseCommand(update.message.text);
    let run;
    if (command === '/start') run = startCommandUseCase.execute(update);
    else if (command === '/weather') run = weatherCommandUseCase.execute(update, args);
    else if (command === '/convert') run = convertCommandUseCase.execute(update, args);
    else run = echoMessagesUseCase.execute(update);

    Promise.resolve(run).catch((err) => console.error(`Failed to handle ${command ?? 'message'}:`, err));
};

export const telegramWebhookRouter = new Hono();

telegramWebhookRouter.post('/webhook', async (c) => {
    if (!isValidSecret(c.req.header('X-Telegram-Bot-Api-Secret-Token'))) {
        return c.json({ error: 'Unauthorized' }, 401);
    }

    const update = await c.req.json();
    dispatch(update);

    // Always 200 for an authenticated update, even ones we ignore:
    // any other status makes Telegram resend the same update.
    return c.json({ status: 'ok' });
});

telegramWebhookRouter.all('/webhook', (c) => c.json({ error: 'Method Not Allowed' }, 405, { Allow: 'POST' }));
