import { telegramApiClient } from '../adapters/telegramApiClient.mjs';

export const startCommandUseCase = {
    text: [
        '👋 Hi! I am an echo bot 🐒',
        '',
        'Send me any text and I will repeat it after you.',
        '',
        'Available commands:',
        '/start — show this greeting and the list of commands',
        '/weather <city> — current weather in a city, e.g. /weather London',
        '/convert <amount> <currency> — convert an amount to US dollars, e.g. /convert 100 EUR',
    ].join('\n'),

    async execute(update) {
        await telegramApiClient.sendMessage(update.message.chat.id, this.text);
    },
};
