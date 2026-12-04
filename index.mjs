import { serve } from '@hono/node-server';
import { app } from './presentation/telegramWebhook.mjs';
import { telegramApiClient } from './adapters/telegramApiClient.mjs';

const PORT = Number(process.env.PORT) || 3000;

serve({ fetch: app.fetch, port: PORT }, async(info) => {
    console.log(`Server listening on http://localhost:${info.port}`);

    const WEBHOOK_URL = 'to-do' + '/telegram/webhook';
    try {
        const result = await telegramApiClient.setWebhook(WEBHOOK_URL);
        console.log("setWebhook:", result);
    } catch (err) {
        console.error('Error setting Telegram webhook:', err);
    }
});
