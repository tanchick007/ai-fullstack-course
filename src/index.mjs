import { config } from './config.mjs';
import { serve } from '@hono/node-server';
import { telegramWebhook } from './presentation/telegram-webhook.mjs';
import { telegramApiClient } from './adapters/telegram-api-client.mjs';

try {
    config.validate();
} catch (err) {
    console.error(err.message);
    process.exit(1);
}

const PORT = Number(process.env.PORT) || 3000;

serve({ fetch: telegramWebhook.app.fetch, port: PORT }, async(info) => {
    console.log(`Server listening on http://localhost:${info.port}`);

    const WEBHOOK_URL = `${config.publicUrl}/telegram/webhook`;
    try {
        const result = await telegramApiClient.setWebhook(WEBHOOK_URL);
        console.log("setWebhook:", result);
    } catch (err) {
        console.error('Error setting Telegram webhook:', err);
    }
});
