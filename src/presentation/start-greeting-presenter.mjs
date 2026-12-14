// Reply strings for /start. Data in, string out: no decisions, no sending.
export const startGreetingPresenter = {
    greeting(firstName) {
        return [
            `👋 Привет${firstName ? `, ${firstName}` : ''}! Я умею конвертировать валюты и показывать погоду.`,
            'Попробуй, например:',
            '/convert 100 USD EUR',
            '/weather Минск',
        ].join('\n');
    },
};
