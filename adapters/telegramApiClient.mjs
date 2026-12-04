import { TELEGRAM_TOKEN, TELEGRAM_WEBHOOK_SECRET } from '../../token.mjs';

// ADAPTER LAYER
// Talks to the outside world: the Telegram Bot API over HTTP.

export const telegramApiClient = {
    url: `https://api.telegram.org/bot${TELEGRAM_TOKEN}`,

    async getUpdates(offset) {
        const response = await fetch(`${this.url}/getUpdates?offset=${offset}`);
        const data = await response.json();
        return data.result;
    },

    async sendMessage(chatId, text) {
        await fetch(`${this.url}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: chatId, text }),
        });
    },

    async setWebhook(url) {
        const response = await fetch(`${this.url}/setWebhook`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url, secret_token: TELEGRAM_WEBHOOK_SECRET }),
        });
        return response.json();
    },
};
