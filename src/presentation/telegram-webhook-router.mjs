import { Hono } from 'hono';
import { timingSafeEqual } from 'node:crypto';
import { TELEGRAM_WEBHOOK_SECRET } from '../../token.mjs';
import { echoMessagesUseCase } from '../application/echo-messages-use-case.mjs';
import { startCommandUseCase } from '../application/start-command-use-case.mjs';
import { weatherCommandUseCase } from '../application/weather-command-use-case.mjs';
import { convertCommandUseCase } from '../application/convert-command-use-case.mjs';
import { jokeCommandUseCase } from '../application/joke-command-use-case.mjs';

export const telegramWebhookRouter = {
    // Hono sub-app, mounted under /telegram by telegramWebhook.
    routes: new Hono()
        .post('/webhook', (c) => telegramWebhookRouter.handleWebhook(c))
        .all('/webhook', (c) => c.json({ error: 'Method Not Allowed' }, 405, { Allow: 'POST' })),

    async handleWebhook(c) {
        if (!this.isValidSecret(c.req.header('X-Telegram-Bot-Api-Secret-Token'))) {
            return c.json({ error: 'Unauthorized' }, 401);
        }

        const update = await c.req.json();
        this.dispatch(update);

        // Always 200 for an authenticated update, even ones we ignore:
        // any other status makes Telegram resend the same update.
        return c.json({ status: 'ok' });
    },

    isValidSecret(received) {
        if (typeof received !== 'string') return false;
        const a = Buffer.from(received);
        const b = Buffer.from(TELEGRAM_WEBHOOK_SECRET);
        return a.length === b.length && timingSafeEqual(a, b);
    },

    parseCommand(text) {
        if (!text.startsWith('/')) return { command: null, args: text };
        const [head, ...rest] = text.trim().split(/\s+/);
        return { command: head.split('@')[0].toLowerCase(), args: rest.join(' ') };
    },

    dispatch(update) {
        console.log(JSON.stringify(update, null, 2));

        if (!update?.message?.text) return;

        const { command, args } = this.parseCommand(update.message.text);
        let run;
        if (command === '/start') run = startCommandUseCase.execute(update);
        else if (command === '/weather') run = weatherCommandUseCase.execute(update, args);
        else if (command === '/convert') run = convertCommandUseCase.execute(update, args);
        else if (command === '/joke') run = jokeCommandUseCase.execute(update, args);
        else run = echoMessagesUseCase.execute(update);

        Promise.resolve(run).catch((err) => console.error(`Failed to handle ${command ?? 'message'}:`, err));
    },
};
