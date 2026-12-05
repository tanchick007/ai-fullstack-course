import { serve } from '@hono/node-server';
import { telegramWebhook } from './presentation/telegram-webhook.mjs';
import { telegramApiClient } from './adapters/telegram-api-client.mjs';

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_URL = process.env.PUBLIC_URL;

serve({ fetch: telegramWebhook.app.fetch, port: PORT }, async(info) => {
    console.log(`Server listening on http://localhost:${info.port}`);

    const WEBHOOK_URL = `${PUBLIC_URL}/telegram/webhook`;
    try {
        const result = await telegramApiClient.setWebhook(WEBHOOK_URL);
        console.log("setWebhook:", result);
    } catch (err) {
        console.error('Error setting Telegram webhook:', err);
    }
});
