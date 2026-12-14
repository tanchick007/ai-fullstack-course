// Reply strings for /convert. Data in, string out: no decisions, no sending.
export const convertCurrencyPresenter = {
    formatHint: [
        'Формат: /convert <сумма> <из валюты> <в валюту>',
        'Например: /convert 100 USD EUR',
    ].join('\n'),

    // `rateData` is Frankfurter's raw { date, base, quote, rate }.
    success(amount, { date, base, quote, rate }) {
        return [
            `💱 ${this.formatNumber(amount)} ${base} = ${this.formatNumber(amount * rate, 4)} ${quote}`,
            `Курс на ${date}: 1 ${base} = ${rate} ${quote}`,
        ].join('\n');
    },

    invalid() {
        return `🤔 Не понял запрос.\n${this.formatHint}`;
    },

    // Frankfurter does not say which of the two codes is unknown, so both are shown.
    unknownCurrency(from, to) {
        const codes = from === to ? from : `${from} или ${to}`;
        return `❌ Не знаю такую валюту (${codes}).\n${this.formatHint}`;
    },

    unavailable() {
        return '⚠️ Сервис курсов сейчас недоступен, попробуй позже.';
    },

    // Thousands separators, at most `maxDigits` decimals: 1152.375 → "1,152.375".
    formatNumber(n, maxDigits = 20) {
        return n.toLocaleString('en-US', { maximumFractionDigits: maxDigits });
    },
};
