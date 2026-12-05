import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { frankfurterApiClient } from '../adapters/frankfurter-api-client.mjs';

export const convertCommandUseCase = {
    targetCurrency: 'USD',
    usageText: 'Usage: /convert <amount> <currency>, e.g. /convert 100 EUR',

    async execute(update, args) {
        const chatId = update.message.chat.id;
        const text = await this.buildReply(args);
        await telegramApiClient.sendMessage(chatId, text);
    },

    async buildReply(args) {
        const parts = args.split(/\s+/).filter(Boolean);
        if (parts.length !== 2) return this.usageText;

        const amount = Number(parts[0].replace(',', '.'));
        const currency = parts[1].toUpperCase();

        if (!Number.isFinite(amount) || amount <= 0) {
            return `⚠️ "${parts[0]}" is not a valid amount. ${this.usageText}`;
        }
        if (!/^[A-Z]{3}$/.test(currency)) {
            return `⚠️ "${parts[1]}" is not a currency code. Use a 3-letter code like EUR, GBP or JPY.`;
        }

        if (currency === this.targetCurrency) {
            return this.formatResult(amount, currency, amount, null);
        }

        let data;
        try {
            data = await frankfurterApiClient.convert(amount, currency, this.targetCurrency);
        } catch (err) {
            console.error('Failed to convert currency:', err);
            return '⚠️ The exchange rate service is unavailable right now. Please try again later.';
        }

        if (!data) return `🤷 I do not know the currency "${currency}".`;

        return this.formatResult(amount, currency, data.rates[this.targetCurrency], data.date);
    },

    formatResult(amount, currency, converted, date) {
        const format = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
        const lines = [`💱 ${format(amount)} ${currency} = ${format(converted)} ${this.targetCurrency}`];
        if (date) lines.push(`📅 Rate as of ${date} (European Central Bank via Frankfurter)`);
        return lines.join('\n');
    },
};
