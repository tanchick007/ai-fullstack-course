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

    // Sends a photo by its URL (Telegram downloads it itself), without a caption.
    // Throws if Telegram rejects it; the error never contains the bot URL with the token.
    async sendPhoto(chatId, photoUrl) {
        const response = await fetch(`${this.url}/sendPhoto`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(this.timeoutMs),
            body: JSON.stringify({ chat_id: chatId, photo: photoUrl }),
        });
        const data = await response.json();

        if (!data?.ok) {
            throw new Error(`Telegram sendPhoto failed: ${data?.error_code} ${data?.description}`);
        }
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
