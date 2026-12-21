export const config = {
    telegramToken: process.env.TELEGRAM_TOKEN,
    telegramWebhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET,
    weatherApiKey: process.env.WEATHER_API_KEY,
    publicUrl: process.env.PUBLIC_URL,
    jokeApiUrl: process.env.JOKE_API_URL,
    dogApiUrl: process.env.DOG_API_URL,
    adviceApiUrl: process.env.ADVICE_API_URL,
    port: process.env.PORT || '3000',

    validate() {
        const missing = Object.entries(this)
            .filter(([, value]) => typeof value !== 'function')
            .filter(([, value]) => typeof value !== 'string' || !value.trim())
            .map(([key]) => key);

        if (missing.length) {
            throw new Error(`Missing config values: ${missing.join(', ')}. Set the matching variables in .env or .env.local (see .env.example) and start with \`npm start\`.`);
        }
    },
};
