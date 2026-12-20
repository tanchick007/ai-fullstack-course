import { Hono } from 'hono';
import { timingSafeEqual } from 'node:crypto';
import { config } from '../config.mjs';
import { startGreetingUseCase } from '../application/start-greeting-use-case.mjs';
import { convertCurrencyUseCase } from '../application/convert-currency-use-case.mjs';
import { weatherUseCase } from '../application/weather-use-case.mjs';
import { defaultReplyUseCase } from '../application/default-reply-use-case.mjs';
import { jokeCommandUseCase } from '../application/joke-command-use-case.mjs';
import { dogUseCase } from '../application/dog-use-case.mjs';
import { adviceUseCase } from '../application/advice-use-case.mjs';

export const telegramWebhookRouter = {
    // Hono sub-app, mounted under /telegram by telegramWebhook.
    routes: new Hono()
        .post('/webhook', (c) => telegramWebhookRouter.handleWebhook(c))
        .all('/webhook', (c) => c.json({ error: 'Method Not Allowed' }, 405, { Allow: 'POST' })),

    async handleWebhook(c) {
        if (!this.isValidSecret(c.req.header('X-Telegram-Bot-Api-Secret-Token'))) {
            return c.json({ error: 'Unauthorized' }, 401);
        }

        try {
            this.dispatch(await c.req.json());
        } catch (err) {
            console.error('Failed to dispatch update:', err);
        }

        return c.json({ status: 'ok' });
    },

    isValidSecret(received) {
        if (typeof received !== 'string') return false;
        const a = Buffer.from(received);
        const b = Buffer.from(config.telegramWebhookSecret);
        return a.length === b.length && timingSafeEqual(a, b);
    },

    parseCommand(text = '') {
        const [head = '', ...rest] = text.trim().split(/\s+/);
        if (!head.startsWith('/')) return { command: null, args: '' };
        return { command: head.split('@')[0].toLowerCase(), args: rest.join(' ') };
    },

    parseConvertArgs(args) {
        const parts = args.split(/\s+/).filter(Boolean);
        if (parts.length !== 3) return {};

        const [rawAmount, from, to] = parts;
        const amount = /^\d+([.,]\d+)?$/.test(rawAmount) ? Number(rawAmount.replace(',', '.')) : NaN;
        return { amount, from, to };
    },

    // `/joke` takes at most one word: none → { category: '' }, one → { category }, more → {} (invalid format).
    parseJokeArgs(args) {
        const parts = args.split(/\s+/).filter(Boolean);
        if (parts.length > 1) return {};
        return { category: parts[0] ?? '' };
    },

    // `/advice` takes at most one word: none → { word: '' }, one → { word }, more → {} (invalid format).
    parseAdviceArgs(args) {
        const parts = args.split(/\s+/).filter(Boolean);
        if (parts.length > 1) return {};
        return { word: parts[0] ?? '' };
    },

    dispatch(update) {
        const message = update?.message;
        if (!message?.chat) return;

        const { command, args } = this.parseCommand(message.text);
        let run;
        if (command === '/start') run = startGreetingUseCase.execute(update);
        else if (command === '/convert') run = convertCurrencyUseCase.execute(update, this.parseConvertArgs(args));
        else if (command === '/weather') run = weatherUseCase.execute(update, args);
        else if (command === '/joke') run = jokeCommandUseCase.execute(update, this.parseJokeArgs(args));
        else if (command === '/dog') run = dogUseCase.execute(update);
        else if (command === '/advice') run = adviceUseCase.execute(update, this.parseAdviceArgs(args));
        else run = defaultReplyUseCase.execute(update);

        run.catch((err) => console.error(`Failed to handle ${command ?? 'message'}:`, err));
    },
};
