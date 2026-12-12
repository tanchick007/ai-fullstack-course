import { TELEGRAM_TOKEN, TELEGRAM_WEBHOOK_SECRET } from '../../token.mjs';

export const telegramApiClient = {
    url: `https://api.telegram.org/bot${TELEGRAM_TOKEN}`,
    timeoutMs: 10000,

    async getUpdates(offset) {
        const response = await fetch(`${this.url}/getUpdates?offset=${offset}`, {
            signal: AbortSignal.timeout(this.timeoutMs),
        });
        const data = await response.json();
        return data.result;
    },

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
            body: JSON.stringify({ url, secret_token: TELEGRAM_WEBHOOK_SECRET }),
        });
        return response.json();
    },
};
