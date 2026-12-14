import { config } from '../config.mjs';

export const telegramApiClient = {
    url: `https://api.telegram.org/bot${config.telegramToken}`,
    timeoutMs: 10000,

    async sendMessage(chatId, text) {
        await fetch(`${this.url}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(this.timeoutMs),
            body: JSON.stringify({ chat_id: chatId, text }),
        });
    },

    async setWebhook(url) {
        const response = await fetch(`${this.url}/setWebhook`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(this.timeoutMs),
            body: JSON.stringify({ url, secret_token: config.telegramWebhookSecret }),
        });
        return response.json();
    },
};
