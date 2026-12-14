import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { frankfurterApiClient } from '../adapters/frankfurter-api-client.mjs';
// Temporary upward dependency (AGENTS.md, rule 1): to be inverted via an output port.
import { convertCurrencyPresenter } from '../presentation/convert-currency-presenter.mjs';

export const convertCurrencyUseCase = {
    // Letter codes: ISO 4217 (USD) and the crypto codes Frankfurter supports (BTC, AAVE).
    currencyPattern: /^[A-Z]{3,5}$/,

    // `input` is { amount: number, from: string, to: string }, already parsed by the caller.
    async execute(update, input) {
        const text = await this.decideReply(input);
        await telegramApiClient.sendMessage(update.message.chat.id, text);
    },

    // Picks the reply for the scenario; the wording comes from convertCurrencyPresenter.
    async decideReply(input) {
        const request = this.validate(input);
        if (!request) return convertCurrencyPresenter.invalid();

        const { amount, from, to } = request;

        let data;
        try {
            data = await frankfurterApiClient.getRate(from, to);
        } catch (err) {
            console.error('Failed to get exchange rate:', err);
            return convertCurrencyPresenter.unavailable();
        }

        if (!data) return convertCurrencyPresenter.unknownCurrency(from, to);

        return convertCurrencyPresenter.success(amount, data);
    },

    // Business rules: positive finite amount, letter currency codes (case-insensitive).
    // Returns { amount, from, to } with codes in upper case, or null if the input is invalid.
    validate({ amount, from, to } = {}) {
        if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) return null;
        if (typeof from !== 'string' || typeof to !== 'string') return null;

        const request = { amount, from: from.toUpperCase(), to: to.toUpperCase() };
        if (!this.currencyPattern.test(request.from) || !this.currencyPattern.test(request.to)) return null;

        return request;
    },
};
