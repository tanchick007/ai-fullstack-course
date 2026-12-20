// Reply strings for any message without a known command. Data in, string out: no decisions, no sending.
export const defaultReplyPresenter = {
    // /start is deliberately not listed: the greeting does not solve the user's task.
    commandList() {
        return [
            'Рад буду помочь, выбери команду:',
            '/convert <сумма> <из валюты> <в валюту> — конвертация, например /convert 100 USD EUR',
            '/weather <город> — погода сейчас, например /weather Минск',
            '/joke [категория] — шутка, например /joke programming',
            '/dog — случайное фото собаки',
            '/advice [слово] — совет, например /advice love',
        ].join('\n');
    },
};
