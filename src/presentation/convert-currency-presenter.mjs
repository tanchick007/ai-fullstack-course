export const convertCurrencyPresenter = {
    formatHint: [
        'Формат: /convert <сумма> <из валюты> <в валюту>',
        'Например: /convert 100 USD EUR',
    ].join('\n'),

    success(amount, { date, base, quote, rate }) {
        return [
            `💱 ${this.formatNumber(amount)} ${base} = ${this.formatNumber(amount * rate, 4)} ${quote}`,
            `Курс на ${date}: 1 ${base} = ${rate} ${quote}`,
        ].join('\n');
    },

    invalid() {
        return `🤔 Не понял запрос.\n${this.formatHint}`;
    },

    unknownCurrency(from, to) {
        const codes = from === to ? from : `${from} или ${to}`;
        return `❌ Не знаю такую валюту (${codes}).\n${this.formatHint}`;
    },

    unavailable() {
        return '⚠️ Сервис курсов сейчас недоступен, попробуй позже.';
    },

    formatNumber(n, maxDigits = 20) {
        return n.toLocaleString('en-US', { maximumFractionDigits: maxDigits });
    },
};
